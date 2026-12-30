/**
 * Daftar ID lab simulasi yang aman diimpor dari server component maupun
 * client component (tanpa "use client").
 */
export type LabId =
  | "thermo"
  | "expansion"
  | "black"
  | "conduction"
  | "convection"
  | "radiation"
  | "heating"
  | "mixing"
  | "ice";

export const LAB_IDS: LabId[] = [
  "thermo",
  "expansion",
  "black",
  "conduction",
  "convection",
  "radiation",
  "heating",
  "mixing",
  "ice",
];
