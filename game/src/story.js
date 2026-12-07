/** Flags, walking, and what a click means in each state of the evening. */

import {
  STORM,
  UI,
  WALK_SPEED,
  choiceButtonRects,
  clamp,
  dialogueFrame,
  pointInRect,
  slotRect,
} from "./config.js";
import { playClick, playCreak, playGull, playLamp, playPickup } from "./audio.js";
import {
  ITEMS,
  LINES,
  SCENES,
  advanceAmbience,
  createAmbience,
  findHotspot,
  labelFor,
  pickHotspot,
} from "./world.js";
import { makeRng } from "./random.js";

export function createGameState(seed) {
  const safeSeed = seed >>> 0;
  return {
    seed: safeSeed,
    rng: makeRng(safeSeed),
    ambience: createAmbience(safeSeed),
    phase: "title",
    sceneId: "workshop",
    clock: 0,
    elapsed: 0,
    storm: STORM.start,
    moves: 0,
    refusals: 0,
    gullTimer: 3.2,
    frozen: false,
    lookArmed: false,
    selectedItem: null,
    inventory: [],
    hoverId: null,
    pointer: { x: 480, y: 270 },
    forcedHover: null,
    forcedPointer: null,
    dialogue: null,
    flags: {
      cabinetOpen: false,
      keyTaken: false,
      oilTaken: false,
      clothTaken: false,
      cogLoose: false,
      cogTaken: false,
      crateTugged: false,
      doorUnlocked: false,
      cogFitted: false,
      lampFilled: false,
      lensPolished: false,
      lampLit: false,
      catTalked: false,
      radioHeard: false,
      seenShore: false,
      seenLamp: false,
      looked: {},
    },
    mina: {
      x: 430,
      y: 418,
      destX: null,
      destY: null,
      facing: 1,
      walking: false,
      walkTime: 0,
      pending: null,
    },
  };
}

export function dialogueIsChoosing(state) {
  const dialogue = state.dialogue;
  if (!dialogue || !dialogue.choices || dialogue.choices.length === 0) return false;
  return dialogue.index >= dialogue.lines.length - 1;
}

export function beginPlay(state) {
  state.phase = "play";
  state.sceneId = "workshop";
  state.mina.x = 430;
  state.mina.y = 418;
  state.mina.facing = 1;
  state.mina.destX = null;
  state.mina.destY = null;
  state.mina.walking = false;
  state.mina.pending = null;
  say(state, "Mina", LINES.opening);
}

export function resetToTitle(state) {
  const fresh = createGameState(state.seed);
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, fresh);
}

export function clearSelection(state) {
  state.selectedItem = null;
  state.lookArmed = false;
}

export function advanceTalk(state) {
  const dialogue = state.dialogue;
  if (!dialogue) return;
  const onLast = dialogue.index >= dialogue.lines.length - 1;
  if (onLast && dialogue.choices && dialogue.choices.length) return;
  if (!onLast) {
    dialogue.index += 1;
    playClick();
    return;
  }
  const done = dialogue.onDone;
  state.dialogue = null;
  playClick();
  if (done) done();
}

export function chooseReply(state, choiceId) {
  const dialogue = state.dialogue;
  if (!dialogue || !dialogue.choices) return;
  const known = dialogue.choices.some((choice) => choice.id === choiceId);
  if (!known) return;
  const onChoice = dialogue.onChoice;
  state.dialogue = null;
  playClick();
  if (onChoice) onChoice(choiceId);
}

export function updateSimulation(state, dt) {
  if (state.frozen) return;
  if (state.phase === "title") {
    state.clock += dt;
    advanceAmbience(state.ambience, dt, state.rng);
    return;
  }
  if (state.phase === "ending") {
    state.clock += dt;
    return;
  }
  state.clock += dt;
  state.elapsed += dt;
  state.storm = Math.min(STORM.cap, state.storm + STORM.perSecond * dt);
  advanceAmbience(state.ambience, dt, state.rng);
  if (state.dialogue) idleMina(state, dt);
  else stepMina(state, dt);
  if (state.sceneId === "shore") {
    state.gullTimer -= dt;
    if (state.gullTimer <= 0) {
      state.gullTimer = 9;
      playGull();
    }
  }
}

