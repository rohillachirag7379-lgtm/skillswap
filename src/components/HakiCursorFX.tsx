import React, { useEffect, useRef } from 'react';

interface HakiCursorFXProps {
  disabled: boolean;
}

const MAX_PARTICLES = 28;

export const HakiCursorFX: React.FC<HakiCursorFXProps> = ({ disabled }) => {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const aura = auraRef.current;
    if (!layer || !aura) return;

    if (disabled) {
      aura.style.opacity = '0';
      Array.from(layer.querySelectorAll('.haki-particle')).forEach((el) =>
        el.remove()
      );
      return;
    }

    let lastSparkTime = 0;
    let rafId = 0;
    let pointerX = -120;
    let pointerY = -120;
    let auraVisible = false;

    const pruneOverflow = () => {
      const nodes = layer.querySelectorAll('.haki-particle');
      if (nodes.length > MAX_PARTICLES) {
        const excess = nodes.length - MAX_PARTICLES;
        for (let i = 0; i < excess; i += 1) {
          nodes[i]?.remove();
        }
      }
    };

    const spawnSpark = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      tone: 'crimson' | 'amber' | 'violet'
    ) => {
      pruneOverflow();
      const el = document.createElement('span');
      const colorClass =
        tone === 'crimson'
          ? 'bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.85)]'
          : tone === 'violet'
            ? 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.85)]'
            : 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.85)]';

      el.className = `haki-particle pointer-events-none fixed left-0 top-0 h-1.5 w-1.5 rounded-full ${colorClass}`;
      el.style.transform = `translate3d(${x - 3}px, ${y - 3}px, 0)`;
      layer.appendChild(el);

      if (typeof el.animate === 'function') {
        const anim = el.animate(
          [
            {
              transform: `translate3d(${x - 3}px, ${y - 3}px, 0) scale(1)`,
              opacity: 0.92,
            },
            {
              transform: `translate3d(${x + dx - 3}px, ${y + dy - 3}px, 0) scale(0.15)`,
              opacity: 0,
            },
          ],
          {
            duration: 340,
            easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
            fill: 'forwards',
          }
        );
        anim.onfinish = () => el.remove();
        anim.oncancel = () => el.remove();
      } else {
        window.setTimeout(() => el.remove(), 340);
      }
    };

    const spawnThunderBaguaShockwave = (x: number, y: number) => {
      pruneOverflow();

      // Primary Thunder Bagua Crimson-Violet Shockwave Ring
      const ring = document.createElement('span');
      ring.className =
        'haki-particle pointer-events-none fixed left-0 top-0 h-12 w-12 rounded-full border-2 border-rose-400/80 shadow-[0_0_18px_rgba(244,63,94,0.45)]';
      layer.appendChild(ring);

      if (typeof ring.animate === 'function') {
        const anim = ring.animate(
          [
            {
              transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(0.24)`,
              opacity: 0.9,
            },
            {
              transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(1.85)`,
              opacity: 0,
            },
          ],
          {
            duration: 380,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'forwards',
          }
        );
        anim.onfinish = () => ring.remove();
        anim.oncancel = () => ring.remove();
      } else {
        window.setTimeout(() => ring.remove(), 380);
      }

      // Inner Golden Clash Echo
      const innerRing = document.createElement('span');
      innerRing.className =
        'haki-particle pointer-events-none fixed left-0 top-0 h-8 w-8 rounded-full border border-amber-300/80';
      layer.appendChild(innerRing);

      if (typeof innerRing.animate === 'function') {
        const innerAnim = innerRing.animate(
          [
            {
              transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(0.3)`,
              opacity: 0.85,
            },
            {
              transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(1.45)`,
              opacity: 0,
            },
          ],
          {
            duration: 280,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'forwards',
          }
        );
        innerAnim.onfinish = () => innerRing.remove();
        innerAnim.oncancel = () => innerRing.remove();
      } else {
        window.setTimeout(() => innerRing.remove(), 280);
      }

      const angles = [0.4, 1.9, 3.3, 4.9];
      angles.forEach((angle, idx) => {
        const radius = 18 + (idx % 2) * 10;
        const tone = idx % 3 === 0 ? 'crimson' : idx % 3 === 1 ? 'amber' : 'violet';
        spawnSpark(x, y, Math.cos(angle) * radius, Math.sin(angle) * radius, tone);
      });
    };

    const updateAura = () => {
      rafId = 0;
      aura.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      if (!auraVisible) {
        auraVisible = true;
        aura.style.opacity = '1';
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateAura);
      }

      const now = performance.now();
      if (now - lastSparkTime >= 42) {
        lastSparkTime = now;
        const dx = (Math.random() - 0.5) * 20;
        const dy = -8 - Math.random() * 14;
        const roll = Math.random();
        const tone = roll > 0.6 ? 'crimson' : roll > 0.25 ? 'amber' : 'violet';
        spawnSpark(e.clientX, e.clientY, dx, dy, tone);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      spawnThunderBaguaShockwave(e.clientX, e.clientY);
    };

    const handleMouseLeave = () => {
      auraVisible = false;
      aura.style.opacity = '0';
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [disabled]);

  return (
    <div
      ref={layerRef}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden select-none"
      aria-hidden="true"
    >
      <div
        ref={auraRef}
        className="pointer-events-none fixed left-0 top-0 h-44 w-44 rounded-full opacity-0 transition-opacity duration-200"
        style={{
          background:
            'radial-gradient(circle, rgba(244, 63, 94, 0.16) 0%, rgba(168, 85, 247, 0.08) 40%, transparent 72%)',
        }}
      />
    </div>
  );
};
