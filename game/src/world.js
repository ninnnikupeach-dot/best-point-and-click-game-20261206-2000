/** Scenes, hotspots, items, ambience, and the spoken lines of the evening. */

import { makeRng } from "./random.js";

export const SCENES = {
  workshop: {
    id: "workshop",
    name: "The Workshop",
    walk: { x0: 96, y0: 352, x1: 878, y1: 452 },
  },
  shore: {
    id: "shore",
    name: "The Shore",
    walk: { x0: 70, y0: 360, x1: 900, y1: 456 },
  },
  lamp: {
    id: "lamp",
    name: "The Lamp Room",
    walk: { x0: 124, y0: 360, x1: 850, y1: 456 },
  },
};

export const HOTSPOTS = [
  { id: "shoreDoor", scene: "workshop", label: "Shore Door", x: 18, y: 210, w: 88, h: 200, walkTo: { x: 148, y: 412 } },
  { id: "window", scene: "workshop", label: "Window", x: 122, y: 62, w: 168, h: 118, walkTo: { x: 210, y: 400 } },
  { id: "radio", scene: "workshop", label: "Radio", x: 312, y: 176, w: 86, h: 64, walkTo: { x: 350, y: 408 } },
  { id: "cabinet", scene: "workshop", label: "Tool Cabinet", x: 430, y: 150, w: 126, h: 228, walkTo: { x: 492, y: 414 } },
  { id: "pesto", scene: "workshop", label: "Pesto", x: 588, y: 314, w: 100, h: 74, walkTo: { x: 640, y: 418 } },
  { id: "brassKey", scene: "workshop", label: "Brass Key", x: 736, y: 286, w: 54, h: 36, walkTo: { x: 760, y: 412 }, hideFlag: "keyTaken" },
  { id: "stairs", scene: "workshop", label: "Lamp-Room Door", x: 808, y: 128, w: 136, h: 250, walkTo: { x: 786, y: 406 } },
  { id: "oilCan", scene: "workshop", label: "Oil Can", x: 452, y: 246, w: 40, h: 50, walkTo: { x: 470, y: 414 }, requireFlag: "cabinetOpen", hideFlag: "oilTaken" },
  { id: "lensCloth", scene: "workshop", label: "Lens Cloth", x: 502, y: 254, w: 40, h: 34, walkTo: { x: 524, y: 414 }, requireFlag: "cabinetOpen", hideFlag: "clothTaken" },

  { id: "sea", scene: "shore", label: "Sea", x: 0, y: 168, w: 960, h: 96, walkTo: { x: 480, y: 400 } },
  { id: "lighthouseDoor", scene: "shore", label: "Workshop Door", x: 12, y: 196, w: 72, h: 188, walkTo: { x: 130, y: 416 } },
  { id: "rowboat", scene: "shore", label: "Rowboat", x: 96, y: 292, w: 176, h: 78, walkTo: { x: 200, y: 418 } },
  { id: "driftwood", scene: "shore", label: "Driftwood", x: 630, y: 338, w: 130, h: 48, walkTo: { x: 690, y: 424 } },
  { id: "gulls", scene: "shore", label: "Gulls", x: 470, y: 72, w: 130, h: 54, walkTo: { x: 520, y: 400 } },
  { id: "ship", scene: "shore", label: "Ship", x: 700, y: 118, w: 140, h: 56, walkTo: { x: 760, y: 404 } },
  { id: "crate", scene: "shore", label: "Crate", x: 392, y: 292, w: 132, h: 104, walkTo: { x: 460, y: 424 } },

  { id: "stormWindow", scene: "lamp", label: "Storm Window", x: 820, y: 72, w: 112, h: 150, walkTo: { x: 790, y: 408 } },
  { id: "stairsDown", scene: "lamp", label: "Stairs Down", x: 16, y: 176, w: 86, h: 210, walkTo: { x: 150, y: 418 } },
  { id: "greatLens", scene: "lamp", label: "Great Lens", x: 412, y: 58, w: 176, h: 168, walkTo: { x: 500, y: 410 } },
  { id: "clockwork", scene: "lamp", label: "Clockwork", x: 228, y: 214, w: 150, h: 140, walkTo: { x: 300, y: 422 } },
  { id: "greatLamp", scene: "lamp", label: "Great Lamp", x: 456, y: 232, w: 110, h: 100, walkTo: { x: 510, y: 424 } },
  { id: "crank", scene: "lamp", label: "Crank", x: 640, y: 228, w: 86, h: 110, walkTo: { x: 680, y: 422 } },
];