export function resolveClick(state, x, y, button) {
  if (state.frozen) return;
  if (state.phase === "title") {
    if (button === 0) beginPlay(state);
    return;
  }
  if (state.phase === "ending") {
    if (button === 0 && pointInRect(x, y, UI.restartButton)) resetToTitle(state);
    return;
  }

  const slot = inventoryIndexAt(state, x, y);

  if (state.dialogue) {
    if (button === 0 && slot >= 0) {
      toggleItem(state, state.inventory[slot]);
      return;
    }
    if (y >= UI.inventoryTop) return;
    const choice = choiceAt(state, x, y);
    if (choice) {
      chooseReply(state, choice.id);
      return;
    }
    if (dialogueIsChoosing(state)) return;
    advanceTalk(state);
    return;
  }

  if (button === 0 && pointInRect(x, y, UI.lookButton)) {
    state.lookArmed = !state.lookArmed;
    if (state.lookArmed) state.selectedItem = null;
    playClick();
    return;
  }

  if (button === 0 && slot >= 0) {
    toggleItem(state, state.inventory[slot]);
    return;
  }

  if (button === 2 || state.lookArmed) {
    state.lookArmed = false;
    resolveLook(state, x, y, slot);
    return;
  }

  const hotspot = y < UI.inventoryTop ? pickHotspot(state, x, y) : null;
  if (hotspot) {
    const action = state.selectedItem
      ? { type: "use", hotspotId: hotspot.id, itemId: state.selectedItem }
      : { type: "interact", hotspotId: hotspot.id };
    approachAndAct(state, hotspot, action);
    playClick();
    return;
  }
  if (y < UI.inventoryTop) walkToward(state, x, y);
}

export function hoverTarget(state, x, y) {
  if (state.phase !== "play") return null;
  if (y >= UI.inventoryTop) return null;
  if (state.dialogue) {
    const frame = dialogueFrame(dialogueIsChoosing(state));
    if (pointInRect(x, y, frame)) return null;
  }
  const hotspot = pickHotspot(state, x, y);
  return hotspot ? hotspot.id : null;
}

function choiceAt(state, x, y) {
  if (!dialogueIsChoosing(state)) return null;
  const rects = choiceButtonRects(state.dialogue.choices.length);
  for (let i = 0; i < rects.length; i += 1) {
    if (pointInRect(x, y, rects[i])) return state.dialogue.choices[i];
  }
  return null;
}

function inventoryIndexAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    if (pointInRect(x, y, slotRect(i))) return i;
  }
  return -1;
}

function toggleItem(state, itemId) {
  state.lookArmed = false;
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  playClick();
}

function resolveLook(state, x, y, slot) {
  if (slot >= 0) {
    const itemId = state.inventory[slot];
    say(state, "Mina", LINES.itemLook[itemId]);
    return;
  }
  if (y >= UI.inventoryTop) return;
  const hotspot = pickHotspot(state, x, y);
  if (hotspot) {
    approachAndAct(state, hotspot, { type: "look", hotspotId: hotspot.id });
    return;
  }
  const floor = {
    workshop: LINES.floorWorkshop,
    shore: LINES.floorShore,
    lamp: LINES.floorLamp,
  };
  say(state, "Mina", floor[state.sceneId]);
}

function approachAndAct(state, hotspot, action) {
  const mina = state.mina;
  const dest = hotspot.walkTo;
  mina.pending = action;
  const dist = Math.hypot(mina.x - dest.x, mina.y - dest.y);
  if (dist <= 6) {
    mina.destX = null;
    mina.destY = null;
    mina.walking = false;
    const pending = mina.pending;
    mina.pending = null;
    performAction(state, pending);
    return;
  }
  startStride(mina, dest.x, dest.y);
}

function walkToward(state, x, y) {
  const walk = SCENES[state.sceneId].walk;
  state.mina.pending = null;
  startStride(state.mina, clamp(x, walk.x0, walk.x1), clamp(y, walk.y0, walk.y1));
}

function startStride(mina, x, y) {
  const same = mina.destX === x && mina.destY === y;
  if (!mina.walking && !same) mina.walkTime = 0;
  mina.destX = x;
  mina.destY = y;
}

