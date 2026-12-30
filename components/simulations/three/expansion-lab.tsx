"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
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

type Mode = "rail" | "bimetal";
type RailMaterialId = "baja" | "aluminium" | "tembaga" | "kaca";
type PairId = "tembaga-baja" | "kuningan-invar";

const RAIL_LENGTH_M = 50; // panjang segmen rel yang ditinjau
const INITIAL_GAP_MM = 120; // celah muai yang disediakan

const RAIL_MATERIALS: Record<
  RailMaterialId,
  { label: string; alpha: number; color: string; top: string }
> = {
  baja: { label: "Baja", alpha: 11e-6, color: "#64748b", top: "#cbd5e1" },
  aluminium: { label: "Aluminium", alpha: 24e-6, color: "#cbd5e1", top: "#f8fafc" },
  tembaga: { label: "Tembaga", alpha: 17e-6, color: "#b45309", top: "#f59e0b" },
  kaca: { label: "Kaca", alpha: 9e-6, color: "#7dd3fc", top: "#e0f2fe" },
};

const PAIRS: Record<
  PairId,
  {
    label: string;
    high: { label: string; alpha: number; color: string };
    low: { label: string; alpha: number; color: string };
  }
> = {
  "tembaga-baja": {
    label: "Tembaga–Baja",
    high: { label: "Tembaga", alpha: 17e-6, color: "#c2410c" },
    low: { label: "Baja", alpha: 11e-6, color: "#64748b" },
  },
  "kuningan-invar": {
    label: "Kuningan–Invar",
    high: { label: "Kuningan", alpha: 19e-6, color: "#eab308" },
    low: { label: "Invar", alpha: 1.2e-6, color: "#94a3b8" },
  },
};

const fmt = (value: number, digits = 1) =>
  value.toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

function RailModel({
  material,
  deltaT,
}: {
  material: RailMaterialId;
  deltaT: number;
}) {
  const data = RAIL_MATERIALS[material];
  const expansionEachMm = data.alpha * RAIL_LENGTH_M * deltaT * 1000;
  const totalMm = expansionEachMm * 2;
  const collide = totalMm >= INITIAL_GAP_MM;
  const gap = collide
    ? 0.03
    : Math.max(0.05, 0.9 * (1 - totalMm / INITIAL_GAP_MM));
  const buckle = collide ? Math.min(1, 0.35 + (totalMm - INITIAL_GAP_MM) / INITIAL_GAP_MM) : 0;
  const railY = +0.14 * buckle;
  const tilt = 0.11 * buckle;
  const railLength = 2.05;
  const offset = gap / 2 + railLength / 2;

  return (
    <group position={[0, -0.1, 0]}>
      {/* Landasan/bantalan rel */}
      {[-2.1, -1.26, -0.42, 0.42, 1.26, 2.1].map((x) => (
        <mesh key={x} position={[x, -0.28, 0]}>
          <boxGeometry args={[0.16, 0.14, 1.05]} />
          <meshStandardMaterial color="#7c4a21" roughness={0.85} flatShading />
        </mesh>
      ))}
      <mesh position={[0, -0.4, 0]}>
        <boxGeometry args={[5.2, 0.1, 1.3]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} flatShading />
      </mesh>

      {/* Rel kiri */}
      <group
        position={[-offset, railY, 0]}
        rotation={[0, 0, collide ? tilt : 0]}
      >
        <mesh>
          <boxGeometry args={[railLength, 0.22, 0.3]} />
          <meshStandardMaterial
            color={data.color}
            roughness={data.top === "#f8fafc" ? 0.25 : 0.45}
            metalness={material === "kaca" ? 0.05 : 0.55}
            flatShading
          />
        </mesh>
        <mesh position={[0, 0.075, 0]}>
          <boxGeometry args={[railLength * 0.98, 0.08, 0.2]} />
          <meshStandardMaterial color={data.top} roughness={0.35} metalness={0.4} />
        </mesh>
      </group>

      {/* Rel kanan */}
      <group
        position={[offset, railY, 0]}
        rotation={[0, 0, collide ? -tilt : 0]}
      >
        <mesh>
          <boxGeometry args={[railLength, 0.22, 0.3]} />
          <meshStandardMaterial
            color={data.color}
            roughness={data.top === "#f8fafc" ? 0.25 : 0.45}
            metalness={material === "kaca" ? 0.05 : 0.55}
            flatShading
          />
        </mesh>
        <mesh position={[0, 0.075, 0]}>
          <boxGeometry args={[railLength * 0.98, 0.08, 0.2]} />
          <meshStandardMaterial color={data.top} roughness={0.35} metalness={0.4} />
        </mesh>
      </group>

      {/* Cahaya panas yang menguat seiring ΔT */}
      <pointLight
        position={[0, 1.2, 1]}
        intensity={(deltaT / 80) * 2}
        distance={5}
        color="#fb923c"
      />
    </group>
  );
}

