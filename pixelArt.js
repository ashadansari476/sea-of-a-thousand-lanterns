export const BIOME_THEMES = {
  lantern_quay: { tileA: "#4ade80", tileB: "#22c55e", detail: "#16a34a", path: "#e7e5e4", pathBorder: "#a8a29e", shore: "#fde047", sea: "#0284c7", treeType: "oak", roofA: "#b91c1c", roofB: "#0369a1", flower: "#f43f5e" },
  saffron_reach: { tileA: "#fcd34d", tileB: "#fbbf24", detail: "#d97706", path: "#fed7aa", pathBorder: "#c2410c", shore: "#fef08a", sea: "#0891b2", treeType: "palm", roofA: "#c2410c", roofB: "#b45309", flower: "#f97316" },
  ember_shoals: { tileA: "#334155", tileB: "#1e293b", detail: "#ea580c", path: "#64748b", pathBorder: "#0f172a", shore: "#9a3412", sea: "#7f1d1d", treeType: "lava", roofA: "#991b1b", roofB: "#475569", flower: "#fb923c" },
  pearlwater: { tileA: "#fef9c3", tileB: "#fef08a", detail: "#38bdf8", path: "#f8fafc", pathBorder: "#7dd3fc", shore: "#bae6fd", sea: "#06b6d4", treeType: "palm", roofA: "#0284c7", roofB: "#0d9488", flower: "#38bdf8" },
  verdant_crown: { tileA: "#16a34a", tileB: "#15803d", detail: "#14532d", path: "#d6d3d1", pathBorder: "#78716c", shore: "#bef264", sea: "#0f766e", treeType: "jungle", roofA: "#047857", roofB: "#a16207", flower: "#fde047" },
  galehaven: { tileA: "#a3e635", tileB: "#84cc16", detail: "#eab308", path: "#e7e5e4", pathBorder: "#78350f", shore: "#fde047", sea: "#0369a1", treeType: "oak", roofA: "#7e22ce", roofB: "#b45309", flower: "#c084fc" },
  frostveil: { tileA: "#f1f5f9", tileB: "#e2e8f0", detail: "#93c5fd", path: "#cbd5e1", pathBorder: "#64748b", shore: "#bae6fd", sea: "#1e3a8a", treeType: "pine", roofA: "#1d4ed8", roofB: "#4338ca", flower: "#60a5fa" },
  skyglass_isle: { tileA: "#f8fafc", tileB: "#f1f5f9", detail: "#fde047", path: "#fef3c7", pathBorder: "#d97706", shore: "#fde68a", sea: "#0284c7", treeType: "crystal", roofA: "#ca8a04", roofB: "#0284c7", flower: "#facc15" },
};

export function drawPixelCharacter(ctx, x, y, dir = "down", frame = 0, palette = {}) {
  const { skin = "#f5cba7", hair = "#3b2314", tunic = "#2563eb", trim = "#f59e0b", pants = "#1e293b" } = palette;
  const f = frame % 4;
  const bob = (f === 1 || f === 3) ? -2 : 0;
  const stride = f === 1 ? 3 : f === 3 ? -3 : 0;
  const px = Math.round(x), py = Math.round(y + bob);

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath(); ctx.ellipse(px, Math.round(y + 14), 10, 4, 0, 0, Math.PI * 2); ctx.fill();

  // Legs with 4-step cycle
  ctx.fillStyle = pants;
  ctx.fillRect(px - 6, py + 5 + stride * 0.5, 5, 8);
  ctx.fillRect(px + 1, py + 5 - stride * 0.5, 5, 8);

  // Cloak / Tunic
  ctx.fillStyle = tunic;
  ctx.fillRect(px - 8, py - 5, 16, 11);
  ctx.fillStyle = trim;
  ctx.fillRect(px - 8, py + 3, 16, 2);
  ctx.fillRect(px - 2, py - 5, 4, 10);

  // Arms
  ctx.fillStyle = skin;
  ctx.fillRect(px - 11, py - 4 - stride * 0.6, 3, 8);
  ctx.fillRect(px + 8, py - 4 + stride * 0.6, 3, 8);

  // Head
  ctx.fillStyle = skin;
  ctx.fillRect(px - 7, py - 17, 14, 12);

  // Hair
  ctx.fillStyle = hair;
  ctx.fillRect(px - 8, py - 19, 16, 5);
  if (dir === "up") ctx.fillRect(px - 8, py - 17, 16, 12);
  else if (dir === "left") ctx.fillRect(px + 3, py - 17, 5, 11);
  else if (dir === "right") ctx.fillRect(px - 8, py - 17, 5, 11);
  else { ctx.fillRect(px - 8, py - 17, 3, 9); ctx.fillRect(px + 5, py - 17, 3, 9); }

  // Eyes
  if (dir !== "up") {
    ctx.fillStyle = "#0f172a";
    const ox = dir === "left" ? -3 : dir === "right" ? 3 : 0;
    ctx.fillRect(px - 4 + ox, py - 12, 2, 3);
    ctx.fillRect(px + 2 + ox, py - 12, 2, 3);
  }
}

