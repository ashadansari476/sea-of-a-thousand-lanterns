import { applyEffects, calculateWorldCorruption } from "./engine.js";
import { SFX } from "./audio.js";

export const OFFICIAL_BOSS_MOVES = {
  lantern_quay: (p) => [
    { name: "EXPOSE DUPLICATE FILES", skill: "Business", power: p ? 60 : 28 },
    { name: "PUBLIC TRIAL TESTIMONY", skill: "Charm", power: 44 },
    { name: "CITE LANTERN ACCORD", skill: "Negotiation", power: 38 },
    { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
  ],
  saffron_reach: (p) => [
    { name: "OPEN RIVAL SPICE MARKET", skill: "Business", power: p ? 58 : 34 },
    { name: "FLATTER HER VANITY", skill: "Charm", power: 48 },
    { name: "LEAK WAREHOUSE LEDGER", skill: "Stealth", power: 42 },
    { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
  ],
  ember_shoals: (p) => [
    { name: "DUEL OF HONOR", skill: "Combat", power: 55 },
    { name: "PRISON BARGE MUTINY", skill: "Leadership", power: p ? 58 : 36 },
    { name: "PARLEY WITH CAPTAINS", skill: "Negotiation", power: 40 },
    { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
  ],
  pearlwater: (p) => [
    { name: "AUDIT PEARL QUOTAS", skill: "Business", power: p ? 62 : 30 },
    { name: "DELIVER SISTER'S LETTER", skill: "Charm", power: 50 },
    { name: "DIVERS' HARBOR STRIKE", skill: "Leadership", power: 42 },
    { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
  ],
  verdant_crown: (p) => [
    { name: "UNITE HEALERS' STRIKE", skill: "Medicine", power: 58 },
    { name: "SHAME WITH HEALER'S OATH", skill: "Negotiation", power: 48 },
    { name: "UNLOCK TONIC VAULTS", skill: "Stealth", power: p ? 56 : 32 },
    { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
  ],
  galehaven: (p) => [
    { name: "CALL FARMERS' ELECTION", skill: "Leadership", power: 56 },
    { name: "FAIR-PRICE GRAIN BUYOUT", skill: "Business", power: 46 },
    { name: "EXPOSE FALSE THRONE SEAT", skill: "Stealth", power: p ? 60 : 30 },
    { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
  ],
  frostveil: (p) => [
    { name: "PROVE ACCORD VIOLATIONS", skill: "Negotiation", power: p ? 65 : 25 },
    { name: "OUTWIT SPY NETWORK", skill: "Performance", power: 46 },
    { name: "SEIZE WATCH LEDGER", skill: "Stealth", power: 44 },
    { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
  ],
  skyglass_isle: (p) => [
    { name: "SHAME VASK PUBLICLY", skill: "Performance", power: p ? 65 : 30 },
    { name: "PRESENT TRUE LEDGER", skill: "Business", power: 55 },
    { name: "RALLY ISLAND DELEGATES", skill: "Leadership", power: 50 },
    { name: "USE HOT STEW (+35 HP)", skill: "heal", power: 35 },
  ],
};

export const TOWN_FACTION_NPCS = {
  lantern_quay: {
    name: "Samuel Adeyemi (Quiet Ledger)",
    palette: { tunic: "#4338ca", hair: "#1e293b", skin: "#8d5524", trim: "#fde047" },
    prompt: "Quiet Ledger agents protect the 8 hidden pages. Shield our clerks from Council spies?",
    choices: ["Pledge Protection (+Quiet Ledger)", "Ask About Thorne's Duplicate Files"],
    onChoice: (g, i) => {
      g.state.factions.quietLedger = Math.min(100, g.state.factions.quietLedger + 15);
      applyEffects(g.state, { skillUp: { Stealth: 2, Business: 2 } });
      g.openDialogue("Samuel Adeyemi", i === 0 ? "The Quiet Ledger stands with you across every port." : "Thorne hides his duplicate warrants in the Ledger Archive to the southeast!", { tunic: "#4338ca" }, null, null, "happy");
    },
  },
  saffron_reach: {
    name: "Haji Tariq Mansoor (Merchant Guild)",
    palette: { tunic: "#b45309", hair: "#e2e8f0", skin: "#c68642", trim: "#fde047" },
    prompt: "Lady Seraphina's monopoly strangles honest trade. Back a fair guild charter?",
    choices: ["Fund Cooperative Trade (+Guild)", "Appeal to Interfaith Charity (+Harmony)"],
    onChoice: (g, i) => {
      g.state.factions.merchantGuild = Math.min(100, g.state.factions.merchantGuild + 15);
      applyEffects(g.state, i === 0 ? { skillUp: { Business: 3 } } : { harmony: 6 });
      g.openDialogue("Haji Tariq Mansoor", "When trade is fair and open, the Council's tolls crumble.", { tunic: "#b45309" }, null, null, "happy");
    },
  },
  ember_shoals: {
    name: "Red Ines Calloway (Black Tide)",
    palette: { tunic: "#991b1b", hair: "#dc2626", trim: "#fbbf24" },
    prompt: "Keep your word to the Black Tide, and our fleet will smash Kessler's blockade.",
    choices: ["Swear Honest Alliance (+Black Tide)", "Challenge Her to Spar (+Combat)"],
    onChoice: (g, i) => {
      g.state.factions.blackTide = Math.min(100, g.state.factions.blackTide + 20);
      g.state.quests.flags.blackTideAlly = true;
      applyEffects(g.state, { skillUp: { [i === 0 ? "Seamanship" : "Combat"]: 3 } });
      g.openDialogue("Red Ines Calloway", "A captain whose word holds! Our sails are yours at Skyglass.", { tunic: "#991b1b" }, null, null, "happy");
    },
  },
  pearlwater: {
    name: "Mother Anwen (Lantern Keepers)",
    palette: { tunic: "#6d28d9", hair: "#f8fafc", trim: "#fde047" },
    prompt: "Jorin Vale wants to burn the tax offices, while I urge lawful audits. Your path?",
    choices: ["Back Lawful Audits (Moderate)", "Back Jorin's Harbor Strike (Militant)"],
    onChoice: (g, i) => {
      if (i === 0) { g.state.factions.lanternKeepersModerate += 15; applyEffects(g.state, { harmony: 5, heat: -3 }); }
      else { g.state.factions.lanternKeepersMilitant += 15; applyEffects(g.state, { heat: 4, skillUp: { Leadership: 3 } }); }
      g.openDialogue("Mother Anwen", "The Lantern Keepers have remembered the original Accord for three centuries.", { tunic: "#6d28d9" });
    },
  },
  verdant_crown: {
    name: "Healer Mei Lin (Apothecary Guild)",
    palette: { tunic: "#15803d", hair: "#0f172a", skin: "#f1c27d", trim: "#4ade80" },
    prompt: "Roth hoards grey-fever tonic while families fall ill. Help organize the healers' strike!",
    choices: ["Distribute Free Herbs (+Medicine)", "Gather Testimony Against Roth (+Support)"],
    onChoice: (g) => {
      applyEffects(g.state, { harmony: 6, skillUp: { Medicine: 3 }, island: { id: "verdant_crown", support: 12 } });
      g.openDialogue("Healer Mei Lin", "Every healer Roth trained is ready to testify against him!", { tunic: "#15803d" }, null, null, "happy");
    },
  },
  galehaven: {
    name: "Jorin Vale (Lantern Firebrand)",
    palette: { tunic: "#b91c1c", hair: "#3b2314", trim: "#f59e0b" },
    prompt: "Warden Brandt stole these farms for a promised Council seat! Rally the farmers!",
    choices: ["Organize Valley Farmers' Vote (+Leadership)", "Expose Brandt's Bribe Letters (+Stealth)"],
    onChoice: (g, i) => {
      applyEffects(g.state, { skillUp: { [i === 0 ? "Leadership" : "Stealth"]: 3 }, island: { id: "galehaven", support: 12 } });
      g.openDialogue("Jorin Vale", "The farmers are marching to the Official Hall with you!", { tunic: "#b91c1c" }, null, null, "happy");
    },
  },
  frostveil: {
    name: "Pell Orsted (The Archivist)",
    palette: { tunic: "#1d4ed8", hair: "#cbd5e1", trim: "#38bdf8" },
    prompt: "High Inspector Varga reads true history. Bring her the True Ledger pages!",
    choices: ["Review Watch Ledger Index (+Negotiation)", "Prepare Evidence for Varga (+Support)"],
    onChoice: (g) => {
      applyEffects(g.state, { skillUp: { Negotiation: 4 }, island: { id: "frostveil", support: 15 } });
      g.openDialogue("Pell Orsted", "Show Varga that the Council—not the islands—betrayed the Lantern Accord.", { tunic: "#1d4ed8" }, null, null, "happy");
    },
  },
  skyglass_isle: {
    name: "Herald of the Eight Seats",
    palette: { tunic: "#ca8a04", hair: "#1e293b", trim: "#fde047" },
    prompt: "Delegates from every liberated island have arrived for the Throne Assembly.",
    choices: ["Unite All Faiths Before Vote (+Harmony)", "Review Lantern Accord (+Leadership)"],
    onChoice: (g) => {
      applyEffects(g.state, { harmony: 8, skillUp: { Leadership: 3 } });
      g.openDialogue("Herald", "Step inside the Official Hall whenever you are ready to confront Vask.", { tunic: "#ca8a04" }, null, null, "happy");
    },
  },
};

export function triggerSweetheartStage(game) {
  const sw = game.state.relationships.sweetheart;
  const stage = game.state.quests.flags.sweetheartStage || 1;
  const pal = { tunic: "#0d9488", hair: "#7c2d12", trim: "#fde047" };

  if (stage === 1) {
    game.openDialogue(
      "Talia — Stage 1: Navigation Academy",
      "Rowan, I was offered a berth at Southwind Navigation School—it takes me away for months. What do you think?",
      pal,
      ["Follow your dream—I'll back you (+Trust)", "Stay with me on the Quay—we need you"],
      (idx) => {
        game.state.quests.flags.sweetheartStage = 2;
        sw.affection = Math.min(100, sw.affection + 8);
        sw.trust = Math.min(100, sw.trust + (idx === 0 ? 12 : 4));
        SFX.playChime();
        game.openDialogue("Talia", idx === 0 ? "You always believe in me. I'll write from every port!" : "Then we face the Council side by side!", pal, null, null, "happy");
      },
      "happy"
    );
  } else if (stage === 2) {
    game.openDialogue(
      "Talia — Stage 2: The Council's Bribe",
      "A Skyglass agent offered me a scholarship for 'harmless notes' on your allies. I threw their gold back in the harbor!",
      pal,
      ["Thank you for your honesty (+12 Trust)", "We'll build our own free academy after this"],
      () => {
        game.state.quests.flags.sweetheartStage = 3;
        sw.affection = Math.min(100, sw.affection + 10);
        sw.trust = Math.min(100, sw.trust + 12);
        SFX.playChime();
        game.openDialogue("Talia", "No throne can buy my loyalty—or my heart.", pal, null, null, "happy");
      },
      "happy"
    );
  } else {
    sw.status = "Committed";
    sw.affection = Math.max(sw.affection, 90);
    sw.trust = Math.max(sw.trust, 85);
    game.openDialogue("Talia — Stage 3: Partners for a Free Sea", "When the eighth lantern is lit, let's chart the outer waters together—no hidden ledgers between us.", pal, null, null, "happy");
  }
}

const ACT4_SEASONS = [
  { title: "ACT 4 • YEAR 1: THE CHARTER", text: "Every faith community gathers to bless the new Charter. How should the archipelago govern?", choices: ["Elected Council + Open Courts", "Elected Steward + Free Press"], effect: (s) => { s.nationalReforms.openCourts = true; applyEffects(s, { harmony: 8 }); } },
  { title: "ACT 4 • YEAR 2: LEDGER SHOCK", text: "Predatory debts are abolished, causing a brief merchant panic. How do you stabilize trade?", choices: ["Full Debt Amnesty & Fair Sea Tax", "Restitution Fund from Council Gold"], effect: (s) => { s.nationalReforms.debtAmnesty = true; s.nationalReforms.fairSeaTax = true; applyEffects(s, { harmony: 8 }); } },
  { title: "ACT 4 • YEAR 3: GREY FEVER", text: "Grey Fever strikes the outer harbors! Your Verdant Crown healers and clinics are tested.", choices: ["Open Free Public Clinics", "Mobilize Interfaith Mutual Aid"], effect: (s) => { applyEffects(s, { harmony: 8, skillUp: { Medicine: 4 } }); } },
  { title: "ACT 4 • YEAR 4: TEMPTATION", text: "A shipping syndicate offers 300c quietly to exempt their vessels from harbor audits.", choices: ["Refuse & Expose in Free Press", "Accept 300c Quietly (+Heat)"], effect: (s, i) => { if (i === 0) { s.nationalReforms.freePress = true; applyEffects(s, { harmony: 10 }); } else applyEffects(s, { coins: 300, heat: 10 }); } },
  { title: "ACT 4 • YEAR 5: THE HANDOVER", text: "Five years of rebuilding are complete. How do you conclude your service?", choices: ["Hand Power to Elected Leaders", "Serve as Great Lighthouse Keeper"], effect: (s, i) => { s.quests.flags.act4Complete = true; s.quests.flags.finalRole = i === 0 ? "Statesperson" : "Lighthouse Keeper"; calculateWorldCorruption(s); } },
];

export function checkAct4Progression(game) {
  if (!game.state.endingReached || game.state.quests.flags.act4Complete) return false;
  const idx = game.state.quests.flags.act4SeasonIdx || 0;
  if (idx >= ACT4_SEASONS.length) return false;
  const season = ACT4_SEASONS[idx];
  game.alertExclamation = { x: game.hero.x, y: game.hero.y - 34, timer: 50 };
  game.openDialogue(season.title, season.text, { tunic: "#0369a1", trim: "#fde047" }, season.choices, (c) => {
    season.effect(game.state, c);
    game.state.quests.flags.act4SeasonIdx = idx + 1;
    SFX.playChime();
    if (idx + 1 >= ACT4_SEASONS.length) {
      const corr = calculateWorldCorruption(game.state);
      const sw = game.state.relationships.sweetheart;
      game.openDialogue("FULL EPILOGUE", `Ending: ${game.state.endingReached} | Corruption: ${corr}% | Harmony: ${game.state.worldStats.interfaithHarmony}% | ${sw.name}: ${sw.status} | Role: ${game.state.quests.flags.finalRole}.`, { tunic: "#15803d", trim: "#fde047" }, null, null, "happy");
    } else checkAct4Progression(game);
  }, "happy");
  return true;
}
