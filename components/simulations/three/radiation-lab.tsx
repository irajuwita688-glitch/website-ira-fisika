"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Sun } from "lucide-react";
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
import { LabCanvas, mixHex } from "@/components/simulations/three/lab-canvas";

type SurfaceId = "hitam" | "abu" | "putih";

const SURFACES: Record<
  SurfaceId,
  {
    label: string;
    emissivity: number;
    color: string;
    roughness: number;
    metalness: number;
    note: string;
  }
> = {
  hitam: {
    label: "Hitam kusam",
    emissivity: 0.95,
    color: "#1e293b",
    roughness: 0.95,
    metalness: 0.05,
    note: "Permukaan hitam kusam menyerap dan memancarkan radiasi paling baik (e ≈ 0,95).",
  },
  abu: {
    label: "Abu-abu",
    emissivity: 0.6,
    color: "#94a3b8",
    roughness: 0.6,
    metalness: 0.2,
    note: "Permukaan abu-abu menyerap radiasi sedang (e ≈ 0,60).",
  },
  putih: {
    label: "Putih mengkilap",
    emissivity: 0.15,
    color: "#f8fafc",
    roughness: 0.16,
    metalness: 0.85,
    note: "Permukaan putih mengkilap memantulkan sebagian besar radiasi (e ≈ 0,15).",
  },
};

const SIGMA = 5.67e-8; // W/m²·K⁴
const PLATE_AREA = 0.02; // m² (pelat 20 cm × 10 cm)
const REFERENCE_DISTANCE = 1; // m
const MAX_ABSORBED = 0.95 * SIGMA * Math.pow(800, 4) * PLATE_AREA; // 441 W

const fmt = (value: number, digits = 1) =>
  value.toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

