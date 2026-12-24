'use client';

import { useEffect, useRef } from 'react';

interface PetalCanvasProps {
  burstTrigger: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  swaySpeed: number;
  opacity: number;
  color: string;
  secondaryColor: string;
  kind: 'petal' | 'spark';
  life: number;
  maxLife: number;
  isBurst: boolean;
}

const PETAL_PALETTES: [string, string][] = [
  ['#F2B8B0', '#C97B80'], // blush rose
  ['#F6D5B0', '#D99E82'], // sunset rose-gold
  ['#E9A0A8', '#A85668'], // dusty velvet rose
  ['#FCE8DD', '#E3B0A4'], // warm ivory petal
  ['#DF9692', '#8F4959'], // twilight peony
];

const SPARK_COLORS = ['#F4CFA0', '#FFE8C7', '#E6A89C'];

function createAmbientPetal(width: number, height: number, scatterY = false): Petal {
  const palette = PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)];
  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -24 - Math.random() * 60,
    vx: (Math.random() - 0.5) * 0.35,
    vy: 0.45 + Math.random() * 0.65,
    size: 6 + Math.random() * 8,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.018,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.008 + Math.random() * 0.012,
    opacity: 0.25 + Math.random() * 0.38,
    color: palette[0],
    secondaryColor: palette[1],
    kind: 'petal',
    life: 0,
    maxLife: Infinity,
    isBurst: false,
  };
}

function spawnBurstWave(width: number, height: number, count: number): Petal[] {
  const created: Petal[] = [];
  const origins = [
    { x: width * 0.5, y: height * 0.55 },
    { x: width * 0.26, y: height * 0.68 },
    { x: width * 0.74, y: height * 0.68 },
  ];

  for (let i = 0; i < count; i++) {
    const origin = origins[i % origins.length];
    const isSpark = i % 5 === 0;
    const angle = -Math.PI * 0.88 + Math.random() * Math.PI * 0.76;
    const speed = isSpark ? 3.5 + Math.random() * 6.5 : 4.2 + Math.random() * 8.2;
    const palette = PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)];

    created.push({
      x: origin.x + (Math.random() - 0.5) * 80,
      y: origin.y + (Math.random() - 0.5) * 40,
      vx: Math.cos(angle) * speed * (0.85 + Math.random() * 0.35),
      vy: Math.sin(angle) * speed - Math.random() * 1.6,
      size: isSpark ? 2.2 + Math.random() * 2.5 : 7 + Math.random() * 9.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.14,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.03 + Math.random() * 0.03,
      opacity: isSpark ? 0.95 : 0.92,
      color: isSpark ? SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)] : palette[0],
      secondaryColor: palette[1],
      kind: isSpark ? 'spark' : 'petal',
      life: 0,
      maxLife: isSpark ? 90 + Math.random() * 70 : 185 + Math.random() * 120,
      isBurst: true,
    });
  }

  return created;
}

function drawRosePetal(ctx: CanvasRenderingContext2D, p: Petal) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  const scaleX = 0.72 + Math.sin(p.swayPhase * 1.4) * 0.28;
  ctx.scale(scaleX, 1);

  if (p.kind === 'spark') {
    ctx.globalAlpha = p.opacity;
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 2.2);
    grad.addColorStop(0, p.color);
    grad.addColorStop(1, 'rgba(244, 207, 160, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const s = p.size;
  const grad = ctx.createLinearGradient(-s, -s, s, s);
  grad.addColorStop(0, p.color);
  grad.addColorStop(1, p.secondaryColor);

  ctx.globalAlpha = p.opacity;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.85);
  ctx.bezierCurveTo(s * 0.95, -s * 0.7, s * 1.05, s * 0.45, 0, s * 0.95);
  ctx.bezierCurveTo(-s * 1.05, s * 0.45, -s * 0.95, -s * 0.7, 0, -s * 0.85);
  ctx.closePath();
  ctx.fill();

  // Subtle rim highlight along petal crest
  ctx.strokeStyle = 'rgba(255, 240, 230, 0.24)';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  ctx.restore();
}

export default function PetalCanvas({ burstTrigger }: PetalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petalsRef = useRef<Petal[]>([]);
  const reducedMotionRef = useRef(false);
  const lastBurstRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mediaQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const ambientCount = width < 640 ? 14 : 24;
    if (!reducedMotionRef.current) {
      petalsRef.current = Array.from({ length: ambientCount }, () =>
        createAmbientPetal(width, height, true)
      );
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const next: Petal[] = [];
      for (const p of petalsRef.current) {
        p.swayPhase += p.swaySpeed;
        p.angle += p.spin;

        if (p.isBurst) {
          p.life += 1;
          p.vx *= 0.985;
          p.vy += p.kind === 'spark' ? 0.04 : 0.085; // soft gravity
          p.x += p.vx + Math.sin(p.swayPhase) * (p.kind === 'spark' ? 0.2 : 0.9);
          p.y += p.vy;

          const remaining = 1 - p.life / p.maxLife;
          if (remaining <= 0 || p.y > height + 40) continue;
          p.opacity = Math.max(0, Math.min(1, remaining * 1.35));
          drawRosePetal(ctx, p);
          next.push(p);
        } else {
          p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
          p.y += p.vy;

          if (p.y > height + 30 || p.x < -40 || p.x > width + 40) {
            next.push(createAmbientPetal(width, height, false));
          } else {
            drawRosePetal(ctx, p);
            next.push(p);
          }
        }
      }

      petalsRef.current = next;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (burstTrigger <= 0 || burstTrigger === lastBurstRef.current) return;
    lastBurstRef.current = burstTrigger;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const firstWave = spawnBurstWave(width, height, width < 640 ? 55 : 95);
    petalsRef.current.push(...firstWave);

    const waveTimer = window.setTimeout(() => {
      petalsRef.current.push(...spawnBurstWave(window.innerWidth, window.innerHeight, width < 640 ? 35 : 55));
    }, 480);

    return () => window.clearTimeout(waveTimer);
  }, [burstTrigger]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none w-full h-full"
    />
  );
}
