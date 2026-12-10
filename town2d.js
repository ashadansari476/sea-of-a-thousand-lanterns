import { BIOME_THEMES, drawPixelCharacter, drawPixelPortrait, drawPixelBuilding, drawBiomeFeature, drawPixelLantern } from "./pixelArt.js";

const ISLAND_NPCS = {
  lantern_quay: [
    { name: "Talia (Sweetheart)", x: 355, y: 195, dir: "down", palette: { tunic: "#0d9488", hair: "#7c2d12", trim: "#fde047" }, msg: "Keep the lighthouse burning, Rowan. The whole Quay is watching what we do next!" },
    { name: "Samuel Adeyemi", x: 565, y: 245, dir: "left", palette: { tunic: "#4338ca", hair: "#1e293b", skin: "#8d5524" }, msg: "The Quiet Ledger copied the original Accord page by page. Check the Ledger Archive!" },
  ],
  saffron_reach: [
    { name: "Haji Tariq Mansoor", x: 350, y: 190, dir: "down", palette: { tunic: "#b45309", hair: "#e2e8f0", skin: "#c68642" }, msg: "Lady Seraphina hoards grain while raising spice tolls. Open a rival cooperative market!" },
    { name: "Spice Weaver", x: 560, y: 260, dir: "left", palette: { tunic: "#be123c", hair: "#1e293b", skin: "#c68642" }, msg: "Seraphina loves flattery almost as much as gold—use that against her." },
  ],
  ember_shoals: [
    { name: "Red Ines Calloway", x: 350, y: 190, dir: "down", palette: { tunic: "#991b1b", hair: "#dc2626", trim: "#fbbf24" }, msg: "Keep your word to the Black Tide, and our fleet will break Kessler's blockade." },
    { name: "Shipwright", x: 565, y: 255, dir: "left", palette: { tunic: "#475569", hair: "#3b2314" }, msg: "Admiral Kessler respects courage—or a mutiny from his prison barge crews!" },
  ],
  pearlwater: [
    { name: "Pearl Diver", x: 350, y: 195, dir: "down", palette: { tunic: "#0284c7", hair: "#1e293b", skin: "#8d5524" }, msg: "Maribel Crane falsified our pearl quotas so our families can never pay off the debt." },
    { name: "Harbor Clerk", x: 565, y: 255, dir: "left", palette: { tunic: "#0f766e", hair: "#78350f" }, msg: "Her private ledger is in the Official Hall—audit it and expose the fraud!" },
  ],
  verdant_crown: [
    { name: "Healer Mei Lin", x: 350, y: 195, dir: "down", palette: { tunic: "#15803d", hair: "#0f172a", skin: "#f1c27d" }, msg: "Apothecary Roth locks away grey-fever tonic while people suffer. Help us strike!" },
    { name: "Healer Sanjay", x: 565, y: 255, dir: "left", palette: { tunic: "#047857", hair: "#1e293b", skin: "#8d5524" }, msg: "Unite the healers he trained and Roth will be shamed into opening the stores." },
  ],
  galehaven: [
    { name: "Vineyard Farmer", x: 350, y: 195, dir: "down", palette: { tunic: "#65a30d", hair: "#78350f" }, msg: "Warden Brandt seized our harvest to buy herself a seat on the Gilded Council!" },
    { name: "Mother Anwen", x: 565, y: 255, dir: "left", palette: { tunic: "#6d28d9", hair: "#f8fafc" }, msg: "Call a valley-wide farmers' election, or expose Vask's false promise to her." },
  ],
  frostveil: [
    { name: "Pell Orsted", x: 350, y: 195, dir: "down", palette: { tunic: "#1d4ed8", hair: "#cbd5e1" }, msg: "High Inspector Varga keeps the Watch Ledger here. Show her the True Ledger pages!" },
    { name: "Archivist Scribe", x: 565, y: 255, dir: "left", palette: { tunic: "#334155", hair: "#e2e8f0" }, msg: "Varga truly believes the Council prevents war—prove to her they broke the Accord." },
  ],
  skyglass_isle: [
    { name: "Assembly Herald", x: 350, y: 195, dir: "down", palette: { tunic: "#ca8a04", hair: "#1e293b" }, msg: "Lord Chancellor Vask awaits in the Throne Rotunda. Open the Main Chronicle tab!" },
    { name: "Island Delegate", x: 565, y: 255, dir: "left", palette: { tunic: "#0369a1", hair: "#78350f" }, msg: "All eight islands are watching how you end three hundred years of hidden debt." },
  ],
};