function BimetalModel({
  pair,
  deltaT,
}: {
  pair: PairId;
  deltaT: number;
}) {
  const data = PAIRS[pair];
  const deltaAlpha = data.high.alpha - data.low.alpha;
  const totalAngle = (deltaT / 100) * (deltaAlpha / 17.8e-6) * 1.35;
  const segments = 14;
  const segLength = 0.2;

  const pieces = useMemo(() => {
    const list: { x: number; y: number; theta: number }[] = [];
    let x = -1.5;
    let y = 0.95;
    for (let i = 0; i < segments; i += 1) {
      const theta = -((i + 0.5) * totalAngle) / segments;
      list.push({
        x: x + (Math.cos(theta) * segLength) / 2,
        y: y + (Math.sin(theta) * segLength) / 2,
        theta,
      });
      x += Math.cos(theta) * segLength;
      y += Math.sin(theta) * segLength;
    }
    return list;
  }, [totalAngle]);

  return (
    <group>
      {/* Jepitan/penyangga di ujung kiri */}
      <mesh position={[-1.63, 0.95, 0]}>
        <boxGeometry args={[0.2, 0.42, 0.56]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.45} flatShading />
      </mesh>
      <mesh position={[-1.63, 0.45, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 0.7, 10]} />
        <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.5} flatShading />
      </mesh>

      {/* Pelat pemanas */}
      <mesh position={[0, -0.95, 0]}>
        <boxGeometry args={[3.6, 0.14, 1.15]} />
        <meshStandardMaterial
          color="#334155"
          emissive={mixHex("#334155", "#f97316", Math.min(1, deltaT / 100))}
          emissiveIntensity={0.55}
          roughness={0.6}
          flatShading
        />
      </mesh>
      <mesh position={[0, -1.08, 0]}>
        <boxGeometry args={[3.2, 0.14, 0.85]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} flatShading />
      </mesh>

      {/* Strip bimetal: lapisan α besar di atas, α kecil di bawah */}
      {pieces.map((piece, index) => (
        <group key={index} position={[piece.x, piece.y, 0]} rotation={[0, 0, piece.theta]}>
          <mesh position={[0, 0.055, 0]}>
            <boxGeometry args={[segLength * 1.04, 0.1, 0.44]} />
            <meshStandardMaterial color={data.high.color} roughness={0.45} metalness={0.35} flatShading />
          </mesh>
          <mesh position={[0, -0.055, 0]}>
            <boxGeometry args={[segLength * 1.04, 0.1, 0.44]} />
            <meshStandardMaterial color={data.low.color} roughness={0.5} metalness={0.4} flatShading />
          </mesh>
        </group>
      ))}

      <pointLight
        position={[0, -0.4, 1.2]}
        intensity={(deltaT / 100) * 2.4}
        distance={5}
        color="#fb923c"
      />
    </group>
  );
}

