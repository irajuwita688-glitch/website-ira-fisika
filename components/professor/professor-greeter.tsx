"use client";

import { useEffect } from "react";
import { useProfessor } from "@/components/professor/professor-provider";

/** Menyapa pengunjung di Beranda lewat gelembung Prof. Kalor. */
export function ProfessorGreeter() {
  const { greet } = useProfessor();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      greet(
        "Hai, aku Prof. Kalor! 👋 Ayo jelajahi Suhu & Kalor lewat materi dan lab 3D. Klik aku kapan saja kalau butuh tips!",
      );
    }, 900);
    return () => window.clearTimeout(timer);
  }, [greet]);

  return null;
}
