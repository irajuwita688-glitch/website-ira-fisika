"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CheckCircle2, Flame, Snowflake, Thermometer } from "lucide-react";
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
  tempColor,
} from "@/components/simulations/three/lab-canvas";

type SubstanceId = "air" | "aluminium" | "besi" | "tembaga" | "minyak";

const SUBSTANCES: Record<SubstanceId, { label: string; c: number }> = {
  air: { label: "Air", c: 4200 },
  aluminium: { label: "Aluminium", c: 900 },
  besi: { label: "Besi", c: 450 },
  tembaga: { label: "Tembaga", c: 390 },
  minyak: { label: "Minyak", c: 2100 },
};

const SUBSTANCE_OPTIONS = (Object.keys(SUBSTANCES) as SubstanceId[]).map((id) => ({
  value: id,
  label: SUBSTANCES[id].label,
  hint: `c = ${SUBSTANCES[id].c.toLocaleString("id-ID")} J/kg·°C`,
}));

const fmt = (value: number, digits = 1) =>
  value.toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

function Beaker({
  tempC,
  massG,
  empty = false,
}: {
  tempC: number;
  massG: number;
  empty?: boolean;
}) {
  const liquidH = Math.max(0.08, Math.min(1.05, 0.18 + (massG / 500) * 0.82));
  const fill = empty ? 0.001 : liquidH;
  const liquidY = -0.66 + fill / 2;
  const liquidColor = tempColor(tempC, 0, 100);

  return (
    <group>
      {/* Kaca beaker */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.52, 0.48, 1.4, 22, 1, true]} />
        <meshStandardMaterial
          color="#e0f2fe"
          roughness={0.08}
          metalness={0.05}
          transparent
          opacity={0.26}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.69, 0]}>
        <cylinderGeometry args={[0.48, 0.48, 0.05, 22]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.35} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.52, 0.028, 8, 26]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.55} roughness={0.2} />
      </mesh>

      {/* Zat cair */}
      {!empty && (
        <mesh position={[0, liquidY, 0]} scale={[1, fill, 1]}>
          <cylinderGeometry args={[0.44, 0.42, 1, 20]} />
          <meshStandardMaterial
            color={liquidColor}
            emissive={liquidColor}
            emissiveIntensity={0.18}
            roughness={0.3}
            transparent
            opacity={0.88}
          />
        </mesh>
      )}
    </group>
  );
}

function MixScene({
  mA,
  mB,
  tA,
  tB,
  te,
  mixed,
  matA,
  matB,
}: {
  mA: number;
  mB: number;
  tA: number;
  tB: number;
  te: number;
  mixed: boolean;
  matA: SubstanceId;
  matB: SubstanceId;
}) {
  const aRef = useRef<THREE.Group>(null);
  const bRef = useRef<THREE.Group>(null);
  const mixLiquid = useRef<THREE.Mesh>(null);

  const mixFill = Math.max(
    0.1,
    Math.min(1.05, 0.18 + ((mA + mB) / 1000) * 0.82),
  );
  const mixColor = tempColor(te, 0, 100);

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-delta * 5);
    if (aRef.current) {
      aRef.current.position.x = THREE.MathUtils.lerp(
        aRef.current.position.x,
        mixed ? -1.08 : -1.4,
        k,
      );
      aRef.current.rotation.z = THREE.MathUtils.lerp(
        aRef.current.rotation.z,
        mixed ? -0.32 : 0,
        k,
      );
    }
    if (bRef.current) {
      bRef.current.position.x = THREE.MathUtils.lerp(
        bRef.current.position.x,
        mixed ? 1.08 : 1.4,
        k,
      );
      bRef.current.rotation.z = THREE.MathUtils.lerp(
        bRef.current.rotation.z,
        mixed ? 0.32 : 0,
        k,
      );
    }
    if (mixLiquid.current) {
      const target = mixed ? mixFill : 0.001;
      const next = THREE.MathUtils.lerp(mixLiquid.current.scale.y, target, k);
      mixLiquid.current.scale.y = next;
      mixLiquid.current.position.y = -0.66 + next / 2;
    }
  });

  return (
    <group position={[0, -0.05, 0]}>
      {/* Meja */}
      <mesh position={[0, -0.9, 0]}>
        <boxGeometry args={[4.6, 0.12, 1.7]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, -1.02, 0]}>
        <boxGeometry args={[4.2, 0.14, 1.4]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} flatShading />
      </mesh>

      {/* Beaker zat A (panas) */}
      <group ref={aRef} position={[-1.4, 0.05, 0]}>
        <Beaker tempC={tA} massG={mA} />
      </group>

      {/* Beaker zat B (dingin) */}
      <group ref={bRef} position={[1.4, 0.05, 0]}>
        <Beaker tempC={tB} massG={mB} />
      </group>

      {/* Wadah campuran di tengah */}
      <group position={[0, 0.05, 0]}>
        <Beaker tempC={te} massG={0} empty />
        <mesh ref={mixLiquid} position={[0, -0.66, 0]} scale={[1, 0.001, 1]}>
          <cylinderGeometry args={[0.44, 0.42, 1, 20]} />
          <meshStandardMaterial
            color={mixColor}
            emissive={mixColor}
            emissiveIntensity={0.22}
            roughness={0.3}
            transparent
            opacity={0.9}
          />
        </mesh>
      </group>

      {/* Panas & dingin dari masing-masing zat */}
      <pointLight
        position={[-1.4, 0.4, 1.2]}
        intensity={0.2 + (tA / 100) * 2}
        distance={4}
        color={mixHex("#fbbf24", "#ef4444", tA / 100)}
      />
      <pointLight
        position={[1.4, 0.4, 1.2]}
        intensity={0.3 + (1 - tB / 40) * 1.2}
        distance={4}
        color="#60a5fa"
      />
    </group>
  );
}

