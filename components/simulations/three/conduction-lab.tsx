"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CheckCircle2, Flame, Play, RotateCcw } from "lucide-react";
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
  tempColor,
} from "@/components/simulations/three/lab-canvas";

type MaterialId = "tembaga" | "aluminium" | "besi" | "kaca" | "plastik" | "kayu";

const MATERIALS: Record<MaterialId, { label: string; k: number }> = {
  tembaga: { label: "Tembaga", k: 401 },
  aluminium: { label: "Aluminium", k: 237 },
  besi: { label: "Besi", k: 80 },
  kaca: { label: "Kaca", k: 0.8 },
  plastik: { label: "Plastik", k: 0.2 },
  kayu: { label: "Kayu", k: 0.15 },
};

const MATERIAL_OPTIONS = (Object.keys(MATERIALS) as MaterialId[]).map((id) => ({
  value: id,
  label: MATERIALS[id].label,
  hint: `k = ${MATERIALS[id].k} W/m·K`,
}));

const COLD_END = 25;
const ROD_LENGTH_M = 0.5; // panjang batang
const ROD_AREA_M2 = 4e-4; // luas penampang 4 cm²
const SEGMENTS = 14;
const ROD_START = -1.82;
const ROD_STEP = 3.64 / SEGMENTS;

const fmt = (value: number, digits = 1) =>
  value.toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

function rodTempAt(
  s: number,
  progress: number,
  deltaT: number,
) {
  const front = progress * 1.3 - 0.05;
  const hot = 0.5 * (1 - Math.tanh((s - front) / 0.09));
  return COLD_END + deltaT * hot;
}

function JitterParticles({
  progress,
  deltaT,
}: {
  progress: number;
  deltaT: number;
}) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const count = 11;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const s = (index + 0.5) / count;
      const temp = rodTempAt(s, progress, deltaT);
      const hot = Math.max(0, Math.min(1, (temp - COLD_END) / Math.max(1, deltaT)));
      const amp = 0.02 + hot * 0.09;
      mesh.position.y =
        0.2 +
        Math.abs(Math.sin(t * (7 + 11 * hot) + index * 1.7)) * amp * 2 +
        hot * 0.1 * Math.abs(Math.sin(t * 3 + index));
      mesh.position.z =
        (index % 2 === 0 ? 1 : -1) * 0.08 +
        Math.sin(t * (8 + 14 * hot) + index * 2.2) * amp;
    });
  });

  return (
    <>
      {Array.from({ length: count }).map((_, index) => {
        const s = (index + 0.5) / count;
        const temp = rodTempAt(s, progress, deltaT);
        const color = tempColor(temp, 20, 220);
        return (
          <mesh
            key={index}
            ref={(element) => {
              refs.current[index] = element;
            }}
            position={[ROD_START + s * 3.64, 0.24, 0]}
          >
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.4}
              roughness={0.4}
              flatShading
            />
          </mesh>
        );
      })}
    </>
  );
}

function FlameShape() {
  const flame = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!flame.current) return;
    const t = state.clock.elapsedTime;
    flame.current.scale.y = 1 + Math.sin(t * 11) * 0.08;
    flame.current.scale.x = 1 + Math.sin(t * 8 + 1) * 0.05;
  });
  return (
    <group ref={flame} position={[-2.14, 0.18, 0]} rotation={[0, 0, 0.32]}>
      <mesh position={[0, 0.26, 0]}>
        <coneGeometry args={[0.2, 0.72, 8]} />
        <meshStandardMaterial
          color="#fb923c"
          emissive="#f97316"
          emissiveIntensity={1.5}
          transparent
          opacity={0.92}
          flatShading
        />
      </mesh>
      <mesh position={[0, 0.18, 0.02]}>
        <coneGeometry args={[0.11, 0.46, 8]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#facc15"
          emissiveIntensity={2}
          flatShading
        />
      </mesh>
    </group>
  );
}

