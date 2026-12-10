import { CONFIG } from "./config.js";

export const ISLAND_IDS = [
  "lantern_quay", "saffron_reach", "ember_shoals", "pearlwater",
  "verdant_crown", "galehaven", "frostveil", "skyglass_isle",
];

export function createNewGameState(options = {}) {
  const {
    name = "Rowan",
    gender = "nonbinary",
    faith = "Lantern-folk",
    background = "disgraced_clerk",
    seed = Date.now(),
  } = options;

  const skills = {};
  for (const s of CONFIG.skills.list) skills[s] = CONFIG.skills.startingBase;

  const bgMap = {
    dock_orphan: ["Stealth", "Seamanship"],
    runaway_noble: ["Charm", "Negotiation"],
    ex_soldier: ["Combat", "Leadership"],
    traveling_cook: ["Cooking", "Charm"],
    disgraced_clerk: ["Business", "Negotiation"],
    shipwreck_survivor: ["Seamanship", "Crafting"],
  };
  for (const s of bgMap[background] || ["Negotiation", "Stealth"]) {
    skills[s] += CONFIG.skills.backgroundBonus;
  }

  const islands = {};
  ISLAND_IDS.forEach((id, idx) => {
    islands[id] = {
      id,
      support: id === "lantern_quay" ? 22 : 14 + (idx % 6),
      heat: id === "lantern_quay" ? 10 : 0,
      officialRemoved: false,
      systemicReformDone: false,
      liberated: false,
      trueLedgerPageFound: false,
    };
  });

  const relationships = {
    sweetheart: {
      id: "sweetheart", name: "Talia", role: "sweetheart",
      affection: 55, trust: 60, jealousy: 0, comfortWithSharing: "conditional",
      intimacyComfortMet: true, wantsChildren: true, agreement: "Unaware",
      status: "Crush", familyDebtInLedger: 9999, daysSinceSeen: 0,
    },
    best_friend_1: {
      id: "best_friend_1", name: "Bram", role: "best_friend",
      affection: 45, trust: 55, jealousy: 0, comfortWithSharing: "open",
      intimacyComfortMet: false, wantsChildren: true, agreement: "Unaware",
      status: "Friend", familyDebtInLedger: 420, daysSinceSeen: 0,
    },
    best_friend_2: {
      id: "best_friend_2", name: "Nadia", role: "best_friend",
      affection: 45, trust: 58, jealousy: 0, comfortWithSharing: "open",
      intimacyComfortMet: false, wantsChildren: false, agreement: "Unaware",
      status: "Friend", familyDebtInLedger: 850, daysSinceSeen: 0,
    },
    mentor: {
      id: "mentor", name: "Master Idris", role: "mentor",
      affection: 35, trust: 62, jealousy: 0, comfortWithSharing: "exclusive",
      intimacyComfortMet: false, wantsChildren: false, agreement: "Unaware",
      status: "Friend", familyDebtInLedger: 600, daysSinceSeen: 0,
    },
    stranger: {
      id: "stranger", name: "Vesper", role: "stranger",
      affection: 25, trust: 50, jealousy: 0, comfortWithSharing: "conditional",
      intimacyComfortMet: true, wantsChildren: true, agreement: "Unaware",
      status: "Friend", familyDebtInLedger: 300, daysSinceSeen: 0,
    },
    rival: {
      id: "rival", name: "Cassian", role: "rival",
      affection: 10, trust: 20, jealousy: 0, comfortWithSharing: "exclusive",
      intimacyComfortMet: false, wantsChildren: true, agreement: "Unaware",
      status: "Rival", familyDebtInLedger: 150, daysSinceSeen: 0,
    },
  };

  const faiths = ["Muslim", "Hindu", "Christian", "Sikh", "Buddhist", "Jewish", "Parsi", "Lantern-folk"];
  const faithRespect = {};
  faiths.forEach((f) => (faithRespect[f] = f === faith ? 65 : 50));

  return {
    version: CONFIG.version,
    seed,
    act: 1,
    player: {
      name, gender, faith, background,
      currentIsland: "lantern_quay",
      coins: CONFIG.economy.startingCoins,
      drunk: 0,
      pregnant: null,
      skills,
      needs: { energy: 85, hunger: 80, hygiene: 85, fun: 70, social: 75 },
      inventory: ["Rented Cot Key", "Faded Accord Pamphlet"],
    },
    calendar: { day: 1, month: 1, year: 1, slotIndex: 0, totalDaysElapsed: 1 },
    home: { type: "rented_cot", dailyRent: CONFIG.economy.dailyRentCot, sleepBonus: 0 },
    relationships,
    secretsLedger: [],
    rumors: [],
    evidence: [],
    quests: {
      activeSceneId: "act1_beat1_wake",
      completedScenes: [],
      delayedEffects: [],
      flags: {},
    },
    islands,
    nationalReforms: { debtAmnesty: false, openCourts: false, fairSeaTax: false, freePress: false },
    finalStandResult: null,
    factions: {
      blackTide: 40, quietLedger: 50,
      lanternKeepersModerate: 50, lanternKeepersMilitant: 40, merchantGuild: 45,
    },
    faithRespect,
    worldStats: {
      corruption: CONFIG.world.startingCorruption,
      heat: CONFIG.world.heat.start,
      interfaithHarmony: 55,
    },
    family: { pregnancies: [], children: [] },
    company: null,
    informantId: null,
    endingReached: null,
  };
}