function TempGraph({
  tA,
  tB,
  te,
  mixed,
}: {
  tA: number;
  tB: number;
  te: number;
  mixed: boolean;
}) {
  const W = 330;
  const H = 176;
  const left = 36;
  const right = 312;
  const top = 16;
  const bottom = 144;
  const lo = Math.min(tA, tB, te) - 5;
  const hi = Math.max(tA, tB, te) + 5;
  const x = (u: number) => left + u * (right - left);
  const y = (t: number) => bottom - ((t - lo) / (hi - lo)) * (bottom - top);

  const samples = Array.from({ length: 31 }, (_, i) => i / 30);
  const curve = (start: number) =>
    samples
      .map((u, i) => {
        const t = te + (start - te) * Math.exp(-3.4 * u);
        return `${i === 0 ? "M" : "L"}${x(u).toFixed(1)},${y(t).toFixed(1)}`;
      })
      .join(" ");

  const pathA = curve(tA);
  const pathB = curve(tB);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Grafik suhu terhadap waktu selama pencampuran"
    >
      {[0, 0.5, 1].map((u) => (
        <line
          key={u}
          x1={left}
          x2={right}
          y1={top + u * (bottom - top)}
          y2={top + u * (bottom - top)}
          stroke="#94a3b8"
          strokeOpacity={0.2}
          strokeDasharray="3 4"
        />
      ))}
      <line x1={left} y1={top} x2={left} y2={bottom} stroke="#94a3b8" strokeOpacity={0.6} />
      <line x1={left} y1={bottom} x2={right} y2={bottom} stroke="#94a3b8" strokeOpacity={0.6} />

      {/* Sumbu Y */}
      {[hi, (hi + lo) / 2, lo].map((value, index) => (
        <text
          key={index}
          x={left - 6}
          y={y(value) + 3}
          textAnchor="end"
          fontSize="8.5"
          fill="#94a3b8"
        >
          {value.toFixed(0)}°
        </text>
      ))}
      <text x={left} y={H - 12} fontSize="8.5" fill="#94a3b8">
        waktu pencampuran →
      </text>
      <text x={right} y={H - 12} textAnchor="end" fontSize="8.5" fill="#94a3b8">
        suhu (°C)
      </text>

      {/* Garis kesetimbangan */}
      <line
        x1={left}
        x2={right}
        y1={y(te)}
        y2={y(te)}
        stroke="#10b981"
        strokeWidth="1.3"
        strokeDasharray="4 4"
      />
      <text
        x={right}
        y={y(te) - 5}
        textAnchor="end"
        fontSize="9.5"
        fontWeight="700"
        fill="#059669"
      >
        Te = {fmt(te)} °C
      </text>

      {/* Pratinjau putus-putus saat belum dicampur */}
      {!mixed && (
        <>
          <path d={pathA} fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="2 5" opacity="0.45" />
          <path d={pathB} fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="2 5" opacity="0.45" />
        </>
      )}

      {/* Kurva padat beranimasi setelah dicampur */}
      <path
        d={pathA}
        fill="none"
        stroke="#ef4444"
        strokeWidth="2.6"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={mixed ? 0 : 1}
        style={{ transition: "stroke-dashoffset 900ms ease-out" }}
      />
      <path
        d={pathB}
        fill="none"
        stroke="#3b82f6"
        strokeWidth="2.6"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={mixed ? 0 : 1}
        style={{ transition: "stroke-dashoffset 900ms ease-out 80ms" }}
      />

      {/* Titik awal */}
      <circle cx={x(0)} cy={y(tA)} r="3.6" fill="#ef4444" />
      <circle cx={x(0)} cy={y(tB)} r="3.6" fill="#3b82f6" />
      <circle
        cx={x(1)}
        cy={y(te)}
        r="4.2"
        fill="#10b981"
        opacity={mixed ? 1 : 0.3}
        style={{ transition: "opacity 400ms ease 700ms" }}
      />

      {/* Legenda */}
      <g fontSize="8.5" fill="#64748b">
        <circle cx={left + 4} cy={top - 4} r="3" fill="#ef4444" />
        <text x={left + 11} y={top - 1}>Zat A (melepas kalor)</text>
        <circle cx={left + 128} cy={top - 4} r="3" fill="#3b82f6" />
        <text x={left + 135} y={top - 1}>Zat B (menerima kalor)</text>
      </g>
    </svg>
  );
}