export const ITEMS = {
  brassKey: { id: "brassKey", name: "Brass Key" },
  oilCan: { id: "oilCan", name: "Oil Can" },
  lensCloth: { id: "lensCloth", name: "Lens Cloth" },
  brassCog: { id: "brassCog", name: "Brass Cog" },
};

export function labelFor(state, hotspot) {
  if (hotspot.id === "crate" && state.flags.cogLoose && !state.flags.cogTaken) return "Brass Cog";
  return hotspot.label;
}

export function visibleHotspots(state) {
  const list = [];
  for (const hotspot of HOTSPOTS) {
    if (hotspot.scene !== state.sceneId) continue;
    if (hotspot.requireFlag && !state.flags[hotspot.requireFlag]) continue;
    if (hotspot.hideFlag && state.flags[hotspot.hideFlag]) continue;
    list.push(hotspot);
  }
  return list;
}

export function findHotspot(id) {
  return HOTSPOTS.find((hotspot) => hotspot.id === id) || null;
}

export function pickHotspot(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const hotspot = list[i];
    if (x >= hotspot.x && y >= hotspot.y && x < hotspot.x + hotspot.w && y < hotspot.y + hotspot.h) {
      return hotspot;
    }
  }
  return null;
}

export function createAmbience(seed) {
  const rng = makeRng(seed ^ 0x51ed);
  const rain = [];
  for (let i = 0; i < 56; i += 1) {
    rain.push({
      x: rng.float(-30, 990),
      y: rng.float(0, 540),
      len: rng.float(10, 18),
      speed: rng.float(110, 180),
      drift: rng.float(16, 36),
    });
  }
  const gulls = [
    { x: 150, y: 78, phase: rng.float(0, 6.2), amp: 12 },
    { x: 214, y: 62, phase: rng.float(0, 6.2), amp: 16 },
    { x: 520, y: 88, phase: rng.float(0, 6.2), amp: 10 },
  ];
  const motes = [];
  for (let i = 0; i < 16; i += 1) {
    motes.push({
      x: rng.float(120, 820),
      y: rng.float(80, 340),
      phase: rng.float(0, 6.2),
      r: rng.float(0.7, 1.7),
    });
  }
  return { rain, gulls, motes };
}

export function advanceAmbience(ambience, dt, rng) {
  for (const drop of ambience.rain) {
    drop.y += drop.speed * dt;
    drop.x += drop.drift * dt;
    if (drop.y > 560) {
      drop.y = -16;
      drop.x = rng.float(-20, 980);
    }
    if (drop.x > 1020) drop.x = -20;
  }
}

