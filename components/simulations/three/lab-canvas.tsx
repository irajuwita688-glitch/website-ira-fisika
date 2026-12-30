"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

/**
 * Kanvas 3D bersama untuk semua lab. Pencahayaan dan latar menyesuaikan
 * mode terang/gelap, dan pengguna bisa memutar/memperbesar objek.
 */
export function LabCanvas({
  children,
  camera = [0, 0.4, 5.2],
  fov = 38,
  className,
  hint = "Seret untuk memutar · gulir untuk zoom",
}: {
  children: React.ReactNode;
  camera?: [number, number, number];
  fov?: number;
  className?: string;
  hint?: string | null;
}) {
  const { theme } = useTheme();
  const dark = theme === "dark";

  return (
    <div
      className={cn(
        "relative h-[300px] w-full touch-pan-y overflow-hidden rounded-[24px] border border-slate-900/8 sm:h-[360px]",
        className,
      )}
      style={{
        background: dark
          ? "radial-gradient(circle at 50% 18%, #1a2748 0%, #0b1222 72%)"
          : "radial-gradient(circle at 50% 18%, #ffffff 0%, #eaf2fb 78%)",
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: camera, fov }}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Pencahayaan adaptif terang/gelap */}
        <ambientLight
          intensity={dark ? 0.7 : 0.95}
          color={dark ? "#bfdbfe" : "#ffffff"}
        />
        <directionalLight
          position={[4, 6, 5]}
          intensity={dark ? 1.6 : 2.0}
          color={dark ? "#dbeafe" : "#fff7ed"}
        />
        <directionalLight
          position={[-5, 2, -3]}
          intensity={dark ? 1.0 : 0.55}
          color={dark ? "#38bdf8" : "#bfdbfe"}
        />
        <pointLight
          position={[0, -3, 3]}
          intensity={dark ? 1.1 : 0.45}
          color={dark ? "#fb923c" : "#fdba74"}
        />
        {children}
        <OrbitControls
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={2.6}
          maxDistance={9}
          minPolarAngle={Math.PI * 0.16}
          maxPolarAngle={Math.PI * 0.54}
        />
      </Canvas>
      {hint && (
        <span className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900/55 px-3 py-1 text-[10px] font-medium text-white/85 backdrop-blur-sm">
          {hint}
        </span>
      )}
    </div>
  );
}

/** Mencampur dua warna hex berdasarkan rasio 0..1 (untuk gradasi suhu). */
export function mixHex(a: string, b: string, t: number) {
  const clamp = Math.max(0, Math.min(1, t));
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ar = (pa >> 16) & 255;
  const ag = (pa >> 8) & 255;
  const ab = pa & 255;
  const br = (pb >> 16) & 255;
  const bg = (pb >> 8) & 255;
  const bb = pb & 255;
  const r = Math.round(ar + (br - ar) * clamp);
  const g = Math.round(ag + (bg - ag) * clamp);
  const bl = Math.round(ab + (bb - ab) * clamp);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

/** Warna suhu: biru (dingin) → kuning → merah (panas). */
export function tempColor(tempC: number, min = 0, max = 100) {
  const t = Math.max(0, Math.min(1, (tempC - min) / (max - min)));
  if (t < 0.5) return mixHex("#3b82f6", "#f59e0b", t * 2);
  return mixHex("#f59e0b", "#ef4444", (t - 0.5) * 2);
}
