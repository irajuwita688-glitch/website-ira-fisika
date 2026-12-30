"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CheckCircle2, Flame } from "lucide-react";
import * as THREE from "three";
import { Formula } from "@/components/formula";
import { useProfessor } from "@/components/professor/professor-provider";
import {
  ChipGroup,
  LabPanel,
  MissionBox,
  SliderRow,
  StatTile,
  type MissionTone,
} from "@/components/simulations/lab-ui";
import {
  LabCanvas,
  mixHex,
} from "@/components/simulations/three/lab-canvas";

type FluidId = "air" | "minyak" | "sirop";

const FLUIDS: Record<
  FluidId,
  { label: string; factor: number; note: string }
> = {
  air: {
    label: "Air",
    factor: 1,
    note: "Encer, mudah bersirkulasi. Arus konveksi cepat terbentuk.",
  },
  minyak: {
    label: "Minyak",
    factor: 0.45,
    note: "Lebih kental daripada air, sehingga arus konveksi melambat.",
  },
  sirop: {
    label: "Sirop gula",
    factor: 0.16,
    note: "Sangat kental; partikel sulit bergerak dan arus konveksi sangat lambat.",
  },
};

const COLD = new THREE.Color("#60a5fa");
const HOT = new THREE.Color("#fb7185");
const SCRATCH = new THREE.Color();

function loopPosition(p: number, dir: number, radiusScale: number) {
  let x = 0;
  let y = 0;
  let hot = 0.5;
  const rMax = 0.78 * radiusScale;

  if (p < 0.36) {
    // Naik di tengah wadah
    const u = p / 0.36;
    x = dir * (0.05 + 0.1 * radiusScale + 0.07 * Math.sin(u * Math.PI * 3));
    y = -0.78 + u * 1.56;
    hot = 0.95 - 0.3 * u;
  } else if (p < 0.5) {
    // Menyebar di permukaan
    const u = (p - 0.36) / 0.14;
    x = dir * (0.08 + u * (rMax - 0.08));
    y = 0.78 - 0.04 * Math.sin(u * Math.PI);
    hot = 0.65 * (1 - u) + 0.12;
  } else if (p < 0.86) {
    // Turun di tepi
    const u = (p - 0.5) / 0.36;
    x = dir * (rMax - 0.05 * Math.sin(u * Math.PI));
    y = 0.74 - u * 1.52;
    hot = 0.12 - 0.04 * u;
  } else {
    // Kembali ke tengah di dasar
    const u = (p - 0.86) / 0.14;
    x = dir * (rMax * (1 - u) + 0.06 * u);
    y = -0.78;
    hot = 0.1 + 0.45 * u;
  }
  return { x, y, hot };
}

function ConvectionParticles({
  heat,
  factor,
}: {
  heat: number;
  factor: number;
}) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const count = 24;
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        phase: (index / count + (index % 3) * 0.13) % 1,
        dir: index % 2 === 0 ? 1 : -1,
        radiusScale: 0.55 + ((index * 7) % 5) * 0.11,
        wobble: index * 1.9,
      })),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const heatNorm = Math.max(0, Math.min(1, (heat - 25) / 95));
    const loopsPerSecond = 0.025 + 0.3 * factor * heatNorm;

    refs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const seed = seeds[index];
      const p = (seed.phase + t * loopsPerSecond) % 1;
      const { x, y, hot } = loopPosition(p, seed.dir, seed.radiusScale);
      mesh.position.set(
        x + Math.sin(t * 2.2 + seed.wobble) * 0.025,
        y,
        Math.sin(t * 1.7 + seed.wobble) * 0.28,
      );
      SCRATCH.copy(COLD).lerp(HOT, Math.max(0, Math.min(1, hot)));
      const material = mesh.material as THREE.MeshStandardMaterial;
      material.color.copy(SCRATCH);
      material.emissive.copy(SCRATCH);
      material.emissiveIntensity = 0.25 + hot * 0.6;
    });
  });

  return (
    <>
      {seeds.map((seed, index) => (
        <mesh
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          position={[0, -0.78, 0]}
        >
          <sphereGeometry args={[0.062, 10, 8]} />
          <meshStandardMaterial
            color="#60a5fa"
            emissive="#60a5fa"
            emissiveIntensity={0.4}
            roughness={0.4}
            flatShading
          />
        </mesh>
      ))}
    </>
  );
}

