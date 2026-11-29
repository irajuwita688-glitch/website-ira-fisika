"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Props = {
  t1: number;
  t2: number;
  teq: number;
  progress: number;
  className?: string;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  side: 0 | 1;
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

export function MixingCanvas({ t1, t2, teq, progress, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const live = useRef({ t1, t2, teq, progress });
  live.current = { t1, t2, teq, progress };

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
      left: width * 0.09,
      right: width * 0.91,
      top: height * 0.14,
      bottom: height * 0.8,
    });

    const createParticle = (): Particle => {
      const box = tank();
      const side: 0 | 1 = Math.random() > 0.5 ? 1 : 0;
      const mid = (box.left + box.right) / 2;
      const x =
        side === 0
          ? lerp(box.left + 10, mid - 12, Math.random())
          : lerp(mid + 12, box.right - 10, Math.random());
      return {
        x,
        y: lerp(box.top + 14, box.bottom - 14, Math.random()),
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        r: 1.7 + Math.random() * 2.3,
        side,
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
      const count = clamp(Math.round((width * height) / 4600), 28, 110);
      particles = Array.from({ length: count }, createParticle);
    };

    const draw = (delta: number, time: number) => {
      const state = live.current;
      const p = clamp(state.progress, 0, 1);
      const box = tank();
      const mid = (box.left + box.right) / 2;
      const half = (box.right - box.left) / 2;
      const temp1 = lerp(state.t1, state.teq, p);
      const temp2 = lerp(state.t2, state.teq, p);
      const color1 = thermalColor(temp1 / 100);
      const color2 = thermalColor(temp2 / 100);
      const speed1 = 0.3 + clamp(temp1 / 100, 0, 1) * 2.4;
      const speed2 = 0.3 + clamp(temp2 / 100, 0, 1) * 2.4;
      const turbulence = Math.sin(p * Math.PI) * 0.9;
      const rgba1 = (alpha: number) =>
        `rgba(${color1[0]}, ${color1[1]}, ${color1[2]}, ${alpha})`;
      const rgba2 = (alpha: number) =>
        `rgba(${color2[0]}, ${color2[1]}, ${color2[2]}, ${alpha})`;

      context.clearRect(0, 0, width, height);

      const bg = context.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, "#0a1120");
      bg.addColorStop(1, "#101d33");
      context.fillStyle = bg;
      context.fillRect(0, 0, width, height);

      const glowLeft = context.createRadialGradient(
        box.left + 20,
        box.bottom,
        0,
        box.left + 20,
        box.bottom,
        width * 0.6,
      );
      glowLeft.addColorStop(0, rgba1(0.22 * (1 - p * 0.55)));
      glowLeft.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = glowLeft;
      context.fillRect(0, 0, width, height);

      const glowRight = context.createRadialGradient(
        box.right - 20,
        box.bottom,
        0,
        box.right - 20,
        box.bottom,
        width * 0.6,
      );
      glowRight.addColorStop(0, rgba2(0.2 * (1 - p * 0.55)));
      glowRight.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = glowRight;
      context.fillRect(0, 0, width, height);

      context.strokeStyle = "rgba(255,255,255,0.035)";
      context.lineWidth = 1;
      const step = Math.max(30, width / 14);
      for (let x = 0; x < width; x += step) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, height);
        context.stroke();
      }

      // tank
      context.save();
      context.beginPath();
      context.roundRect(
        box.left,
        box.top,
        box.right - box.left,
        box.bottom - box.top,
        24,
      );
      const water = context.createLinearGradient(box.left, 0, box.right, 0);
      water.addColorStop(0, rgba1(0.16));
      water.addColorStop(0.5, `rgba(${Math.round(lerp(color1[0], color2[0], 0.5))}, ${Math.round(lerp(color1[1], color2[1], 0.5))}, ${Math.round(lerp(color1[2], color2[2], 0.5))}, 0.13)`);
      water.addColorStop(1, rgba2(0.16));
      context.fillStyle = water;
      context.fill();
      context.strokeStyle = "rgba(255,255,255,0.16)";
      context.lineWidth = 1.4;
      context.stroke();
      context.clip();

      // divider
      context.save();
      context.globalAlpha = 1 - p;
      context.strokeStyle = "rgba(226,232,240,0.55)";
      context.lineWidth = 1.6;
      context.setLineDash([6, 6]);
      context.beginPath();
      context.moveTo(mid, box.top + 8);
      context.lineTo(mid, box.bottom - 8);
      context.stroke();
      context.restore();

      for (const particle of particles) {
        const isHot = particle.side === 0;
        const speed = (isHot ? speed1 : speed2) + turbulence;
        const tone = isHot ? color1 : color2;
        const reach = p * (half - 12);

        particle.x +=
          (particle.vx + Math.sin(time * 0.7 + particle.y) * 0.25 * p) *
          speed *
          particle.depth *
          delta *
          30;
        particle.y +=
          (particle.vy + Math.cos(time * 0.6 + particle.x) * 0.25 * p) *
          speed *
          particle.depth *
          delta *
          30;

        const minX = isHot ? box.left + 8 : mid + 6 - reach;
        const maxX = isHot ? mid - 6 + reach : box.right - 8;
        const minY = box.top + 10;
        const maxY = box.bottom - 10;

        if (particle.x < minX) {
          particle.x = minX;
          particle.vx = Math.abs(particle.vx);
        }
        if (particle.x > maxX) {
          particle.x = maxX;
          particle.vx = -Math.abs(particle.vx);
        }
        if (particle.y < minY) {
          particle.y = minY;
          particle.vy = Math.abs(particle.vy);
        }
        if (particle.y > maxY) {
          particle.y = maxY;
          particle.vy = -Math.abs(particle.vy);
        }

        const lift = 0.1 + particle.depth * 0.24;
        const particleColor = tone.map((channel) =>
          Math.round(channel + (255 - channel) * lift),
        );
        context.beginPath();
        context.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
        context.fillStyle = `rgba(${particleColor[0]}, ${particleColor[1]}, ${particleColor[2]}, 0.92)`;
        context.shadowColor = `rgba(${tone[0]}, ${tone[1]}, ${tone[2]}, 0.75)`;
        context.shadowBlur = 9;
        context.fill();
      }
      context.shadowBlur = 0;
      context.restore();

      // glass highlight
      context.strokeStyle = "rgba(255,255,255,0.09)";
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(box.left + 12, box.bottom - 20);
      context.lineTo(box.left + 12, box.top + 28);
      context.stroke();

      const fade = context.createLinearGradient(0, height - 60, 0, height);
      fade.addColorStop(0, "rgba(10,17,32,0)");
      fade.addColorStop(1, "rgba(10,17,32,0.6)");
      context.fillStyle = fade;
      context.fillRect(0, height - 60, width, 60);
    };

    const loop = (timestamp: number) => {
      if (!last) last = timestamp;
      const delta = Math.min(0.05, (timestamp - last) / 1000);
      last = timestamp;
      draw(delta, timestamp / 1000);
      frameId = requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(resize);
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
      aria-label="Visualisasi partikel dua zat yang dicampur hingga mencapai kesetimbangan termal"
      className={cn("h-full w-full", className)}
    />
  );
}