export function calculateWorldCorruption(state) {
  let reduction = 0;
  for (const id of ISLAND_IDS) {
    const isl = state.islands[id];
    if (!isl) continue;
    if (isl.officialRemoved) reduction += CONFIG.world.islandMaxReduction * CONFIG.world.officialRemovalWeight;
    if (isl.systemicReformDone) reduction += CONFIG.world.islandMaxReduction * CONFIG.world.systemicReformWeight;
  }
  for (const [reformKey, pts] of Object.entries(CONFIG.world.nationalReforms)) {
    if (state.nationalReforms[reformKey]) reduction += pts;
  }
  if (state.finalStandResult && CONFIG.world.finalStandReduction[state.finalStandResult]) {
    reduction += CONFIG.world.finalStandReduction[state.finalStandResult];
  }
  const finalCorruption = Math.max(0, Number((CONFIG.world.startingCorruption - reduction).toFixed(2)));
  state.worldStats.corruption = finalCorruption;
  return finalCorruption;
}

export function selectInformant(state) {
  if (state.informantId) return state.informantId;
  const eligibleRoles = new Set(["best_friend", "mentor", "stranger", "romance"]);
  const candidates = Object.values(state.relationships).filter(
    (rel) =>
      rel.role !== "sweetheart" &&
      eligibleRoles.has(rel.role) &&
      rel.trust >= 50 &&
      rel.familyDebtInLedger > 0
  );
  if (candidates.length === 0) {
    state.informantId = "stranger";
    return "stranger";
  }
  candidates.sort((a, b) => b.familyDebtInLedger - a.familyDebtInLedger);
  state.informantId = candidates[0].id;
  return state.informantId;
}

export function checkIntimacyGate(state, partnerId, partnerConsents = true) {
  const rel = state.relationships[partnerId];
  if (!rel) return { allowed: false, reason: "Character not found" };
  if (rel.status !== "Dating" && rel.status !== "Committed") {
    return { allowed: false, reason: "Status must be Dating or Committed" };
  }
  if (rel.affection < CONFIG.relationships.intimacyGate.minAffection) {
    return { allowed: false, reason: "Affection below 60" };
  }
  if (rel.trust < CONFIG.relationships.intimacyGate.minTrust) {
    return { allowed: false, reason: "Trust below 50" };
  }
  if (!rel.intimacyComfortMet) return { allowed: false, reason: "Comfort level not met" };
  if (state.player.drunk > CONFIG.relationships.intimacyGate.maxDrunk) {
    return { allowed: false, reason: "Player is intoxicated (Drunk >= 30)" };
  }
  if (rel.agreement === "Broken") return { allowed: false, reason: "Agreement is Broken" };
  if (!partnerConsents) return { allowed: false, reason: "Partner declined" };
  return { allowed: true, reason: "All intimacy gates passed" };
}