export const LINES = {
  opening: "Wind practises Mina's name under the door. The great lamp is dark, and a ship at sea is trusting a light that is not there.",
  keyLook: "A brass key on the bench, bow like a tiny lantern. It has warmed itself, as if the wood were a pocket.",
  keyTake: "Mina takes the brass key. It weighs about as much as a door at the top of the stairs.",
  cabinetLook: "The tool cabinet. Its green paint is mostly a memory. The latch is a latch, not a lock.",
  cabinetOpen: "The latch lifts with a polite click. An oil can, and a lens cloth folded neat as a letter.",
  cabinetBoth: "The oil can and the lens cloth are still on the shelf, practising patience.",
  cabinetOil: "Only the oil can remains, heavy with its one job.",
  cabinetCloth: "Only the lens cloth remains, pale as a folded morning.",
  cabinetEmpty: "A bent nail and a button that is not hers. The useful things have gone to work.",
  oilLook: "A squat oil can, brass-spouted, still heavy. The label has worn down to the word LAMP.",
  oilTake: "Mina takes the oil can. It glugs once, a small approving sound.",
  clothLook: "A herringbone lens cloth, soft as bread. It has polished more glass than most people look through.",
  clothTake: "Mina takes the lens cloth and tucks it where her cuffs will not betray it.",
  catLook: "Pesto is asleep in the shape of a comma. One ear remains, heroically, on duty.",
  radioLook: "The workshop radio, walnut and brass. Its dial glows a tired amber. The keeper's channel is the one that matters.",
  windowLook: "Rain writes and rewrites the path. The evening is already the colour of a bruise.",
  windowAgain: "Mina clears a circle in the glass with her sleeve. The path is still there. So is the weather.",
  shoreDoorLook: "The door to the shore. Weather has planed it thin. Beyond it the blue is darker than agreed.",
  stairsLook: "The lamp-room door, up the worn stairs. The lock is a brass mouth, patient and shut.",
  stairsLocked: "The door holds. The keyhole is the size of a promise, and her hand is only a hand.",
  stairsUnlock: "The key turns as if it has been practising. The lock answers with one clear note.",
  shoreArrive: "Wind and copper light. A crate by the dock winks brass. Far out, a coaster counts her own heart in small lights.",
  lampArrive: "Cold brass, and a storm leaning on the panes. The great lens waits, enormous and unlit.",
  boatLook: "The rowboat knocks the dock on every third wave. A slow wooden clock. Not the way up tonight.",
  boatAgain: "Mina rests a hand on the gunwale. The boat has opinions about the sea, and she lets it keep them.",
  crateLook: "FRAGILE, says the stencil, which the coast has ignored. Something brass winks from a split in the slats.",
  crateLookLoose: "The cog sits loose in the oiled split, every tooth intact, ready to belong to a machine.",
  crateLookEmpty: "An empty split, dark and a little ashamed. The cog has gone where it was shaped to go.",
  crateStuck: "Two fingers on the cog, and it will not come. The wood has swollen like a fist. Oil along the split would change its mind.",
  crateOil: "A thread of oil into the split. The wood drinks, sighs, and lets the cog shift free enough to keep.",
  crateOilEmpty: "The crate has surrendered its brass. What remains is ordinary wood, and it can stay thirsty.",
  cogTake: "The brass cog comes free, warm from friction. It has the exact shape of a gap she has not seen yet.",
  driftLook: "Driftwood, silvered and stubborn, knotted with a bite of green net. It already survived the rocks.",
  driftAgain: "Mina turns it with her boot. No message. Some wood is allowed to be only wood.",
  gullLook: "Three gulls hold a committee on the bollard. The motion is for drama. The vote passes.",
  gullAgain: "One gull laughs in that way gulls have, which is mostly a complaint with good projection.",
  shipLook: "The coaster, small as a thumbnail and as easy to lose. She is still outside the rocks. Still is a short word.",
  shipAgain: "Her lights climb a swell and drop behind it. She is waiting to be shown which water is the safe water.",
  seaLook: "The sea is all shoulder tonight. Those thin lights are a ship whose crew believe, wrongly, that this headland is lit.",
  seaHint: "Somewhere behind Mina the lamp room is a dark promise. The channel will not light itself.",
  backDoorLook: "The lighthouse door, heavy and known. The workshop waits on the other side, warmer by one cat.",
  clockLook: "Gear speaks to gear like a family on good terms. One place is empty: a round dark gap, cog-shaped.",
  clockFit: "The borrowed cog sits among the others as if it had only stepped out for air. The circle is closed.",
  clockGap: "The machine will not imagine a cog. It has to be given one.",
  lensLook: "The Fresnel lens: a cathedral of rings, fogged with salt. A flame behind this would leave as a rumour.",
  lensClear: "The lens is clear. Each ring is ready to take a small fire and tell it to become a road.",
  lensNeed: "A sleeve would only move the salt around. The cloth is the instrument that knows glass.",
  lampLook: "The great lamp, reservoir dry, wick patient. Light, it turns out, is partly a liquid errand.",
  lampFull: "Oil holds a gold line in the glass. The wick is dark and ready, which is not the same as lit.",
  lampNeed: "Encouragement will not burn. The lamp is thirsty, and the oil can knows the way.",
  lampFuller: "The reservoir is already full. More oil would be enthusiasm, and enthusiasm spills.",
  crankLook: "A plain iron question. It turns the whole evening if the evening is ready, and otherwise it resists.",
  crankReady: "Cog seated, oil in the well, lens told to be glass. Take the crank in a bare hand and turn.",
  slitReady: "The channel is still dark, and the lamp is finally ready. The crank is the last word between that ship and the rocks.",
  slitLook: "Through the slit the channel is a dark muscle. The coaster has not turned. She is waiting to be shown how.",
  slitAgain: "Mina watches one light climb and one light fall. Somewhere in between is a hull, and people, and a hope.",
  downLook: "Stairs back to the workshop. Pesto is down there, auditing the whole idea of urgency.",
  floorWorkshop: "Boards scuffed pale by keepers who paced on nights with this same weather.",
  floorShore: "Wet sand takes a polite hold of her boots and then, generously, lets go.",
  floorLamp: "Circular stone, worn by a long quiet argument of feet.",
  light1: "The crank comes round. The clockwork offers the wick to a flame, and the rings make that flame a white road.",
  light2: "Out on the water the coaster's lights hesitate, then lean. She puts her bow toward the safe channel.",
  light3: "Mina lays a palm on the warm brass. The storm may come. The lamp is lit.",
  endLead: "The beam lies on the water. The coaster has turned for the safe channel, and the rocks go hungry tonight.",
  endClose: "Below, Pesto will edit his nap to include the light. On the path, the keeper can already see home.",
  itemLook: {
    brassKey: "The lamp-room key. Its teeth are a short staircase. It opens that door, and very little else.",
    oilCan: "Lamp oil, thick and honest. It feeds a flame, and it talks swollen wood into letting go.",
    lensCloth: "Soft enough for the great glass, and far too proud for ordinary dust.",
    brassCog: "Every tooth accounted for. Somewhere above, a gap is holding exactly this shape.",
  },
  cat: {
    open: "One gold eye. \"You have the footsteps of someone about to ask a favour. I take fish, silence, or a better plan.\"",
    again: "Pesto does not sit up. \"You are still here. The storm is still here. One of you should reconsider.\"",
    ask: "The lamp is dark, Pesto. There is a ship.",
    seesCog: "His eye flicks to the cog. \"So the crate lost. Good. Upstairs is the only mouth that should hold that.\"",
    lamp: [
      { speaker: "Pesto", text: "Lamps stay dark until a person makes them otherwise. That is the whole job, minus biscuits." },
      { speaker: "Mina", text: "The keeper is out on the path." },
      { speaker: "Pesto", text: "Then the path has him, and you have the stairs. The radio already recited your list, with less fur." },
    ],
    cog: [
      { speaker: "Pesto", text: "A shore crate has been chewing a brass cog since Tuesday. Kindness will not get it back." },
      { speaker: "Mina", text: "What will?" },
      { speaker: "Pesto", text: "Oil. Everything stuck on this rock yields to oil. On Tuesdays that includes me. Do not tell the crate." },
    ],
    ear: [
      { speaker: "Pesto", text: "Mm. The ear accepts your terms." },
      { speaker: "Narration", text: "The on-duty ear, scratched, starts a purr like a small engine forgiving its mechanic." },
      { speaker: "Pesto", text: "Cabinet: oil and clean cloth. Bench: the key. Shore: a cog in the wrong mouth. Storm: a ship still choosing." },
    ],
  },
  radio: {
    hail: "Workshop to keeper. The wind is trying the shutters. Are you in it, or above it?",
    answer: "In it, Mina. The headland path is mostly water. Do not wait for me.",
    ship: "A coaster is in the south channel. A dark Fresnel, and she finds the rocks before the harbour.",
    prompt: "Then tell me the list, and I will finish it before the weather does.",
    needs: [
      { speaker: "Keeper", text: "Oil in the reservoir. The lens wiped with a cloth, not a sleeve. And the clockwork is short a cog." },
      { speaker: "Mina", text: "Cogs do not usually leave." },
      { speaker: "Keeper", text: "This one did, as far as the shore. A crate has it. Crates here are thieves. Oil loosens their grip." },
    ],
    locked: [
      { speaker: "Keeper", text: "Brass key, on the bench beside the twine. I believe in horizontal surfaces. The lock speaks only brass." },
      { speaker: "Mina", text: "I will introduce them." },
      { speaker: "Keeper", text: "When you are up there: fire, clear glass, and a machine that can turn. All three. Not two." },
    ],
    squint: [
      { speaker: "Keeper", text: "Small and unwise is how most evenings begin. Give her a path. The rocks are patient, and I dislike it." },
      { speaker: "Mina", text: "The lamp room, then." },
      { speaker: "Keeper", text: "Lamp room, oil, glass, and the cog I heard a crate fall in love with. I did not care for the sound." },
    ],
    list: "The list, for your ear: key on the bench, oil and cloth in the cabinet, cog in a shore crate. Fit, fill, polish, crank.",
    aye: "Key, oil, cloth, cog. Stay as dry as the path allows, keeper.",
    keeperSign: "I will stay something. Light the lamp, apprentice.",
  },
  refuse: {
    "brassKey:pesto": "Pesto is not a door. He would like this written down.",
    "oilCan:pesto": "His fur is already arranged. The oil can is a personal remark.",
    "lensCloth:pesto": "One dignified wipe. He bites the cloth gently, and Mina retrieves all of it.",
    "brassCog:pesto": "He bats the cog, considers engineering, and declines the profession.",
    "brassKey:crate": "No lock on the crate, only swollen wood. Oil is the pry. A key is the wrong argument.",
    "lensCloth:crate": "Linen will not move that wood. If the cog is loose, a bare hand is the whole trick. If not, try oil.",
    "brassCog:crate": "One cog in that crate was already too many. She does not donate another.",
    "oilCan:greatLens": "Oil on the lens would be a famous smear. The cloth is the one that knows glass.",
    "brassKey:greatLens": "A key is a poor polisher, and the lens has done nothing to deserve it.",
    "brassCog:greatLens": "The lens has no vacancy for teeth. The clockwork does.",
    "lensCloth:greatLamp": "The reservoir is not dusty. It is empty. Cloth has no opinion about thirst.",
    "brassKey:greatLamp": "The lamp is not locked. It is thirsty. Different complaint.",
    "brassCog:greatLamp": "A cog in the oil well would be a very modern mistake.",
    "oilCan:clockwork": "The gears are not dry. They are incomplete. Oil would only make a shiny absence.",
    "brassKey:clockwork": "The gap wants teeth, not a bow and a little shaft.",
    "lensCloth:clockwork": "No smudge ever stopped this machine. A missing cog did.",
    "brassKey:crank": "The crank is not locked. Set the key aside and turn it with a bare hand.",
    "oilCan:crank": "Oil on the handle would only make the turn slippery. A bare hand is enough.",
    "lensCloth:crank": "Dusting the crank changes nothing. Put the cloth aside and take the handle.",
    "brassCog:crank": "The cog belongs in the gap, not on the handle. The crank wants a bare hand.",
    "brassKey:cabinet": "The cabinet was never locked. It was only closed, which is gentler.",
    "oilCan:radio": "The radio runs on the keeper's voice, not on lamp oil.",
    "brassKey:radio": "No keyhole. A dial, already tuned to the correct worry.",
    "brassKey:stairs": "",
    "oilCan:stairs": "The lock is not dry. It is particular. It wants the brass key.",
    "lensCloth:stairs": "She could polish the lock until it gleamed and it would still want the key.",
    "brassCog:stairs": "A cog is a key only in philosophy. This lock is not philosophical.",
    "brassKey:sea": "The sea does not take keys. It has enough of other people's plans.",
    "oilCan:sea": "A spoonful of oil on that water would be a very small apology. She keeps it.",
    "brassCog:sea": "Throwing the cog in would make a story. A bad one.",
    "lensCloth:sea": "The sea does its own slow polishing and does not want help.",
    "brassKey:ship": "Too far to lock or unlock. What she needs is a beam.",
    "oilCan:ship": "The ship is not the thing that is stuck.",
    "brassKey:brassKey": "The key is already a tool. It does not need a second tool to be itself.",
    "oilCan:brassKey": "It is not rusty. It is merely still on the bench.",
  },
  refuseGeneric: [
    "Mina turns it over once. The evening declines to rearrange itself.",
    "A fine idea for a different object. She lets this one go.",
    "Nothing about this wants that. She trusts the feeling.",
    "She could insist. The thing would only become more itself.",
    "The pairing does no work. She saves her effort for the storm.",
    "Politely, and with no hard feelings, the world says no.",
  ],
};
