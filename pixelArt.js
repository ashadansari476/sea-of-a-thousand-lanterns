export const BIOME_THEMES = {
  lantern_quay: { tileA: "#4ade80", tileB: "#22c55e", detail: "#16a34a", path: "#e7e5e4", pathBorder: "#a8a29e", shore: "#fde047", sea: "#0284c7", treeType: "oak", roofA: "#b91c1c", roofB: "#0369a1" },
  saffron_reach: { tileA: "#fcd34d", tileB: "#fbbf24", detail: "#d97706", path: "#fed7aa", pathBorder: "#c2410c", shore: "#fef08a", sea: "#0891b2", treeType: "palm", roofA: "#c2410c", roofB: "#b45309" },
  ember_shoals: { tileA: "#334155", tileB: "#1e293b", detail: "#ea580c", path: "#64748b", pathBorder: "#0f172a", shore: "#9a3412", sea: "#7f1d1d", treeType: "lava", roofA: "#991b1b", roofB: "#475569" },
  pearlwater: { tileA: "#fef9c3", tileB: "#fef08a", detail: "#38bdf8", path: "#f8fafc", pathBorder: "#7dd3fc", shore: "#bae6fd", sea: "#06b6d4", treeType: "palm", roofA: "#0284c7", roofB: "#0d9488" },
  verdant_crown: { tileA: "#16a34a", tileB: "#15803d", detail: "#14532d", path: "#d6d3d1", pathBorder: "#78716c", shore: "#bef264", sea: "#0f766e", treeType: "jungle", roofA: "#047857", roofB: "#a16207" },
  galehaven: { tileA: "#a3e635", tileB: "#84cc16", detail: "#eab308", path: "#e7e5e4", pathBorder: "#78350f", shore: "#fde047", sea: "#0369a1", treeType: "oak", roofA: "#7e22ce", roofB: "#b45309" },
  frostveil: { tileA: "#f1f5f9", tileB: "#e2e8f0", detail: "#93c5fd", path: "#cbd5e1", pathBorder: "#64748b", shore: "#bae6fd", sea: "#1e3a8a", treeType: "pine", roofA: "#1d4ed8", roofB: "#4338ca" },
  skyglass_isle: { tileA: "#f8fafc", tileB: "#f1f5f9", detail: "#fde047", path: "#fef3c7", pathBorder: "#d97706", shore: "#fde68a", sea: "#0284c7", treeType: "crystal", roofA: "#ca8a04", roofB: "#0284c7" },
};