export function advanceSlot(state, activity = "rest") {
  const hours = CONFIG.time.hoursPerSlot;
  const p = state.player;
  const mult = p.pregnant ? CONFIG.needs.pregnantEnergyDrainMultiplier : 1.0;

  p.needs.hunger = Math.max(0, p.needs.hunger - CONFIG.needs.hourlyDecay.hunger * hours);
  p.needs.hygiene = Math.max(0, p.needs.hygiene - CONFIG.needs.hourlyDecay.hygiene * hours);
  p.needs.fun = Math.max(0, p.needs.fun - CONFIG.needs.hourlyDecay.fun * hours);
  p.needs.social = Math.max(0, p.needs.social - CONFIG.needs.hourlyDecay.social * hours);

  if (activity === "sleep") {
    p.needs.energy = Math.min(100, p.needs.energy + (CONFIG.needs.sleepEnergyPerHour + state.home.sleepBonus) * hours);
  } else if (activity === "work") {
    p.needs.energy = Math.max(0, p.needs.energy - CONFIG.needs.shiftEnergyCost * mult);
    p.coins += Math.round((CONFIG.economy.shiftPayMin + CONFIG.economy.shiftPayMax) / 2);
  } else if (activity === "eat") {
    if (p.coins >= CONFIG.economy.mealCost) {
      p.coins -= CONFIG.economy.mealCost;
      p.needs.hunger = Math.min(100, p.needs.hunger + 45);
    }
    p.needs.energy = Math.max(0, p.needs.energy - CONFIG.needs.hourlyDecay.energy * hours * mult);
  } else {
    p.needs.energy = Math.max(0, p.needs.energy - CONFIG.needs.hourlyDecay.energy * hours * mult);
  }

  if (p.needs.energy <= 0) {
    p.needs.energy = 40;
    p.coins = Math.max(0, p.coins - 10);
    state.quests.flags.lastCollapseDay = state.calendar.totalDaysElapsed;
  }

  state.calendar.slotIndex += 1;
  if (state.calendar.slotIndex >= CONFIG.time.slotsPerDay.length) {
    state.calendar.slotIndex = 0;
    runDailyTick(state);
  }
}

export function runDailyTick(state) {
  state.calendar.totalDaysElapsed += 1;
  state.calendar.day += 1;
  if (state.calendar.day > CONFIG.time.daysPerMonth) {
    state.calendar.day = 1;
    state.calendar.month += 1;
    if (state.calendar.month > CONFIG.time.monthsPerYear) {
      state.calendar.month = 1;
      state.calendar.year += 1;
    }
  }

  state.player.coins = Math.max(0, state.player.coins - state.home.dailyRent + (state.company ? state.company.dailyProfit : 0));
  state.player.drunk = Math.max(0, state.player.drunk - 20);
  state.worldStats.heat = Math.max(0, state.worldStats.heat - CONFIG.world.heat.dailyDecay);

  const due = state.quests.delayedEffects.filter((d) => d.triggerDay <= state.calendar.totalDaysElapsed);
  state.quests.delayedEffects = state.quests.delayedEffects.filter((d) => d.triggerDay > state.calendar.totalDaysElapsed);
  for (const item of due) applyEffects(state, item.effects);

  for (const rel of Object.values(state.relationships)) {
    rel.daysSinceSeen += 1;
    if (rel.daysSinceSeen > CONFIG.relationships.neglectDaysThreshold) {
      rel.affection = Math.max(10, rel.affection - CONFIG.relationships.neglectDailyAffectionLoss);
    }
    if (rel.agreement === "Agreed" && rel.jealousy > 0) rel.jealousy = Math.max(0, rel.jealousy - 1);
  }

  for (const secret of state.secretsLedger) {
    if (secret.leaked) continue;
    const stealthMitigation = Math.floor(state.player.skills.Stealth / 10);
    const delta =
      secret.witnesses * CONFIG.secrets.witnessDailyRisk +
      (secret.evidence ? CONFIG.secrets.evidenceDailyRisk : 0) -
      stealthMitigation;
    secret.spreadRisk = Math.min(100, Math.max(0, secret.spreadRisk + delta));
    if (secret.spreadRisk >= CONFIG.secrets.discoveryThreshold) {
      secret.leaked = true;
      state.worldStats.heat = Math.min(100, state.worldStats.heat + CONFIG.world.heat.gains.secretLeaked);
    }
  }

  const remainingPregnancies = [];
  for (const preg of state.family.pregnancies) {
    preg.daysElapsed += 1;
    if (preg.daysElapsed >= CONFIG.family.confirmationDay) preg.confirmed = true;
    if (preg.daysElapsed >= CONFIG.family.gestationDays) {
      if (state.family.children.length < CONFIG.family.maxActiveChildren) {
        state.family.children.push({
          id: `child_${state.family.children.length + 1}`,
          name: `Child ${state.family.children.length + 1}`,
          ageDays: 0,
          stage: "baby",
          traits: { Kindness: 10, Curiosity: 10, Courage: 10, Faith: 10, Skill: 10 },
        });
      }
      if (preg.carrierId === "player") state.player.pregnant = null;
    } else {
      remainingPregnancies.push(preg);
    }
  }
  state.family.pregnancies = remainingPregnancies;

  for (const child of state.family.children) {
    child.ageDays += 1;
    if (child.ageDays > CONFIG.family.childStages.teenMax) child.stage = "adult";
    else if (child.ageDays > CONFIG.family.childStages.childMax) child.stage = "teen";
    else if (child.ageDays > CONFIG.family.childStages.toddlerMax) child.stage = "child";
    else if (child.ageDays > CONFIG.family.childStages.babyMax) child.stage = "toddler";
  }

  calculateWorldCorruption(state);
}

