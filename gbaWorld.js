import { ISLANDS_DATA } from "./data/worldData.js";
import {
  BIOME_THEMES, drawPixelCharacter, drawPixelPortrait, drawPixelBuilding,
  drawBiomeFeature, drawPixelLantern, drawFlowerPatch, drawFence
} from "./pixelArt.js";
import { createNewGameState, advanceSlot, applyEffects, calculateWorldCorruption, checkIntimacyGate, saveGame } from "./engine.js";
import { CONFIG } from "./config.js";
import { SFX } from "./audio.js";
import { CutsceneDirector, playAct1ArrestCutscene, playMidpointBetrayalCutscene, playSkyglassClimaxCutscene } from "./cutsceneDirector.js";
import { SEA_ENCOUNTERS, triggerMidpointTwistCutscene, triggerSkyglassAssemblyCutscene } from "./encounters.js";
import { OFFICIAL_BOSS_MOVES, TOWN_FACTION_NPCS, triggerSweetheartStage, checkAct4Progression } from "./partA_story.js";
import { logSecret, checkSecretDiscoveryCutscene, tryStartFamily, nurtureChild, rollOverworldRandomEvent } from "./partB_systems.js";

const OFFICIAL_PALETTES = {
  lantern_quay: { tunic: "#7f1d1d", hair: "#94a3b8", trim: "#fde047" },
  saffron_reach: { tunic: "#be123c", hair: "#f59e0b", trim: "#fef08a" },
  ember_shoals: { tunic: "#1e293b", hair: "#cbd5e1", trim: "#ef4444" },
  pearlwater: { tunic: "#0369a1", hair: "#3b2314", trim: "#38bdf8" },
  verdant_crown: { tunic: "#14532d", hair: "#e2e8f0", trim: "#4ade80" },
  galehaven: { tunic: "#581c87", hair: "#78350f", trim: "#c084fc" },
  frostveil: { tunic: "#1e3a8a", hair: "#f8fafc", trim: "#93c5fd" },
  skyglass_isle: { tunic: "#854d0e", hair: "#f8fafc", trim: "#fde047" },
};

const BACKGROUNDS = [
  { id: "disgraced_clerk", label: "Disgraced Clerk (+Business, +Negotiation)" },
  { id: "dock_orphan", label: "Dock Orphan (+Stealth, +Seamanship)" },
  { id: "runaway_noble", label: "Runaway Noble (+Charm, +Negotiation)" },
  { id: "ex_soldier", label: "Ex-Soldier (+Combat, +Leadership)" },
  { id: "traveling_cook", label: "Traveling Cook (+Cooking, +Charm)" },
  { id: "shipwreck_survivor", label: "Shipwreck Survivor (+Seamanship, +Crafting)" },
];

const FAITHS = ["Lantern-folk", "Muslim", "Hindu", "Christian", "Sikh", "Buddhist", "Jewish", "Parsi"];

export class GbaPokemonGame {
  constructor(canvas, state) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.state = state;

    // Modes: "TITLE", "CHAR_CREATE", "OVERWORLD", "TOWN", "INTERIOR", "ENCOUNTER"
    this.mode = "TITLE";
    this.ccStep = 0; // 0 = Background, 1 = Faith
    this.ccBgIdx = 0;
    this.ccFaithIdx = 0;

    // GBA Start Menu (M / Escape)
    this.menuOpen = false;
    this.menuCursor = 0;
    this.menuSubScreen = null; // null | "SEA_CHART" | "TRUE_LEDGER" | "CIRCLE" | "SKILLS" | "ASSETS"
    this.subCursor = 0;

    // Larger scrolling Town map (1360 x 820)
    this.townW = 1360;
    this.townH = 820;
    this.hero = { x: 680, y: 690, dir: "up", frame: 0, tick: 0 };
    const startIsl = ISLANDS_DATA[state.player.currentIsland];
    this.ship = { x: startIsl.x, y: startIsl.y + 32, dir: "right" };

    this.keys = {};
    this.dialogue = null;
    this.encounter = null;
    this.waveTime = 0;
    this.alertExclamation = null;
    this.seaSteps = 0;
    this.flashTimer = 0;
    this.director = new CutsceneDirector(this);

    this.buildings = [
      { id: "lighthouse", label: "OFFICIAL HALL", x: 220, y: 150, w: 160, h: 96, doorX: 300, doorY: 256 },
      { id: "market", label: "HARBOR MARKET", x: 960, y: 150, w: 160, h: 96, doorX: 1040, doorY: 256 },
      { id: "faith_hall", label: "FAITH SANCTUARY", x: 220, y: 450, w: 160, h: 96, doorX: 300, doorY: 556 },
      { id: "archive", label: "LEDGER ARCHIVE", x: 960, y: 450, w: 160, h: 96, doorX: 1040, doorY: 556 },
    ];

    this.trees = [
      [90,110],[90,230],[90,350],[90,470],[90,590],
      [1270,110],[1270,230],[1270,350],[1270,470],[1270,590],
      [520,130],[840,130],[520,570],[840,570],
    ];
    this.flowers = [[420,220],[445,220],[910,220],[935,220],[420,520],[445,520],[910,520],[935,520]];

    this.bindInput();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  openDialogue(speaker, text, palette, choices = null, onSelect = null, expr = "neutral") {
    this.dialogue = { speaker, text, palette, choices, cursor: 0, onSelect, expr };
    SFX.playTone(520, 0.06, "square", 0.04);
  }

  bindInput() {
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d", " ", "enter", "escape", "m"].includes(k)) {
        e.preventDefault();
      }

