import { useEffect, useRef, useState } from 'react';
import { ArrowRight, SkipForward } from 'lucide-react';

interface IntroSequenceProps {
  heading?: string;
  subtitle?: string;
  onComplete: () => void;
  onSkip?: () => void;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  baseSize: number;
  color: string;
  rgb: [number, number, number];
  alpha: number;
  revealAt: number;
  driftPhase: number;
  driftSpeed: number;
  isStar: boolean;
}

interface MatrixColumn {
  xRatio: number;
  y: number;
  speed: number;
  length: number;
  fontSize: number;
  isBlue: boolean;
  seedOffset: number;
}

interface DecodedChar {
  char: string;
  locked: boolean;
}

const MATRIX_GLYPHS =
  '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ0123456789ABCDEF#$%&*';
const DECODE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+=-';

const PARTICLE_PALETTE: { hex: string; rgb: [number, number, number] }[] = [
  { hex: '#E6F4EA', rgb: [230, 244, 234] },
  { hex: '#B9F6CA', rgb: [185, 246, 202] },
  { hex: '#69F0AE', rgb: [105, 240, 174] },
  { hex: '#00E676', rgb: [0, 230, 118] },
  { hex: '#00B248', rgb: [0, 178, 72] },
];

function pickParticleColor() {
  return PARTICLE_PALETTE[Math.floor(Math.random() * PARTICLE_PALETTE.length)];
}

function easeInOutQuad(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function easeOutCubic(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 3);
}