function ConvectionScene({
  heat,
  factor,
}: {
  heat: number;
  factor: number;
}) {
  const heatNorm = Math.max(0, Math.min(1, (heat - 25) / 95));
  const plateColor = mixHex("#334155", "#f97316", heatNorm);

  return (
    <group position={[0, 0.12, 0]}>
      {/* Kompor / pelat pemanas */}
      <mesh position={[0, -1.02, 0]}>
        <cylinderGeometry args={[1.12, 1.12, 0.12, 28]} />
        <meshStandardMaterial
          color={plateColor}
          emissive={plateColor}
          emissiveIntensity={0.15 + heatNorm * 0.7}
          roughness={0.6}
          metalness={0.3}
          flatShading
        />
      </mesh>
      <mesh position={[0, -1.24, 0]}>
        <cylinderGeometry args={[0.96, 1.05, 0.32, 24]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} metalness={0.3} flatShading />
      </mesh>

      {/* Gelas beaker */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[1.0, 0.94, 2.05, 30, 1, true]} />
        <meshStandardMaterial
          color="#e0f2fe"
          roughness={0.08}
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.96, 0]}>
        <cylinderGeometry args={[0.94, 0.94, 0.06, 30]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.35} roughness={0.1} />
      </mesh>
      <mesh position={[0, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.0, 0.035, 8, 36]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.55} roughness={0.2} />
      </mesh>

      {/* Zat cair */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.9, 0.86, 1.72, 28]} />
        <meshStandardMaterial
          color="#60a5fa"
          roughness={0.25}
          transparent
          opacity={0.2}
        />
      </mesh>

      <ConvectionParticles heat={heat} factor={factor} />

      {/* Panas dari bawah */}
      <pointLight
        position={[0, -0.8, 0.9]}
        intensity={0.4 + heatNorm * 3}
        distance={6}
        color="#fb923c"
      />
      {/* Uap di permukaan saat panas */}
      {heat >= 80 && (
        <group>
          {[-0.45, 0, 0.45].map((x, index) => (
            <mesh key={x} position={[x, 1.2 + index * 0.14, 0]}>
              <sphereGeometry args={[0.13 - index * 0.02, 10, 8]} />
              <meshStandardMaterial
                color="#ffffff"
                transparent
                opacity={0.22}
                roughness={1}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

const fmt = (value: number, digits = 1) =>
  value.toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export default function ConvectionLab3D() {
  const { praise, encourage } = useProfessor();
  const [heat, setHeat] = useState(60);
  const [fluid, setFluid] = useState<FluidId>("air");
  const [tone, setTone] = useState<MissionTone>("idle");
  const [message, setMessage] = useState<string>();
  const doneRef = useRef(false);

  const data = FLUIDS[fluid];
  const speed = data.factor * Math.max(0.05, Math.min(1, (heat - 25) / 95));
  const speedLabel = speed > 0.6 ? "Cepat" : speed > 0.25 ? "Sedang" : "Lambat";

  useEffect(() => {
    if (fluid === "air" && heat >= 100 && !doneRef.current) {
      doneRef.current = true;
      setTone("ok");
      setMessage(
        "Tepat! Air di dasar memanas, memuai, massa jenisnya mengecil, lalu naik ke atas. Air yang lebih dingin di permukaan lebih rapat sehingga turun ke dasar — terbentuk arus konveksi.",
      );
      praise(
        "Keren! 🌡️ Kamu berhasil mendidihkan air dan melihat arus konveksi: panas naik di tengah, dingin turun di tepi.",
      );
    }
  }, [fluid, heat, praise]);

  const check = () => {
    if (fluid === "air" && heat >= 100) {
      setTone("ok");
      setMessage(
        "Tepat! Arus konveksi terjadi karena perbedaan massa jenis: zat yang dipanaskan memuai, massa jenisnya turun, lalu naik; zat yang lebih dingin turun.",
      );
      return;
    }
    setTone("warn");
    if (fluid !== "air") {
      setMessage(
        `${data.label} lebih kental sehingga arus konveksinya lambat. Coba gunakan air agar arusnya mudah diamati.`,
      );
      encourage("Belum tepat. Zat yang lebih kental membuat arus konveksi lambat. Coba air!");
    } else {
      setMessage(
        `Pemanas baru ${heat} °C. Naikkan sampai 100 °C agar air mendidih dan arus konveksi terlihat jelas.`,
      );
      encourage("Hampir! Naikkan suhu pemanas sampai 100 °C untuk mendidihkan air.");
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="space-y-4">
        <div className="relative">
          <LabCanvas camera={[0, 0.45, 5.8]} fov={40}>
            <ConvectionScene heat={heat} factor={data.factor} />
          </LabCanvas>
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2 text-[10px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/90 px-2.5 py-1.5 text-white shadow-sm">
              <Flame className="h-3 w-3" /> Pemanas · {heat} °C
            </span>
            <span className="rounded-full bg-white/85 px-2.5 py-1.5 text-slate-700 shadow-sm backdrop-blur">
              {data.label} · arus {speedLabel.toLowerCase()}
            </span>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center">
            <span className="rounded-full bg-slate-900/60 px-3 py-1 text-[10px] font-medium text-white/85 backdrop-blur-sm">
              Merah = panas (naik di tengah) · Biru = dingin (turun di tepi)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatTile label="Suhu pemanas" value={fmt(heat, 0)} unit="°C" tone="warm" />
          <StatTile label="Zat cair" value={data.label} tone="neutral" />
          <StatTile label="Laju arus" value={speedLabel} unit={`(${fmt(speed, 2)}×)`} tone="cool" />
          <StatTile label="Pola" value="Naik di tengah" unit="turun di tepi" tone="good" />
        </div>
      </div>

      <div className="space-y-4">
        <LabPanel eyebrow="Atur percobaan" title="Memanaskan zat cair">
          <div className="space-y-4">
            <SliderRow
              label="Suhu pemanas"
              value={heat}
              display={`${heat} °C`}
              min={30}
              max={120}
              step={5}
              onChange={(next) => {
                setHeat(next);
                setTone("idle");
                setMessage(undefined);
              }}
            />
            <ChipGroup
              label="Zat cair"
              value={fluid}
              onChange={(next) => {
                setFluid(next);
                setTone("idle");
                setMessage(undefined);
              }}
              options={(Object.keys(FLUIDS) as FluidId[]).map((id) => ({
                value: id,
                label: FLUIDS[id].label,
              }))}
            />
            <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
              {data.note}
            </p>
          </div>
        </LabPanel>

        <MissionBox
          description="Pilih Air dan atur pemanas sampai 100 °C. Amati arah gerak partikel: ke mana zat panas bergerak, dan ke mana zat dingin bergerak?"
          tone={tone}
          message={message}
          onReset={() => {
            setHeat(60);
            setFluid("air");
            setTone("idle");
            setMessage(undefined);
            doneRef.current = false;
          }}
        >
          <button
            type="button"
            onClick={check}
            className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Cek misi
          </button>
        </MissionBox>

        <LabPanel eyebrow="Rumus" title="Mengapa terjadi konveksi?">
          <Formula
            latex="\rho = \frac{m}{V}\quad\Rightarrow\quad T\uparrow\;\; V\uparrow\;\;\rho\downarrow"
            caption="Saat dipanaskan, zat memuai (V bertambah) sehingga massa jenisnya (ρ) mengecil dan zat itu naik. Zat yang lebih dingin dan lebih rapat bergerak turun menggantikannya."
            className="my-0"
          />
        </LabPanel>
      </div>
    </div>
  );
}
