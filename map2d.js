import { ISLANDS_DATA } from "./data/worldData.js";
import { TownView2D } from "./town2d.js";

export class SeaMap2D {
  constructor(canvas, getState, onDockIsland, onTownLandmark) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.getState = getState;
    this.onDockIsland = onDockIsland;

    const startIsl = ISLANDS_DATA[getState().player.currentIsland] || ISLANDS_DATA.lantern_quay;
    this.ship = { x: startIsl.x, y: startIsl.y + 28, targetX: startIsl.x, targetY: startIsl.y + 28, angle: 0 };
    this.keys = {};
    this.waveTime = 0;
    this.hoveredIsland = null;

    this.townView = new TownView2D(
      canvas,
      getState,
      () => ISLANDS_DATA[getState().player.currentIsland],
      onTownLandmark,
      () => {}
    );

    this.bindEvents();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  enterTown() {
    this.townView.enter();
  }

  exitTown() {
    this.townView.exit();
  }

  bindEvents() {
    window.addEventListener("keydown", (e) => {
      if (this.townView.active) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(e.key)) {
        this.keys[e.key.toLowerCase()] = true;
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    this.canvas.addEventListener("mousemove", (e) => {
      if (this.townView.active) return;
      const rect = this.canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      this.hoveredIsland = null;
      for (const isl of Object.values(ISLANDS_DATA)) {
        if (Math.hypot(mx - isl.x, my - isl.y) < 34) {
          this.hoveredIsland = isl;
          break;
        }
      }
      this.canvas.style.cursor = this.hoveredIsland ? "pointer" : "crosshair";
    });

    this.canvas.addEventListener("click", (e) => {
      if (this.townView.active) return;
      const rect = this.canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      this.ship.targetX = mx;
      this.ship.targetY = my;

      for (const isl of Object.values(ISLANDS_DATA)) {
        if (Math.hypot(mx - isl.x, my - isl.y) < 34) {
          this.ship.targetX = isl.x;
          this.ship.targetY = isl.y + 26;
          this.pendingDock = isl.id;
          return;
        }
      }
      this.pendingDock = null;
    });
  }

  update() {
    if (this.townView.active) {
      this.townView.update();
      return;
    }
    this.waveTime += 0.04;
    const speed = 2.8;
    let dx = 0;
    let dy = 0;

    if (this.keys["arrowup"] || this.keys["w"]) dy -= 1;
    if (this.keys["arrowdown"] || this.keys["s"]) dy += 1;
    if (this.keys["arrowleft"] || this.keys["a"]) dx -= 1;
    if (this.keys["arrowright"] || this.keys["d"]) dx += 1;

    if (dx !== 0 || dy !== 0) {
      this.pendingDock = null;
      const len = Math.hypot(dx, dy);
      this.ship.x = Math.max(20, Math.min(this.canvas.width - 20, this.ship.x + (dx / len) * speed));
      this.ship.y = Math.max(20, Math.min(this.canvas.height - 20, this.ship.y + (dy / len) * speed));
      this.ship.targetX = this.ship.x;
      this.ship.targetY = this.ship.y;
      this.ship.angle = Math.atan2(dy, dx);
    } else {
      const dist = Math.hypot(this.ship.targetX - this.ship.x, this.ship.targetY - this.ship.y);
      if (dist > 3) {
        const vx = ((this.ship.targetX - this.ship.x) / dist) * speed;
        const vy = ((this.ship.targetY - this.ship.y) / dist) * speed;
        this.ship.x += vx;
        this.ship.y += vy;
        this.ship.angle = Math.atan2(vy, vx);
      } else if (this.pendingDock) {
        const dockId = this.pendingDock;
        this.pendingDock = null;
        this.onDockIsland(dockId);
      }
    }

    if (dx !== 0 || dy !== 0) {
      for (const isl of Object.values(ISLANDS_DATA)) {
        if (Math.hypot(this.ship.x - isl.x, this.ship.y - isl.y) < 30 && this.getState().player.currentIsland !== isl.id) {
          this.onDockIsland(isl.id);
        }
      }
    }
  }

  draw() {
    if (this.townView.active) {
      this.townView.draw();
      return;
    }
    const ctx = this.ctx;
    const state = this.getState();
    const slot = state.calendar.slotIndex;

    const seaPalettes = [
      ["#0c4a6e", "#075985"],
      ["#0369a1", "#0284c7"],
      ["#1e1b4b", "#312e81"],
      ["#020617", "#0f172a"],
    ];
    const [c1, c2] = seaPalettes[slot] || seaPalettes[0];
    const grad = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1.5;
    for (let y = 30; y < this.canvas.height; y += 45) {
      ctx.beginPath();
      for (let x = 0; x <= this.canvas.width; x += 25) {
        const wy = y + Math.sin(x * 0.03 + this.waveTime + y) * 4;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.22)";
    const list = Object.values(ISLANDS_DATA);
    for (let i = 0; i < list.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(list[i].x, list[i].y);
      ctx.lineTo(list[i + 1].x, list[i + 1].y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    for (const isl of list) {
      const islState = state.islands[isl.id];
      const isCurrent = state.player.currentIsland === isl.id;
      const isHovered = this.hoveredIsland?.id === isl.id;

      const aura = ctx.createRadialGradient(isl.x, isl.y, 8, isl.x, isl.y, islState.liberated ? 46 : 34);
      aura.addColorStop(0, islState.liberated ? "rgba(251, 191, 36, 0.55)" : "rgba(239, 68, 68, 0.25)");
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(isl.x, isl.y, 46, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = islState.liberated ? "#15803d" : "#334155";
      ctx.strokeStyle = isCurrent ? "#38bdf8" : isHovered ? "#fbbf24" : "#94a3b8";
      ctx.lineWidth = isCurrent || isHovered ? 3 : 1.5;
      ctx.beginPath();
      ctx.arc(isl.x, isl.y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = islState.liberated ? "#fde047" : "#f87171";
      ctx.beginPath();
      ctx.arc(isl.x, isl.y - 4, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 12px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(isl.name, isl.x, isl.y + 36);
      ctx.fillStyle = islState.liberated ? "#fde047" : "#cbd5e1";
      ctx.font = "10px system-ui";
      ctx.fillText(islState.liberated ? "★ Liberated" : `Support ${islState.support}%`, isl.x, isl.y + 49);
    }

    ctx.save();
    ctx.translate(this.ship.x, this.ship.y);
    ctx.rotate(this.ship.angle);
    ctx.fillStyle = "#d97706";
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-10, -7);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-10, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(-5, -9);
    ctx.lineTo(-5, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fillRect(10, 10, 420, 26);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "12px system-ui";
    ctx.textAlign = "left";
    ctx.fillText("2D SEA CHART: Click any island to sail & dock, or steer with WASD / Arrows", 18, 27);
  }

  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(this.loop);
  }
}
