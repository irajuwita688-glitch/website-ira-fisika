"use client";

import { useRef, useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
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

type FluidId = "raksa" | "alkohol";

const SCALE_MIN = -60;
const SCALE_MAX = 200;
const BULB_Y = -1.72;
const COLUMN_BOTTOM = -1.42;
const COLUMN_SPAN = 2.35;

const FLUIDS: Record<
  FluidId,
  { label: string; color: string; min: number; max: number; note: string }
> = {
  raksa: {
    label: "Raksa",
    color: "#cbd5e1",
    min: -39,
    max: 357,
    note: "Mengkilap dan mudah dibaca, tetapi membeku pada −39 °C.",
  },
  alkohol: {
    label: "Alkohol (merah)",
    color: "#ef4444",
    min: -114,
    max: 78,
    note: "Tetap cair sampai −114 °C, tetapi mendidih pada 78 °C.",
  },
};

const TICKS = [-50, -25, 0, 25, 50, 75, 100, 125, 150, 175, 200];

function scaleY(temp: number) {
  const frac = (temp - SCALE_MIN) / (SCALE_MAX - SCALE_MIN);
  return COLUMN_BOTTOM + frac * COLUMN_SPAN;
}

function ThermometerModel({
  tempC,
  fluid,
}: {
  tempC: number;
  fluid: FluidId;
}) {
  const data = FLUIDS[fluid];
  const clamped = Math.min(data.max, Math.max(data.min, tempC));
  const frac = (clamped - SCALE_MIN) / (SCALE_MAX - SCALE_MIN);
  const liquidH = 0.2 + Math.max(0, Math.min(1, frac)) * COLUMN_SPAN;
  const liquidY = COLUMN_BOTTOM + liquidH / 2;
  const liquidTop = scaleY(clamped);
  const heat = Math.max(0, Math.min(1, (clamped + 20) / 140));
  const glow = mixHex("#60a5fa", "#ef4444", heat);

  return (
    <group position={[0, 0.1, 0]}>
      {/* Papan skala */}
      <mesh position={[0.08, 0.12, -0.24]}>
        <boxGeometry args={[1.6, 3.95, 0.14]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.7} flatShading />
      </mesh>

      {/* Garis skala */}
      {TICKS.map((tick) => (
        <mesh
          key={tick}
          position={[0.52, scaleY(tick), -0.16]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <boxGeometry args={[tick % 50 === 0 ? 0.34 : 0.2, 0.045, 0.03]} />
          <meshStandardMaterial color="#475569" roughness={0.6} />
        </mesh>
      ))}

      {/* Tabung kaca */}
      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 2.72, 16]} />
        <meshStandardMaterial
          color="#bae6fd"
          roughness={0.1}
          transparent
          opacity={0.28}
        />
      </mesh>

      {/* Pipa kapiler */}
      <mesh position={[0, -0.08, 0.01]}>
        <cylinderGeometry args={[0.075, 0.075, 2.55, 10]} />
        <meshStandardMaterial
          color="#e2e8f0"
          roughness={0.3}
          transparent
          opacity={0.45}
        />
      </mesh>

      {/* Kolom zat cair */}
      <mesh position={[0, liquidY, 0.03]} scale={[1, liquidH, 1]}>
        <cylinderGeometry args={[0.06, 0.06, 1, 12]} />
        <meshStandardMaterial
          color={data.color}
          emissive={glow}
          emissiveIntensity={0.35}
          roughness={fluid === "raksa" ? 0.2 : 0.45}
          metalness={fluid === "raksa" ? 0.75 : 0.05}
        />
      </mesh>
      <mesh position={[0, liquidTop, 0.03]}>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshStandardMaterial color={data.color} emissive={glow} emissiveIntensity={0.4} />
      </mesh>

      {/* Bola lampu reservoir */}
      <mesh position={[0, BULB_Y, 0]}>
        <sphereGeometry args={[0.32, 20, 16]} />
        <meshStandardMaterial
          color={data.color}
          emissive={glow}
          emissiveIntensity={0.25 + heat * 0.5}
          roughness={fluid === "raksa" ? 0.18 : 0.4}
          metalness={fluid === "raksa" ? 0.8 : 0.05}
        />
      </mesh>
      <pointLight
        position={[0, BULB_Y, 0.8]}
        intensity={0.4 + heat * 2.2}
        distance={4}
        color={glow}
      />

      {/* Penutup atas */}
      <mesh position={[0, 1.32, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.12, 14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} flatShading />
      </mesh>
    </group>
  );
}

const fmt = (value: number, digits = 1) =>
  value.toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export default function ThermometerLab3D() {
  const { praise, encourage } = useProfessor();
  const [tempC, setTempC] = useState(25);
  const [fluid, setFluid] = useState<FluidId>("raksa");
  const [tone, setTone] = useState<MissionTone>("idle");
  const [message, setMessage] = useState<string>();
  const doneRef = useRef(false);

  const fahrenheit = tempC * 1.8 + 32;
  const kelvin = tempC + 273.15;
  const reaumur = tempC * 0.8;
  const data = FLUIDS[fluid];
  const outOfRange = tempC < data.min || tempC > data.max;

  const check = () => {
    if (Math.abs(tempC - -40) > 0.01) {
      setTone("warn");
      setMessage(
        "Belum tepat. Cari suhu saat angka Celsius sama dengan Fahrenheit: T = 1,8T + 32. Coba telusuri slider di sekitar angka negatif.",
      );
      encourage("Belum tepat. Coba hitung dulu: kapan angka °C sama dengan °F? Kamu pasti bisa!");
      return;
    }
    if (fluid !== "alkohol") {
      setTone("warn");
      setMessage(
        `Pada −40 °C raksa sudah membeku (titik bekunya −39 °C), jadi kolomnya tidak bisa mengukur suhu itu. Pilih zat pengisi yang masih cair di suhu tersebut!`,
      );
      encourage("Sudah dekat! Tapi raksa membeku di −39 °C. Zat pengisi mana yang tetap cair pada −40 °C?");
      return;
    }
    setTone("ok");
    setMessage(
      "Tepat! Pada −40 °C: −40 °F = −40 °C = 233,15 K = −32 °R. Alkohol tetap cair sampai −114 °C sehingga bisa dipakai di daerah bersuhu sangat dingin.",
    );
    if (!doneRef.current) {
      doneRef.current = true;
      praise("Luar biasa! 🎉 Kamu menemukan titik temu skala Celsius dan Fahrenheit, yaitu −40 °C!");
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="space-y-4">
        <LabCanvas camera={[0.5, 0.15, 6.4]} fov={36}>
          <ThermometerModel tempC={tempC} fluid={fluid} />
        </LabCanvas>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatTile
            label="Celsius"
            value={fmt(tempC, 0)}
            unit="°C"
            tone={tempC >= 50 ? "warm" : tempC <= 10 ? "cool" : "neutral"}
          />
          <StatTile label="Fahrenheit" value={fmt(fahrenheit)} unit="°F" tone="warm" />
          <StatTile label="Kelvin" value={fmt(kelvin, 2)} unit="K" tone="cool" />
          <StatTile label="Réaumur" value={fmt(reaumur)} unit="°R" tone="neutral" />
        </div>
      </div>

      <div className="space-y-4">
        <LabPanel eyebrow="Atur percobaan" title="Kontrol termometer">
          <div className="space-y-4">
            <SliderRow
              label="Suhu yang diukur"
              value={tempC}
              display={`${tempC} °C`}
              min={-60}
              max={200}
              step={1}
              onChange={setTempC}
            />
            <ChipGroup
              label="Zat pengisi termometer"
              value={fluid}
              onChange={(next) => setFluid(next)}
              options={[
                { value: "raksa", label: "Raksa" },
                { value: "alkohol", label: "Alkohol (merah)" },
              ]}
            />
            <p className="text-[11px] leading-relaxed text-slate-500">{data.note}</p>
            {outOfRange && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11.5px] leading-relaxed text-amber-800"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Di luar rentang ukur {data.label.toLowerCase()} ({fmt(data.min, 0)} sampai{" "}
                {fmt(data.max, 0)} °C). Kolom berhenti di batas zat pengisi.
              </p>
            )}
          </div>
        </LabPanel>

        <MissionBox
          description="Temukan suhu saat angka Celsius dan Fahrenheit menunjukkan nilai yang sama, lalu pilih zat pengisi yang masih bisa mengukur suhu sedingin itu."
          tone={tone}
          message={message}
          onReset={() => {
            setTempC(25);
            setFluid("raksa");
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

        <LabPanel eyebrow="Ingat rumus" title="Konversi skala suhu">
          <div className="space-y-1.5 text-slate-800">
            <Formula latex="T_F = \tfrac{9}{5}T_C + 32" className="my-1.5" />
            <Formula latex="T_K = T_C + 273{,}15" className="my-1.5" />
            <Formula latex="T_R = \tfrac{4}{5}T_C" className="my-1.5" />
          </div>
        </LabPanel>
      </div>
    </div>
  );
}