      // Title & Character Creation Screens
      if (this.mode === "TITLE") {
        if (k === "enter" || k === " " || k === "e") {
          this.mode = "CHAR_CREATE";
          SFX.playChime();
        }
        return;
      }
      if (this.mode === "CHAR_CREATE") {
        if (this.ccStep === 0) {
          if (k === "arrowup" || k === "w") this.ccBgIdx = (this.ccBgIdx - 1 + BACKGROUNDS.length) % BACKGROUNDS.length;
          if (k === "arrowdown" || k === "s") this.ccBgIdx = (this.ccBgIdx + 1) % BACKGROUNDS.length;
          if (k === "enter" || k === " " || k === "e") { this.ccStep = 1; SFX.playTone(520, 0.08); }
        } else {
          if (k === "arrowup" || k === "w") this.ccFaithIdx = (this.ccFaithIdx - 1 + FAITHS.length) % FAITHS.length;
          if (k === "arrowdown" || k === "s") this.ccFaithIdx = (this.ccFaithIdx + 1) % FAITHS.length;
          if (k === "enter" || k === " " || k === "e") {
            this.state = createNewGameState({
              name: "Rowan",
              faith: FAITHS[this.ccFaithIdx],
              background: BACKGROUNDS[this.ccBgIdx].id,
            });
            this.mode = "TOWN";
            this.alertExclamation = { x: this.hero.x, y: this.hero.y - 34, timer: 70 };
            SFX.playChime();
            playAct1ArrestCutscene(this);
          }
        }
        return;
      }

      // Toggle GBA Start Menu with M or Escape
      if ((k === "m" || k === "escape") && !this.dialogue && this.mode !== "ENCOUNTER") {
        if (this.menuSubScreen) {
          this.menuSubScreen = null;
          this.subCursor = 0;
        } else {
          this.menuOpen = !this.menuOpen;
          this.menuCursor = 0;
        }
        SFX.playTone(600, 0.05, "square", 0.04);
        return;
      }

      // Navigate GBA Start Menu
      if (this.menuOpen) {
        this.handleMenuInput(k);
        return;
      }

      // Dialogue Input
      if (this.dialogue) {
        if (this.dialogue.choices) {
          if (k === "arrowup" || k === "w") this.dialogue.cursor = (this.dialogue.cursor - 1 + this.dialogue.choices.length) % this.dialogue.choices.length;
          else if (k === "arrowdown" || k === "s") this.dialogue.cursor = (this.dialogue.cursor + 1) % this.dialogue.choices.length;
          else if (k === "e" || k === " " || k === "enter") {
            const idx = this.dialogue.cursor;
            const cb = this.dialogue.onSelect;
            this.dialogue = null;
            if (cb) cb(idx);
          }
        } else if (k === "e" || k === " " || k === "enter") {
          this.dialogue = null;
        }
        return;
      }

      // Encounter Battle Input
      if (this.mode === "ENCOUNTER" && this.encounter) {
        if (k === "arrowup" || k === "w") this.encounter.cursor = (this.encounter.cursor - 1 + 4) % 4;
        else if (k === "arrowdown" || k === "s") this.encounter.cursor = (this.encounter.cursor + 1) % 4;
        else if (k === "e" || k === " " || k === "enter") this.executeEncounterMove(this.encounter.cursor);
        return;
      }