function RadiationScene({
  distance,
  tempK,
  surface,
  absorbed,
}: {
  distance: number;
  tempK: number;
  surface: SurfaceId;
  absorbed: number;
}) {
  const data = SURFACES[surface];
  const tNorm = Math.max(0, Math.min(1, (tempK - 300) / 500));
  const glow = Math.sqrt(Math.max(0, Math.min(1, absorbed / MAX_ABSORBED)));

  const lampX = -2.35;
  const bulbY = 0.15;
  const plateX = -0.85 + (distance - 1) * 0.62;
  const rayLength = Math.max(0.5, plateX - lampX - 0.32);
  const rayOpacity = 0.12 + glow * 0.6;

  const bulbColor = mixHex("#fdba74", "#fff7ed", tNorm);
  const bulbEmissive = mixHex("#f97316", "#fde047", tNorm);
  const plateEmissive = mixHex("#7c2d12", "#fb923c", glow);

  const rayAngles = [-0.24, -0.14, -0.05, 0.05, 0.14, 0.24];

  return (
    <group>
      {/* Lantai */}
      <mesh position={[0, -1.38, 0]}>
        <boxGeometry args={[5.8, 0.1, 2.2]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} flatShading />
      </mesh>

      {/* Lampu pemanas / sumber radiasi */}
      <group position={[lampX, 0, 0]}>
        <mesh position={[0, -1.24, 0]}>
          <cylinderGeometry args={[0.3, 0.36, 0.1, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.4} flatShading />
        </mesh>
        <mesh position={[0, -0.7, 0]}>
          <cylinderGeometry args={[0.055, 0.07, 0.95, 10]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.5} flatShading />
        </mesh>
        <mesh position={[0, bulbY, 0]}>
          <sphereGeometry args={[0.3, 20, 16]} />
          <meshStandardMaterial
            color={bulbColor}
            emissive={bulbEmissive}
            emissiveIntensity={0.8 + tNorm * 2.4}
            roughness={0.3}
            flatShading
          />
        </mesh>
        {/* Rumah lampu */}
        <mesh position={[0, bulbY + 0.3, 0]}>
          <coneGeometry args={[0.42, 0.32, 16, 1, true]} />
          <meshStandardMaterial
            color="#334155"
            roughness={0.5}
            metalness={0.4}
            side={2}
            flatShading
          />
        </mesh>
        <pointLight
          position={[0.3, bulbY, 0.4]}
          intensity={1.5 + tNorm * 4}
          distance={7}
          color="#fbbf24"
        />
      </group>

      {/* Sinar radiasi */}
      <group position={[lampX + 0.22, bulbY, 0]}>
        {rayAngles.map((angle, index) => (
          <mesh
            key={index}
            position={[Math.cos(angle) * (rayLength / 2), Math.sin(angle) * (rayLength / 2), index % 2 === 0 ? 0.12 : -0.12]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry args={[rayLength, 0.03, 0.03]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f59e0b"
              emissiveIntensity={0.6 + glow * 1.4}
              transparent
              opacity={rayOpacity}
            />
          </mesh>
        ))}
      </group>

      {/* Pelat penyerap */}
      <group position={[plateX, bulbY, 0]}>
        <mesh>
          <boxGeometry args={[0.14, 1.45, 1.45]} />
          <meshStandardMaterial
            color={data.color}
            emissive={plateEmissive}
            emissiveIntensity={glow * 1.5}
            roughness={data.roughness}
            metalness={data.metalness}
            flatShading
          />
        </mesh>
        {/* Bingkai belakang */}
        <mesh position={[0.1, 0, 0]}>
          <boxGeometry args={[0.08, 1.68, 1.68]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.45} flatShading />
        </mesh>
        <mesh position={[0, -1.0, 0]}>
          <boxGeometry args={[0.14, 0.36, 0.42]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.4} flatShading />
        </mesh>
      </group>
    </group>
  );
}

export default function RadiationLab3D() {
  const { praise, encourage } = useProfessor();
  const [tempK, setTempK] = useState(500);
  const [distance, setDistance] = useState(2);
  const [surface, setSurface] = useState<SurfaceId>("abu");
  const [tone, setTone] = useState<MissionTone>("idle");
  const [message, setMessage] = useState<string>();
  const doneRef = useRef(false);

  const surfaceData = SURFACES[surface];
  const emitted = SIGMA * Math.pow(tempK, 4); // W/m²
  const intensityAtPlate =
    emitted * Math.pow(REFERENCE_DISTANCE / distance, 2);
  const absorbed = surfaceData.emissivity * intensityAtPlate * PLATE_AREA;

  useEffect(() => {
    if (
      surface === "hitam" &&
      distance === 1 &&
      tempK >= 800 &&
      !doneRef.current
    ) {
      doneRef.current = true;
      setTone("ok");
      setMessage(
        `Tepat! Pelat hitam kusam pada jarak 1 m menyerap ${fmt(absorbed, 1)} W — laju penyerapan terbesar. Permukaan hitam kusam memiliki emisivitas tertinggi (e = 0,95) dan jarak terdekat membuat intensitas radiasi maksimum.`,
      );
      praise(
        "Luar biasa! 🔥 Kamu menemukan kondisi penyerapan radiasi maksimum: permukaan hitam kusam, jarak terdekat, suhu sumber tertinggi.",
      );
    }
  }, [surface, distance, tempK, absorbed, praise]);

  const check = () => {
    if (surface === "hitam" && distance === 1 && tempK >= 800) {
      setTone("ok");
      setMessage(
        "Tepat! Permukaan hitam kusam menyerap radiasi paling baik dan intensitas radiasi makin besar saat pelat makin dekat ke sumber.",
      );
      return;
    }
    setTone("warn");
    if (surface !== "hitam") {
      setMessage(
        "Permukaan ini memantulkan sebagian radiasi. Coba permukaan hitam kusam yang punya daya serap paling tinggi.",
      );
      encourage("Belum maksimal. Permukaan mana yang paling mudah menyerap panas? Coba yang hitam kusam!");
    } else if (distance > 1) {
      setMessage(
        `Pelat masih berjarak ${fmt(distance, 1)} m. Dekatkan ke 1 m — intensitas radiasi berbanding terbalik dengan kuadrat jarak.`,
      );
      encourage("Sudah dekat! Dekatkan pelat ke sumber radiasi (jarak 1 m).");
    } else {
      setMessage(
        `Suhu sumber baru ${fmt(tempK, 0)} K. Naikkan ke 800 K karena daya radiasi sebanding dengan T⁴.`,
      );
      encourage("Hampir! Naikkan suhu sumber ke 800 K — daya radiasi naik sangat cepat terhadap suhu.");
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="space-y-4">
        <div className="relative">
          <LabCanvas camera={[-0.3, 0.55, 5.8]} fov={40}>
            <RadiationScene
              distance={distance}
              tempK={tempK}
              surface={surface}
              absorbed={absorbed}
            />
          </LabCanvas>
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2 text-[10px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/90 px-2.5 py-1.5 text-white shadow-sm">
              <Sun className="h-3 w-3" /> Sumber · {fmt(tempK, 0)} K
            </span>
            <span className="rounded-full bg-white/85 px-2.5 py-1.5 text-slate-700 shadow-sm backdrop-blur">
              Pelat {surfaceData.label.toLowerCase()} · {fmt(distance, 1)} m
            </span>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center">
            <span className="rounded-full bg-slate-900/60 px-3 py-1 text-[10px] font-medium text-white/85 backdrop-blur-sm">
              Pelat memanas (memerah) sebanding radiasi yang diserap
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatTile label="Daya radiasi σT⁴" value={fmt(emitted / 1000, 2)} unit="kW/m²" tone="warm" />
          <StatTile label="Intensitas di pelat" value={fmt(intensityAtPlate, 0)} unit="W/m²" tone="neutral" />
          <StatTile label="Laju diserap" value={fmt(absorbed, 1)} unit="W" tone="good" />
          <StatTile label="Daya serap (e)" value={fmt(surfaceData.emissivity, 2)} tone="cool" />
        </div>
      </div>

      <div className="space-y-4">
        <LabPanel eyebrow="Atur percobaan" title="Radiasi panas sebuah sumber">
          <div className="space-y-4">
            <SliderRow
              label="Suhu sumber radiasi"
              value={tempK}
              display={`${tempK} K`}
              min={300}
              max={800}
              step={25}
              unit="K"
              onChange={(next) => {
                setTempK(next);
                setTone("idle");
                setMessage(undefined);
              }}
              hint={`Setara ${fmt(tempK - 273.15, 0)} °C`}
            />
            <SliderRow
              label="Jarak pelat ke sumber"
              value={distance}
              display={`${fmt(distance, 1)} m`}
              min={1}
              max={5}
              step={0.5}
              onChange={(next) => {
                setDistance(next);
                setTone("idle");
                setMessage(undefined);
              }}
            />
            <ChipGroup
              label="Permukaan pelat"
              value={surface}
              onChange={(next) => {
                setSurface(next);
                setTone("idle");
                setMessage(undefined);
              }}
              options={(Object.keys(SURFACES) as SurfaceId[]).map((id) => ({
                value: id,
                label: SURFACES[id].label,
              }))}
            />
            <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
              {surfaceData.note}
            </p>
          </div>
        </LabPanel>

        <MissionBox
          description="Temukan kombinasi yang menyerap radiasi paling cepat: pilih permukaan yang tepat, jarak paling dekat, dan suhu sumber paling tinggi."
          tone={tone}
          message={message}
          onReset={() => {
            setTempK(500);
            setDistance(2);
            setSurface("abu");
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

        <LabPanel eyebrow="Rumus" title="Hukum Stefan–Boltzmann">
          <div className="text-slate-800">
            <Formula
              latex="P = e\,\sigma\,A\,T^4"
              caption="P = daya radiasi (W), e = emisivitas permukaan (0–1), σ = 5,67 × 10⁻⁸ W/m²·K⁴, A = luas permukaan, T = suhu mutlak (K)."
              className="my-1.5"
            />
            <Formula
              latex="\frac{I_2}{I_1} = \left(\frac{r_1}{r_2}\right)^2"
              caption="Intensitas radiasi berbanding terbalik dengan kuadrat jarak."
              className="my-1.5"
            />
          </div>
        </LabPanel>
      </div>
    </div>
  );
}