export class TownView2D {
  constructor(canvas, getState, getIslandData, onInteractLandmark, onReturnToSea) {
    this.canvas = canvas; this.ctx = canvas.getContext("2d");
    this.getState = getState; this.getIslandData = getIslandData;
    this.onInteractLandmark = onInteractLandmark; this.onReturnToSea = onReturnToSea;
    this.player = { x: 460, y: 345, dir: "up", frame: 0, tick: 0 };
    this.keys = {}; this.active = false; this.nearbyZone = null;
    this.buildings = [
      { id: "lighthouse", label: "OFFICIAL HALL", x: 110, y: 65, w: 130, h: 78, doorX: 175, doorY: 152 },
      { id: "market", label: "HARBOR MARKET", x: 670, y: 65, w: 130, h: 78, doorX: 735, doorY: 152 },
      { id: "faith_hall", label: "INTERFAITH HALL", x: 110, y: 235, w: 130, h: 78, doorX: 175, doorY: 322 },
      { id: "archive", label: "LEDGER ARCHIVE", x: 670, y: 235, w: 130, h: 78, doorX: 735, doorY: 322 },
    ];
    this.trees = [[50,70],[50,160],[50,250],[50,340],[870,70],[870,160],[870,250],[870,340],[330,75],[580,75],[330,320],[580,320]];
    this.bindEvents();
  }
  enter() { this.active = true; this.activeBubble = null; this.player = { x: 460, y: 345, dir: "up", frame: 0, tick: 0 }; }
  exit() { this.active = false; }
  getNpcs() { return ISLAND_NPCS[this.getIslandData().id] || ISLAND_NPCS.lantern_quay; }
  bindEvents() {
    window.addEventListener("keydown", (e) => {
      if (!this.active) return;
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) { e.preventDefault(); this.keys[k] = true; }
      if ((k === "e" || k === " " || k === "enter") && this.nearbyZone) { e.preventDefault(); this.triggerInteraction(this.nearbyZone); }
    });
    window.addEventListener("keyup", (e) => { this.keys[e.key.toLowerCase()] = false; });
    this.canvas.addEventListener("click", (e) => {
      if (!this.active) return;
      const rect = this.canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      for (const npc of this.getNpcs()) {
        if (Math.hypot(mx - npc.x, my - npc.y) < 28) { this.player.x = npc.x; this.player.y = npc.y + 24; this.player.dir = "up"; this.triggerInteraction(npc); return; }
      }
      for (const b of this.buildings) {
        if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h + 20) { this.player.x = b.doorX; this.player.y = b.doorY; this.triggerInteraction(b); return; }
      }
      if (my > 380) { this.exit(); this.onReturnToSea(); }
    });
  }
  triggerInteraction(zone) {
    if (zone.id === "dock") { this.exit(); this.onReturnToSea(); }
    else if (zone.msg) this.activeBubble = { speaker: zone.name, text: zone.msg, palette: zone.palette };
    else this.onInteractLandmark(zone.id);
  }
  collides(nx, ny) {
    if (nx < 30 || nx > this.canvas.width - 30 || ny < 45 || ny > 415) return true;
    return this.buildings.some(b => nx > b.x - 8 && nx < b.x + b.w + 8 && ny > b.y + 12 && ny < b.y + b.h + 4);
  }
  update() {
    if (!this.active) return;
    const speed = 2.8; let dx = 0, dy = 0;
    if (this.keys["arrowup"] || this.keys["w"]) { dy = -1; this.player.dir = "up"; }
    else if (this.keys["arrowdown"] || this.keys["s"]) { dy = 1; this.player.dir = "down"; }
    else if (this.keys["arrowleft"] || this.keys["a"]) { dx = -1; this.player.dir = "left"; }
    else if (this.keys["arrowright"] || this.keys["d"]) { dx = 1; this.player.dir = "right"; }
    if (dx !== 0 || dy !== 0) {
      this.activeBubble = null;
      const nx = this.player.x + dx * speed, ny = this.player.y + dy * speed;
      if (!this.collides(nx, ny)) { this.player.x = nx; this.player.y = ny; }
      this.player.tick += 1; if (this.player.tick % 8 === 0) this.player.frame += 1;
    } else this.player.frame = 0;
    this.nearbyZone = this.buildings.find(b => Math.hypot(this.player.x - b.doorX, this.player.y - b.doorY) < 28)
      || this.getNpcs().find(npc => Math.hypot(this.player.x - npc.x, this.player.y - npc.y) < 32)
      || (this.player.y > 382 && Math.abs(this.player.x - 460) < 70 ? { id: "dock", label: "Board Ship (Return to Sea)" } : null);
  }
  draw() {
    if (!this.active) return;
    const ctx = this.ctx, state = this.getState(), islData = this.getIslandData(), islState = state.islands[islData.id];
    const theme = BIOME_THEMES[islData.id] || BIOME_THEMES.lantern_quay;
    const tile = 32;
    for (let y = 0; y < 370; y += tile) {
      for (let x = 0; x < this.canvas.width; x += tile) {
        ctx.fillStyle = ((x / tile) + (y / tile)) % 2 === 0 ? theme.tileA : theme.tileB;
        ctx.fillRect(x, y, tile, tile);
        ctx.fillStyle = theme.detail; ctx.fillRect(x + 8, y + 10, 3, 4); ctx.fillRect(x + 22, y + 24, 3, 4);
      }
    }
    ctx.fillStyle = theme.path;
    ctx.fillRect(435, 145, 50, 230); ctx.fillRect(175, 145, 565, 34); ctx.fillRect(175, 315, 565, 34);
    ctx.strokeStyle = theme.pathBorder; ctx.lineWidth = 2; ctx.strokeRect(435, 145, 50, 230);
    ctx.fillStyle = theme.shore; ctx.fillRect(0, 365, this.canvas.width, 18);
    ctx.fillStyle = theme.sea; ctx.fillRect(0, 383, this.canvas.width, 57);
    ctx.fillStyle = "#92400e"; ctx.fillRect(425, 365, 70, 55); ctx.strokeStyle = "#451a03"; ctx.strokeRect(425, 365, 70, 55);
    for (const [tx, ty] of this.trees) drawBiomeFeature(ctx, tx, ty, theme.treeType);
    this.buildings.forEach((b, idx) => {
      drawPixelBuilding(ctx, b.x, b.y, b.w, b.h, idx % 2 === 0 ? theme.roofA : theme.roofB, "#fef3c7", b.label);
      drawPixelLantern(ctx, b.doorX + 26, b.doorY - 6, islState.liberated);
    });
    for (const npc of this.getNpcs()) drawPixelCharacter(ctx, npc.x, npc.y, npc.dir, 0, npc.palette);
    drawPixelCharacter(ctx, this.player.x, this.player.y, this.player.dir, this.player.frame, { tunic: "#1d4ed8", trim: "#fbbf24" });
    if (this.nearbyZone) {
      const label = this.nearbyZone.label || `Talk to ${this.nearbyZone.name}`;
      ctx.fillStyle = "#0f172a"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(this.player.x - 105, this.player.y - 46, 210, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde047"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(`[E / SPACE] ${label}`, this.player.x, this.player.y - 31);
    }
    if (this.activeBubble) {
      ctx.fillStyle = "#0f172a"; ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(36, 338, 848, 90, 8); ctx.fill(); ctx.stroke();
      drawPixelPortrait(ctx, 50, 349, 68, this.activeBubble.palette);
      ctx.fillStyle = "#fde047"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
      ctx.fillText(this.activeBubble.speaker.toUpperCase(), 132, 366);
      ctx.fillStyle = "#f8fafc"; ctx.font = "13px monospace"; ctx.fillText(this.activeBubble.text, 132, 390);
      ctx.fillStyle = "#94a3b8"; ctx.font = "11px monospace"; ctx.fillText("(Walk away to close)", 132, 414);
    }
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)"; ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2;
    ctx.fillRect(12, 10, 455, 28); ctx.strokeRect(12, 10, 455, 28);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 12px monospace"; ctx.textAlign = "left";
    ctx.fillText(`${islData.name.toUpperCase()} • WASD/Arrows to Walk • E/Click Doors & NPCs`, 22, 28);
  }
}
