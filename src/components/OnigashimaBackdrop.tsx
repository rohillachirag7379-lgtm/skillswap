import React, { useEffect, useRef } from 'react';

interface OnigashimaBackdropProps {
  reducedMotion: boolean;
  isDark: boolean;
  activeMemberId: string;
  clashPulse: number;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  tone: 'amber' | 'crimson' | 'violet' | 'accent';
}

interface WindStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface LightningBranch {
  points: Array<{ x: number; y: number }>;
  width: number;
}

interface LightningBolt {
  branches: LightningBranch[];
  life: number;
  maxLife: number;
  color: string;
  glow: string;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface StormCloud {
  xFrac: number;
  yFrac: number;
  rx: number;
  ry: number;
  speed: number;
  phase: number;
  hue: 'crimson' | 'violet' | 'indigo' | 'accent';
}

const MEMBER_AURAS: Record<string, { rgb: string; label: string }> = {
  luffy: { rgb: '244, 63, 94', label: 'Crimson Conqueror' },
  zoro: { rgb: '16, 185, 129', label: 'Emerald Asura' },
  nami: { rgb: '245, 158, 11', label: 'Amber Cyclone' },
  usopp: { rgb: '139, 92, 246', label: 'Violet Kabuto' },
};

function generateJaggedSegment(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displace: number,
  depth: number
): Array<{ x: number; y: number }> {
  if (depth === 0) {
    return [
      { x: x1, y: y1 },
      { x: x2, y: y2 },
    ];
  }
  const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * displace * 0.45;
  const left = generateJaggedSegment(x1, y1, midX, midY, displace * 0.55, depth - 1);
  const right = generateJaggedSegment(midX, midY, x2, y2, displace * 0.55, depth - 1);
  return [...left.slice(0, -1), ...right];
}

function createProceduralBolt(
  width: number,
  height: number,
  accentRgb: string,
  fromX?: number
): LightningBolt {
  const startX = fromX ?? width * (0.18 + Math.random() * 0.68);
  const startY = -10;
  const endX = startX + (Math.random() - 0.5) * width * 0.24;
  const endY = height * (0.34 + Math.random() * 0.36);

  const mainPoints = generateJaggedSegment(startX, startY, endX, endY, 95, 4);
  const branches: LightningBranch[] = [{ points: mainPoints, width: 2.3 }];

  // Add 2-3 procedural side forks
  const branchCount = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < branchCount; i += 1) {
    const idx = Math.max(
      2,
      Math.min(mainPoints.length - 3, Math.floor(mainPoints.length * (0.25 + i * 0.24)))
    );
    const origin = mainPoints[idx];
    const forkEndX = origin.x + (Math.random() > 0.5 ? 1 : -1) * (40 + Math.random() * 110);
    const forkEndY = origin.y + 45 + Math.random() * 110;
    branches.push({
      points: generateJaggedSegment(origin.x, origin.y, forkEndX, forkEndY, 38, 3),
      width: 1.15,
    });
  }

  const palette = [
    { color: 'rgba(254, 205, 211, 0.95)', glow: 'rgba(244, 63, 94, 0.85)' },
    { color: 'rgba(221, 214, 254, 0.95)', glow: 'rgba(139, 92, 246, 0.85)' },
    { color: `rgba(${accentRgb}, 0.95)`, glow: `rgba(${accentRgb}, 0.8)` },
  ];
  const pick = palette[Math.floor(Math.random() * palette.length)];

  return {
    branches,
    life: 0,
    maxLife: 0.32 + Math.random() * 0.22,
    color: pick.color,
    glow: pick.glow,
  };
}