function stepMina(state, dt) {
  const mina = state.mina;
  if (mina.destX == null) {
    mina.walking = false;
    return;
  }
  const dx = mina.destX - mina.x;
  const dy = mina.destY - mina.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= 3) {
    mina.x = mina.destX;
    mina.y = mina.destY;
    mina.destX = null;
    mina.destY = null;
    mina.walking = false;
    const pending = mina.pending;
    mina.pending = null;
    if (pending) performAction(state, pending);
    return;
  }
  mina.walking = true;
  if (dx < -0.8) mina.facing = -1;
  else if (dx > 0.8) mina.facing = 1;
  const ramp = Math.min(1, 0.38 + mina.walkTime / 0.26);
  const near = dist < 42 ? Math.max(0.42, dist / 42) : 1;
  const speed = WALK_SPEED * ramp * near;
  const step = Math.min(dist, speed * dt);
  mina.x += (dx / dist) * step;
  mina.y += (dy / dist) * step;
  mina.walkTime += dt;
}

function idleMina(state, dt) {
  state.mina.walking = false;
  void dt;
}

function performAction(state, action) {
  if (action.type === "look") {
    describeHotspot(state, action.hotspotId);
    return;
  }
  if (action.type === "use") {
    resolveUse(state, action.itemId, action.hotspotId);
    return;
  }
  if (!state.flags.looked[action.hotspotId]) {
    describeHotspot(state, action.hotspotId);
    return;
  }
  resolveInteract(state, action.hotspotId);
}

function describeHotspot(state, id) {
  state.flags.looked[id] = true;
  say(state, "Mina", lookLine(state, id));
}

function lookLine(state, id) {
  const flags = state.flags;
  switch (id) {
    case "brassKey": return LINES.keyLook;
    case "cabinet": return flags.cabinetOpen ? cabinetStatus(state) : LINES.cabinetLook;
    case "oilCan": return LINES.oilLook;
    case "lensCloth": return LINES.clothLook;
    case "pesto": return LINES.catLook;
    case "radio": return LINES.radioLook;
    case "window": return LINES.windowLook;
    case "shoreDoor": return LINES.shoreDoorLook;
    case "stairs": return flags.doorUnlocked ? "The lamp-room door stands open on a breath of cold glass." : LINES.stairsLook;
    case "rowboat": return LINES.boatLook;
    case "crate":
      if (flags.cogTaken) return LINES.crateLookEmpty;
      if (flags.cogLoose) return LINES.crateLookLoose;
      return LINES.crateLook;
    case "driftwood": return LINES.driftLook;
    case "gulls": return LINES.gullLook;
    case "ship": return LINES.shipLook;
    case "sea": return flags.lampLit ? LINES.seaHint : LINES.seaLook;
    case "lighthouseDoor": return LINES.backDoorLook;
    case "clockwork": return flags.cogFitted ? LINES.clockFit : LINES.clockLook;
    case "greatLens": return flags.lensPolished ? LINES.lensClear : LINES.lensLook;
    case "greatLamp": return flags.lampFilled ? LINES.lampFull : LINES.lampLook;
    case "crank": return lampIsReady(state) ? LINES.crankReady : LINES.crankLook;
    case "stormWindow": return LINES.slitLook;
    case "stairsDown": return LINES.downLook;
    default: return "Mina looks. The evening looks back, handsome and unhelpful.";
  }
}

function resolveInteract(state, id) {
  switch (id) {
    case "brassKey": return takeKey(state);
    case "cabinet": return useCabinet(state);
    case "oilCan": return takeOil(state);
    case "lensCloth": return takeCloth(state);
    case "pesto": return talkToCat(state);
    case "radio": return listenRadio(state);
    case "window": return say(state, "Mina", LINES.windowAgain);
    case "shoreDoor": return enterShore(state);
    case "stairs": return approachStairs(state);
    case "rowboat": return say(state, "Mina", LINES.boatAgain);
    case "crate": return pullCrate(state);
    case "driftwood": return say(state, "Mina", LINES.driftAgain);
    case "gulls":
      playGull();
      return say(state, "Mina", LINES.gullAgain);
    case "ship": return say(state, "Mina", LINES.shipAgain);
    case "sea": return say(state, "Narration", LINES.seaHint);
    case "lighthouseDoor": return enterWorkshopFromShore(state);
    case "clockwork": return touchClockwork(state);
    case "greatLens": return touchLens(state);
    case "greatLamp": return touchLamp(state);
    case "crank": return turnCrank(state);
    case "stairsDown": return enterWorkshopFromLamp(state);
    case "stormWindow":
      return say(state, "Mina", lampIsReady(state) ? LINES.slitReady : LINES.slitAgain);
    default: return say(state, "Mina", "Nothing further asks to be done.");
  }
}

