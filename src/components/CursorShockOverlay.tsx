import { useEffect, useRef } from 'react';

interface SparkBolt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  segments: { dx: number; dy: number }[];
  color: string;
  width: number;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

const SPARK_COLORS = ['#00E676', '#69F0AE', '#B9F6CA', '#34D399'];

function buildJaggedSegments(angle: number, length: number, steps: number) {
  const segments: { dx: number; dy: number }[] = [];
  const stepLen = length / steps;
  for (let i = 0; i < steps; i++) {
    const jitter = (Math.random() - 0.5) * 0.9;
    const segAngle = angle + jitter;
    segments.push({
      dx: Math.cos(segAngle) * stepLen,
      dy: Math.sin(segAngle) * stepLen,
    });
  }
  return segments;
}

export function CursorShockOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReducedMotion || isCoarsePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sparks: SparkBolt[] = [];
    const rings: ShockRing[] = [];
    let pointerX = -100;
    let pointerY = -100;
    let lastEmitX = -100;
    let lastEmitY = -100;
    let pointerVisible = false;
    let rafId = 0;

    const spawnMicroShock = (x: number, y: number, count: number, maxLen: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const length = 12 + Math.random() * maxLen;
        const speed = 0.75 + Math.random() * 1.65;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 14 + Math.floor(Math.random() * 10),
          segments: buildJaggedSegments(angle, length, 4),
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          width: 1.2 + Math.random() * 1.05,
        });
      }
    };

    const scheduleFrame = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const onPointerMove = (e: MouseEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerVisible = true;

      const overToolbar = Boolean(
        (e.target as Element | null)?.closest('.glass-toolbar'),
      );
      const threshold = overToolbar ? 9 : 12;
      const dist = Math.hypot(pointerX - lastEmitX, pointerY - lastEmitY);
      if (dist >= threshold) {
        lastEmitX = pointerX;
        lastEmitY = pointerY;
        spawnMicroShock(
          pointerX,
          pointerY,
          overToolbar ? 5 : 3,
          overToolbar ? 24 : 20,
        );
        if (Math.random() > (overToolbar ? 0.45 : 0.62)) {
          rings.push({
            x: pointerX,
            y: pointerY,
            radius: 3,
            maxRadius: (overToolbar ? 30 : 24) + Math.random() * 12,
            life: 0,
            maxLife: 18,
          });
        }
      }
      scheduleFrame();
    };

    const onPointerDown = (e: MouseEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerVisible = true;
      spawnMicroShock(pointerX, pointerY, 8, 28);
      rings.push({
        x: pointerX,
        y: pointerY,
        radius: 6,
        maxRadius: 48,
        life: 0,
        maxLife: 22,
      });
      scheduleFrame();
    };

    const onPointerLeave = () => {
      pointerVisible = false;
      scheduleFrame();
    };

    const render = () => {
      rafId = 0;
      ctx.clearRect(0, 0, width, height);

      // Subtle electric node under pointer
      if (pointerVisible) {
        const glow = ctx.createRadialGradient(
          pointerX,
          pointerY,
          0,
          pointerX,
          pointerY,
          26,
        );
        glow.addColorStop(0, 'rgba(185, 246, 202, 0.52)');
        glow.addColorStop(0.45, 'rgba(0, 230, 118, 0.18)');
        glow.addColorStop(1, 'rgba(0, 230, 118, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pointerX, pointerY, 26, 0, Math.PI * 2);
        ctx.fill();
      }

      // Expanding shock ripples
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.life += 1;
        if (ring.life >= ring.maxLife) {
          rings.splice(i, 1);
          continue;
        }
        const progress = ring.life / ring.maxLife;
        const r = ring.radius + (ring.maxRadius - ring.radius) * progress;
        const alpha = (1 - progress) * 0.65;
        ctx.strokeStyle = `rgba(105, 240, 174, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Jagged electric micro-bolts
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.life += 1;
        if (spark.life >= spark.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        spark.x += spark.vx;
        spark.y += spark.vy;
        const alpha = 1 - spark.life / spark.maxLife;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = spark.color;
        ctx.lineWidth = spark.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#00E676';
        ctx.shadowBlur = 12;

        ctx.beginPath();
        let cx = spark.x;
        let cy = spark.y;
        ctx.moveTo(cx, cy);
        for (const seg of spark.segments) {
          cx += seg.dx;
          cy += seg.dy;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (sparks.length > 0 || rings.length > 0) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const emitToolbarShock = (el: Element) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const points = [
        { x: rect.left + rect.width * 0.14, y: rect.top + rect.height * 0.5 },
        { x: rect.left + rect.width * 0.5, y: rect.top + 4 },
        { x: rect.left + rect.width * 0.86, y: rect.bottom - 4 },
      ];
      points.forEach((pt) => {
        spawnMicroShock(pt.x, pt.y, 4, 24);
        rings.push({
          x: pt.x,
          y: pt.y,
          radius: 4,
          maxRadius: 34,
          life: 0,
          maxLife: 20,
        });
      });
      scheduleFrame();
    };

    const observedToolbars = new WeakSet<Element>();
    const toolbarIo =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  emitToolbarShock(entry.target);
                }
              });
            },
            { threshold: 0.25 },
          )
        : null;

    const registerToolbars = () => {
      if (!toolbarIo) return;
      document.querySelectorAll('.glass-toolbar').forEach((el) => {
        if (!observedToolbars.has(el)) {
          observedToolbars.add(el);
          toolbarIo.observe(el);
        }
      });
    };

    registerToolbars();
    const domObserver = new MutationObserver(() => registerToolbars());
    domObserver.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('mousedown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      toolbarIo?.disconnect();
      domObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] h-full w-full"
    />
  );
}