      this.keys[k] = true;
      if (k === "e" || k === " " || k === "enter") this.interact();
    });

    window.addEventListener("keyup", (e) => { this.keys[e.key.toLowerCase()] = false; });
  }

  handleMenuInput(k) {
    const items = ["SEA_CHART", "TRUE_LEDGER", "CIRCLE", "FAMILY_SECRETS", "ASSETS", "SAVE_REST"];
    if (!this.menuSubScreen) {
      if (k === "arrowup" || k === "w") this.menuCursor = (this.menuCursor - 1 + items.length) % items.length;
      if (k === "arrowdown" || k === "s") this.menuCursor = (this.menuCursor + 1) % items.length;
      if (k === "e" || k === " " || k === "enter") {
        const chosen = items[this.menuCursor];
        if (chosen === "SAVE_REST") {
          advanceSlot(this.state, "sleep");
          localStorage.setItem("sotl_gba_save", saveGame(this.state));
          this.menuOpen = false;
          SFX.playChime();
          this.openDialogue("Game Saved", `Rested until ${CONFIG.time.slotsPerDay[this.state.calendar.slotIndex]} (Energy ${Math.round(this.state.player.needs.energy)}%) and saved progress!`, { tunic: "#15803d" }, null, null, "happy");
        } else {
          this.menuSubScreen = chosen;
          this.subCursor = 0;
        }
      }
    } else if (this.menuSubScreen === "CIRCLE") {
      const rels = Object.values(this.state.relationships);
      if (k === "arrowup" || k === "w") this.subCursor = (this.subCursor - 1 + rels.length) % rels.length;
      if (k === "arrowdown" || k === "s") this.subCursor = (this.subCursor + 1) % rels.length;
      if (k === "e" || k === " " || k === "enter") {
        const r = rels[this.subCursor];
        r.affection = Math.min(100, r.affection + 4);
        r.trust = Math.min(100, r.trust + 3);
        if (r.affection >= 55 && r.status === "Crush") r.status = "Dating";
        const gate = checkIntimacyGate(this.state, r.id, true);
        SFX.playTone(580, 0.08);
        this.menuOpen = false;
        this.menuSubScreen = null;
        this.openDialogue(r.name, `Bond strengthened! Affection: ${r.affection}, Trust: ${r.trust} (${r.status}). Intimacy Gate: ${gate.reason}.`, { tunic: "#0d9488", trim: "#fde047" }, null, null, "happy");
      }
    } else if (this.menuSubScreen === "FAMILY_SECRETS") {
      if (k === "arrowup" || k === "w") this.subCursor = (this.subCursor - 1 + 3) % 3;
      if (k === "arrowdown" || k === "s") this.subCursor = (this.subCursor + 1) % 3;
      if (k === "e" || k === " " || k === "enter") {
        this.menuOpen = false;
        this.menuSubScreen = null;
        if (this.subCursor === 0) tryStartFamily(this);
        else if (this.subCursor === 1) {
          if (this.state.family.children.length > 0) nurtureChild(this, 0, "Curiosity");
          else logSecret(this.state, "Copied Magistrate Thorne's private cipher at night", 85, 2);
        } else {
          // Advance 14 days to progress pregnancy/child growth
          for (let d = 0; d < 14; d++) advanceSlot(this.state, "sleep");
          if (!checkSecretDiscoveryCutscene(this)) {
            this.openDialogue("Time Passed (14 Days)", "Two weeks pass across the archipelago. Family milestones and daily income updated!", { tunic: "#15803d" }, null, null, "happy");
          }
        }
      }
    } else if (this.menuSubScreen === "ASSETS") {
      if (k === "arrowup" || k === "w") this.subCursor = (this.subCursor - 1 + 3) % 3;
      if (k === "arrowdown" || k === "s") this.subCursor = (this.subCursor + 1) % 3;
      if (k === "e" || k === " " || k === "enter") {
        if (this.subCursor === 0 && this.state.player.coins >= 600 && this.state.home.type === "rented_cot") {
          this.state.player.coins -= 600;
          this.state.home = { type: "harbor_shack", dailyRent: 0, sleepBonus: 5 };
          SFX.playChime();
        } else if (this.subCursor === 1 && this.state.player.coins >= 1500 && !this.state.company) {
          this.state.player.coins -= 1500;
          this.state.company = { sector: "Trading House", model: "Cooperative", dailyProfit: 50 };
          SFX.playChime();
        } else if (this.subCursor === 2 && this.state.player.coins >= 2500 && !this.state.quests.flags.ownsShip) {
          this.state.player.coins -= 2500;
          this.state.quests.flags.ownsShip = true;
          SFX.playChime();
        }
      }
    }
  }

  interact() {
    const islData = ISLANDS_DATA[this.state.player.currentIsland];
    const islState = this.state.islands[islData.id];

    if (this.mode === "OVERWORLD") {
      for (const isl of Object.values(ISLANDS_DATA)) {
        if (Math.hypot(this.ship.x - isl.x, this.ship.y - isl.y) < 42) {
          const liberatedCount = Object.values(this.state.islands).filter(i => i.liberated).length;
          if (isl.requiresLiberated && liberatedCount < isl.requiresLiberated) {
            this.openDialogue("Naval Blockade", `${isl.name} is blockaded! Liberate ${isl.requiresLiberated} islands first (${liberatedCount}/${isl.requiresLiberated}).`, { tunic: "#991b1b" }, null, null, "angry");
            return;
          }
          const mult = this.state.quests.flags.ownsShip ? 0.5 : 1;
          const fare = this.state.player.currentIsland === isl.id ? 0 : Math.round((isl.fare || 0) * mult);
          if (this.state.player.coins < fare) {
            this.openDialogue("Harbor Master", `Need ${fare}c in supplies to dock at ${isl.name}.`, { tunic: "#475569" });
            return;
          }
          this.state.player.coins -= fare;
          this.state.player.currentIsland = isl.id;
          advanceSlot(this.state, "rest");
          this.mode = "TOWN";
          this.hero = { x: 680, y: 690, dir: "up", frame: 0, tick: 0 };
          SFX.playChime();
          if (!checkSecretDiscoveryCutscene(this) && !rollOverworldRandomEvent(this)) { this.openDialogue(isl.name, `Docked at ${isl.name}! Explore the town buildings or confront ${isl.official}.`, { tunic: "#0369a1", trim: "#fde047" }, null, null, "happy"); }
          return;
        }
      }
    } else if (this.mode === "TOWN") {
      if (Math.hypot(this.hero.x - 620, this.hero.y - 380) < 45) {
        triggerSweetheartStage(this);
        return;
      }
      if (Math.hypot(this.hero.x - 740, this.hero.y - 380) < 45) {
        const fNpc = TOWN_FACTION_NPCS[islData.id] || TOWN_FACTION_NPCS.lantern_quay;
        this.openDialogue(fNpc.name, fNpc.prompt, fNpc.palette, fNpc.choices, (idx) => fNpc.onChoice(this, idx), "happy");
        return;
      }
    } else if (this.mode === "INTERIOR") {
      if (Math.hypot(this.hero.x - 480, this.hero.y - 175) < 55) {
        if (this.interiorType === "lighthouse") {
          if (islData.id === "skyglass_isle") { playSkyglassClimaxCutscene(this); return; }
          if (islState.liberated) {
            this.openDialogue("Town Steward", `${islData.name} is free! ${islData.reform} is active under the Lantern Accord.`, { tunic: "#15803d", trim: "#fde047" }, null, null, "happy");
          } else {
            this.startEncounter(islData);
          }
        } else if (this.interiorType === "market") {
          this.openDialogue(
            "Harbor Merchant",
            "Welcome to the Harbor Market! Work a shift or buy provisions?",
            { tunic: "#0369a1", trim: "#fde047" },
            ["Work a Shift (+18 Coins)", "Eat Hot Stew (-4 Coins, +Energy)", "Leave"],
            (idx) => {
              if (idx === 0) { advanceSlot(this.state, "work"); SFX.playChime(); this.openDialogue("Harbor Merchant", "Earned 18 coins!", { tunic: "#0369a1" }, null, null, "happy"); }
              if (idx === 1) { advanceSlot(this.state, "eat"); this.state.player.needs.energy = Math.min(100, this.state.player.needs.energy + 30); this.openDialogue("Harbor Merchant", "Hearty stew restored your energy!", { tunic: "#0369a1" }, null, null, "happy"); }
            }
          );
        } else if (this.interiorType === "faith_hall") {
          applyEffects(this.state, { harmony: 4 });
          advanceSlot(this.state, "rest");
          SFX.playChime();
          this.openDialogue("Interfaith Keeper", `All traditions gather in peace. Interfaith Harmony rose to ${this.state.worldStats.interfaithHarmony}%!`, { tunic: "#15803d", trim: "#fde047" }, null, null, "happy");
        } else if (this.interiorType === "archive") {
          if (!islState.trueLedgerPageFound) {
            applyEffects(this.state, { island: { id: islData.id, support: 10, trueLedgerPageFound: true }, skillUp: { Business: 3, Stealth: 2 } });
            SFX.playChime();
            this.openDialogue("Quiet Ledger Archivist", `Recovered ${islData.name}'s hidden Page of the True Ledger! It proves ${islData.official}'s debt claims are forged.`, { tunic: "#6d28d9", trim: "#fde047" }, null, null, "happy");
          } else {
            this.openDialogue("Quiet Ledger Archivist", "You already carry this island's True Ledger Page. Take it to the Official Hall!", { tunic: "#6d28d9" });
          }
        }
      }
    }
  }

  startEncounter(islData) {
    const islState = this.state.islands[islData.id];
    const hasPage = islState.trueLedgerPageFound;
    this.mode = "ENCOUNTER";
    SFX.playTone(220, 0.15, "sawtooth", 0.08);
    setTimeout(() => SFX.playTone(330, 0.2, "sawtooth", 0.08), 140);
    this.encounter = {
      island: islData,
      enemyName: islData.official,
      enemyHp: 100,
      enemyMaxHp: 100,
      heroHp: 100,
      heroMaxHp: 100,
      cursor: 0,
      log: `${islData.official} blocks your path! (${hasPage ? "True Ledger Page READY!" : "Tip: Find the Ledger Page first for 2x impact!"})`,
      moves: (OFFICIAL_BOSS_MOVES[islData.id] || OFFICIAL_BOSS_MOVES.lantern_quay)(hasPage),
    };
  }

  executeEncounterMove(moveIdx) {
    const enc = this.encounter;
    const move = enc.moves[moveIdx];
    if (move.skill === "heal") {
      enc.heroHp = Math.min(enc.heroMaxHp, enc.heroHp + move.power);
      SFX.playChime();
      enc.log = "You ate warm Harbor Stew and recovered +35 Resolve!";
      return;
    }
    const skillBonus = Math.floor((this.state.player.skills[move.skill] || 15) / 3);
    const dmg = move.power + skillBonus;
    enc.enemyHp = Math.max(0, enc.enemyHp - dmg);
    SFX.playTone(580, 0.1, "square", 0.06);

    if (enc.enemyHp <= 0) {
      applyEffects(this.state, {
        heat: 5,
        skillUp: { [move.skill]: 4 },
        island: { id: enc.island.id, support: 35, officialRemoved: true, systemicReformDone: true, trueLedgerPageFound: true },
      });
      const liberated = Object.values(this.state.islands).filter(i => i.liberated).length;
      if (liberated >= 6) {
        this.state.nationalReforms.debtAmnesty = true;
        this.state.nationalReforms.openCourts = true;
        this.state.nationalReforms.fairSeaTax = true;
        this.state.nationalReforms.freePress = true;
        if (liberated === 8) this.state.finalStandResult = "LANTERN";
        calculateWorldCorruption(this.state);
      }
      SFX.playChime();
      if (enc.isSeaEncounter) {
        this.mode = "OVERWORLD";
        this.encounter = null;
        applyEffects(this.state, { coins: enc.reward.coins, skillUp: { [enc.reward.skill]: 3 } });
        SFX.playChime();
        this.openDialogue("VICTORY AT SEA!", enc.reward.msg, { tunic: "#15803d", trim: "#fde047" }, null, null, "happy");
        return;
      }
      this.mode = "INTERIOR";
      this.encounter = null;
      if (playMidpointBetrayalCutscene(this)) return;
      this.openDialogue(
        `${enc.island.name} LIBERATED!`,
        `${enc.enemyName} steps down in disgrace! ${enc.island.reform} is enacted and a new Lantern ignites! (World Corruption: ${this.state.worldStats.corruption}%)`,
        { tunic: "#15803d", trim: "#fde047" },
        null,
        null,
        "happy"
      );
      return;
    }

    let counterDmg = 18;
    if (!enc.isSeaEncounter && !enc.phase2 && enc.enemyHp <= 50) {
      enc.phase2 = true;
      counterDmg = 26;
      this.flashTimer = 14;
      SFX.playTone(160, 0.22, "sawtooth", 0.09);
      enc.log = `PHASE 2! ${enc.enemyName} panics and invokes Emergency Council Authority (-${counterDmg} Resolve)!`;
      return;
    }
    enc.heroHp = Math.max(0, enc.heroHp - counterDmg);
    enc.log = `You used ${move.name} (-${dmg} Authority)! ${enc.enemyName} counters (-${counterDmg} Resolve)!`;

    if (enc.heroHp <= 0) {
      this.mode = "INTERIOR";
      this.encounter = null;
      this.openDialogue(enc.enemyName, "You lack the proof to unseat me today! Gather the True Ledger page and return.", OFFICIAL_PALETTES[enc.island.id], null, null, "angry");
    }
  }

  update() {
    this.waveTime += 0.04;
    this.director.update();
    if (this.director.active) return;
    if (this.mode === "TITLE" || this.mode === "CHAR_CREATE" || this.menuOpen || this.dialogue || this.mode === "ENCOUNTER") return;

    let dx = 0, dy = 0;
    if (this.keys["arrowup"] || this.keys["w"]) { dy = -1; this.hero.dir = "up"; }
    else if (this.keys["arrowdown"] || this.keys["s"]) { dy = 1; this.hero.dir = "down"; }
    else if (this.keys["arrowleft"] || this.keys["a"]) { dx = -1; this.hero.dir = "left"; }
    else if (this.keys["arrowright"] || this.keys["d"]) { dx = 1; this.hero.dir = "right"; }

    if (dx === 0 && dy === 0) { this.hero.frame = 0; return; }

    if (this.mode === "OVERWORLD") {
      const speed = 3.4;
      this.ship.x = Math.max(30, Math.min(this.canvas.width - 30, this.ship.x + dx * speed));
      this.ship.y = Math.max(45, Math.min(this.canvas.height - 30, this.ship.y + dy * speed));
      this.seaSteps += 1;
      if (this.seaSteps > 110 && Math.random() < 0.025) {
        this.seaSteps = 0;
        const tpl = SEA_ENCOUNTERS[Math.floor(Math.random() * SEA_ENCOUNTERS.length)];
        this.flashTimer = 18;
        this.mode = "ENCOUNTER";
        SFX.playTone(190, 0.14, "sawtooth", 0.08);
        setTimeout(() => SFX.playTone(280, 0.2, "sawtooth", 0.08), 120);
        this.encounter = {
          isSeaEncounter: true,
          island: { id: "lantern_quay", name: "Open Sea" },
          customPalette: tpl.palette,
          enemyName: tpl.name,
          enemyHp: tpl.hp,
          enemyMaxHp: tpl.hp,
          heroHp: 100,
          heroMaxHp: 100,
          cursor: 0,
          log: tpl.log,
          moves: tpl.moves,
          reward: tpl.reward,
        };
      }
    } else if (this.mode === "TOWN") {
      const speed = 3.4;
      const nx = this.hero.x + dx * speed;
      const ny = this.hero.y + dy * speed;

      for (const b of this.buildings) {
        if (Math.hypot(nx - b.doorX, ny - b.doorY) < 24) {
          this.mode = "INTERIOR";
          this.interiorType = b.id;
          this.hero = { x: 480, y: 420, dir: "up", frame: 0, tick: 0 };
          SFX.playTone(350, 0.08, "triangle", 0.05);
          return;
        }
      }

      // Pier exit -> Overworld Sea
      if (ny > 755 && Math.abs(nx - 680) < 55) {
        this.mode = "OVERWORLD";
        const cur = ISLANDS_DATA[this.state.player.currentIsland];
        this.ship.x = cur.x;
        this.ship.y = cur.y + 34;
        SFX.playTone(300, 0.1, "triangle", 0.05);
        return;
      }

      const hitBuilding = this.buildings.some(b => nx > b.x - 10 && nx < b.x + b.w + 10 && ny > b.y + 14 && ny < b.y + b.h + 4);
      if (!hitBuilding && nx > 40 && nx < this.townW - 40 && ny > 60 && ny < 765) {
        this.hero.x = nx;
        this.hero.y = ny;
      }
      this.hero.tick += 1;
      if (this.hero.tick % 6 === 0) this.hero.frame += 1;
    } else if (this.mode === "INTERIOR") {
      const speed = 3.0;
      const nx = this.hero.x + dx * speed;
      const ny = this.hero.y + dy * speed;

      if (ny > 445 && Math.abs(nx - 480) < 50) {
        const b = this.buildings.find(b => b.id === this.interiorType);
        this.mode = "TOWN";
        this.hero = { x: b ? b.doorX : 680, y: b ? b.doorY + 20 : 400, dir: "down", frame: 0, tick: 0 };
        SFX.playTone(320, 0.08, "triangle", 0.05);
        checkAct4Progression(this);
        return;
      }

      if (nx > 220 && nx < 740 && ny > 165 && ny < 455) {
        this.hero.x = nx;
        this.hero.y = ny;
      }
      this.hero.tick += 1;
      if (this.hero.tick % 6 === 0) this.hero.frame += 1;
    }
  }

  draw() {
    const ctx = this.ctx;
    if (this.mode === "TITLE") { this.drawTitle(ctx); return; }
    if (this.mode === "CHAR_CREATE") { this.drawCharCreate(ctx); return; }

    const islData = ISLANDS_DATA[this.state.player.currentIsland];
    const islState = this.state.islands[islData.id];

    if (this.mode === "OVERWORLD") this.drawOverworld(ctx);
    else if (this.mode === "TOWN") this.drawScrollingTown(ctx, islData, islState);
    else if (this.mode === "INTERIOR") this.drawInterior(ctx, islData, islState);
    else if (this.mode === "ENCOUNTER") this.drawEncounter(ctx);

    // Day/Night Atmospheric Lighting Overlay (Evening / Night)
    if (this.mode === "TOWN" || this.mode === "OVERWORLD") {
      const slot = this.state.calendar.slotIndex;
      if (slot === 2) { ctx.fillStyle = "rgba(234, 88, 12, 0.14)"; ctx.fillRect(0, 36, this.canvas.width, this.canvas.height - 36); }
      if (slot === 3) { ctx.fillStyle = "rgba(15, 23, 42, 0.35)"; ctx.fillRect(0, 36, this.canvas.width, this.canvas.height - 36); }
    }

    if (this.alertExclamation && this.alertExclamation.timer > 0) {
      this.alertExclamation.timer -= 1;
      ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2;
      ctx.fillRect(this.canvas.width / 2 - 14, 190, 28, 32); ctx.strokeRect(this.canvas.width / 2 - 14, 190, 28, 32);
      ctx.fillStyle = "#ef4444"; ctx.font = "bold 22px monospace"; ctx.textAlign = "center";
      ctx.fillText("!", this.canvas.width / 2, 214);
    }
    if (this.flashTimer > 0) {
      this.flashTimer -= 1;
      if (this.flashTimer % 4 < 2) { ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height); }
    }
    this.drawTopHud(ctx, islData);
    if (this.menuOpen) this.drawStartMenu(ctx);
    if (this.dialogue) this.drawDialogueBox(ctx);
  }

  drawTitle(ctx) {
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    for (let i = 0; i < 8; i++) drawPixelLantern(ctx, 130 + i * 100, 140 + (i % 2) * 20, true);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 32px monospace";
    ctx.textAlign = "center";
    ctx.fillText("SEA OF A THOUSAND LANTERNS", this.canvas.width / 2, 250);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "15px monospace";
    ctx.fillText("SEVEN LANTERNS • EIGHT SEATS • ONE OPEN LEDGER", this.canvas.width / 2, 285);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 18px monospace";
    ctx.fillText("▶ PRESS ENTER / SPACE TO START ◀", this.canvas.width / 2, 375);
  }

  drawCharCreate(ctx) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3;
    ctx.strokeRect(80, 50, 800, 420);

    ctx.fillStyle = "#fde047"; ctx.font = "bold 20px monospace"; ctx.textAlign = "center";
    ctx.fillText(this.ccStep === 0 ? "STEP 1: CHOOSE YOUR BACKGROUND" : "STEP 2: CHOOSE YOUR FAITH TRADITION", 480, 95);

    const list = this.ccStep === 0 ? BACKGROUNDS.map(b => b.label) : FAITHS;
    const cur = this.ccStep === 0 ? this.ccBgIdx : this.ccFaithIdx;
    list.forEach((item, idx) => {
      const y = 150 + idx * 36;
      ctx.fillStyle = cur === idx ? "#fde047" : "#cbd5e1";
      ctx.font = "bold 15px monospace";
      ctx.textAlign = "left";
      ctx.fillText(`${cur === idx ? "▶ " : "  "}${item}`, 160, y);
    });
    ctx.fillStyle = "#38bdf8"; ctx.font = "13px monospace"; ctx.textAlign = "center";
    ctx.fillText("Use UP/DOWN Arrows and press ENTER / SPACE", 480, 445);
  }

  drawScrollingTown(ctx, islData, islState) {
    const theme = BIOME_THEMES[islData.id] || BIOME_THEMES.lantern_quay;
    // Camera centered on hero, clamped to town bounds
    const camX = Math.max(0, Math.min(this.townW - this.canvas.width, this.hero.x - this.canvas.width / 2));
    const camY = Math.max(0, Math.min(this.townH - this.canvas.height, this.hero.y - this.canvas.height / 2));

    ctx.save();
    const sx = this.director.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
    ctx.translate(-camX + sx, -camY);

    const tile = 32;
    for (let y = 0; y < 710; y += tile) {
      for (let x = 0; x < this.townW; x += tile) {
        ctx.fillStyle = ((x / tile) + (y / tile)) % 2 === 0 ? theme.tileA : theme.tileB;
        ctx.fillRect(x, y, tile, tile);
        ctx.fillStyle = theme.detail;
        ctx.fillRect(x + 10, y + 12, 3, 4);
      }
    }

    // Cobblestone Avenues
    ctx.fillStyle = theme.path;
    ctx.fillRect(650, 245, 60, 470);
    ctx.fillRect(300, 245, 740, 42);
    ctx.fillRect(300, 545, 740, 42);

    // Beach & Harbor Pier
    ctx.fillStyle = theme.shore; ctx.fillRect(0, 710, this.townW, 22);
    ctx.fillStyle = theme.sea; ctx.fillRect(0, 732, this.townW, 90);
    ctx.fillStyle = "#92400e"; ctx.fillRect(640, 710, 80, 85);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
    ctx.fillText("SAIL SEA", 680, 775);

    // Decorative Fences & Flowers
    drawFence(ctx, 400, 225, 110);
    drawFence(ctx, 840, 225, 110);
    for (const [fx, fy] of this.flowers) drawFlowerPatch(ctx, fx, fy, theme.flower);
    for (const [tx, ty] of this.trees) drawBiomeFeature(ctx, tx, ty, theme.treeType);

    this.buildings.forEach((b, idx) => {
      drawPixelBuilding(ctx, b.x, b.y, b.w, b.h, idx % 2 === 0 ? theme.roofA : theme.roofB, "#fef3c7", b.label);
      drawPixelLantern(ctx, b.doorX + 34, b.doorY - 8, islState.liberated);
    });

    this.director.drawActors(ctx);
    // Sweetheart Talia & Island Faction Envoy in town square
    const fNpc = TOWN_FACTION_NPCS[islData.id] || TOWN_FACTION_NPCS.lantern_quay;
    drawPixelCharacter(ctx, 620, 380, "down", 0, { tunic: "#0d9488", hair: "#7c2d12", trim: "#fde047" });
    drawPixelCharacter(ctx, 740, 380, "down", 0, fNpc.palette);
    drawPixelCharacter(ctx, this.hero.x, this.hero.y, this.hero.dir, this.hero.frame, { tunic: "#1d4ed8", trim: "#fbbf24" });

    if (Math.hypot(this.hero.x - 620, this.hero.y - 380) < 45) {
      ctx.fillStyle = "#0f172a"; ctx.fillRect(555, 336, 130, 18);
      ctx.fillStyle = "#fde047"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText("[E] Talk to Talia", 620, 349);
    }
    if (Math.hypot(this.hero.x - 740, this.hero.y - 380) < 45) {
      ctx.fillStyle = "#0f172a"; ctx.fillRect(665, 336, 150, 18);
      ctx.fillStyle = "#38bdf8"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText("[E] Faction Envoy", 740, 349);
    }

    ctx.restore();
  }

  drawOverworld(ctx) {
    ctx.fillStyle = "#0369a1";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = "#38bdf8";
    for (let y = 55; y < this.canvas.height; y += 42) {
      for (let x = 20; x < this.canvas.width; x += 65) {
        ctx.fillRect(x + Math.sin(this.waveTime + y) * 8, y, 14, 3);
      }
    }
    for (const isl of Object.values(ISLANDS_DATA)) {
      const st = this.state.islands[isl.id];
      const theme = BIOME_THEMES[isl.id];
      ctx.fillStyle = theme.shore; ctx.beginPath(); ctx.arc(isl.x, isl.y + 20, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = theme.tileA; ctx.beginPath(); ctx.arc(isl.x, isl.y + 20, 22, 0, Math.PI * 2); ctx.fill();
      drawPixelLantern(ctx, isl.x, isl.y + 16, st.liberated);
      ctx.fillStyle = "#0f172a"; ctx.fillRect(isl.x - 54, isl.y + 46, 108, 18);
      ctx.fillStyle = st.liberated ? "#fde047" : "#f8fafc"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(isl.name, isl.x, isl.y + 59);
    }
    ctx.fillStyle = "#92400e"; ctx.fillRect(this.ship.x - 14, this.ship.y - 6, 28, 12);
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath(); ctx.moveTo(this.ship.x, this.ship.y - 24); ctx.lineTo(this.ship.x + 14, this.ship.y - 6); ctx.lineTo(this.ship.x - 10, this.ship.y - 6); ctx.closePath(); ctx.fill();

    const near = Object.values(ISLANDS_DATA).find(i => Math.hypot(this.ship.x - i.x, this.ship.y - i.y) < 42);
    if (near) {
      ctx.fillStyle = "#0f172a"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
      ctx.fillRect(this.ship.x - 95, this.ship.y - 52, 190, 22); ctx.strokeRect(this.ship.x - 95, this.ship.y - 52, 190, 22);
      ctx.fillStyle = "#fde047"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(`[E / SPACE] Dock ${near.name}`, this.ship.x, this.ship.y - 37);
    }
  }

  drawInterior(ctx, islData, islState) {
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = "#78350f"; ctx.fillRect(200, 90, 560, 370);
    ctx.strokeStyle = "#451a03"; ctx.lineWidth = 4; ctx.strokeRect(200, 90, 560, 370);
    for (let y = 120; y < 460; y += 28) { ctx.beginPath(); ctx.moveTo(200, y); ctx.lineTo(760, y); ctx.stroke(); }
    ctx.fillStyle = "#fef3c7"; ctx.fillRect(200, 90, 560, 55);
    ctx.fillStyle = "#b45309"; ctx.fillRect(230, 100, 90, 40); ctx.fillRect(640, 100, 90, 40);
    ctx.fillStyle = "#451a03"; ctx.fillRect(390, 185, 180, 22);
    ctx.fillStyle = "#b91c1c"; ctx.fillRect(440, 435, 80, 25);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center"; ctx.fillText("EXIT", 480, 451);

    const npcPal = this.interiorType === "lighthouse"
      ? (islState.liberated ? { tunic: "#15803d", trim: "#fde047" } : OFFICIAL_PALETTES[islData.id])
      : { tunic: "#4338ca", trim: "#fde047" };
    drawPixelCharacter(ctx, 480, 165, "down", 0, npcPal);
    drawPixelCharacter(ctx, this.hero.x, this.hero.y, this.hero.dir, this.hero.frame, { tunic: "#1d4ed8", trim: "#fbbf24" });

    if (Math.hypot(this.hero.x - 480, this.hero.y - 175) < 55) {
      ctx.fillStyle = "#0f172a"; ctx.fillRect(395, 118, 170, 20);
      ctx.fillStyle = "#fde047"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText("[E / SPACE] Speak", 480, 132);
    }
  }

  drawEncounter(ctx) {
    const enc = this.encounter;
    ctx.fillStyle = "#bae6fd"; ctx.fillRect(0, 36, this.canvas.width, 290);
    ctx.fillStyle = "#4ade80";
    ctx.beginPath(); ctx.ellipse(700, 195, 120, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(250, 305, 135, 38, 0, 0, Math.PI * 2); ctx.fill();

    drawPixelCharacter(ctx, 700, 172, "down", 0, enc.customPalette || OFFICIAL_PALETTES[enc.island.id]);
    drawPixelCharacter(ctx, 250, 280, "up", 0, { tunic: "#1d4ed8", trim: "#fbbf24" });

    ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 3;
    ctx.fillRect(60, 65, 330, 68); ctx.strokeRect(60, 65, 330, 68);
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
    ctx.fillText(enc.enemyName.toUpperCase(), 75, 88);
    ctx.fillStyle = "#334155"; ctx.fillRect(75, 102, 290, 12);
    ctx.fillStyle = enc.enemyHp > 40 ? "#22c55e" : "#ef4444";
    ctx.fillRect(75, 102, 290 * (enc.enemyHp / enc.enemyMaxHp), 12);

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(560, 235, 330, 68); ctx.strokeRect(560, 235, 330, 68);
    ctx.fillStyle = "#0f172a"; ctx.fillText(`${this.state.player.name.toUpperCase()} (RESOLVE)`, 575, 258);
    ctx.fillStyle = "#334155"; ctx.fillRect(575, 272, 290, 12);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(575, 272, 290 * (enc.heroHp / enc.heroMaxHp), 12);

    ctx.fillStyle = "#0f172a"; ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 3;
    ctx.fillRect(16, 332, 520, 172); ctx.strokeRect(16, 332, 520, 172);
    ctx.fillRect(546, 332, 398, 172); ctx.strokeRect(546, 332, 398, 172);

    ctx.fillStyle = "#f8fafc"; ctx.font = "13px monospace"; ctx.textAlign = "left";
    this.wrapText(ctx, enc.log, 34, 365, 485, 22);

    enc.moves.forEach((m, idx) => {
      const y = 368 + idx * 34;
      ctx.fillStyle = enc.cursor === idx ? "#fde047" : "#cbd5e1";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`${enc.cursor === idx ? "▶ " : "  "}${m.name}`, 564, y);
    });
  }

  drawStartMenu(ctx) {
    // Classic Right-Hand Pokemon Start Menu
    ctx.fillStyle = "#0f172a"; ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 3;
    ctx.fillRect(670, 50, 270, 280); ctx.strokeRect(670, 50, 270, 280);

    const labels = ["SEA CHART (8 ISLANDS)", "TRUE LEDGER PAGES", "CIRCLE & ROMANCE", "FAMILY & SECRETS", "BAG, SHIP & COMPANY", "REST & SAVE GAME"];
    labels.forEach((lbl, idx) => {
      const y = 92 + idx * 38;
      ctx.fillStyle = this.menuCursor === idx ? "#fde047" : "#f8fafc";
      ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
      ctx.fillText(`${this.menuCursor === idx ? "▶ " : "  "}${lbl}`, 688, y);
    });

    if (this.menuSubScreen) {
      ctx.fillStyle = "#0f172a"; ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3;
      ctx.fillRect(40, 50, 610, 440); ctx.strokeRect(40, 50, 610, 440);
      ctx.fillStyle = "#fde047"; ctx.font = "bold 16px monospace"; ctx.textAlign = "left";
      ctx.fillText(`${this.menuSubScreen.replace("_", " ")}  [ESC: Back]`, 65, 85);

      if (this.menuSubScreen === "SEA_CHART") {
        Object.values(ISLANDS_DATA).forEach((isl, i) => {
          const st = this.state.islands[isl.id];
          ctx.fillStyle = st.liberated ? "#4ade80" : "#cbd5e1";
          ctx.font = "13px monospace";
          ctx.fillText(`${isl.name.padEnd(15)} | ${st.liberated ? "★ LIBERATED" : "Official: " + isl.official}`, 65, 125 + i * 38);
        });
      } else if (this.menuSubScreen === "TRUE_LEDGER") {
        Object.values(ISLANDS_DATA).forEach((isl, i) => {
          const found = this.state.islands[isl.id].trueLedgerPageFound;
          ctx.fillStyle = found ? "#fde047" : "#64748b";
          ctx.font = "13px monospace";
          ctx.fillText(`Page ${i + 1} (${isl.name}): ${found ? "RECOVERED — Proves " + isl.reform : "Hidden in Island Archive"}`, 65, 125 + i * 38);
        });
      } else if (this.menuSubScreen === "CIRCLE") {
        Object.values(this.state.relationships).forEach((r, i) => {
          const y = 128 + i * 48;
          ctx.fillStyle = this.subCursor === i ? "#fde047" : "#f8fafc";
          ctx.font = "bold 13px monospace";
          ctx.fillText(`${this.subCursor === i ? "▶ " : "  "}${r.name} (${r.role}) — ${r.status} | Aff: ${r.affection} | Trust: ${r.trust}`, 65, y);
        });
        ctx.fillStyle = "#38bdf8"; ctx.font = "12px monospace";
        ctx.fillText("Press ENTER on a character to spend time together (+Affection/+Trust)", 65, 460);
      } else if (this.menuSubScreen === "FAMILY_SECRETS") {
        const kids = this.state.family.children;
        const pregs = this.state.family.pregnancies;
        const secs = this.state.secretsLedger;
        ctx.fillStyle = "#e2e8f0"; ctx.font = "13px monospace";
        ctx.fillText(`Pregnancies: ${pregs.length} (${pregs[0] ? pregs[0].daysElapsed + "/84d" : "None"}) | Children: ${kids.length}/6 | Active Secrets: ${secs.length}`, 65, 120);
        if (kids[0]) {
          ctx.fillStyle = "#4ade80";
          ctx.fillText(`Child 1: ${kids[0].name} [${kids[0].stage.toUpperCase()}] — Curiosity: ${kids[0].traits.Curiosity}, Kindness: ${kids[0].traits.Kindness}`, 65, 148);
        }
        const fOpts = [
          "Start a Family with Talia (Requires Intimacy Gate)",
          kids.length > 0 ? "Teach Child 1 (+5 Curiosity Trait)" : "Log Secret Investigation Note (Tests Secrets Ledger)",
          "Advance 14 Days (Progress Pregnancy / Child Aging & Rumors)",
        ];
        fOpts.forEach((o, i) => {
          ctx.fillStyle = this.subCursor === i ? "#fde047" : "#f8fafc";
          ctx.font = "bold 13px monospace";
          ctx.fillText(`${this.subCursor === i ? "▶ " : "  "}${o}`, 65, 195 + i * 45);
        });
      } else if (this.menuSubScreen === "SKILLS") {
        Object.entries(this.state.player.skills).forEach(([k, v], i) => {
          const col = i % 2 === 0 ? 65 : 350;
          const row = 125 + Math.floor(i / 2) * 34;
          ctx.fillStyle = "#e2e8f0"; ctx.font = "13px monospace";
          ctx.fillText(`${k.padEnd(13)}: ${v}/100`, col, row);
        });
        ctx.fillStyle = "#fde047";
        ctx.fillText(`Energy: ${Math.round(this.state.player.needs.energy)}% | Hunger: ${Math.round(this.state.player.needs.hunger)}% | Harmony: ${this.state.worldStats.interfaithHarmony}%`, 65, 435);
      } else if (this.menuSubScreen === "ASSETS") {
        const opts = [
          `Buy Harbor Shack (600c) — ${this.state.home.type === "harbor_shack" ? "OWNED" : "Eliminates daily rent"}`,
          `Found Cooperative Trading House (1500c) — ${this.state.company ? "ACTIVE (+50c/day)" : "Earn passive income"}`,
          `Buy Brigantine Ship (2500c) — ${this.state.quests.flags.ownsShip ? "OWNED" : "Cuts sea travel fares 50%"}`,
        ];
        opts.forEach((o, i) => {
          ctx.fillStyle = this.subCursor === i ? "#fde047" : "#f8fafc";
          ctx.font = "bold 13px monospace";
          ctx.fillText(`${this.subCursor === i ? "▶ " : "  "}${o}`, 65, 145 + i * 50);
        });
        ctx.fillStyle = "#38bdf8"; ctx.font = "12px monospace";
        ctx.fillText(`Current Treasury: ${this.state.player.coins}c • Press ENTER to purchase`, 65, 435);
      }
    }
  }

  drawTopHud(ctx, islData) {
    const pages = Object.values(this.state.islands).filter(i => i.trueLedgerPageFound).length;
    const lib = Object.values(this.state.islands).filter(i => i.liberated).length;
    const slotName = CONFIG.time.slotsPerDay[this.state.calendar.slotIndex];
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, this.canvas.width, 36);
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 36); ctx.lineTo(this.canvas.width, 36); ctx.stroke();

    ctx.fillStyle = "#fde047"; ctx.font = "bold 11px monospace"; ctx.textAlign = "left";
    ctx.fillText(
      `${this.mode === "OVERWORLD" ? "OPEN SEA" : islData.name.toUpperCase()} (${slotName}) | DAY ${this.state.calendar.totalDaysElapsed} | ${this.state.player.coins}c | CORRUPTION: ${this.state.worldStats.corruption}% | PAGES: ${pages}/8 | LANTERNS: ${lib}/8 | [M] MENU`,
      12,
      22
    );
  }

  drawDialogueBox(ctx) {
    const d = this.dialogue;
    ctx.fillStyle = "#0f172a"; ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(24, 376, 912, 130, 8); ctx.fill(); ctx.stroke();
    drawPixelPortrait(ctx, 40, 392, 86, d.palette || {}, d.expr || "neutral");
    ctx.fillStyle = "#fde047"; ctx.font = "bold 14px monospace"; ctx.textAlign = "left";
    ctx.fillText(d.speaker.toUpperCase(), 144, 404);
    ctx.fillStyle = "#f8fafc"; ctx.font = "13px monospace";
    this.wrapText(ctx, d.text, 144, 428, d.choices ? 470 : 760, 20);
    if (d.choices) {
      d.choices.forEach((c, idx) => {
        const y = 412 + idx * 26;
        ctx.fillStyle = d.cursor === idx ? "#fde047" : "#94a3b8";
        ctx.font = "bold 12px monospace";
        ctx.fillText(`${d.cursor === idx ? "▶ " : "  "}${c}`, 630, y);
      });
    } else {
      ctx.fillStyle = "#94a3b8"; ctx.font = "11px monospace";
      ctx.fillText("[Press E / Space / Click to continue]", 144, 492);
    }
  }

  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    for (let n = 0; n < words.length; n++) {
      const test = line + words[n] + " ";
      if (ctx.measureText(test).width > maxWidth && n > 0) {
        ctx.fillText(line, x, y);
        line = words[n] + " ";
        y += lineHeight;
      } else { line = test; }
    }
    ctx.fillText(line, x, y);
  }

  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(this.loop);
  }
}
