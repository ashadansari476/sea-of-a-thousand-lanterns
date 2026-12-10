import { drawPixelCharacter, drawPixelPortrait } from "./pixelArt.js";
import { applyEffects, calculateWorldCorruption } from "./engine.js";
import { SFX } from "./audio.js";

export class CutsceneDirector {
  constructor(game) {
    this.game = game;
    this.active = false;
    this.actors = []; // { id, name, x, y, targetX, targetY, dir, frame, tick, palette, emote }
    this.queue = [];
    this.stepTimer = 0;
    this.shakeTimer = 0;
    this.onFinish = null;
  }

  play(script, onFinish = null) {
    this.active = true;
    this.actors = [];
    this.queue = [...script];
    this.stepTimer = 0;
    this.onFinish = onFinish;
    this.advanceStep();
  }

  advanceStep() {
    if (this.game.dialogue) return;
    if (this.queue.length === 0) {
      this.active = false;
      this.actors = [];
      if (this.onFinish) this.onFinish();
      return;
    }

    const cmd = this.queue.shift();
    if (cmd.type === "SPAWN") {
      this.actors.push({
        id: cmd.id, x: cmd.x, y: cmd.y, targetX: cmd.x, targetY: cmd.y,
        dir: cmd.dir || "down", frame: 0, tick: 0, palette: cmd.palette || {}, emote: null
      });
      this.advanceStep();
    } else if (cmd.type === "MOVE") {
      const a = this.actors.find((x) => x.id === cmd.id);
      if (a) { a.targetX = cmd.x; a.targetY = cmd.y; }
      this.stepTimer = cmd.wait || 45;
    } else if (cmd.type === "EMOTE") {
      const a = this.actors.find((x) => x.id === cmd.id);
      if (a) a.emote = { symbol: cmd.symbol, timer: 45 };
      SFX.playTone(cmd.symbol === "!" ? 660 : 540, 0.1, "square", 0.06);
      this.stepTimer = 28;
    } else if (cmd.type === "SHAKE") {
      this.shakeTimer = cmd.duration || 24;
      SFX.playTone(140, 0.25, "sawtooth", 0.09);
      this.stepTimer = 20;
    } else if (cmd.type === "SAY") {
      this.game.openDialogue(cmd.speaker, cmd.text, cmd.palette, cmd.choices || null, (idx) => {
        if (cmd.onChoice) cmd.onChoice(idx);
        this.advanceStep();
      }, cmd.expr || "neutral");
    }
  }

  update() {
    if (!this.active) return;
    if (this.shakeTimer > 0) this.shakeTimer -= 1;

    for (const a of this.actors) {
      if (a.emote && a.emote.timer > 0) a.emote.timer -= 1;
      const dx = a.targetX - a.x;
      const dy = a.targetY - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2) {
        a.x += (dx / dist) * 2.6;
        a.y += (dy / dist) * 2.6;
        a.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down");
        a.tick += 1;
        if (a.tick % 6 === 0) a.frame += 1;
      } else {
        a.frame = 0;
      }
    }

    if (!this.game.dialogue) {
      if (this.stepTimer > 0) this.stepTimer -= 1;
      else this.advanceStep();
    }
  }

  drawActors(ctx) {
    if (!this.active) return;
    for (const a of this.actors) {
      drawPixelCharacter(ctx, a.x, a.y, a.dir, a.frame, a.palette);
      if (a.emote && a.emote.timer > 0) {
        ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2;
        ctx.fillRect(a.x - 12, a.y - 44, 24, 24); ctx.strokeRect(a.x - 12, a.y - 44, 24, 24);
        ctx.fillStyle = a.emote.symbol === "♥" ? "#e11d48" : "#ef4444";
        ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
        ctx.fillText(a.emote.symbol, a.x, a.y - 26);
      }
    }
  }
}

export function playAct1ArrestCutscene(game) {
  const palThorne = { tunic: "#7f1d1d", hair: "#94a3b8", trim: "#fde047" };
  const palMaren = { tunic: "#475569", hair: "#f8fafc", trim: "#38bdf8" };
  const palSamuel = { tunic: "#4338ca", hair: "#1e293b", skin: "#8d5524", trim: "#fde047" };

  game.director.play([
    { type: "SPAWN", id: "thorne", x: 540, y: 470, dir: "left", palette: palThorne },
    { type: "SPAWN", id: "maren", x: 500, y: 470, dir: "up", palette: palMaren },
    { type: "EMOTE", id: "thorne", symbol: "!" },
    { type: "SAY", speaker: "Magistrate Corvin Thorne", text: "Lock Old Keeper Maren in the watchhouse! The Lantern Festival is BANNED by order of the Gilded Council!", palette: palThorne, expr: "angry" },
    { type: "MOVE", id: "thorne", x: 300, y: 275, wait: 55 },
    { type: "MOVE", id: "maren", x: 300, y: 265, wait: 40 },
    { type: "SPAWN", id: "samuel", x: 780, y: 650, dir: "left", palette: palSamuel },
    { type: "MOVE", id: "samuel", x: 705, y: 685, wait: 35 },
    { type: "EMOTE", id: "samuel", symbol: "!" },
    {
      type: "SAY",
      speaker: "Samuel Adeyemi (Quiet Ledger)",
      text: "Rowan! Thorne's warrant is forged! Slip into the Ledger Archive (east) to copy his duplicate files, then confront him in the Official Hall!",
      palette: palSamuel,
      choices: ["I'll expose Thorne's forgery!", "I'll rally the harbor workers first!"],
      onChoice: (idx) => {
        applyEffects(game.state, { skillUp: { [idx === 0 ? "Business" : "Leadership"]: 3 } });
      },
    },
  ]);
}