function resolveUse(state, itemId, hotspotId) {
  const key = `${itemId}:${hotspotId}`;
  if (itemId === "oilCan" && hotspotId === "crate") return oilTheCrate(state);
  if (itemId === "brassCog" && hotspotId === "clockwork") return fitCog(state);
  if (itemId === "oilCan" && hotspotId === "greatLamp") return fillLamp(state);
  if (itemId === "lensCloth" && hotspotId === "greatLens") return polishLens(state);
  if (itemId === "brassKey" && hotspotId === "stairs") return approachStairs(state);
  if (LINES.refuse[key]) {
    say(state, "Mina", LINES.refuse[key]);
    return;
  }
  const generic = LINES.refuseGeneric[state.refusals % LINES.refuseGeneric.length];
  state.refusals += 1;
  say(state, "Mina", generic);
}

function takeKey(state) {
  if (state.flags.keyTaken) return;
  state.flags.keyTaken = true;
  state.inventory.push("brassKey");
  noteMove(state);
  playPickup();
  say(state, "Mina", LINES.keyTake);
}

function useCabinet(state) {
  if (!state.flags.cabinetOpen) {
    state.flags.cabinetOpen = true;
    noteMove(state);
    playCreak();
    say(state, "Mina", LINES.cabinetOpen);
    return;
  }
  say(state, "Mina", cabinetStatus(state));
}

function cabinetStatus(state) {
  const oil = !state.flags.oilTaken;
  const cloth = !state.flags.clothTaken;
  if (oil && cloth) return LINES.cabinetBoth;
  if (oil) return LINES.cabinetOil;
  if (cloth) return LINES.cabinetCloth;
  return LINES.cabinetEmpty;
}

function takeOil(state) {
  if (state.flags.oilTaken) return;
  state.flags.oilTaken = true;
  state.inventory.push("oilCan");
  noteMove(state);
  playPickup();
  say(state, "Mina", LINES.oilTake);
}

function takeCloth(state) {
  if (state.flags.clothTaken) return;
  state.flags.clothTaken = true;
  state.inventory.push("lensCloth");
  noteMove(state);
  playPickup();
  say(state, "Mina", LINES.clothTake);
}

function talkToCat(state) {
  if (!state.flags.catTalked) {
    state.flags.catTalked = true;
    noteMove(state);
  }
  const first = !state.flags.looked.pestoTalk;
  state.flags.looked.pestoTalk = true;
  const lines = [
    { speaker: "Pesto", text: first ? LINES.cat.open : LINES.cat.again },
    { speaker: "Mina", text: LINES.cat.ask },
  ];
  if (hasItem(state, "brassCog")) {
    lines.splice(1, 0, { speaker: "Pesto", text: LINES.cat.seesCog });
  }
  openDialogue(state, lines, {
    choices: [
      { id: "lamp", label: "The lamp is out." },
      { id: "cog", label: "Seen a brass cog?" },
      { id: "ear", label: "Scratch the on-duty ear." },
    ],
    onChoice: (id) => answerCat(state, id),
  });
}

function answerCat(state, id) {
  const lines = LINES.cat[id] || LINES.cat.lamp;
  openDialogue(state, lines);
}

function listenRadio(state) {
  if (state.flags.radioHeard) {
    say(state, "Keeper", radioReminder(state));
    return;
  }
  state.flags.radioHeard = true;
  noteMove(state);
  openDialogue(state, [
    { speaker: "Mina", text: LINES.radio.hail },
    { speaker: "Keeper", text: LINES.radio.answer },
    { speaker: "Keeper", text: LINES.radio.ship },
    { speaker: "Mina", text: LINES.radio.prompt },
  ], {
    choices: [
      { id: "needs", label: "What does the lamp need?" },
      { id: "locked", label: "The upstairs door is locked." },
      { id: "squint", label: "I can see her if I squint." },
    ],
    onChoice: (id) => answerRadio(state, id),
  });
}