export function drawPixelCharacter(ctx, x, y, dir = "down", frame = 0, palette = {}) {
  const { skin = "#f5cba7", hair = "#3b2314", tunic = "#2563eb", trim = "#f59e0b", pants = "#1e293b" } = palette;
  const bob = frame % 2 === 1 ? -2 : 0;
  const step = frame % 2 === 1 ? 2 : -2;
  const px = Math.round(x), py = Math.round(y + bob);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(px, Math.round(y + 13), 9, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = pants;
  ctx.fillRect(px - 6, py + 5 + (dir === "left" || dir === "right" ? step : 0), 5, 7);
  ctx.fillRect(px + 1, py + 5 - (dir === "left" || dir === "right" ? step : 0), 5, 7);
  ctx.fillStyle = tunic; ctx.fillRect(px - 7, py - 4, 14, 10);
  ctx.fillStyle = trim; ctx.fillRect(px - 7, py + 3, 14, 2);
  ctx.fillStyle = skin;
  ctx.fillRect(px - 10, py - 3 - step * 0.5, 3, 7);
  ctx.fillRect(px + 7, py - 3 + step * 0.5, 3, 7);
  ctx.fillRect(px - 7, py - 16, 14, 12);
  ctx.fillStyle = hair; ctx.fillRect(px - 8, py - 18, 16, 5);
  if (dir === "up") ctx.fillRect(px - 8, py - 16, 16, 11);
  else if (dir === "left") ctx.fillRect(px + 3, py - 16, 5, 10);
  else if (dir === "right") ctx.fillRect(px - 8, py - 16, 5, 10);
  else { ctx.fillRect(px - 8, py - 16, 3, 8); ctx.fillRect(px + 5, py - 16, 3, 8); }
  if (dir !== "up") {
    ctx.fillStyle = "#0f172a";
    const ox = dir === "left" ? -3 : dir === "right" ? 3 : 0;
    ctx.fillRect(px - 4 + ox, py - 11, 2, 3); ctx.fillRect(px + 2 + ox, py - 11, 2, 3);
  }
}

export function drawPixelPortrait(ctx, x, y, size, palette = {}) {
  const { skin = "#f5cba7", hair = "#3b2314", tunic = "#2563eb", trim = "#f59e0b" } = palette;
  ctx.fillStyle = "#1e293b"; ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2; ctx.strokeRect(x, y, size, size);
  const cx = x + size / 2, cy = y + size / 2;
  ctx.fillStyle = tunic; ctx.fillRect(cx - 20, cy + 10, 40, 18);
  ctx.fillStyle = trim; ctx.fillRect(cx - 6, cy + 10, 12, 18);
  ctx.fillStyle = skin; ctx.fillRect(cx - 14, cy - 16, 28, 26);
  ctx.fillStyle = hair; ctx.fillRect(cx - 16, cy - 20, 32, 10);
  ctx.fillRect(cx - 16, cy - 14, 5, 18); ctx.fillRect(cx + 11, cy - 14, 5, 18);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(cx - 8, cy - 5, 4, 5); ctx.fillRect(cx + 4, cy - 5, 4, 5); ctx.fillRect(cx - 5, cy + 4, 10, 2);
}

export function drawPixelBuilding(ctx, x, y, w, h, roofColor = "#b91c1c", wallColor = "#fef3c7", label = "") {
  ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(x + 4, y + 6, w, h);
  ctx.fillStyle = wallColor; ctx.fillRect(x, y + 18, w, h - 18);
  ctx.strokeStyle = "#451a03"; ctx.lineWidth = 2; ctx.strokeRect(x, y + 18, w, h - 18);
  ctx.fillStyle = roofColor;
  ctx.beginPath(); ctx.moveTo(x - 6, y + 20); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w + 6, y + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#78350f"; ctx.fillRect(x + w / 2 - 8, y + h - 22, 16, 22);
  ctx.fillStyle = "#fbbf24"; ctx.fillRect(x + w / 2 + 3, y + h - 11, 3, 3);
  ctx.fillStyle = "#38bdf8"; ctx.fillRect(x + 12, y + 28, 12, 12); ctx.fillRect(x + w - 24, y + 28, 12, 12);
  if (label) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)"; ctx.fillRect(x + w / 2 - 70, y - 20, 140, 16);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center"; ctx.fillText(label, x + w / 2, y - 9);
  }
}

export function drawBiomeFeature(ctx, x, y, type = "oak") {
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(x, y + 14, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (type === "palm") {
    ctx.fillStyle = "#92400e"; ctx.fillRect(x - 3, y - 6, 6, 20);
    ctx.fillStyle = "#16a34a"; ctx.beginPath();
    ctx.ellipse(x - 10, y - 8, 11, 4, -0.3, 0, Math.PI * 2);
    ctx.ellipse(x + 10, y - 8, 11, 4, 0.3, 0, Math.PI * 2);
    ctx.ellipse(x, y - 13, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
  } else if (type === "pine") {
    ctx.fillStyle = "#78350f"; ctx.fillRect(x - 3, y + 4, 6, 10);
    ctx.fillStyle = "#0f766e"; ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.lineTo(x - 14, y + 5); ctx.lineTo(x + 14, y + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.lineTo(x - 6, y - 10); ctx.lineTo(x + 6, y - 10); ctx.closePath(); ctx.fill();
  } else if (type === "lava") {
    ctx.fillStyle = "#475569"; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  } else if (type === "crystal") {
    ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x - 10, y + 6); ctx.lineTo(x, y + 14); ctx.lineTo(x + 10, y + 6); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = "#78350f"; ctx.fillRect(x - 4, y, 8, 14);
    ctx.fillStyle = type === "jungle" ? "#14532d" : "#15803d"; ctx.beginPath(); ctx.arc(x, y - 6, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(x - 4, y - 9, 9, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawPixelLantern(ctx, x, y, lit = true) {
  ctx.fillStyle = "#334155"; ctx.fillRect(x - 2, y - 16, 4, 24);
  ctx.fillStyle = lit ? "#fde047" : "#475569"; ctx.fillRect(x - 5, y - 22, 10, 8);
  if (lit) {
    const g = ctx.createRadialGradient(x, y - 18, 2, x, y - 18, 28);
    g.addColorStop(0, "rgba(253, 224, 71, 0.65)"); g.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 18, 28, 0, Math.PI * 2); ctx.fill();
  }
}
