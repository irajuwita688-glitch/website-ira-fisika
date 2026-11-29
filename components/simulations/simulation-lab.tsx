"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Flame, Snowflake } from "lucide-react";
import { useState } from "react";
import { HeatingLab } from "@/components/simulations/heating-lab";
import { MixingLab } from "@/components/simulations/mixing-lab";
import { cn } from "@/lib/utils";

const tabs = [
  {
    id: "heating" as const,
    label: "Pemanasan Air",
    hint: "Suhu & energi kinetik",
    icon: Flame,
  },
  {
    id: "mixing" as const,
    label: "Pencampuran Zat",
    hint: "Asas Black",
    icon: Snowflake,
  },
];

export function SimulationLab({
  initialLab = "heating",
}: {
  initialLab?: "heating" | "mixing";
}) {
  const [active, setActive] = useState<"heating" | "mixing">(initialLab);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Pilih simulasi"
          className="grid w-full grid-cols-2 gap-1 rounded-2xl border border-slate-900/8 bg-white/80 p-1.5 shadow-sm backdrop-blur sm:inline-flex sm:w-auto"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(tab.id)}
                className={cn(
                  "relative flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-left transition-colors sm:w-auto sm:gap-2.5 sm:px-4",
                  selected ? "text-white" : "text-slate-600 hover:text-slate-900",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="lab-tab"
                    className="absolute inset-0 rounded-xl bg-slate-900"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  />
                )}
                <span className="relative flex items-center gap-2 sm:gap-2.5">
                  <Icon className="hidden h-4 w-4 sm:block" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-xs font-semibold sm:text-sm">{tab.label}</span>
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

        <p className="text-xs leading-relaxed text-slate-500 sm:max-w-xs sm:text-right">
          {active === "heating"
            ? "Atur intensitas api, lalu amati bagaimana suhu dan gerak partikel berubah."
            : "Ubah massa dan suhu kedua zat, lalu campurkan untuk melihat kesetimbangan termal."}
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
            {active === "heating" ? <HeatingLab /> : <MixingLab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