export default function BlackLab3D() {
  const { praise, encourage, thumbsUp } = useProfessor();
  const [mA, setMA] = useState(200);
  const [tA, setTA] = useState(80);
  const [matA, setMatA] = useState<SubstanceId>("air");
  const [mB, setMB] = useState(200);
  const [tB, setTB] = useState(10);
  const [matB, setMatB] = useState<SubstanceId>("air");
  const [mixed, setMixed] = useState(false);
  const [tone, setTone] = useState<MissionTone>("idle");
  const [message, setMessage] = useState<string>();
  const doneRef = useRef(false);

  const cA = SUBSTANCES[matA].c;
  const cB = SUBSTANCES[matB].c;
  const mAk = mA / 1000;
  const mBk = mB / 1000;
  const te = (mAk * cA * tA + mBk * cB * tB) / (mAk * cA + mBk * cB);
  const qRelease = mAk * cA * (tA - te);
  const qAbsorb = mBk * cB * (te - tB);

  const resetMission = () => {
    setMixed(false);
    setTone("idle");
    setMessage(undefined);
  };

  // Misi tercapai otomatis saat campuran mencapai 40 °C.
  useEffect(() => {
    if (mixed && Math.abs(te - 40) <= 1 && !doneRef.current) {
      doneRef.current = true;
      setTone("ok");
      setMessage(
        `Tepat! Kesetimbangan tercapai pada ${fmt(te)} °C. Kalor yang dilepas zat A (${fmt(
          qRelease / 1000,
          2,
        )} kJ) sama dengan kalor yang diterima zat B (${fmt(qAbsorb / 1000, 2)} kJ).`,
      );
      praise(
        `Luar biasa! 🎉 Campuranmu mencapai kesetimbangan di ${fmt(te)} °C. Q lepas = Q terima — itulah Asas Black!`,
      );
    }
  }, [mixed, te, qRelease, qAbsorb, praise]);

  const mix = () => {
    setMixed(true);
    setTone("idle");
    setMessage(undefined);
    thumbsUp(`Zat A dan B dicampur. Suhu kesetimbangan: ${fmt(te)} °C.`);
  };

  const check = () => {
    if (Math.abs(te - 40) <= 1) {
      if (mixed) {
        setTone("ok");
        setMessage(
          `Tepat! Kesetimbangan tercapai pada ${fmt(te)} °C. Q lepas = Q terima = ${fmt(
            qRelease / 1000,
            2,
          )} kJ.`,
        );
        if (!doneRef.current) {
          doneRef.current = true;
          praise("Hebat! 🎉 Kesetimbanganmu tepat 40 °C. Q lepas = Q terima!");
        }
      } else {
        setTone("warn");
        setMessage(
          `Perhitunganmu sudah menunjukkan ${fmt(te)} °C. Sekarang tekan tombol “Campurkan” untuk melihat prosesnya!`,
        );
        encourage("Sudah benar hitungannya! Tinggal campurkan zatnya.");
      }
      return;
    }
    setTone("warn");
    setMessage(
      `Kesetimbanganmu ${fmt(te)} °C, belum 40 °C. Ingat: makin besar massa atau suhu zat A, makin tinggi suhu akhir. Coba ubah massa atau suhu salah satu zat.`,
    );
    encourage(
      `Belum tepat, suhu kesetimbanganmu ${fmt(te)} °C. Coba sesuaikan massa atau suhunya — kamu pasti bisa!`,
    );
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="space-y-4">
        <div className="relative">
          <LabCanvas camera={[0, 0.55, 5.6]} fov={40}>
            <MixScene
              mA={mA}
              mB={mB}
              tA={tA}
              tB={tB}
              te={te}
              mixed={mixed}
              matA={matA}
              matB={matB}
            />
          </LabCanvas>
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2 text-[10px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1.5 text-red-600 shadow-sm backdrop-blur">
              <Flame className="h-3 w-3" /> Zat A · {SUBSTANCES[matA].label} {mA} g · {tA} °C
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1.5 text-blue-600 shadow-sm backdrop-blur">
              <Snowflake className="h-3 w-3" /> Zat B · {SUBSTANCES[matB].label} {mB} g · {tB} °C
            </span>
          </div>
          {mixed && (
            <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur">
                <Thermometer className="h-3 w-3 text-emerald-300" />
                Campuran setimbang: {fmt(te)} °C
              </span>
            </div>
          )}
        </div>

        <LabPanel eyebrow="Grafik real-time" title="Suhu terhadap waktu pencampuran">
          <div className="text-slate-700">
            <TempGraph tA={tA} tB={tB} te={te} mixed={mixed} />
          </div>
        </LabPanel>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatTile label="Suhu akhir (Te)" value={fmt(te)} unit="°C" tone="good" />
          <StatTile label="Kalor dilepas A" value={fmt(qRelease / 1000, 2)} unit="kJ" tone="warm" />
          <StatTile label="Kalor diterima B" value={fmt(qAbsorb / 1000, 2)} unit="kJ" tone="cool" />
          <StatTile label="Massa total" value={fmt(mA + mB, 0)} unit="g" tone="neutral" />
        </div>
      </div>

      <div className="space-y-4">
        <LabPanel eyebrow="Atur percobaan" title="Dua zat dicampur">
          <div className="space-y-4">
            <div className="rounded-2xl border border-red-200/70 bg-red-50/50 p-3.5">
              <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-red-600">
                <Flame className="h-3.5 w-3.5" /> Zat A — panas (melepas kalor)
              </p>
              <div className="space-y-3.5">
                <ChipGroup
                  label="Jenis zat"
                  value={matA}
                  onChange={(next) => {
                    setMatA(next);
                    resetMission();
                  }}
                  options={SUBSTANCE_OPTIONS}
                />
                <SliderRow
                  label="Massa zat A"
                  value={mA}
                  display={`${mA} g`}
                  min={100}
                  max={500}
                  step={25}
                  onChange={(next) => {
                    setMA(next);
                    resetMission();
                  }}
                />
                <SliderRow
                  label="Suhu zat A"
                  value={tA}
                  display={`${tA} °C`}
                  min={30}
                  max={100}
                  step={1}
                  onChange={(next) => {
                    setTA(next);
                    resetMission();
                  }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-blue-200/70 bg-blue-50/50 p-3.5">
              <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-blue-600">
                <Snowflake className="h-3.5 w-3.5" /> Zat B — dingin (menerima kalor)
              </p>
              <div className="space-y-3.5">
                <ChipGroup
                  label="Jenis zat"
                  value={matB}
                  onChange={(next) => {
                    setMatB(next);
                    resetMission();
                  }}
                  options={SUBSTANCE_OPTIONS}
                />
                <SliderRow
                  label="Massa zat B"
                  value={mB}
                  display={`${mB} g`}
                  min={100}
                  max={500}
                  step={25}
                  onChange={(next) => {
                    setMB(next);
                    resetMission();
                  }}
                />
                <SliderRow
                  label="Suhu zat B"
                  value={tB}
                  display={`${tB} °C`}
                  min={0}
                  max={30}
                  step={1}
                  onChange={(next) => {
                    setTB(next);
                    resetMission();
                  }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={mix}
                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <Flame className="h-3.5 w-3.5" />
                Campurkan
              </button>
              {mixed && (
                <button
                  type="button"
                  onClick={resetMission}
                  className="rounded-full border border-slate-900/10 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-slate-900/25 hover:text-slate-900"
                >
                  Pisahkan lagi
                </button>
              )}
              <span className="text-[11px] text-slate-400">
                c A = {cA.toLocaleString("id-ID")} J/kg·°C · c B = {cB.toLocaleString("id-ID")} J/kg·°C
              </span>
            </div>
          </div>
        </LabPanel>

        <MissionBox
          description="Atur massa, suhu, atau jenis zat sehingga suhu kesetimbangan (Te) tepat 40 °C, lalu tekan “Campurkan”."
          tone={tone}
          message={message}
          onReset={() => {
            setMA(200);
            setTA(80);
            setMatA("air");
            setMB(200);
            setTB(10);
            setMatB("air");
            setTone("idle");
            setMessage(undefined);
            setMixed(false);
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

        <LabPanel eyebrow="Rumus" title="Asas Black">
          <div className="text-slate-800">
            <Formula latex="Q_{\text{lepas}} = Q_{\text{terima}}" className="my-1.5" />
            <Formula
              latex="m_A c_A (T_A - T_e) = m_B c_B (T_e - T_B)"
              className="my-1.5"
            />
            <Formula
              latex="T_e = \dfrac{m_A c_A T_A + m_B c_B T_B}{m_A c_A + m_B c_B}"
              caption="Berlaku bila tidak ada kalor yang hilang ke lingkungan dan tidak terjadi perubahan wujud."
              className="my-1.5"
            />
          </div>
        </LabPanel>
      </div>
    </div>
  );
}
