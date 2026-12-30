"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Boxes,
  CupSoda,
  Expand,
  Flame,
  FlaskConical,
  Snowflake,
  Sun,
  Thermometer,
  Waves,
  Wind,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HeatingLab } from "@/components/simulations/heating-lab";
import { IceMeltLab } from "@/components/simulations/ice-melt-lab";
import { MixingLab } from "@/components/simulations/mixing-lab";
import type { LabId } from "@/lib/labs";
import { cn } from "@/lib/utils";

const ThermometerLab3D = dynamic(
  () => import("@/components/simulations/three/thermometer-lab"),
  { ssr: false, loading: () => <LabLoading label="Menyiapkan termometer 3D..." /> },
);
const ExpansionLab3D = dynamic(
  () => import("@/components/simulations/three/expansion-lab"),
  { ssr: false, loading: () => <LabLoading label="Menyiapkan lab pemuaian 3D..." /> },
);
const BlackLab3D = dynamic(
  () => import("@/components/simulations/three/black-lab"),
  { ssr: false, loading: () => <LabLoading label="Menyiapkan lab Asas Black 3D..." /> },
);
const ConductionLab3D = dynamic(
  () => import("@/components/simulations/three/conduction-lab"),
  { ssr: false, loading: () => <LabLoading label="Menyiapkan lab konduksi 3D..." /> },
);
const ConvectionLab3D = dynamic(
  () => import("@/components/simulations/three/convection-lab"),
  { ssr: false, loading: () => <LabLoading label="Menyiapkan lab konveksi 3D..." /> },
);
const RadiationLab3D = dynamic(
  () => import("@/components/simulations/three/radiation-lab"),
  { ssr: false, loading: () => <LabLoading label="Menyiapkan lab radiasi 3D..." /> },
);

function LabLoading({ label }: { label: string }) {
  return (
    <div className="flex h-[340px] items-center justify-center rounded-[24px] border border-slate-900/8 bg-white/70 text-xs font-medium text-slate-500">
      <span className="mr-2 h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
      {label}
    </div>
  );
}

export type { LabId } from "@/lib/labs";
export { LAB_IDS } from "@/lib/labs";

const tabs: {
  id: LabId;
  label: string;
  hint: string;
  icon: typeof Flame;
  group: "3d" | "2d";
}[] = [
  {
    id: "thermo",
    label: "Termometer",
    hint: "C, R, F, K",
    icon: Thermometer,
    group: "3d",
  },
  {
    id: "expansion",
    label: "Pemuaian",
    hint: "Rel & bimetal",
    icon: Expand,
    group: "3d",
  },
  {
    id: "black",
    label: "Asas Black",
    hint: "Campuran + grafik",
    icon: FlaskConical,
    group: "3d",
  },
  {
    id: "conduction",
    label: "Konduksi",
    hint: "Hantaran panas",
    icon: Waves,
    group: "3d",
  },
  {
    id: "convection",
    label: "Konveksi",
    hint: "Arus zat cair",
    icon: Wind,
    group: "3d",
  },
  {
    id: "radiation",
    label: "Radiasi",
    hint: "Stefan–Boltzmann",
    icon: Sun,
    group: "3d",
  },
  {
    id: "heating",
    label: "Pemanasan",
    hint: "Suhu & partikel",
    icon: Flame,
    group: "2d",
  },
  {
    id: "mixing",
    label: "Pencampuran",
    hint: "Asas Black",
    icon: Boxes,
    group: "2d",
  },
  {
    id: "ice",
    label: "Es Mencair",
    hint: "Kalor lebur",
    icon: CupSoda,
    group: "2d",
  },
];