export default function ExpansionLab3D() {
  const { praise, encourage } = useProfessor();
  const [mode, setMode] = useState<Mode>("rail");
  const [railMaterial, setRailMaterial] = useState<RailMaterialId>("baja");
  const [railDT, setRailDT] = useState(30);
  const [pair, setPair] = useState<PairId>("tembaga-baja");
  const [bimetalDT, setBimetalDT] = useState(40);
  const [railTone, setRailTone] = useState<MissionTone>("idle");
  const [railMsg, setRailMsg] = useState<string>();
  const [biTone, setBiTone] = useState<MissionTone>("idle");
  const [biMsg, setBiMsg] = useState<string>();
  const railDone = useRef(false);
  const biDone = useRef(false);

  const rail = RAIL_MATERIALS[railMaterial];
  const expansionEachMm = rail.alpha * RAIL_LENGTH_M * railDT * 1000;
  const totalMm = expansionEachMm * 2;
  const gapLeft = INITIAL_GAP_MM - totalMm;
  const collide = gapLeft <= 0;

  const pairData = PAIRS[pair];
  const deltaAlpha = pairData.high.alpha - pairData.low.alpha;
  const totalAngle = (bimetalDT / 100) * (deltaAlpha / 17.8e-6) * 1.35;
  const relative = deltaAlpha * bimetalDT;

  // Misi rel: aluminium + ΔT sampai celah habis.
  useEffect(() => {
    if (
      mode === "rail" &&
      railMaterial === "aluminium" &&
      collide &&
      !railDone.current
    ) {
      railDone.current = true;
      setRailTone("ok");
      setRailMsg(
        "Tepat! Dengan α = 2,4 × 10⁻⁵/°C, celah 120 mm habis di sekitar ΔT = 50 °C karena 2 × α × L × ΔT = 120 mm. Rel akan melengkung bila tidak ada celah muai.",
      );
      praise(
        "Hebat! 🎉 Kamu menemukan bahwa aluminium memuai paling cepat sehingga rel mulai melengkung di sekitar ΔT = 50 °C.",
      );
    }
  }, [mode, railMaterial, collide, praise]);

  // Misi bimetal: Kuningan–Invar pada ΔT = 100 °C.
  useEffect(() => {
    if (
      mode === "bimetal" &&
      pair === "kuningan-invar" &&
      bimetalDT >= 100 &&
      !biDone.current
    ) {
      biDone.current = true;
      setBiTone("ok");
      setBiMsg(
        "Tepat! Δα Kuningan–Invar = 17,8 × 10⁻⁶/°C, jauh lebih besar daripada Tembaga–Baja (6 × 10⁻⁶/°C), sehingga strip melengkung paling tajam pada ΔT yang sama.",
      );
      praise(
        "Keren! Bimetal Kuningan–Invar melengkung paling tajam karena selisih koefisien muainya paling besar. 🎉",
      );
    }
  }, [mode, pair, bimetalDT, praise]);

  const checkRail = () => {
    if (collide) {
      setRailTone("ok");
      setRailMsg(
        "Tepat! Celah muai habis sehingga rel akan menekan dan melengkung. Inilah alasan rel kereta dipasang dengan celah muai.",
      );
      if (!railDone.current) {
        railDone.current = true;
        praise("Benar! Rel mulai melengkung saat celah muai habis. 🎉");
      }
      return;
    }
    setRailTone("warn");
    if (railMaterial !== "aluminium") {
      setRailMsg(
        "Bahan ini belum membuat celah habis. Aluminium punya α terbesar di antara pilihan (2,4 × 10⁻⁵/°C), jadi coba bahan itu.",
      );
      encourage("Belum tepat. Cari bahan dengan α paling besar, lalu naikkan ΔT-nya!");
    } else {
      setRailMsg(
        `Celah masih tersisa ${fmt(gapLeft)} mm. Naikkan ΔT lagi — pada α = 2,4 × 10⁻⁵/°C, celah habis di sekitar 50 °C.`,
      );
      encourage(`Hampir! Celah masih tersisa ${fmt(gapLeft)} mm. Naikkan ΔT sedikit lagi.`);
    }
  };

  const checkBimetal = () => {
    if (pair === "kuningan-invar" && bimetalDT >= 100) {
      setBiTone("ok");
      setBiMsg(
        "Tepat! Δα Kuningan–Invar = 17,8 × 10⁻⁶/°C, sehingga lengkungannya paling besar pada ΔT = 100 °C.",
      );
      return;
    }
    setBiTone("warn");
    setBiMsg(
      "Belum. Lengkungan makin besar bila selisih α (Δα) makin besar dan ΔT makin tinggi. Coba pasangan Kuningan–Invar pada ΔT = 100 °C.",
    );
    encourage("Belum maksimal. Pilih pasangan dengan selisih α terbesar, lalu setel ΔT ke 100 °C!");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="tablist"
          aria-label="Pilih percobaan pemuaian"
          className="inline-flex rounded-2xl border border-slate-900/8 bg-white/80 p-1.5 shadow-sm backdrop-blur"
        >
          {(
            [
              { id: "rail", label: "Rel Kereta (muai panjang)" },
              { id: "bimetal", label: "Bimetal (muai dua logam)" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => setMode(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                mode === tab.id
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {mode === "rail" ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="space-y-4">
            <div className="relative">
              <LabCanvas camera={[0, 0.9, 6]} fov={38}>
                <RailModel material={railMaterial} deltaT={railDT} />
              </LabCanvas>
              <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5 text-[10px] font-semibold">
                <span className="rounded-full bg-orange-500/90 px-2.5 py-1 text-white">
                  Celah awal {INITIAL_GAP_MM} mm
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-white ${
                    collide ? "bg-red-500" : "bg-blue-500/90"
                  }`}
                >
                  {collide ? "Celah habis — rel melengkung!" : `Celah tersisa ${fmt(Math.max(0, gapLeft))} mm`}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <StatTile label="ΔT" value={fmt(railDT, 0)} unit="°C" tone="warm" />
              <StatTile label="ΔL per rel" value={fmt(expansionEachMm)} unit="mm" tone="neutral" />
              <StatTile label="Total pemuaian" value={fmt(totalMm)} unit="mm" tone="neutral" />
              <StatTile
                label="Celah tersisa"
                value={gapLeft <= 0 ? "0 (penuh)" : fmt(gapLeft)}
                unit="mm"
                tone={gapLeft <= 0 ? "warm" : "cool"}
              />
            </div>
          </div>

          <div className="space-y-4">
            <LabPanel eyebrow="Atur percobaan" title="Rel kereta sepanjang 50 m">
              <div className="space-y-4">
                <SliderRow
                  label="Kenaikan suhu (ΔT)"
                  value={railDT}
                  display={`${railDT} °C`}
                  min={0}
                  max={80}
                  step={5}
                  onChange={setRailDT}
                />
                <ChipGroup
                  label="Bahan rel"
                  value={railMaterial}
                  onChange={(next) => setRailMaterial(next)}
                  options={(Object.keys(RAIL_MATERIALS) as RailMaterialId[]).map((id) => ({
                    value: id,
                    label: RAIL_MATERIALS[id].label,
                    hint: `α = ${(RAIL_MATERIALS[id].alpha * 1e6).toFixed(0)} × 10⁻⁶/°C`,
                  }))}
                />
                <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
                  {rail.label}: α = {(rail.alpha * 1e6).toFixed(0)} × 10⁻⁶/°C. Makin besar α,
                  makin besar pemuaiannya pada ΔT yang sama.
                </p>
              </div>
            </LabPanel>

            <MissionBox
              description="Pilih bahan aluminium, lalu naikkan ΔT sampai celah muai 120 mm habis dan rel mulai melengkung."
              tone={railTone}
              message={railMsg}
              onReset={() => {
                setRailMaterial("baja");
                setRailDT(30);
                setRailTone("idle");
                setRailMsg(undefined);
                railDone.current = false;
              }}
            >
              <button
                type="button"
                onClick={checkRail}
                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Cek misi
              </button>
            </MissionBox>

            <LabPanel eyebrow="Rumus" title="Muai panjang">
              <Formula
                latex="\Delta L = L_0\,\alpha\,\Delta T"
                caption="ΔL = pertambahan panjang, L₀ = panjang awal, α = koefisien muai panjang, ΔT = kenaikan suhu."
                className="my-0"
              />
            </LabPanel>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="space-y-4">
            <div className="relative">
              <LabCanvas camera={[0, 0.3, 6.2]} fov={38}>
                <BimetalModel pair={pair} deltaT={bimetalDT} />
              </LabCanvas>
              <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5 text-[10px] font-semibold">
                <span className="rounded-full bg-orange-500/90 px-2.5 py-1 text-white">
                  {pairData.high.label} (α besar) di lapisan atas
                </span>
                <span className="rounded-full bg-slate-700/85 px-2.5 py-1 text-white">
                  {pairData.low.label} (α kecil) di lapisan bawah
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <StatTile label="ΔT" value={fmt(bimetalDT, 0)} unit="°C" tone="warm" />
              <StatTile
                label="Selisih α (Δα)"
                value={`${(deltaAlpha * 1e6).toFixed(1)}`}
                unit="×10⁻⁶/°C"
                tone="neutral"
              />
              <StatTile
                label="ΔL/L (relatif)"
                value={fmt(relative * 100, 2)}
                unit="%"
                tone="neutral"
              />
              <StatTile
                label="Sudut lengkung"
                value={fmt((totalAngle * 180) / Math.PI, 0)}
                unit="°"
                tone="cool"
              />
            </div>
          </div>

          <div className="space-y-4">
            <LabPanel eyebrow="Atur percobaan" title="Strip bimetal dipanaskan">
              <div className="space-y-4">
                <SliderRow
                  label="Kenaikan suhu (ΔT)"
                  value={bimetalDT}
                  display={`${bimetalDT} °C`}
                  min={0}
                  max={100}
                  step={5}
                  onChange={setBimetalDT}
                />
                <ChipGroup
                  label="Pasangan logam"
                  value={pair}
                  onChange={(next) => setPair(next)}
                  options={(Object.keys(PAIRS) as PairId[]).map((id) => ({
                    value: id,
                    label: PAIRS[id].label,
                  }))}
                />
                <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
                  {pairData.high.label} (α = {(pairData.high.alpha * 1e6).toFixed(1)} × 10⁻⁶/°C) dan{" "}
                  {pairData.low.label} (α = {(pairData.low.alpha * 1e6).toFixed(1)} × 10⁻⁶/°C)
                  disatukan. Saat dipanaskan, lapisan dengan α lebih besar memanjang lebih dulu
                  sehingga berada di sisi luar lengkungan (bawah).
                </p>
              </div>
            </LabPanel>

            <MissionBox
              description="Pilih pasangan Kuningan–Invar dan setel ΔT = 100 °C. Bandingkan lengkungannya dengan Tembaga–Baja — pasangan mana yang paling tajam?"
              tone={biTone}
              message={biMsg}
              onReset={() => {
                setPair("tembaga-baja");
                setBimetalDT(40);
                setBiTone("idle");
                setBiMsg(undefined);
                biDone.current = false;
              }}
            >
              <button
                type="button"
                onClick={checkBimetal}
                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Cek misi
              </button>
            </MissionBox>

            <LabPanel eyebrow="Rumus" title="Mengapa bimetal melengkung?">
              <Formula
                latex="\Delta\alpha = \alpha_2 - \alpha_1 \quad\Rightarrow\quad \Delta\alpha\,\Delta T = \text{selisih regangan}"
                caption="Makin besar selisih α dan makin tinggi ΔT, makin besar lengkungan strip. Prinsip ini dipakai pada termostat setrika dan alarm kebakaran."
                className="my-0"
              />
            </LabPanel>
          </div>
        </div>
      )}
    </div>
  );
}
