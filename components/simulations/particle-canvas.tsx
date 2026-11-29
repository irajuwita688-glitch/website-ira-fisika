"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Props = {
  temperature: number;
  heat?: number;
  className?: string;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  depth: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const COLOR_STOPS: Array<[number, [number, number, number]]> = [
  [0, [96, 165, 250]],
  [0.45, [167, 139, 250]],
  [0.72, [251, 146, 60]],
  [1, [239, 68, 68]],
];

function thermalColor(t: number): [number, number, number] {
  const value = clamp(t, 0, 1);
  for (let index = 1; index < COLOR_STOPS.length; index += 1) {
    const [position, color] = COLOR_STOPS[index];
    const [previousPosition, previousColor] = COLOR_STOPS[index - 1];
    if (value <= position) {
      const local = (value - previousPosition) / (position - previousPosition);
      return [
        Math.round(lerp(previousColor[0], color[0], local)),
        Math.round(lerp(previousColor[1], color[1], local)),
        Math.round(lerp(previousColor[2], color[2], local)),
      ];
    }
  }
  return COLOR_STOPS[COLOR_STOPS.length - 1][1];
}

export function ParticleCanvas({ temperature, heat = 0, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const live = useRef({ temperature, heat });
  live.current = { temperature, heat };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameId = 0;
    let last = 0;
    let particles: Particle[] = [];

    const tank = () => ({
      left: width * 0.12,
      right: width * 0.88,
      top: height * 0.16,
      bottom: height * 0.74,
    });

    const createParticle = (): Particle => {
      const box = tank();
      return {
        x: box.left + Math.random() * Math.max(1, box.right - box.left),
        y: box.top + Math.random() * Math.max(1, box.bottom - box.top),
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        r: 1.6 + Math.random() * 2.2,
        depth: 0.6 + Math.random() * 0.7,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = clamp(Math.round((width * height) / 5200), 24, 96);
      particles = Array.from({ length: count }, createParticle);
    };

    const draw = (delta: number, time: number) => {
      const { temperature: temp, heat: intensity } = live.current;
      const tNorm = clamp(temp / 100, 0, 1);
      const tone = thermalColor(tNorm);
      const speed = 0.35 + tNorm * 2.5;
      const box = tank();

      context.clearRect(0, 0, width, height);

      const bg = context.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, "#0a1120");
      bg.addColorStop(1, "#101d33");
      context.fillStyle = bg;
      context.fillRect(0, 0, width, height);

      const warmGlow = context.createRadialGradient(
        width * 0.5,
        height * 0.94,
        0,
        width * 0.5,
        height * 0.94,
        Math.max(width, height) * 0.65,
      );
      warmGlow.addColorStop(
        0,
        `rgba(${tone[0]}, ${tone[1]}, ${tone[2]}, ${0.06 + tNorm * 0.26 + intensity * 0.08})`,
      );
      warmGlow.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = warmGlow;
      context.fillRect(0, 0, width, height);

      // soft grid
      context.save();
      context.strokeStyle = "rgba(255,255,255,0.035)";
      context.lineWidth = 1;
      const step = Math.max(28, width / 16);
      for (let x = 0; x < width; x += step) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, height);
        context.stroke();
      }
      for (let y = 0; y < height; y += step) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
      }
      context.restore();

      // tank
      const radius = 22;
      context.save();
      context.beginPath();
      context.roundRect(
        box.left,
        box.top,
        box.right - box.left,
        box.bottom - box.top,
        radius,
      );
      const water = context.createLinearGradient(0, box.top, 0, box.bottom);
      water.addColorStop(0, `rgba(${tone[0]}, ${tone[1]}, ${tone[2]}, 0.16)`);
      water.addColorStop(1, `rgba(${tone[0]}, ${tone[1]}, ${tone[2]}, 0.3)`);
      context.fillStyle = water;
      context.fill();
      context.strokeStyle = "rgba(255,255,255,0.16)";
      context.lineWidth = 1.4;
      context.stroke();
      context.clip();

      // water surface highlight
      context.strokeStyle = "rgba(255,255,255,0.22)";
      context.lineWidth = 1.2;
      context.beginPath();
      context.moveTo(box.left + 6, box.top + (box.bottom - box.top) * 0.1);
      context.lineTo(box.right - 6, box.top + (box.bottom - box.top) * 0.1);
      context.stroke();

      // particles
      for (const particle of particles) {
        particle.x += particle.vx * speed * particle.depth * delta * 30;
        particle.y += particle.vy * speed * particle.depth * delta * 30;

        if (particle.x < box.left + 8) {
          particle.x = box.left + 8;
          particle.vx *= -1;
        }
        if (particle.x > box.right - 8) {
          particle.x = box.right - 8;
          particle.vx *= -1;
        }
        if (particle.y < box.top + 10) {
          particle.y = box.top + 10;
          particle.vy *= -1;
        }
        if (particle.y > box.bottom - 10) {
          particle.y = box.bottom - 10;
          particle.vy *= -1;
        }

        const traveling = particle.depth < 0.85 ? 0.55 : 0.95;
        const lift = 0.12 + particle.depth * 0.24;
        const particleColor = tone.map((channel) =>
          Math.round(channel + (255 - channel) * lift),
        );
        context.beginPath();
        context.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
        context.fillStyle = `rgba(${particleColor[0]}, ${particleColor[1]}, ${particleColor[2]}, ${traveling})`;
        context.shadowColor = `rgba(${tone[0]}, ${tone[1]}, ${tone[2]}, 0.8)`;
        context.shadowBlur = 10;
        context.fill();
      }
      context.shadowBlur = 0;
      context.restore();

      // glass shine
      context.save();
      context.strokeStyle = "rgba(255,255,255,0.10)";
      context.lineWidth = 1.4;
      context.beginPath();
      context.moveTo(box.left + 10, box.bottom - 18);
      context.lineTo(box.left + 10, box.top + 30);
      context.stroke();
      context.restore();

      // burner
      const burnerY = box.bottom + Math.max(18, height * 0.06);
      const showBurner = intensity > 0.02;
      if (showBurner) {
        const flicker = 0.85 + Math.sin(time * 9) * 0.1 + Math.sin(time * 23) * 0.05;
        const flameHeight =
          Math.min(height * 0.2, 44 + intensity * height * 0.12) * flicker;
        const baseWidth = 16 + intensity * 16;

        const glow = context.createRadialGradient(
          width / 2,
          burnerY,
          0,
          width / 2,
          burnerY,
          baseWidth * 3.4,
        );
        glow.addColorStop(0, "rgba(251,146,60,0.35)");
        glow.addColorStop(1, "rgba(251,146,60,0)");
        context.fillStyle = glow;
        context.fillRect(0, burnerY - baseWidth * 3, width, baseWidth * 4);

        for (const [offset, scale, alpha] of [
          [0, 1, 0.95],
          [-baseWidth * 0.6, 0.66, 0.65],
          [baseWidth * 0.6, 0.66, 0.65],
        ] as const) {
          const x = width / 2 + offset;
          const h = flameHeight * scale;
          context.beginPath();
          context.moveTo(x, burnerY - h);
          context.bezierCurveTo(
            x + baseWidth * 0.6 * scale,
            burnerY - h * 0.45,
            x + baseWidth * 0.5 * scale,
            burnerY,
            x,
            burnerY,
          );
          context.bezierCurveTo(
            x - baseWidth * 0.5 * scale,
            burnerY,
            x - baseWidth * 0.6 * scale,
            burnerY - h * 0.45,
            x,
            burnerY - h,
          );
          const flame = context.createLinearGradient(0, burnerY - h, 0, burnerY);
          flame.addColorStop(0, `rgba(254,240,138,${alpha})`);
          flame.addColorStop(0.45, `rgba(251,146,60,${alpha})`);
          flame.addColorStop(1, `rgba(239,68,68,${alpha * 0.35})`);
          context.fillStyle = flame;
          context.fill();
        }

        context.fillStyle = "rgba(148,163,184,0.5)";
        context.fillRect(width / 2 - 20, burnerY + 4, 40, 5);
      }

      // bottom label gradient
      const fade = context.createLinearGradient(0, height - 56, 0, height);
      fade.addColorStop(0, "rgba(10,17,32,0)");
      fade.addColorStop(1, "rgba(10,17,32,0.65)");
      context.fillStyle = fade;
      context.fillRect(0, height - 56, width, 56);
    };

    const loop = (timestamp: number) => {
      if (!last) last = timestamp;
      const delta = Math.min(0.05, (timestamp - last) / 1000);
      last = timestamp;
      draw(delta, timestamp / 1000);
      frameId = requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(() => {
      resize();
    });
    observer.observe(canvas);
    resize();
    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Visualisasi partikel pada suhu ${Math.round(temperature)} derajat Celsius`}
      className={cn("h-full w-full", className)}
    />
  );
}
