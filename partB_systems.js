import { RANDOM_EVENTS } from "./data/worldData.js";
import { applyEffects, checkIntimacyGate } from "./engine.js";
import { CONFIG } from "./config.js";
import { SFX } from "./audio.js";

// B6: Secrets & Gossip Discovery Cutscene
export function logSecret(state, summary, initialRisk = 45, witnesses = 1) {
  state.secretsLedger.push({
    id: `sec_${state.secretsLedger.length + 1}`,
    summary,
    spreadRisk: initialRisk,
    witnesses,
    evidence: true,
    leaked: false,
  });
}

export function checkSecretDiscoveryCutscene(game) {
  const leaked = game.state.secretsLedger.find((s) => s.leaked && !s.resolved);
  if (!leaked) return false;
  leaked.resolved = true;

  const sw = game.state.relationships.sweetheart;
  game.alertExclamation = { x: game.hero.x, y: game.hero.y - 34, timer: 55 };
  SFX.playTone(300, 0.16, "sawtooth", 0.07);

  game.openDialogue(
    "GOSSIP DISCOVERY — RUMOR EXPOSED!",
    `A harbor rumor has exposed your secret: "${leaked.summary}"! ${sw.name} and your circle demand the truth. How do you respond?`,
    { tunic: "#0d9488", hair: "#7c2d12", trim: "#f43f5e" },
    [
      "Confess & Apologize Honestly (+Trust, -Heat)",
      "Deny the Rumor (-15 Trust if caught)",
      "Bargain with Gossip Brokers (-25 Coins)",
    ],
    (idx) => {
      if (idx === 0) {
        sw.trust = Math.min(100, sw.trust + 8);
        applyEffects(game.state, { heat: -3, harmony: 3 });
        game.openDialogue(sw.name, "Thank you for telling me the truth instead of hiding behind excuses.", { tunic: "#0d9488" }, null, null, "happy");
      } else if (idx === 1) {
        sw.trust = Math.max(0, sw.trust + CONFIG.relationships.lyingTrustPenalty);
        applyEffects(game.state, { heat: 5 });
        game.openDialogue(sw.name, "Don't lie to my face—the Watch Ledger already has the dates.", { tunic: "#0d9488" }, null, null, "angry");
      } else {
        game.state.player.coins = Math.max(0, game.state.player.coins - 25);
        applyEffects(game.state, { heat: -6 });
        game.openDialogue("Harbor Broker", "Consider the pamphlets burned... for now.", { tunic: "#334155" });
      }
    },
    "angry"
  );
  return true;
}

// B8: Family & Child Trait Progression
export function tryStartFamily(game) {
  const sw = game.state.relationships.sweetheart;
  const gate = checkIntimacyGate(game.state, "sweetheart", true);
  if (!gate.allowed) {
    game.openDialogue("Family & Partnership", `Cannot start a family yet: ${gate.reason}. (Talk to Talia in town to reach Dating/Committed with Affection 60+ and Trust 50+.)`, { tunic: "#0d9488" });
    return;
  }
  if (game.state.family.pregnancies.length > 0) {
    const p = game.state.family.pregnancies[0];
    game.openDialogue("Family Milestone", `Expecting a child! Days elapsed: ${p.daysElapsed}/84 (${p.confirmed ? "Confirmed by Healer" : "Early signs"}). Rest & Save to advance days.`, { tunic: "#0d9488" }, null, null, "happy");
    return;
  }
  if (game.state.family.children.length >= CONFIG.family.maxActiveChildren) {
    game.openDialogue("Family", "Your household already has 6 active children!", { tunic: "#0d9488" });
    return;
  }

  game.state.family.pregnancies.push({
    carrierId: "sweetheart",
    partnerId: "player",
    daysElapsed: 14,
    confirmed: false,
  });
  SFX.playChime();
  game.openDialogue(
    "A New Beginning",
    `You and ${sw.name} decide to build a family together! Early signs appear (Day 14/84). Rest at inns or your Harbor Shack to watch your child grow.`,
    { tunic: "#0d9488", trim: "#fde047" },
    null,
    null,
    "happy"
  );
}

export function nurtureChild(game, childIdx, traitName) {
  const child = game.state.family.children[childIdx];
  if (!child) return;
  child.traits[traitName] = (child.traits[traitName] || 10) + 5;
  SFX.playTone(620, 0.08, "triangle", 0.06);
  game.openDialogue(
    `${child.name} (${child.stage.toUpperCase()})`,
    `You spent time teaching ${child.name} ${traitName} (+5 ${traitName} -> ${child.traits[traitName]})!`,
    { tunic: "#15803d", trim: "#fde047" },
    null,
    null,
    "happy"
  );
}

// B10: Weighted Random Overworld Event Trigger (40-Event Table)
export function rollOverworldRandomEvent(game) {
  if (Math.random() > 0.18) return false;
  const totalWeight = RANDOM_EVENTS.reduce((sum, e) => sum + e.weight, 0);
  let r = Math.random() * totalWeight;
  let chosen = RANDOM_EVENTS[0];
  for (const ev of RANDOM_EVENTS) {
    r -= ev.weight;
    if (r <= 0) { chosen = ev; break; }
  }
  applyEffects(game.state, chosen.effects);
  const deltaCoins = chosen.effects.coins || 0;
  game.openDialogue(
    `SEA & HARBOR EVENT: ${chosen.title}`,
    `Word spreads along the docks: ${chosen.title}! (${deltaCoins >= 0 ? "+" : ""}${deltaCoins} Coins, Harmony ${chosen.effects.harmony ? "+" + chosen.effects.harmony : "+0"})`,
    { tunic: "#0369a1", trim: "#fde047" }
  );
  return true;
}