export function playMidpointBetrayalCutscene(game) {
  const inf = game.state.relationships[game.state.informantId];
  if (!inf || game.state.quests.flags.midpointCutsceneShown) return false;
  game.state.quests.flags.midpointCutsceneShown = true;

  const palInf = { tunic: "#4338ca", hair: "#1e293b", trim: "#f43f5e" };
  game.director.play([
    { type: "SHAKE", duration: 22 },
    { type: "SPAWN", id: "informant", x: 480, y: 360, dir: "down", palette: palInf },
    { type: "EMOTE", id: "informant", symbol: "!" },
    { type: "MOVE", id: "informant", x: 480, y: 395, wait: 25 },
    {
      type: "SAY",
      speaker: `MIDPOINT TWIST: ${inf.name}`,
      text: `Forgive me, Rowan... High Inspector Varga threatened my family over a ${inf.familyDebtInLedger}c debt in the Watch Ledger. I leaked our harbor route!`,
      palette: palInf,
      expr: "angry",
      choices: ["Forgive & Pay Off Their Debt (+8 Harmony)", "Turn Into Double Agent (-15 Heat)", "Expose Publicly (Harsh Justice)"],
      onChoice: (idx) => {
        if (idx === 0) { inf.trust = 85; applyEffects(game.state, { harmony: 8 }); }
        else if (idx === 1) { applyEffects(game.state, { heat: -15 }); }
        else { inf.status = "Estranged"; inf.trust = 5; applyEffects(game.state, { heat: -5 }); }
        SFX.playChime();
      },
    },
  ]);
  return true;
}

export function playSkyglassClimaxCutscene(game) {
  const pages = Object.values(game.state.islands).filter((i) => i.trueLedgerPageFound).length;
  const palVask = { tunic: "#854d0e", hair: "#f8fafc", trim: "#fde047" };

  game.director.play([
    { type: "SHAKE", duration: 28 },
    { type: "SAY", speaker: "Lord Chancellor Aurelian Vask", text: "You dare bring islanders and fishermen into the Glass Rotunda?! The Gilded Council IS the law of this sea!", palette: palVask, expr: "angry" },
    {
      type: "SAY",
      speaker: "Throne Assembly Vote",
      text: `You hold ${pages}/8 True Ledger pages. Eight lanterns await ignition. How do you end three hundred years of rule?`,
      palette: { tunic: "#1d4ed8", trim: "#fde047" },
      choices: [
        pages >= 8 ? "[LANTERN ENDING] Fill 8th Seat & Renew Accord" : "[ELECTION] Archipelago Charter Vote",
        pages >= 6 ? "[OPEN TRIAL] Convict Vask with Ledger" : "[NEGOTIATED] Amnesty with Varga",
        "[SIEGE] Shatter Blockade with Allied Fleets",
      ],
      onChoice: (idx) => {
        const ending = idx === 0 ? (pages >= 8 ? "LANTERN" : "ELECTION") : idx === 1 ? (pages >= 6 ? "OPEN_TRIAL" : "NEGOTIATED") : "SIEGE";
        game.state.finalStandResult = ending;
        game.state.endingReached = ending;
        game.state.nationalReforms = { debtAmnesty: true, openCourts: true, fairSeaTax: true, freePress: true };
        game.state.islands.skyglass_isle.officialRemoved = true;
        game.state.islands.skyglass_isle.systemicReformDone = true;
        game.state.islands.skyglass_isle.liberated = true;
        const corr = calculateWorldCorruption(game.state);
        SFX.playChime();
        game.openDialogue(`THRONE FALLEN — ${ending} ENDING!`, `Vask is unseated! World Corruption drops to ${corr}%. Step outside to lead the 5-Year Rebuilding!`, { tunic: "#15803d", trim: "#fde047" }, null, null, "happy");
      },
    },
  ]);
}