function answerRadio(state, id) {
  const branch = LINES.radio[id] || LINES.radio.needs;
  openDialogue(state, [
    ...branch,
    { speaker: "Keeper", text: LINES.radio.list },
    { speaker: "Mina", text: LINES.radio.aye },
    { speaker: "Keeper", text: LINES.radio.keeperSign },
  ]);
}

function radioReminder(state) {
  const bits = [];
  if (!state.flags.keyTaken) bits.push("the brass key is still on the bench");
  else if (!state.flags.doorUnlocked) bits.push("the key and the upstairs lock have not yet met");
  if (!state.flags.oilTaken) bits.push("the oil can is waiting in the cabinet");
  if (!state.flags.clothTaken) bits.push("the lens cloth is still in the cabinet");
  if (!state.flags.cogTaken) bits.push("a shore crate still has the cog");
  else if (!state.flags.cogFitted) bits.push("the cog belongs in the clockwork now");
  if (state.flags.oilTaken && !state.flags.lampFilled) bits.push("the reservoir is still dry");
  if (state.flags.clothTaken && !state.flags.lensPolished) bits.push("the lens is still salted");
  if (lampIsReady(state)) {
    return "You have the pieces, Mina. Turn the crank. I am watching for a light that is currently your job.";
  }
  if (!bits.length) return "Still with you. Finish the lamp. The coaster has not grown wiser.";
  return `Still with you. ${sentence(bits)} The coaster has not grown wiser.`;
}

function sentence(bits) {
  const body = listAnd(bits);
  return body.charAt(0).toUpperCase() + body.slice(1) + ".";
}