const descriptions: Record<LabId, string> = {
  thermo:
    "Geser suhu, pilih zat pengisi (raksa atau alkohol), lalu baca skala Celsius, Fahrenheit, Kelvin, dan Réaumur sekaligus.",
  expansion:
    "Uji celah muai rel kereta dan lengkungan strip bimetal. Pilih bahan untuk melihat pengaruh koefisien muai.",
  black: "Atur massa, suhu, dan jenis dua zat, lalu campurkan. Amati grafik suhu dan buktikan Q lepas = Q terima.",
  conduction:
    "Pilih bahan batang, panaskan salah satu ujungnya, dan bandingkan kecepatan panas merambat.",
  convection:
    "Panaskan zat cair dan amati arus konveksi: panas naik di tengah, dingin turun di tepi.",
  radiation:
    "Ubah suhu sumber, jarak, dan warna permukaan untuk memahami hukum Stefan–Boltzmann.",
  heating:
    "Atur intensitas api, lalu amati bagaimana suhu dan gerak partikel berubah.",
  mixing:
    "Ubah massa dan suhu kedua zat, lalu campurkan untuk melihat kesetimbangan termal.",
  ice: "Es teh di meja: amati suhu yang bertahan 0 °C selama es melebur, lalu naik setelah es habis.",
};

export function SimulationLab({
  initialLab = "thermo",
}: {
  initialLab?: LabId;
}) {
  const router = useRouter();
  const [active, setActive] = useState<LabId>(initialLab);

  // Sinkronkan tab saat URL berubah (mis. dibuka dari palet pencarian atau
  // tautan "Buka lab" di halaman materi ketika halaman sudah ter-mount).
  useEffect(() => {
    setActive(initialLab);
  }, [initialLab]);

  // Tulis lab yang dipilih ke URL agar bisa dibagikan dan tombol kembali
  // peramban berfungsi. `scroll: false` menjaga posisi baca tetap di lab.
  const selectLab = (id: LabId) => {
    setActive(id);
    if (id !== initialLab) {
      router.replace(`/simulasi?lab=${id}`, { scroll: false });
    }
  };

  const renderLab = () => {
    switch (active) {
      case "thermo":
        return <ThermometerLab3D />;
      case "expansion":
        return <ExpansionLab3D />;
      case "black":
        return <BlackLab3D />;
      case "conduction":
        return <ConductionLab3D />;
      case "convection":
        return <ConvectionLab3D />;
      case "radiation":
        return <RadiationLab3D />;
      case "mixing":
        return <MixingLab />;
      case "ice":
        return <IceMeltLab />;
      default:
        return <HeatingLab />;
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-2.5">
          <div
            role="tablist"
            aria-label="Pilih simulasi 3D"
            className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1"
          >
            {tabs
              .filter((tab) => tab.group === "3d")
              .map((tab) => {
                const Icon = tab.icon;
                const selected = active === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => selectLab(tab.id)}
                    className={cn(
                      "relative flex shrink-0 items-center gap-2 rounded-2xl px-3.5 py-2.5 text-left transition-colors sm:gap-2.5 sm:px-4",
                      selected
                        ? "text-white"
                        : "border border-slate-900/8 bg-white/80 text-slate-600 backdrop-blur hover:text-slate-900",
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId="lab-tab-3d"
                        className="absolute inset-0 rounded-2xl bg-slate-900 shadow-sm dark:bg-[#243352]"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      />
                    )}
                    <span className="relative flex items-center gap-2 sm:gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span className="flex flex-col leading-tight">
                        <span className="text-[11px] font-semibold sm:text-[13px]">
                          {tab.label}
                        </span>
                        <span
                          className={cn(
                            "text-[9px] sm:text-[10px]",
                            selected ? "text-white/60" : "text-slate-400",
                          )}
                        >
                          {tab.hint}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
          </div>

          <div
            role="tablist"
            aria-label="Eksperimen 2D"
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Eksperimen 2D
            </span>
            {tabs
              .filter((tab) => tab.group === "2d")
              .map((tab) => {
                const Icon = tab.icon;
                const selected = active === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => selectLab(tab.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                      selected
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-900/10 bg-white/70 text-slate-600 hover:border-slate-900/25 hover:text-slate-900",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-500 lg:max-w-xs lg:text-right">
          {descriptions[active]}
        </p>
      </div>

      <div className="mt-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderLab()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