function RodScene({
  material,
  progress,
  deltaT,
}: {
  material: MaterialId;
  progress: number;
  deltaT: number;
}) {
  const segments = useMemo(
    () =>
      Array.from({ length: SEGMENTS }, (_, index) => {
        const s = (index + 0.5) / SEGMENTS;
        const x = ROD_START + ROD_STEP * (index + 0.5);
        return { s, x };
      }),
    [],
  );

  return (
    <group position={[0, 0.15, 0]}>
      {/* Pembakar di ujung kiri */}
      <group position={[-2.3, -0.42, 0]}>
        <mesh position={[0, -0.48, 0]}>
          <cylinderGeometry args={[0.34, 0.42, 0.5, 14]} />
          <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.4} flatShading />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.2, 0.25, 0.5, 12]} />
          <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.5} flatShading />
        </mesh>
      </group>
      <FlameShape />

      {/* Batang logam tersusun dari segmen-segmen */}
      {segments.map(({ s, x }, index) => {
        const temp = rodTempAt(s, progress, deltaT);
        const hot = Math.max(0, Math.min(1, (temp - COLD_END) / Math.max(1, deltaT)));
        const color = tempColor(temp, 20, 220);
        return (
          <mesh key={index} position={[x, 0, 0]}>
            <boxGeometry args={[ROD_STEP * 0.985, 0.2, 0.36]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.2 + hot * 0.55}
              roughness={0.45}
              metalness={0.4}
              flatShading
            />
          </mesh>
        );
      })}

      <JitterParticles progress={progress} deltaT={deltaT} />

      {/* Penyangga ujung kanan */}
      <mesh position={[2.12, -0.02, 0]}>
        <boxGeometry args={[0.24, 0.5, 0.56]} />
        <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.4} flatShading />
      </mesh>
      <mesh position={[2.12, -0.4, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 0.5, 8]} />
        <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.4} flatShading />
      </mesh>

      {/* Meja */}
      <mesh position={[0, -0.8, 0]}>
        <boxGeometry args={[5.5, 0.1, 1.5]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} flatShading />
      </mesh>

      <pointLight
        position={[-1.8, 0.7, 1.1]}
        intensity={1 + deltaT / 120}
        distance={5}
        color="#fb923c"
      />
    </group>
  );
}