function listAnd(items) {
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function pullCrate(state) {
  if (state.flags.cogTaken) {
    say(state, "Mina", LINES.crateLookEmpty);
    return;
  }
  if (!state.flags.cogLoose) {
    if (!state.flags.crateTugged) {
      state.flags.crateTugged = true;
      noteMove(state);
    }
    playCreak();
    say(state, "Mina", LINES.crateStuck);
    return;
  }
  takeCog(state);
}

function oilTheCrate(state) {
  if (state.flags.cogTaken) {
    say(state, "Mina", LINES.crateOilEmpty);
    return;
  }
  if (state.flags.cogLoose) {
    state.selectedItem = null;
    takeCog(state);
    return;
  }
  state.flags.cogLoose = true;
  noteMove(state);
  playCreak();
  say(state, "Mina", LINES.crateOil);
}

function takeCog(state) {
  if (state.flags.cogTaken) return;
  state.flags.cogTaken = true;
  state.flags.cogLoose = true;
  state.inventory.push("brassCog");
  noteMove(state);
  playPickup();
  say(state, "Mina", LINES.cogTake);
}

function approachStairs(state) {
  if (state.flags.doorUnlocked) {
    enterLamp(state);
    return;
  }
  if (hasItem(state, "brassKey")) {
    state.flags.doorUnlocked = true;
    if (state.selectedItem === "brassKey") state.selectedItem = null;
    playPickup();
    playCreak();
    openDialogue(state, [{ speaker: "Mina", text: LINES.stairsUnlock }], {
      onDone: () => enterLamp(state),
    });
    return;
  }
  noteMove(state);
  playCreak();
  say(state, "Mina", LINES.stairsLocked);
}

function touchClockwork(state) {
  say(state, "Mina", state.flags.cogFitted ? LINES.clockFit : LINES.clockGap);
}

function touchLens(state) {
  say(state, "Mina", state.flags.lensPolished ? LINES.lensClear : LINES.lensNeed);
}

function touchLamp(state) {
  if (state.flags.lampFilled) say(state, "Mina", LINES.lampFull);
  else say(state, "Mina", LINES.lampNeed);
}

function fitCog(state) {
  if (state.flags.cogFitted) {
    say(state, "Mina", LINES.clockFit);
    return;
  }
  state.flags.cogFitted = true;
  state.inventory = state.inventory.filter((id) => id !== "brassCog");
  if (state.selectedItem === "brassCog") state.selectedItem = null;
  noteMove(state);
  playPickup();
  say(state, "Mina", `The cog seats with a click that travels through every gear. The circle is closed.${readyNudge(state)}`);
}

function fillLamp(state) {
  if (state.flags.lampFilled) {
    say(state, "Mina", LINES.lampFuller);
    return;
  }
  state.flags.lampFilled = true;
  noteMove(state);
  playPickup();
  say(state, "Mina", `Oil climbs the reservoir in a gold line. The wick darkens, ready, and still unlit.${readyNudge(state)}`);
}

function polishLens(state) {
  if (state.flags.lensPolished) {
    say(state, "Mina", "The glass is already honest. Mina folds the cloth away again.");
    return;
  }
  state.flags.lensPolished = true;
  noteMove(state);
  playPickup();
  say(state, "Mina", `Circles with the cloth, the way she was taught on a calmer day. The lens remembers it is glass.${readyNudge(state)}`);
}

function readyNudge(state) {
  return lampIsReady(state) ? " The crank will take the evening the rest of the way." : "";
}

function lampIsReady(state) {
  return state.flags.cogFitted && state.flags.lampFilled && state.flags.lensPolished;
}

function turnCrank(state) {
  if (!lampIsReady(state)) {
    playCreak();
    say(state, "Mina", crankRefusal(state));
    return;
  }
  state.flags.lampLit = true;
  noteMove(state);
  playLamp();
  openDialogue(state, [
    { speaker: "Narration", text: LINES.light1 },
    { speaker: "Narration", text: LINES.light2 },
    { speaker: "Mina", text: LINES.light3 },
  ], {
    onDone: () => {
      state.phase = "ending";
    },
  });
}

function crankRefusal(state) {
  const missing = [];
  if (!state.flags.cogFitted) missing.push("the clockwork still has a cog-shaped gap");
  if (!state.flags.lampFilled) missing.push("the reservoir is dry");
  if (!state.flags.lensPolished) missing.push("the lens is blind with salt");
  return `The crank resists. Not yet: ${listAnd(missing)}. It will turn when that sentence is no longer true.`;
}

function enterShore(state) {
  const first = !state.flags.seenShore;
  goScene(state, "shore", { x: 168, y: 420, facing: 1 });
  playGull();
  if (first) {
    state.flags.seenShore = true;
    say(state, "Narration", LINES.shoreArrive);
  }
}

function enterLamp(state) {
  const first = !state.flags.seenLamp;
  goScene(state, "lamp", { x: 230, y: 422, facing: 1 });
  if (first) {
    state.flags.seenLamp = true;
    say(state, "Narration", LINES.lampArrive);
  }
}

function enterWorkshopFromShore(state) {
  goScene(state, "workshop", { x: 168, y: 416, facing: 1 });
}

function enterWorkshopFromLamp(state) {
  goScene(state, "workshop", { x: 760, y: 410, facing: -1 });
}

function goScene(state, sceneId, entry) {
  state.sceneId = sceneId;
  state.mina.x = entry.x;
  state.mina.y = entry.y;
  state.mina.facing = entry.facing;
  state.mina.destX = null;
  state.mina.destY = null;
  state.mina.walking = false;
  state.mina.pending = null;
  noteMove(state);
}

function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

function noteMove(state) {
  state.moves += 1;
  state.storm = Math.min(STORM.cap, state.storm + STORM.perMove);
}

function say(state, speaker, text) {
  openDialogue(state, [{ speaker, text }]);
}

function openDialogue(state, lines, extra = {}) {
  state.dialogue = {
    lines,
    index: 0,
    choices: extra.choices || null,
    onChoice: extra.onChoice || null,
    onDone: extra.onDone || null,
  };
}

export function currentUtterance(state) {
  if (!state.dialogue) return null;
  return state.dialogue.lines[state.dialogue.index] || null;
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  const remain = whole % 60;
  return `${minutes}:${remain.toString().padStart(2, "0")}`;
}

export function stormPhrase(storm) {
  if (storm < 25) return "a long way off";
  if (storm < 48) return "building";
  if (storm < 72) return "close";
  return "at the glass";
}

export function captionFor(state) {
  if (state.phase !== "play") return "";
  const item = state.selectedItem ? ITEMS[state.selectedItem] : null;
  const hotspot = state.hoverId ? findHotspot(state.hoverId) : null;
  if (hotspot) {
    const name = labelFor(state, hotspot);
    if (state.lookArmed) return `Look at ${name}`;
    if (item) return `Use ${item.name} on ${name}`;
    return name;
  }
  if (item && state.pointer && state.pointer.y < UI.inventoryTop) {
    return `Use ${item.name} on…`;
  }
  return "";
}