export function IntroSequence({
  heading = 'HI I AM ATHIFEEE',
  subtitle = 'A mind full of dreams. A world of possibilities.',
  onComplete,
  onSkip,
}: IntroSequenceProps) {
  const TARGET_HEADING = heading.toUpperCase();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const exitingRef = useRef(false);
  const exitStartRef = useRef(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onSkipRef = useRef(onSkip);
  onSkipRef.current = onSkip;

  const [headingOpacity, setHeadingOpacity] = useState(0);
  const [headingGlitchOffset, setHeadingGlitchOffset] = useState({ x: 0, rgb: 0 });
  const [decodedChars, setDecodedChars] = useState<DecodedChar[]>(() =>
    TARGET_HEADING.split('').map((c) => ({ char: c === ' ' ? ' ' : '*', locked: false })),
  );
  const [ctaVisible, setCtaVisible] = useState(false);

  const triggerExit = () => {
    if (exitingRef.current) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) {
      onCompleteRef.current();
      return;
    }
    exitingRef.current = true;
    exitStartRef.current = performance.now();
  };

  const handleSkip = () => {
    if (onSkipRef.current) {
      onSkipRef.current();
    } else {
      triggerExit();
    }
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const offscreen = document.createElement('canvas');
    const offCtx = offscreen.getContext('2d', { alpha: false });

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
      offscreen.width = canvas.width;
      offscreen.height = canvas.height;
    };
    resize();
    window.addEventListener('resize', resize);

    const PARTICLE_COUNT = 2400;
    const FIELD_W = 2400;
    const FIELD_H = 1500;
    const MAX_Z = 1600;

    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const picked = pickParticleColor();
      return {
        x: (Math.random() - 0.5) * FIELD_W,
        y: (Math.random() - 0.5) * FIELD_H,
        z: Math.random() * MAX_Z + 40,
        baseSize:
          Math.random() < 0.12
            ? 1.5 + Math.random() * 1.4
            : 0.7 + Math.random() * 1.1,
        color: picked.hex,
        rgb: picked.rgb,
        alpha: 0.35 + Math.random() * 0.65,
        revealAt: 0.3 + Math.pow(i / PARTICLE_COUNT, 0.85) * 2.15,
        driftPhase: Math.random() * Math.PI * 2,
        driftSpeed: 0.3 + Math.random() * 0.8,
        isStar: Math.random() < 0.08,
      };
    });

    const COLUMN_COUNT = 68;
    const matrixColumns: MatrixColumn[] = Array.from(
      { length: COLUMN_COUNT },
      (_, i) => ({
        xRatio: (i + Math.random() * 0.65) / COLUMN_COUNT,
        y: -Math.random() * 1.2,
        speed: 0.65 + Math.random() * 1.35,
        length: 10 + Math.floor(Math.random() * 16),
        fontSize: 12 + Math.floor(Math.random() * 6),
        isBlue: Math.random() < 0.55,
        seedOffset: Math.floor(Math.random() * 100),
      }),
    );

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.targetX =
        (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerRef.current.targetY =
        (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const startTime = performance.now();
    let rafId = 0;
    let lastDecodeTick = 0;
    let prevTime = startTime;
    let ctaRevealed = false;

    const charLockTimes = TARGET_HEADING.split('').map((ch, idx) => {
      if (ch === ' ') return 0;
      return 4.72 + (idx / Math.max(1, TARGET_HEADING.length - 1)) * 1.55;
    });

    if (prefersReducedMotion) {
      setHeadingOpacity(1);
      setDecodedChars(
        TARGET_HEADING.split('').map((c) => ({ char: c, locked: true })),
      );
      setCtaVisible(true);
    }

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      const elapsed = (now - startTime) / 1000;

      pointerRef.current.x +=
        (pointerRef.current.targetX - pointerRef.current.x) * 0.05;
      pointerRef.current.y +=
        (pointerRef.current.targetY - pointerRef.current.y) * 0.05;

      let exitProgress = 0;
      if (exitingRef.current) {
        exitProgress = Math.min(1, (now - exitStartRef.current) / 560);
        if (exitProgress >= 1) {
          onCompleteRef.current();
          return;
        }
      }

      let glitchIntensity = 0;
      if (!prefersReducedMotion && elapsed >= 2.8 && elapsed <= 4.65) {
        const p = (elapsed - 2.8) / 1.85;
        glitchIntensity = Math.sin(p * Math.PI);
        const pulse = Math.sin(elapsed * 29) * Math.cos(elapsed * 17);
        glitchIntensity = Math.min(
          1,
          glitchIntensity * (0.72 + Math.abs(pulse) * 0.48),
        );
      }
      if (exitingRef.current) {
        glitchIntensity = Math.max(
          glitchIntensity,
          Math.sin(exitProgress * Math.PI) * 0.65,
        );
      }

      let zSpeed = 32;
      if (elapsed < 2.8) {
        zSpeed = 24 + easeInOutQuad(elapsed / 2.8) * 26;
      } else if (elapsed >= 2.8 && elapsed < 4.55) {
        zSpeed = 50 + glitchIntensity * 290;
      } else {
        zSpeed = 30;
      }
      if (exitingRef.current) {
        zSpeed += exitProgress * 920;
      }

      const camX =
        Math.sin(elapsed * 0.34) * 34 + pointerRef.current.x * 48;
      const camY =
        Math.cos(elapsed * 0.27) * 20 + pointerRef.current.y * 32;

      const drawCtx = glitchIntensity > 0.04 && offCtx ? offCtx : ctx;
      drawCtx.save();
      drawCtx.scale(dpr, dpr);

      drawCtx.fillStyle = '#000000';
      drawCtx.fillRect(0, 0, width, height);

      const auraAlpha = prefersReducedMotion
        ? 0.22
        : Math.max(0, Math.min(1, (elapsed - 0.55) / 2.2)) * (1 - exitProgress);
      if (auraAlpha > 0.01) {
        const cx = width * 0.5 - pointerRef.current.x * 24;
        const cy = height * 0.48 - pointerRef.current.y * 18;
        const grad = drawCtx.createRadialGradient(
          cx,
          cy,
          10,
          cx,
          cy,
          Math.max(width, height) * 0.52,
        );
        grad.addColorStop(0, `rgba(0, 230, 118, ${0.15 * auraAlpha})`);
        grad.addColorStop(0.42, `rgba(16, 185, 129, ${0.075 * auraAlpha})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        drawCtx.fillStyle = grad;
        drawCtx.fillRect(0, 0, width, height);
      }

      const fov = 560;
      const halfW = width * 0.5;
      const halfH = height * 0.5;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        p.z -= zSpeed * dt;
        if (p.z <= 12) {
          p.z += MAX_Z;
          p.x = (Math.random() - 0.5) * FIELD_W;
          p.y = (Math.random() - 0.5) * FIELD_H;
        }

        let emerge = 1;
        if (!prefersReducedMotion) {
          emerge = easeOutCubic((elapsed - p.revealAt) / 0.85);
        }
        if (emerge <= 0.005) continue;

        const driftX = Math.sin(elapsed * p.driftSpeed + p.driftPhase) * 8;
        const driftY = Math.cos(elapsed * p.driftSpeed * 0.8 + p.driftPhase) * 8;

        const scale = fov / (p.z + fov * 0.25);
        const sx = halfW + (p.x - camX + driftX) * scale;
        const sy = halfH + (p.y - camY + driftY) * scale;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        const depthFade = Math.max(0, Math.min(1, 1 - p.z / MAX_Z));
        const finalAlpha =
          p.alpha * emerge * depthFade * (1 - exitProgress * 0.85);
        if (finalAlpha <= 0.01) continue;

        const radius = Math.max(0.55, p.baseSize * scale * 1.45);
        const [r, g, b] = p.rgb;

        if (zSpeed > 110) {
          const prevScale = fov / (p.z + zSpeed * 0.025 + fov * 0.25);
          const px = halfW + (p.x - camX + driftX) * prevScale;
          const py = halfH + (p.y - camY + driftY) * prevScale;
          drawCtx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, finalAlpha * 0.85)})`;
          drawCtx.lineWidth = Math.max(0.8, radius * 1.1);
          drawCtx.beginPath();
          drawCtx.moveTo(px, py);
          drawCtx.lineTo(sx, sy);
          drawCtx.stroke();
        } else {
          if (p.isStar && radius > 1.35) {
            drawCtx.fillStyle = `rgba(${r}, ${g}, ${b}, ${finalAlpha * 0.22})`;
            drawCtx.beginPath();
            drawCtx.arc(sx, sy, radius * 3.1, 0, Math.PI * 2);
            drawCtx.fill();
          }

          drawCtx.fillStyle = `rgba(${r}, ${g}, ${b}, ${finalAlpha})`;
          drawCtx.beginPath();
          drawCtx.arc(sx, sy, radius, 0, Math.PI * 2);
          drawCtx.fill();
        }
      }

      if (glitchIntensity > 0.04 && !prefersReducedMotion) {
        drawCtx.textBaseline = 'top';
        for (let c = 0; c < matrixColumns.length; c++) {
          const col = matrixColumns[c];
          col.y += col.speed * dt * 0.72;
          if (col.y - col.length * 0.025 > 1.1) {
            col.y = -0.15 - Math.random() * 0.4;
          }

          const x = col.xRatio * width;
          const headY = col.y * height;
          drawCtx.font = `500 ${col.fontSize}px "JetBrains Mono", monospace`;

          for (let k = 0; k < col.length; k++) {
            const cy = headY - k * (col.fontSize * 1.18);
            if (cy < -20 || cy > height + 20) continue;

            const fade = (1 - k / col.length) * glitchIntensity;
            if (fade <= 0.04) continue;

            const glyphIdx =
              (Math.floor(elapsed * 18) + col.seedOffset + k * 7) %
              MATRIX_GLYPHS.length;
            const ch = MATRIX_GLYPHS[glyphIdx];

            if (k === 0) {
              drawCtx.fillStyle = `rgba(230, 244, 234, ${Math.min(1, fade * 1.15)})`;
            } else if (col.isBlue) {
              drawCtx.fillStyle = `rgba(105, 240, 174, ${fade * 0.7})`;
            } else {
              drawCtx.fillStyle = `rgba(0, 230, 118, ${fade * 0.65})`;
            }
            drawCtx.fillText(ch, x, cy);
          }
        }

        const scanY = ((elapsed * 1.65) % 1) * height;
        const beamGrad = drawCtx.createLinearGradient(0, scanY - 26, 0, scanY + 26);
        beamGrad.addColorStop(0, 'rgba(0, 230, 118, 0)');
        beamGrad.addColorStop(0.5, `rgba(0, 230, 118, ${0.28 * glitchIntensity})`);
        beamGrad.addColorStop(1, 'rgba(105, 240, 174, 0)');
        drawCtx.fillStyle = beamGrad;
        drawCtx.fillRect(0, scanY - 26, width, 52);

        drawCtx.fillStyle = `rgba(185, 246, 202, ${0.035 * glitchIntensity})`;
        for (let y = 0; y < height; y += 4) {
          drawCtx.fillRect(0, y, width, 1);
        }

        const blockCount = Math.floor(glitchIntensity * 18);
        for (let b = 0; b < blockCount; b++) {
          const bx = Math.random() * width;
          const by = Math.random() * height;
          const bw = 18 + Math.random() * 140;
          const bh = 2 + Math.random() * 9;
          drawCtx.fillStyle =
            Math.random() < 0.5
              ? `rgba(0, 230, 118, ${0.2 * glitchIntensity})`
              : `rgba(105, 240, 174, ${0.18 * glitchIntensity})`;
          drawCtx.fillRect(bx, by, bw, bh);
        }
      }

      drawCtx.restore();

      if (glitchIntensity > 0.04 && offCtx) {
        ctx.save();
        ctx.drawImage(offscreen, 0, 0);

        const cw = canvas.width;
        const ch = canvas.height;

        const sliceCount = Math.floor(glitchIntensity * 14);
        for (let s = 0; s < sliceCount; s++) {
          const sy = Math.floor(Math.random() * ch);
          const sh = Math.floor((6 + Math.random() * 34) * dpr);
          const offset = Math.floor(
            (Math.random() - 0.5) * 72 * glitchIntensity * dpr,
          );
          if (sy + sh < ch) {
            ctx.drawImage(offscreen, 0, sy, cw, sh, offset, sy, cw, sh);
          }
        }

        const rgbShift = Math.round(glitchIntensity * 7 * dpr);
        if (rgbShift > 0) {
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = 0.24 * glitchIntensity;
          ctx.drawImage(offscreen, -rgbShift, 0);
          ctx.drawImage(offscreen, rgbShift, 0);
        }
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        if (elapsed >= 4.55) {
          const revealP = Math.min(1, (elapsed - 4.55) / 0.55);
          setHeadingOpacity(easeOutCubic(revealP) * (1 - exitProgress));

          if (elapsed < 4.95) {
            const decay = 1 - (elapsed - 4.55) / 0.4;
            setHeadingGlitchOffset({
              x: (Math.random() - 0.5) * 6 * decay,
              rgb: decay * 4,
            });
          } else {
            setHeadingGlitchOffset({ x: 0, rgb: 0 });
          }

          if (now - lastDecodeTick > 34) {
            lastDecodeTick = now;
            setDecodedChars(
              TARGET_HEADING.split('').map((targetChar, idx) => {
                if (targetChar === ' ') return { char: ' ', locked: true };
                if (elapsed >= charLockTimes[idx]) {
                  return { char: targetChar, locked: true };
                }
                const randGlyph =
                  DECODE_GLYPHS[
                    Math.floor(Math.random() * DECODE_GLYPHS.length)
                  ];
                return { char: randGlyph, locked: false };
              }),
            );
          }
        }

        if (!ctaRevealed && elapsed >= 6.85) {
          ctaRevealed = true;
          setCtaVisible(true);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [TARGET_HEADING]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Website intro animation"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-black"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      <div className="relative z-10 flex max-w-6xl flex-col items-center px-6 text-center">
        <div
          style={{
            opacity: headingOpacity,
            transform: `translate3d(${headingGlitchOffset.x}px, 0, 0)`,
            textShadow:
              headingGlitchOffset.rgb > 0.2
                ? `${headingGlitchOffset.rgb}px 0 rgba(105,240,174,0.9), -${headingGlitchOffset.rgb}px 0 rgba(0,178,72,0.88)`
                : '0 0 30px rgba(0, 230, 118, 0.38)',
          }}
          className="transition-opacity duration-300"
        >
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.42em] text-cyber/90">
            Personal Universe
          </p>
          <h1 className="font-pixel text-2xl font-normal leading-[1.38] tracking-normal text-white sm:text-4xl md:text-6xl">
            {decodedChars.map((item, idx) => (
              <span
                key={idx}
                className={
                  item.locked
                    ? 'font-pixel text-cyber-gradient'
                    : 'font-mono text-cyber-soft'
                }
              >
                {item.char}
              </span>
            ))}
          </h1>
          <p className="mt-5 font-sans text-sm font-light tracking-wide text-slate-300 md:text-lg">
            {subtitle}
          </p>
        </div>

        <div
          className={`mt-10 transition-all duration-500 ${
            ctaVisible
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-3 opacity-0'
          }`}
        >
          <button
            type="button"
            onClick={triggerExit}
            className="btn-hacker-primary"
          >
            <span>Enter Universe</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="glass-toolbar btn-hacker-outline !absolute bottom-6 right-6 z-20 !min-h-[40px] !rounded-xl !px-4 !py-2 !text-[11px]"
      >
        <span>Skip Intro</span>
        <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