export const OnigashimaBackdrop: React.FC<OnigashimaBackdropProps> = ({
  reducedMotion,
  isDark,
  activeMemberId,
  clashPulse,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    isDark,
    reducedMotion,
    accentRgb: MEMBER_AURAS[activeMemberId]?.rgb ?? '244, 63, 94',
    pointerX: 0.5,
    pointerY: 0.35,
    targetPointerX: 0.5,
    targetPointerY: 0.35,
    pendingClash: 0,
    pendingClickRings: [] as Array<{ x: number; y: number }>,
  });

  useEffect(() => {
    stateRef.current.isDark = isDark;
    stateRef.current.reducedMotion = reducedMotion;
    stateRef.current.accentRgb = MEMBER_AURAS[activeMemberId]?.rgb ?? '244, 63, 94';
  }, [isDark, reducedMotion, activeMemberId]);

  useEffect(() => {
    if (clashPulse > 0 && !stateRef.current.reducedMotion) {
      stateRef.current.pendingClash += 1;
    }
  }, [clashPulse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Seed live particles
    const embers: EmberParticle[] = Array.from({ length: 68 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 14 + Math.random() * 26,
      vy: -(24 + Math.random() * 52),
      size: 1.4 + Math.random() * 2.6,
      alpha: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      tone:
        Math.random() > 0.65
          ? 'crimson'
          : Math.random() > 0.35
            ? 'amber'
            : Math.random() > 0.5
              ? 'violet'
              : 'accent',
    }));

    const windStreaks: WindStreak[] = Array.from({ length: 30 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.85,
      len: 36 + Math.random() * 75,
      speed: 210 + Math.random() * 280,
      alpha: 0.06 + Math.random() * 0.1,
    }));

    const clouds: StormCloud[] = [
      { xFrac: 0.18, yFrac: 0.18, rx: 380, ry: 170, speed: 0.14, phase: 0.4, hue: 'violet' },
      { xFrac: 0.78, yFrac: 0.14, rx: 430, ry: 190, speed: -0.11, phase: 1.8, hue: 'crimson' },
      { xFrac: 0.52, yFrac: 0.34, rx: 490, ry: 185, speed: 0.08, phase: 3.1, hue: 'accent' },
      { xFrac: 0.25, yFrac: 0.62, rx: 410, ry: 160, speed: -0.09, phase: 4.5, hue: 'indigo' },
      { xFrac: 0.82, yFrac: 0.58, rx: 360, ry: 155, speed: 0.12, phase: 2.3, hue: 'violet' },
    ];

    const bolts: LightningBolt[] = [];
    const shockRings: ShockRing[] = [];
    let skyFlash = 0;
    let nextBoltTimer = 1.4;
    let elapsed = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      stateRef.current.targetPointerX = e.clientX / Math.max(1, width);
      stateRef.current.targetPointerY = e.clientY / Math.max(1, height);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (stateRef.current.reducedMotion) return;
      stateRef.current.pendingClickRings.push({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    const drawFrame = (dt: number, animate: boolean) => {
      const cfg = stateRef.current;
      const dark = cfg.isDark;

      if (animate) {
        elapsed += dt;
        cfg.pointerX += (cfg.targetPointerX - cfg.pointerX) * Math.min(1, dt * 4);
        cfg.pointerY += (cfg.targetPointerY - cfg.pointerY) * Math.min(1, dt * 4);
      }

      const pxOffset = (cfg.pointerX - 0.5) * 34;
      const pyOffset = (cfg.pointerY - 0.5) * 22;

      // 1. Base Dynamic Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      if (dark) {
        skyGrad.addColorStop(0, '#050811');
        skyGrad.addColorStop(0.55, '#070B14');
        skyGrad.addColorStop(1, '#0B1325');
      } else {
        skyGrad.addColorStop(0, '#EEF2F9');
        skyGrad.addColorStop(0.55, '#F8FAFC');
        skyGrad.addColorStop(1, '#E2E8F0');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle Architectural Grid with Pointer Parallax
      ctx.save();
      ctx.strokeStyle = dark
        ? 'rgba(148, 163, 184, 0.055)'
        : 'rgba(15, 23, 42, 0.045)';
      ctx.lineWidth = 1;
      const gridStep = 52;
      const gxOff = ((pxOffset * 0.25) % gridStep + gridStep) % gridStep;
      const gyOff = ((pyOffset * 0.25) % gridStep + gridStep) % gridStep;
      ctx.beginPath();
      for (let gx = gxOff; gx < width; gx += gridStep) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
      }
      for (let gy = gyOff; gy < height; gy += gridStep) {
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
      }
      ctx.stroke();
      ctx.restore();

      // 3. Swirling Kaido Storm Clouds & Member Aura Currents
      for (const cloud of clouds) {
        const driftX = Math.sin(elapsed * cloud.speed + cloud.phase) * width * 0.09;
        const driftY = Math.cos(elapsed * cloud.speed * 0.8 + cloud.phase) * height * 0.04;
        const cx = cloud.xFrac * width + driftX - pxOffset * 0.8;
        const cy = cloud.yFrac * height + driftY - pyOffset * 0.6;
        const radius = Math.max(cloud.rx, cloud.ry) * (width < 768 ? 0.72 : 1.05);

        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
        const alphaBase = dark ? 0.2 : 0.11;

        if (cloud.hue === 'crimson') {
          grad.addColorStop(0, `rgba(225, 29, 72, ${alphaBase})`);
          grad.addColorStop(0.55, `rgba(159, 18, 57, ${alphaBase * 0.4})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
        } else if (cloud.hue === 'violet') {
          grad.addColorStop(0, `rgba(124, 58, 237, ${alphaBase})`);
          grad.addColorStop(0.55, `rgba(91, 33, 182, ${alphaBase * 0.35})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
        } else if (cloud.hue === 'accent') {
          grad.addColorStop(0, `rgba(${cfg.accentRgb}, ${alphaBase * 0.9})`);
          grad.addColorStop(0.55, `rgba(${cfg.accentRgb}, ${alphaBase * 0.25})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
        } else {
          grad.addColorStop(0, `rgba(56, 189, 248, ${alphaBase * 0.65})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pointer Reactive Haki Nebula Halo
      const pX = cfg.pointerX * width;
      const pY = cfg.pointerY * height;
      const pointerGlow = ctx.createRadialGradient(pX, pY, 0, pX, pY, 260);
      pointerGlow.addColorStop(
        0,
        `rgba(${cfg.accentRgb}, ${dark ? 0.16 : 0.08})`
      );
      pointerGlow.addColorStop(
        0.5,
        `rgba(168, 85, 247, ${dark ? 0.06 : 0.03})`
      );
      pointerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pointerGlow;
      ctx.fillRect(0, 0, width, height);

      // 4. Trigger & Render Procedural Kaido Lightning Bolts
      if (animate) {
        nextBoltTimer -= dt;
        if (nextBoltTimer <= 0) {
          bolts.push(createProceduralBolt(width, height, cfg.accentRgb));
          skyFlash = Math.min(0.45, skyFlash + 0.28);
          nextBoltTimer = 2.1 + Math.random() * 3.4;
        }
        while (cfg.pendingClash > 0) {
          cfg.pendingClash -= 1;
          bolts.push(createProceduralBolt(width, height, cfg.accentRgb));
          bolts.push(createProceduralBolt(width, height, cfg.accentRgb));
          skyFlash = 0.52;
        }
        while (cfg.pendingClickRings.length > 0) {
          const click = cfg.pendingClickRings.shift();
          if (click) {
            shockRings.push({
              x: click.x,
              y: click.y,
              radius: 12,
              maxRadius: 210,
              life: 0,
              maxLife: 0.65,
              color: cfg.accentRgb,
            });
            // Subtle nearby lightning spark when clicking near upper sky
            if (Math.random() > 0.45) {
              bolts.push(createProceduralBolt(width, height, cfg.accentRgb, click.x));
              skyFlash = Math.min(0.4, skyFlash + 0.16);
            }
          }
        }
      }

      if (skyFlash > 0.005) {
        ctx.fillStyle = dark
          ? `rgba(244, 63, 94, ${skyFlash * 0.22})`
          : `rgba(139, 92, 246, ${skyFlash * 0.12})`;
        ctx.fillRect(0, 0, width, height);
        if (animate) skyFlash *= Math.pow(0.05, dt);
      }

      for (let i = bolts.length - 1; i >= 0; i -= 1) {
        const bolt = bolts[i];
        if (animate) bolt.life += dt;
        const progress = bolt.life / bolt.maxLife;
        if (progress >= 1) {
          bolts.splice(i, 1);
          continue;
        }
        const opacity = (1 - progress) * (dark ? 0.9 : 0.55);
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.shadowColor = bolt.glow;
        ctx.shadowBlur = 18;
        ctx.strokeStyle = bolt.color;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const branch of bolt.branches) {
          ctx.lineWidth = branch.width;
          ctx.beginPath();
          branch.points.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Expanding Background Storm Shockwave Rings
      for (let i = shockRings.length - 1; i >= 0; i -= 1) {
        const ring = shockRings[i];
        if (animate) ring.life += dt;
        const t = ring.life / ring.maxLife;
        if (t >= 1) {
          shockRings.splice(i, 1);
          continue;
        }
        const eased = 1 - Math.pow(1 - t, 3);
        const r = ring.radius + (ring.maxRadius - ring.radius) * eased;
        ctx.save();
        ctx.strokeStyle = `rgba(${ring.color}, ${(1 - t) * (dark ? 0.48 : 0.3)})`;
        ctx.lineWidth = 2 * (1 - t) + 0.5;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 6. Storm Wind Streaks
      ctx.save();
      ctx.lineCap = 'round';
      for (const streak of windStreaks) {
        if (animate) {
          streak.x += streak.speed * dt;
          streak.y += streak.speed * 0.24 * dt;
          if (streak.x > width + 100 || streak.y > height) {
            streak.x = -streak.len - Math.random() * 140;
            streak.y = Math.random() * height * 0.8;
          }
        }
        ctx.strokeStyle = dark
          ? `rgba(226, 232, 240, ${streak.alpha})`
          : `rgba(51, 65, 85, ${streak.alpha * 0.8})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(streak.x, streak.y);
        ctx.lineTo(streak.x + streak.len, streak.y + streak.len * 0.24);
        ctx.stroke();
      }
      ctx.restore();

      // 7. Rising Interactive Onigashima Embers
      for (const ember of embers) {
        if (animate) {
          // Subtle pointer repulsion/swirl when cursor passes nearby
          const dx = ember.x - pX;
          const dy = ember.y - pY;
          const distSq = dx * dx + dy * dy;
          let pushX = 0;
          let pushY = 0;
          if (distSq < 22000 && distSq > 4) {
            const force = (1 - distSq / 22000) * 140;
            const dist = Math.sqrt(distSq);
            pushX = (dx / dist) * force;
            pushY = (dy / dist) * force;
          }

          ember.x += (ember.vx + Math.sin(elapsed * 1.8 + ember.phase) * 18 + pushX) * dt;
          ember.y += (ember.vy + pushY) * dt;

          if (ember.y < -15 || ember.x > width + 30) {
            ember.x = Math.random() * width * 0.95;
            ember.y = height + 10 + Math.random() * 40;
          }
        }

        const flicker = 0.72 + 0.28 * Math.sin(elapsed * 5 + ember.phase);
        const alpha = ember.alpha * flicker * (dark ? 1 : 0.65);

        let fill = `rgba(251, 191, 36, ${alpha})`;
        if (ember.tone === 'crimson') fill = `rgba(244, 63, 94, ${alpha})`;
        else if (ember.tone === 'violet') fill = `rgba(167, 139, 250, ${alpha})`;
        else if (ember.tone === 'accent') fill = `rgba(${cfg.accentRgb}, ${alpha})`;

        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(ember.x, ember.y, ember.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 8. Dynamic Multi-Layered Grand Line Ocean Swells & Onigashima Horizon
      const drawWave = (
        baseY: number,
        amp: number,
        freq: number,
        speed: number,
        fill: string,
        parallaxMult: number
      ) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let wx = 0; wx <= width + 32; wx += 32) {
          const wy =
            baseY +
            Math.sin(wx * freq + elapsed * speed + pxOffset * 0.015 * parallaxMult) * amp +
            Math.cos(wx * freq * 0.55 - elapsed * speed * 0.7) * (amp * 0.45);
          ctx.lineTo(wx, wy);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      };

      // Distant Onigashima Skull/Horn Silhouette Ridge on right horizon
      ctx.save();
      const ridgeBaseY = height - 68;
      const ridgeX = width * 0.84 - pxOffset * 0.45;
      ctx.fillStyle = dark ? 'rgba(13, 20, 38, 0.72)' : 'rgba(148, 163, 184, 0.35)';
      ctx.beginPath();
      ctx.moveTo(ridgeX - 180, height);
      ctx.lineTo(ridgeX - 110, ridgeBaseY - 22);
      ctx.lineTo(ridgeX - 75, ridgeBaseY - 78); // Left horn
      ctx.lineTo(ridgeX - 40, ridgeBaseY - 34);
      ctx.lineTo(ridgeX + 5, ridgeBaseY - 62); // Citadel peak
      ctx.lineTo(ridgeX + 48, ridgeBaseY - 36);
      ctx.lineTo(ridgeX + 92, ridgeBaseY - 84); // Right horn
      ctx.lineTo(ridgeX + 125, ridgeBaseY - 20);
      ctx.lineTo(ridgeX + 195, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      drawWave(
        height - 74,
        14,
        0.0055,
        0.9,
        dark ? 'rgba(15, 25, 48, 0.58)' : 'rgba(148, 163, 184, 0.28)',
        0.6
      );
      drawWave(
        height - 48,
        11,
        0.0075,
        -1.25,
        dark ? 'rgba(10, 18, 36, 0.76)' : 'rgba(100, 116, 139, 0.3)',
        1.0
      );
      drawWave(
        height - 24,
        8,
        0.01,
        1.65,
        dark ? 'rgba(6, 11, 22, 0.9)' : 'rgba(71, 85, 105, 0.28)',
        1.4
      );
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!document.hidden) {
        drawFrame(dt, !stateRef.current.reducedMotion);
      }

      if (!stateRef.current.reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Always draw at least one crisp frame immediately
    drawFrame(0.016, false);

    if (!reducedMotion) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [reducedMotion, isDark]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 select-none"
      aria-hidden="true"
    />
  );
};