export function evaluateCondition(state, cond) {
  if (!cond) return true;
  if (cond.flag && !state.quests.flags[cond.flag]) return false;
  if (cond.notFlag && state.quests.flags[cond.notFlag]) return false;
  if (cond.minSkill) {
    const [skill, val] = Object.entries(cond.minSkill)[0];
    if ((state.player.skills[skill] || 0) < val) return false;
  }
  if (cond.minCoins && state.player.coins < cond.minCoins) return false;
  if (cond.minPages) {
    const pages = Object.values(state.islands).filter((i) => i.trueLedgerPageFound).length;
    if (pages < cond.minPages) return false;
  }
  if (cond.minLiberated) {
    const lib = Object.values(state.islands).filter((i) => i.liberated).length;
    if (lib < cond.minLiberated) return false;
  }
  if (cond.maxCorruption !== undefined && state.worldStats.corruption >= cond.maxCorruption) return false;
  return true;
}

export function applyEffects(state, effects = {}) {
  if (effects.coins) state.player.coins = Math.max(0, state.player.coins + effects.coins);
  if (effects.heat) state.worldStats.heat = Math.min(100, Math.max(0, state.worldStats.heat + effects.heat));
  if (effects.harmony) {
    state.worldStats.interfaithHarmony = Math.min(100, Math.max(0, state.worldStats.interfaithHarmony + effects.harmony));
  }
  if (effects.setFlag) {
    for (const [k, v] of Object.entries(effects.setFlag)) state.quests.flags[k] = v;
  }
  if (effects.skillUp) {
    for (const [skill, pts] of Object.entries(effects.skillUp)) {
      state.player.skills[skill] = Math.min(100, (state.player.skills[skill] || 0) + pts);
    }
  }
  if (effects.island) {
    const { id, support = 0, officialRemoved, systemicReformDone, trueLedgerPageFound } = effects.island;
    const isl = state.islands[id];
    if (isl) {
      isl.support = Math.min(100, Math.max(0, isl.support + support));
      if (officialRemoved !== undefined) isl.officialRemoved = officialRemoved;
      if (systemicReformDone !== undefined) isl.systemicReformDone = systemicReformDone;
      if (trueLedgerPageFound !== undefined) isl.trueLedgerPageFound = trueLedgerPageFound;
      isl.liberated = isl.officialRemoved && isl.systemicReformDone;
    }
  }
  if (effects.nationalReform) state.nationalReforms[effects.nationalReform] = true;
  if (effects.finalStand) state.finalStandResult = effects.finalStand;
  if (effects.ending) state.endingReached = effects.ending;
  if (effects.delayed) {
    state.quests.delayedEffects.push({
      triggerDay: state.calendar.totalDaysElapsed + effects.delayed.inDays,
      effects: effects.delayed.effects,
      sceneText: effects.delayed.text || "",
    });
  }
  calculateWorldCorruption(state);
}

export function chooseOption(state, scenesById, choiceIndex) {
  const scene = scenesById[state.quests.activeSceneId];
  if (!scene) throw new Error(`Unknown scene: ${state.quests.activeSceneId}`);
  const availableChoices = scene.choices.filter((c) => evaluateCondition(state, c.conditions));
  const choice = availableChoices[choiceIndex];
  if (!choice) throw new Error(`Invalid choice index ${choiceIndex} for scene ${scene.id}`);

  state.quests.completedScenes.push(scene.id);
  applyEffects(state, choice.effects);

  const liberatedCount = Object.values(state.islands).filter((i) => i.liberated).length;
  if (liberatedCount >= 4 && !state.informantId) selectInformant(state);

  state.quests.activeSceneId = choice.nextScene || null;
  return state.quests.activeSceneId;
}

export function saveGame(state) {
  return JSON.stringify(state);
}

export function loadGame(jsonString) {
  const parsed = JSON.parse(jsonString);
  if (!parsed.version || !parsed.player || !parsed.islands) {
    throw new Error("Corrupted or incompatible save object");
  }
  return parsed;
}