export function drawPixelPortrait(ctx, x, y, size, palette = {}, expr = "neutral") {
  const { skin = "#f5cba7", hair = "#3b2314", tunic = "#2563eb", trim = "#f59e0b" } = palette;
  ctx.fillStyle = "#1e293b"; ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2; ctx.strokeRect(x, y, size, size);
  const cx = x + size / 2, cy = y + size / 2;

  ctx.fillStyle = tunic; ctx.fillRect(cx - 22, cy + 12, 44, 20);
  ctx.fillStyle = trim; ctx.fillRect(cx - 6, cy + 12, 12, 20);
  ctx.fillStyle = skin; ctx.fillRect(cx - 15, cy - 18, 30, 28);
  ctx.fillStyle = hair; ctx.fillRect(cx - 17, cy - 22, 34, 11);
  ctx.fillRect(cx - 17, cy - 15, 5, 20); ctx.fillRect(cx + 12, cy - 15, 5, 20);

  // Eyebrows & Eyes by expression
  ctx.fillStyle = "#0f172a";
  if (expr === "angry") {
    ctx.fillRect(cx - 10, cy - 10, 7, 2);
    ctx.fillRect(cx + 3, cy - 10, 7, 2);
  } else {
    ctx.fillRect(cx - 9, cy - 11, 6, 2);
    ctx.fillRect(cx + 3, cy - 11, 6, 2);
  }
  ctx.fillRect(cx - 8, cy - 6, 4, 5);
  ctx.fillRect(cx + 4, cy - 6, 4, 5);

  // Mouth
  if (expr === "happy") {
    ctx.fillRect(cx - 6, cy + 4, 12, 2);
    ctx.fillRect(cx - 8, cy + 2, 2, 2);
    ctx.fillRect(cx + 6, cy + 2, 2, 2);
  } else if (expr === "angry") {
    ctx.fillRect(cx - 6, cy + 5, 12, 2);
    ctx.fillRect(cx - 8, cy + 7, 2, 2);
    ctx.fillRect(cx + 6, cy + 7, 2, 2);
  } else {
    ctx.fillRect(cx - 5, cy + 5, 10, 2);
  }
}

export function drawPixelBuilding(ctx, x, y, w, h, roofColor = "#b91c1c", wallColor = "#fef3c7", label = "") {
  ctx.fillStyle = "rgba(0,0,0,0.32)"; ctx.fillRect(x + 5, y + 7, w, h);
  ctx.fillStyle = wallColor; ctx.fillRect(x, y + 22, w, h - 22);
  ctx.strokeStyle = "#451a03"; ctx.lineWidth = 2; ctx.strokeRect(x, y + 22, w, h - 22);

  // Timber beams
  ctx.fillStyle = "#92400e";
  ctx.fillRect(x + 4, y + 22, 4, h - 22);
  ctx.fillRect(x + w - 8, y + 22, 4, h - 22);

  // Pitched roof
  ctx.fillStyle = roofColor;
  ctx.beginPath(); ctx.moveTo(x - 8, y + 24); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w + 8, y + 24); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Door
  ctx.fillStyle = "#78350f"; ctx.fillRect(x + w / 2 - 10, y + h - 26, 20, 26);
  ctx.fillStyle = "#fbbf24"; ctx.fillRect(x + w / 2 + 4, y + h - 13, 3, 3);

  // Windows with warm glow
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(x + 16, y + 34, 14, 14);
  ctx.fillRect(x + w - 30, y + 34, 14, 14);
  ctx.strokeRect(x + 16, y + 34, 14, 14);
  ctx.strokeRect(x + w - 30, y + 34, 14, 14);

  if (label) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)"; ctx.fillRect(x + w / 2 - 74, y - 22, 148, 18);
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 1; ctx.strokeRect(x + w / 2 - 74, y - 22, 148, 18);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center"; ctx.fillText(label, x + w / 2, y - 9);
  }
}

export function drawFlowerPatch(ctx, x, y, color = "#f43f5e") {
  ctx.fillStyle = "#15803d";
  ctx.fillRect(x - 8, y - 6, 16, 12);
  ctx.fillStyle = color;
  ctx.fillRect(x - 6, y - 4, 4, 4);
  ctx.fillRect(x + 2, y - 2, 4, 4);
  ctx.fillStyle = "#fde047";
  ctx.fillRect(x - 1, y - 5, 3, 3);
}

export function drawFence(ctx, x, y, w) {
  ctx.fillStyle = "#92400e";
  ctx.fillRect(x, y + 4, w, 4);
  for (let fx = x; fx <= x + w; fx += 16) {
    ctx.fillRect(fx, y, 4, 14);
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
    const g = ctx.createRadialGradient(x, y - 18, 2, x, y - 18, 34);
    g.addColorStop(0, "rgba(253, 224, 71, 0.7)"); g.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 18, 34, 0, Math.PI * 2); ctx.fill();
  }
}
