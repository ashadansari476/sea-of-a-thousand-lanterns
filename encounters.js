import { ISLANDS_DATA } from "./data/worldData.js";
import { applyEffects, calculateWorldCorruption } from "./engine.js";
import { SFX } from "./audio.js";

export const SEA_ENCOUNTERS = [
  {
    id: "council_patrol",
    name: "Council Customs Sloop",
    palette: { tunic: "#991b1b", hair: "#1e293b", trim: "#fde047" },
    hp: 80,
    log: "A Gilded Council patrol ship cuts across your bow! 'Halt for Sea Tax inspection!'",
    moves: [
      { name: "OUTMANEUVER WIND", skill: "Seamanship", power: 40 },
      { name: "FLASH FORGED PERMIT", skill: "Stealth", power: 35 },
      { name: "BOARD & DISARM", skill: "Combat", power: 45 },
      { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
    ],
    reward: { coins: 25, skill: "Seamanship", msg: "Escaped the Council patrol and salvaged 25c in contraband crates!" },
  },
  {
    id: "black_tide_scout",
    name: "Black Tide Corsair",
    palette: { tunic: "#7f1d1d", hair: "#dc2626", trim: "#fbbf24" },
    hp: 85,
    log: "Red Ines Calloway's scouts hail your sloop! 'Pay the Black Tide toll or prove your mettle!'",
    moves: [
      { name: "PARLEY WITH HONOR", skill: "Negotiation", power: 42 },
      { name: "HOLD STEADY COURSE", skill: "Leadership", power: 38 },
      { name: "WARNING CANNON SHOT", skill: "Combat", power: 44 },
      { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
    ],
    reward: { coins: 30, skill: "Negotiation", msg: "The Black Tide salutes your nerve and shares 30c in salvaged coin!" },
  },
  {
    id: "archive_spy",
    name: "Frostveil Shadow Agent",
    palette: { tunic: "#1e3a8a", hair: "#cbd5e1", trim: "#38bdf8" },
    hp: 75,
    log: "One of High Inspector Varga's shadow agents ambushes you at the harbor fogline!",
    moves: [
      { name: "COUNTER-INTERROGATE", skill: "Charm", power: 40 },
      { name: "VANISH INTO FOG", skill: "Stealth", power: 45 },
      { name: "CITE ACCORD LAW", skill: "Business", power: 38 },
      { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
    ],
    reward: { coins: 20, skill: "Stealth", msg: "You shook Varga's spy and lifted 20c plus cipher notes!" },
  },
];

export function triggerMidpointTwistCutscene(game) {
  const inf = game.state.relationships[game.state.informantId];
  if (!inf || game.state.quests.flags.midpointCutsceneShown) return false;
  game.state.quests.flags.midpointCutsceneShown = true;
  game.alertExclamation = { x: game.hero.x, y: game.hero.y - 34, timer: 55 };
  SFX.playTone(660, 0.14, "square", 0.07);

  game.openDialogue(
    "MIDPOINT TWIST — THE INFORMANT!",
    `An intercepted Watch Ledger dispatch reveals ${inf.name} has been leaking your routes—coerced by a ${inf.familyDebtInLedger}c family debt! What is your choice?`,
    { tunic: "#4338ca", trim: "#f43f5e" },
    [
      "Forgive & Clear Debt (+8 Harmony)",
      "Turn Into Double Agent (-15 Heat)",
      "Expose Publicly (Harsh Justice)",
    ],
    (idx) => {
      if (idx === 0) {
        inf.trust = 80;
        applyEffects(game.state, { harmony: 8 });
        game.openDialogue(inf.name, "Thank you... I will never betray the Lantern Accord again.", { tunic: "#15803d" }, null, null, "happy");
      } else if (idx === 1) {
        applyEffects(game.state, { heat: -15 });
        game.openDialogue(inf.name, "Understood. I will feed High Inspector Varga false fleet routes.", { tunic: "#4338ca" });
      } else {
        inf.status = "Estranged";
        inf.trust = 5;
        applyEffects(game.state, { heat: -5 });
        game.openDialogue(inf.name, "So be it... I'll pack my bags tonight.", { tunic: "#475569" }, null, null, "angry");
      }
    },
    "angry"
  );
  return true;
}

export function triggerSkyglassAssemblyCutscene(game) {
  const pages = Object.values(game.state.islands).filter(i => i.trueLedgerPageFound).length;
  game.alertExclamation = { x: game.hero.x, y: game.hero.y - 34, timer: 55 };
  SFX.playChime();

  game.openDialogue(
    "Lord Chancellor Aurelian Vask",
    `The Throne Assembly convenes on Skyglass Isle! You hold ${pages}/8 True Ledger pages. How do you end the Gilded Council's reign?`,
    { tunic: "#854d0e", hair: "#f8fafc", trim: "#fde047" },
    [
      pages >= 8 ? "[LANTERN ENDING] Fill 8th Seat & Renew Accord" : "[ELECTION] Call Archipelago-Wide Charter Vote",
      pages >= 6 ? "[OPEN TRIAL] Convict Vask with True Ledger" : "[NEGOTIATED] Broker Amnesty with Varga",
      "[SIEGE] Break Blockade with Allied Fleets",
    ],
    (idx) => {
      let ending = "ELECTION";
      if (idx === 0) ending = pages >= 8 ? "LANTERN" : "ELECTION";
      if (idx === 1) ending = pages >= 6 ? "OPEN_TRIAL" : "NEGOTIATED";
      if (idx === 2) ending = "SIEGE";

      game.state.finalStandResult = ending;
      game.state.endingReached = ending;
      game.state.nationalReforms.debtAmnesty = true;
      game.state.nationalReforms.openCourts = true;
      game.state.nationalReforms.fairSeaTax = true;
      game.state.nationalReforms.freePress = true;
      game.state.islands.skyglass_isle.officialRemoved = true;
      game.state.islands.skyglass_isle.systemicReformDone = true;
      game.state.islands.skyglass_isle.liberated = true;
      const corr = calculateWorldCorruption(game.state);

      SFX.playChime();
      game.openDialogue(
        `EPILOGUE — ${ending} ENDING!`,
        `Lord Chancellor Vask falls! Final World Corruption: ${corr}% | Interfaith Harmony: ${game.state.worldStats.interfaithHarmony}%. Eight lanterns shine across a free sea!`,
        { tunic: "#15803d", trim: "#fde047" },
        null,
        null,
        "happy"
      );
    },
    "angry"
  );
}