export default function ConductionLab3D() {
  const { praise, encourage } = useProfessor();
  const [material, setMaterial] = useState<MaterialId>("besi");
  const [deltaT, setDeltaT] = useState(80);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [tone, setTone] = useState<MissionTone>("idle");
  const [message, setMessage] = useState<string>();
  const doneRef = useRef(false);

  const data = MATERIALS[material];
  const speed = 0.08 + 0.92 * Math.sqrt(data.k / 401);
  const rate = (data.k * ROD_AREA_M2 * deltaT) / ROD_LENGTH_M; // watt
  const coldTemp = rodTempAt(1, progress, deltaT);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setProgress((previous) => {
        const next = previous + (0.06 * speed) / 3;
        if (next >= 1) {
          setRunning(false);
          return 1;
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [running, speed]);

  useEffect(() => {
    if (material === "tembaga" && progress >= 1 && !doneRef.current) {
      doneRef.current = true;
      setTone("ok");
      setMessage(
        "Tepat! Tembaga (k = 401 W/m·K) adalah konduktor terbaik di antara pilihan. Panas merambat paling cepat sehingga ujung dingin ikut panas lebih dulu.",
      );
      praise(
        "Hebat! 🔥 Tembaga menghantarkan panas paling cepat karena konduktivitas termalnya paling besar.",
      );
    }
  }, [material, progress, praise]);

  const reset = () => {
    setProgress(0);
    setRunning(false);
  };

  const check = () => {
    if (material === "tembaga" && progress >= 1) {
      setTone("ok");
      setMessage(
        "Tepat! Tembaga (k = 401 W/m·K) menghantarkan panas paling cepat di antara semua pilihan.",
      );
      return;
    }
    setTone("warn");
    if (material !== "tembaga") {
      setMessage(
        `Dengan ${data.label} (k = ${data.k} W/m·K), panas merambat ${speed < 0.5 ? "lambat" : "cukup cepat tetapi belum paling cepat"}. Cari bahan dengan k terbesar, lalu panaskan sampai ujung kanan ikut panas.`,
      );
      encourage("Belum tepat. Petunjuk: makin besar nilai k, makin cepat panas merambat. Coba bahan dengan k terbesar!");
    } else {
      setMessage(
        "Bahannya sudah tepat! Sekarang tekan “Panaskan” dan tunggu sampai panas mencapai ujung dingin.",
      );
      encourage("Bahannya sudah benar! Tekan “Panaskan” sampai ujung dingin ikut memanas.");
    }
  };

  const hotTemp = COLD_END + deltaT;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="space-y-4">
        <div className="relative">
          <LabCanvas camera={[0, 0.7, 6]} fov={38}>
            <RodScene material={material} progress={progress} deltaT={deltaT} />
          </LabCanvas>
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2 text-[10px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/90 px-2.5 py-1.5 text-white shadow-sm">
              <Flame className="h-3 w-3" /> Ujung panas · {hotTemp} °C
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/90 px-2.5 py-1.5 text-white shadow-sm">
              Ujung dingin · {fmt(coldTemp, 0)} °C
            </span>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center">
            <span className="rounded-full bg-slate-900/60 px-3 py-1 text-[10px] font-medium text-white/85 backdrop-blur-sm">
              Partikel bergetar makin cepat saat suhu naik
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatTile label="Konduktivitas k" value={data.k.toLocaleString("id-ID")} unit="W/m·K" tone="warm" />
          <StatTile label="Beda suhu ΔT" value={fmt(deltaT, 0)} unit="°C" tone="neutral" />
          <StatTile label="Laju hantar Q/t" value={rate >= 1 ? fmt(rate, 2) : fmt(rate, 4)} unit="W" tone="good" />
          <StatTile
            label="Kemajuan panas"
            value={fmt(progress * 100, 0)}
            unit="%"
            tone={progress >= 1 ? "good" : "cool"}
          />
        </div>
      </div>

      <div className="space-y-4">
        <LabPanel eyebrow="Atur percobaan" title="Batang uji konduksi">
          <div className="space-y-4">
            <SliderRow
              label="Beda suhu ujung (ΔT)"
              value={deltaT}
              display={`${deltaT} °C`}
              min={20}
              max={200}
              step={5}
              onChange={(next) => {
                setDeltaT(next);
                reset();
                setTone("idle");
                setMessage(undefined);
              }}
            />
            <ChipGroup
              label="Bahan batang"
              value={material}
              onChange={(next) => {
                setMaterial(next);
                reset();
                setTone("idle");
                setMessage(undefined);
              }}
              options={MATERIAL_OPTIONS}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  if (progress >= 1) setProgress(0);
                  setRunning(true);
                }}
                disabled={running}
                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5" />
                {running ? "Memanaskan..." : progress >= 1 ? "Panaskan ulang" : "Panaskan"}
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-slate-900/25 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ulangi
              </button>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-thermal transition-[width] duration-100"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Panjang batang 0,5 m dan luas penampang 4 cm². Ujung kanan dijaga tetap 25 °C.
              Bahan dengan k kecil (kayu, plastik) disebut <strong>isolator</strong>; k besar
              (logam) disebut <strong>konduktor</strong>.
            </p>
          </div>
        </LabPanel>

        <MissionBox
          description="Temukan bahan yang paling cepat menghantarkan panas: pilih bahan tersebut, tekan “Panaskan”, lalu tunggu sampai panas mencapai ujung dingin (100%)."
          tone={tone}
          message={message}
          onReset={() => {
            setMaterial("besi");
            setDeltaT(80);
            reset();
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

        <LabPanel eyebrow="Rumus" title="Laju konduksi kalor">
          <Formula
            latex="\frac{Q}{t} = k\,A\,\frac{\Delta T}{L}"
            caption="k = konduktivitas termal, A = luas penampang, L = panjang batang, ΔT = beda suhu kedua ujung."
            className="my-0"
          />
        </LabPanel>
      </div>
    </div>
  );
}
