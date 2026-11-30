import { type PortfolioProject } from "@/data/projects";

const PALETTE = {
  alabaster: "#F8F7F4",
  travertine: "#E5E2DC",
  travertineDark: "#D5D0C7",
  obsidian: "#141413",
  terracotta: "#C84B31",
  slate: "#64748B",
} as const;

export function drawCyberClassicalArtwork(
  ctx: CanvasRenderingContext2D,
  project: PortfolioProject,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();

  // Warm travertine/alabaster architectural plate ground
  const bgGrad = ctx.createLinearGradient(x, y, x + width, y + height);
  bgGrad.addColorStop(0, "#EFECE6");
  bgGrad.addColorStop(0.55, "#E5E2DC");
  bgGrad.addColorStop(1, "#DCD7CE");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(x, y, width, height);

  // Fine architectural measurement grid
  ctx.strokeStyle = "rgba(20, 20, 19, 0.07)";
  ctx.lineWidth = 1;
  const gridStep = Math.round(width / 10);
  for (let gx = x + gridStep; gx < x + width; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + height);
    ctx.stroke();
  }
  for (let gy = y + gridStep; gy < y + height; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + width, gy);
    ctx.stroke();
  }

  const cx = x + width * 0.5;
  const cy = y + height * 0.5;
  const minDim = Math.min(width, height);

  // Bespoke Cyber-Classical illustration per work (I - VI)
  switch (project.index) {
    case 0: {
      // I: Monolito Sintético — Doric fluted monolith + SDF distance contours
      const colW = minDim * 0.34;
      const colH = height * 0.64;
      const colX = cx - colW * 0.5;
      const colY = cy - colH * 0.46;

      // Shadow plinth
      ctx.fillStyle = "rgba(20, 20, 19, 0.12)";
      ctx.fillRect(colX + 14, colY + 14, colW, colH);

      // Alabaster monolith body
      ctx.fillStyle = PALETTE.alabaster;
      ctx.strokeStyle = PALETTE.obsidian;
      ctx.lineWidth = 1.5;
      ctx.fillRect(colX, colY, colW, colH);
      ctx.strokeRect(colX, colY, colW, colH);

      // Vertical Doric flutes
      const flutes = 7;
      for (let i = 1; i < flutes; i++) {
        const fx = colX + (colW / flutes) * i;
        ctx.strokeStyle =
          i > 4 ? "rgba(20, 20, 19, 0.45)" : "rgba(20, 20, 19, 0.18)";
        ctx.beginPath();
        ctx.moveTo(fx, colY + 18);
        ctx.lineTo(fx, colY + colH - 18);
        ctx.stroke();
      }

      // SDF laser scan rings in Terracotta
      ctx.strokeStyle = PALETTE.terracotta;
      ctx.lineWidth = 1.6;
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.ellipse(
          cx,
          colY + colH * (0.28 + r * 0.22),
          colW * 0.72,
          minDim * 0.08,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      break;
    }

    case 1: {
      // II: Telemetría Helios — Classical astrolabe orbital rings & ephemeris vectors
      const radii = [0.36, 0.27, 0.18, 0.09];
      radii.forEach((rf, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, minDim * rf, 0, Math.PI * 2);
        ctx.strokeStyle =
          idx === 1 ? PALETTE.terracotta : "rgba(20, 20, 19, 0.55)";
        ctx.lineWidth = idx === 1 ? 1.8 : 1.2;
        ctx.stroke();
      });

      // Astrolabe diagonal axes & degree ticks
      for (let a = 0; a < 12; a++) {
        const angle = (a * Math.PI) / 6;
        const rInner = minDim * 0.09;
        const rOuter = minDim * 0.39;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
        ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
        ctx.strokeStyle = "rgba(20, 20, 19, 0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Terracotta solar node
      ctx.fillStyle = PALETTE.terracotta;
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(-0.65) * minDim * 0.27,
        cy + Math.sin(-0.65) * minDim * 0.27,
        6,
        0,
        Math.PI * 2
      );
      ctx.fill();
      break;
    }

    case 2: {
      // III: Ágora Neural — Classical colonnade perspective + neural graph topology
      const nodes: Array<{ x: number; y: number; accent: boolean }> = [];
      const cols = 5;
      const rows = 5;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx =
            x + width * 0.2 + (c / (cols - 1)) * width * 0.6 + ((r % 2) - 0.5) * 14;
          const ny = y + height * 0.2 + (r / (rows - 1)) * height * 0.6;
          nodes.push({
            x: nx,
            y: ny,
            accent: (r === 2 && c === 2) || (r === 1 && c === 3),
          });
        }
      }

      // Graph edges
      ctx.lineWidth = 1.1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < minDim * 0.26) {
            ctx.strokeStyle =
              nodes[i].accent || nodes[j].accent
                ? "rgba(200, 75, 49, 0.65)"
                : "rgba(20, 20, 19, 0.28)";
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Graph vertices
      nodes.forEach((n) => {
        ctx.fillStyle = n.accent ? PALETTE.terracotta : PALETTE.obsidian;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.accent ? 5.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 3: {
      // IV: Cronos Óptico — Suspended Roman serif glyph & concentric chronometer rings
      ctx.strokeStyle = "rgba(20, 20, 19, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.terracotta;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.29, -0.4, Math.PI * 1.15);
      ctx.stroke();

      ctx.fillStyle = PALETTE.obsidian;
      ctx.font = `500 ${Math.round(minDim * 0.34)}px "Cormorant Garamond", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("IV", cx, cy + 4);
      break;
    }

    case 4: {
      // V: Vesta Acústica — Cymatic standing wave interference patterns in travertine
      for (let w = 0; w < 14; w++) {
        const wy = y + height * 0.2 + (w / 13) * height * 0.6;
        ctx.beginPath();
        for (let s = 0; s <= 60; s++) {
          const t = s / 60;
          const wx = x + width * 0.14 + t * width * 0.72;
          const env = Math.sin(t * Math.PI);
          const waveY =
            wy +
            Math.sin(t * Math.PI * 4 + w * 0.55) *
              env *
              (minDim * 0.045);
          if (s === 0) ctx.moveTo(wx, waveY);
          else ctx.lineTo(wx, waveY);
        }
        ctx.strokeStyle =
          w === 6 || w === 7
            ? PALETTE.terracotta
            : "rgba(20, 20, 19, 0.42)";
        ctx.lineWidth = w === 6 || w === 7 ? 1.8 : 1.1;
        ctx.stroke();
      }
      break;
    }

    default: {
      // VI: Archivo Éter — LiDAR scanline point-cloud bust & terracotta laser plane
      const rows = 26;
      const cols = 22;
      for (let r = 0; r < rows; r++) {
        const ny = (r / (rows - 1) - 0.5) * 2;
        for (let c = 0; c < cols; c++) {
          const nx = (c / (cols - 1) - 0.5) * 2;
          const d2 = nx * nx * 1.35 + ny * ny * 0.95;
          if (d2 > 0.85) continue;
          const px = cx + nx * minDim * 0.31;
          const py = cy + ny * minDim * 0.35;
          const isLaser = Math.abs(ny - 0.08) < 0.09 || nx > 0.25;
          ctx.fillStyle = isLaser ? PALETTE.terracotta : PALETTE.obsidian;
          ctx.fillRect(px, py, isLaser ? 3 : 2.2, isLaser ? 3 : 2.2);
        }
      }
      // Horizontal terracotta LiDAR laser line
      ctx.strokeStyle = PALETTE.terracotta;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + width * 0.12, cy + minDim * 0.03);
      ctx.lineTo(x + width * 0.88, cy + minDim * 0.03);
      ctx.stroke();
      break;
    }
  }

  // Technical corner registration marks inside the plate
  const mark = 10;
  const pad = 12;
  ctx.strokeStyle = "rgba(20, 20, 19, 0.45)";
  ctx.lineWidth = 1;
  // Top-left
  ctx.beginPath();
  ctx.moveTo(x + pad, y + pad + mark);
  ctx.lineTo(x + pad, y + pad);
  ctx.lineTo(x + pad + mark, y + pad);
  ctx.stroke();
  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(x + width - pad, y + height - pad - mark);
  ctx.lineTo(x + width - pad, y + height - pad);
  ctx.lineTo(x + width - pad - mark, y + height - pad);
  ctx.stroke();

  // Subtle plate index stamp
  ctx.fillStyle = PALETTE.slate;
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "bottom";
  ctx.fillText(`FIG. ${project.roman} // ${project.coords}`, x + pad + 4, y + height - pad);

  ctx.restore();
}
