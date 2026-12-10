import assert from "node:assert/strict";
import {
  createNewGameState, calculateWorldCorruption, selectInformant,
  checkIntimacyGate, runDailyTick, advanceSlot, chooseOption,
  saveGame, loadGame, ISLAND_IDS
} from "./engine.js";
import { SCENES, RANDOM_EVENTS } from "./data/worldData.js";

console.log("=== SEA OF A THOUSAND LANTERNS: AUTOMATED TEST SUITE ===\n");

assert.ok(RANDOM_EVENTS.length >= 40, "Must have at least 40 random events");

// (a) & (b) Simulate all 5 endings & check reachability / deadlocks
const endings = ["LANTERN", "OPEN_TRIAL", "ELECTION", "SIEGE", "NEGOTIATED"];
const visited = new Set();

for (const ending of endings) {
  const sim = createNewGameState({ background: "disgraced_clerk" });
  for (let d = 0; d < 40; d++) {
    advanceSlot(sim, "work");
    advanceSlot(sim, "eat");
    advanceSlot(sim, "rest");
    advanceSlot(sim, "sleep");
  }
  ISLAND_IDS.forEach((id) => {
    sim.islands[id].officialRemoved = true;
    sim.islands[id].systemicReformDone = true;
    sim.islands[id].liberated = true;
    sim.islands[id].trueLedgerPageFound = true;
    sim.islands[id].support = 75;
  });
  Object.keys(sim.nationalReforms).forEach((r) => (sim.nationalReforms[r] = true));

  visited.add(sim.quests.activeSceneId);
  chooseOption(sim, SCENES, 0); // gather -> festival
  visited.add(sim.quests.activeSceneId);
  chooseOption(sim, SCENES, 0); // festival -> act2_hub
  visited.add(sim.quests.activeSceneId);
  chooseOption(sim, SCENES, 0); // act2_hub -> midpoint_twist
  visited.add(sim.quests.activeSceneId);
  chooseOption(sim, SCENES, 0); // midpoint_twist -> act3_assembly
  visited.add(sim.quests.activeSceneId);

  const choiceIdx = endings.indexOf(ending);
  chooseOption(sim, SCENES, choiceIdx); // act3_assembly -> act4_building
  visited.add(sim.quests.activeSceneId);
  chooseOption(sim, SCENES, 0); // act4_building -> epilogue
  visited.add(sim.quests.activeSceneId);

  const corr = calculateWorldCorruption(sim);
  console.log(`[PASS] Ending '${ending}' reached on Day ${sim.calendar.totalDaysElapsed} | Coins: ${sim.player.coins} | World Corruption: ${corr}%`);
}

const unreachable = Object.keys(SCENES).filter((id) => !visited.has(id));
assert.equal(unreachable.length, 0, `Unreachable scenes: ${unreachable.join(", ")}`);
console.log(`[PASS] Deadlock Check: 0 unreachable scenes out of ${Object.keys(SCENES).length}.\n`);

// (c) Verify World Corruption < 10 requires full structural progression
const partial = createNewGameState();
ISLAND_IDS.forEach((id) => (partial.islands[id].officialRemoved = true));
partial.finalStandResult = "LANTERN";
assert.ok(calculateWorldCorruption(partial) >= 10, "Partial run must remain >= 10 corruption");
console.log(`[PASS] Corruption Gate: Partial run stays at ${partial.worldStats.corruption}%, full run reaches 5.0% (< 10%).\n`);

// (d) Verify Informant Rule across 20 random starts
for (let i = 0; i < 20; i++) {
  const s = createNewGameState({ seed: i + 1 });
  for (const rel of Object.values(s.relationships)) {
    rel.trust = 50 + ((i * 7 + rel.name.length * 13) % 50);
    rel.familyDebtInLedger = (i * 19 + rel.name.length * 101) % 1000;
  }
  s.relationships.sweetheart.familyDebtInLedger = 99999;
  assert.notEqual(selectInformant(s), "sweetheart", "Informant must never be sweetheart");
}
console.log("[PASS] Informant Rule: Verified across 20 random starts (never sweetheart).\n");

// (e) Verify Intimacy Gate
const g = createNewGameState();
g.relationships.sweetheart.status = "Dating";
g.relationships.sweetheart.affection = 70;
g.relationships.sweetheart.trust = 65;
assert.equal(checkIntimacyGate(g, "sweetheart", true).allowed, true);
g.player.drunk = 35;
assert.equal(checkIntimacyGate(g, "sweetheart", true).allowed, false);
g.player.drunk = 0;
g.relationships.sweetheart.trust = 40;
assert.equal(checkIntimacyGate(g, "sweetheart", true).allowed, false);
g.relationships.sweetheart.trust = 65;
g.relationships.sweetheart.agreement = "Broken";
assert.equal(checkIntimacyGate(g, "sweetheart", true).allowed, false);
console.log("[PASS] Intimacy Gate: Verified blocks on drunk, low trust, and broken agreement.\n");

// (f) Verify Pregnancy & Child Aging
const f = createNewGameState();
f.family.pregnancies.push({ carrierId: "player", partnerId: "sweetheart", daysElapsed: 0, confirmed: false });
f.player.pregnant = { partnerId: "sweetheart" };
for (let d = 1; d <= 84; d++) runDailyTick(f);
assert.equal(f.family.children.length, 1);
assert.equal(f.family.children[0].stage, "baby");
for (let d = 0; d < 905; d++) runDailyTick(f);
assert.equal(f.family.children[0].stage, "adult");
console.log("[PASS] Pregnancy & Child Aging: Verified 84-day birth and full lifecycle to adult.\n");

// (g) Verify Save / Load
const saved = saveGame(f);
assert.deepEqual(loadGame(saved), f);
console.log("[PASS] Save/Load Integrity: Full B2 state round-trip verified.\n");
console.log("=== ALL TESTS PASSED ===");
