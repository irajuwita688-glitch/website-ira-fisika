"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useTheme } from "@/components/theme-provider";

export type ProfessorMood =
  | "idle"
  | "wave"
  | "nod"
  | "thumbsUp"
  | "think"
  | "cheer"
  | "encourage";

const SKIN = "#f3c19b";
const SKIN_DARK = "#e8ab84";
const COAT = "#4f6ef7";
const HAIR = "#f1f5f9";
const DARK = "#1e293b";

function ProfessorModel({ mood }: { mood: ProfessorMood }) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const smooth = 1 - Math.exp(-delta * 9);
    const group = root.current;
    if (!group) return;

    let leftZ = -0.2;
    let rightZ = 0.2;
    let leftX = 0;
    let rightX = 0;
    let headX = 0;
    let headZ = 0;
    let bodyY = Math.sin(t * 2.1) * 0.03;
    let bodyZ = 0;

    switch (mood) {
      case "wave":
        leftZ = -2.5 + Math.sin(t * 10) * 0.3;
        leftX = 0.2;
        headZ = -0.08;
        headX = 0.02;
        bodyZ = Math.sin(t * 5) * 0.03;
        break;
      case "nod":
        headX = 0.14 + Math.sin(t * 6.5) * 0.24;
        rightZ = 0.85;
        rightX = -0.25;
        break;
      case "thumbsUp":
        rightZ = 2.15 + Math.sin(t * 5) * 0.08;
        rightX = -0.4;
        headZ = 0.09;
        bodyZ = -0.04;
        break;
      case "think":
        rightZ = 2.5;
        rightX = -1.05;
        headZ = 0.14;
        headX = 0.1 + Math.sin(t * 2) * 0.03;
        leftZ = -0.45;
        leftX = -0.2;
        break;
      case "cheer":
        leftZ = -2.6 + Math.sin(t * 11) * 0.24;
        rightZ = 2.6 + Math.sin(t * 11 + 1.4) * 0.24;
        leftX = -0.1;
        rightX = -0.1;
        bodyY = Math.abs(Math.sin(t * 7)) * 0.24;
        bodyZ = Math.sin(t * 7) * 0.04;
        headX = -0.12;
        break;
      case "encourage":
        rightZ = 1.95 + Math.sin(t * 4.5) * 0.14;
        rightX = -0.3;
        headZ = -0.13;
        headX = 0.06;
        leftZ = -0.35;
        bodyZ = 0.05;
        break;
      default:
        headZ = Math.sin(t * 0.8) * 0.03;
    }

    // Kepala sedikit mengikuti kursor agar terasa hidup.
    const lookY = THREE.MathUtils.clamp(state.pointer.x, -1, 1) * 0.3;
    const lookX = THREE.MathUtils.clamp(-state.pointer.y, -1, 1) * 0.14;

    group.position.y = THREE.MathUtils.lerp(group.position.y, 0.28 + bodyY, smooth);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, bodyZ, smooth);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, Math.sin(t * 0.6) * 0.05 + lookY * 0.35, smooth);

    if (head.current) {
      head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, headX + lookX, smooth);
      head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, lookY * 0.8, smooth);
      head.current.rotation.z = THREE.MathUtils.lerp(head.current.rotation.z, headZ, smooth);
    }
    if (leftArm.current) {
      leftArm.current.rotation.z = THREE.MathUtils.lerp(leftArm.current.rotation.z, leftZ, smooth);
      leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, leftX, smooth);
    }
    if (rightArm.current) {
      rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, rightZ, smooth);
      rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, rightX, smooth);
    }
    if (eyes.current) {
      const blinking = t % 4.3 < 0.14;
      eyes.current.scale.y = THREE.MathUtils.lerp(eyes.current.scale.y, blinking ? 0.1 : 1, 0.5);
    }
    if (orbit.current) {
      orbit.current.rotation.y = t * 0.85;
      orbit.current.rotation.x = Math.sin(t * 0.5) * 0.22;
    }
  });

  return (
    <group ref={root} position={[0, 0.28, 0]}>
      {/* Badan/jubah */}
      <mesh position={[0, -0.92, 0]}>
        <cylinderGeometry args={[0.4, 0.68, 1.32, 12, 1]} />
        <meshStandardMaterial color={COAT} roughness={0.74} flatShading />
      </mesh>

      {/* Jas laboratorium putih di bagian depan */}
      <mesh position={[0, -0.86, 0.31]} scale={[0.62, 1.02, 0.44]}>
        <sphereGeometry args={[0.62, 14, 12]} />
        <meshStandardMaterial color="#f4f7fc" roughness={0.68} flatShading />
      </mesh>

      {/* Dasi kupu-kupu merah */}
      <mesh position={[-0.09, -0.34, 0.6]} rotation={[0, 0, 0.35]}>
        <coneGeometry args={[0.075, 0.16, 5]} />
        <meshStandardMaterial color="#ef4444" roughness={0.5} flatShading />
      </mesh>
      <mesh position={[0.09, -0.34, 0.6]} rotation={[0, 0, -0.35]}>
        <coneGeometry args={[0.075, 0.16, 5]} />
        <meshStandardMaterial color="#ef4444" roughness={0.5} flatShading />
      </mesh>
      <mesh position={[0, -0.34, 0.63]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial color="#fca5a5" roughness={0.5} />
      </mesh>

      {/* Kancing jas */}
      <mesh position={[0.02, -0.66, 0.585]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshStandardMaterial color="#f97316" roughness={0.5} />
      </mesh>
      <mesh position={[0.02, -0.94, 0.56]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshStandardMaterial color="#f97316" roughness={0.5} />
      </mesh>

      {/* Lengan kiri */}
      <group ref={leftArm} position={[-0.6, -0.28, 0]}>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.13, 0.17, 0.62, 8]} />
          <meshStandardMaterial color={COAT} roughness={0.74} flatShading />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <cylinderGeometry args={[0.165, 0.165, 0.1, 8]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.7} flatShading />
        </mesh>
        <mesh position={[0, -0.73, 0]}>
          <sphereGeometry args={[0.17, 10, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.66} flatShading />
        </mesh>
      </group>

      {/* Lengan kanan */}
      <group ref={rightArm} position={[0.6, -0.28, 0]}>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.13, 0.17, 0.62, 8]} />
          <meshStandardMaterial color={COAT} roughness={0.74} flatShading />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <cylinderGeometry args={[0.165, 0.165, 0.1, 8]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.7} flatShading />
        </mesh>
        <mesh position={[0, -0.73, 0]}>
          <sphereGeometry args={[0.17, 10, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.66} flatShading />
        </mesh>
        {/* Jempol untuk gerakan jempol atas */}
        <mesh position={[0.02, -0.83, 0.1]} rotation={[0.25, 0, 0.12]}>
          <capsuleGeometry args={[0.045, 0.12, 4, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.66} flatShading />
        </mesh>
      </group>

      {/* Kepala */}
      <group ref={head} position={[0, 0.48, 0]}>
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.15, 0.18, 0.22, 10]} />
          <meshStandardMaterial color={SKIN_DARK} roughness={0.7} flatShading />
        </mesh>

        <mesh position={[0, 0.08, 0]} scale={[1, 1.03, 0.95]}>
          <sphereGeometry args={[0.5, 20, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.66} flatShading />
        </mesh>

        {/* Telinga */}
        <mesh position={[-0.49, 0.04, 0]}>
          <sphereGeometry args={[0.12, 10, 8]} />
          <meshStandardMaterial color={SKIN_DARK} roughness={0.66} flatShading />
        </mesh>
        <mesh position={[0.49, 0.04, 0]}>
          <sphereGeometry args={[0.12, 10, 8]} />
          <meshStandardMaterial color={SKIN_DARK} roughness={0.66} flatShading />
        </mesh>

        {/* Rambut putih */}
        <mesh position={[0, 0.33, -0.05]} scale={[1.03, 0.62, 1.03]}>
          <sphereGeometry args={[0.52, 16, 12]} />
          <meshStandardMaterial color={HAIR} roughness={0.8} flatShading />
        </mesh>
        <mesh position={[-0.44, 0.18, -0.06]}>
          <sphereGeometry args={[0.17, 10, 8]} />
          <meshStandardMaterial color={HAIR} roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0.44, 0.18, -0.06]}>
          <sphereGeometry args={[0.17, 10, 8]} />
          <meshStandardMaterial color={HAIR} roughness={0.8} flatShading />
        </mesh>

        {/* Mata + kilau */}
        <group ref={eyes} position={[0, 0.08, 0.45]}>
          <mesh position={[-0.185, 0, 0]}>
            <sphereGeometry args={[0.052, 10, 8]} />
            <meshStandardMaterial color={DARK} roughness={0.4} />
          </mesh>
          <mesh position={[0.185, 0, 0]}>
            <sphereGeometry args={[0.052, 10, 8]} />
            <meshStandardMaterial color={DARK} roughness={0.4} />
          </mesh>
          <mesh position={[-0.17, 0.02, 0.04]}>
            <sphereGeometry args={[0.016, 6, 6]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.2, 0.02, 0.04]}>
            <sphereGeometry args={[0.016, 6, 6]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>

        {/* Kacamata */}
        <mesh position={[-0.185, 0.08, 0.5]}>
          <torusGeometry args={[0.13, 0.026, 8, 20]} />
          <meshStandardMaterial color={DARK} roughness={0.35} metalness={0.25} />
        </mesh>
        <mesh position={[0.185, 0.08, 0.5]}>
          <torusGeometry args={[0.13, 0.026, 8, 20]} />
          <meshStandardMaterial color={DARK} roughness={0.35} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.09, 0.5]}>
          <boxGeometry args={[0.12, 0.028, 0.028]} />
          <meshStandardMaterial color={DARK} roughness={0.35} metalness={0.25} />
        </mesh>

        {/* Alis */}
        <mesh position={[-0.185, 0.26, 0.45]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.17, 0.05, 0.05]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>
        <mesh position={[0.185, 0.26, 0.45]} rotation={[0, 0, -0.12]}>
          <boxGeometry args={[0.17, 0.05, 0.05]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>

        {/* Hidung */}
        <mesh position={[0, -0.03, 0.5]}>
          <sphereGeometry args={[0.1, 10, 8]} />
          <meshStandardMaterial color={SKIN_DARK} roughness={0.66} flatShading />
        </mesh>

        {/* Kumis putih */}
        <mesh position={[-0.1, -0.16, 0.46]} scale={[1.2, 0.55, 0.55]}>
          <sphereGeometry args={[0.115, 10, 8]} />
          <meshStandardMaterial color={HAIR} roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0.1, -0.16, 0.46]} scale={[1.2, 0.55, 0.55]}>
          <sphereGeometry args={[0.115, 10, 8]} />
          <meshStandardMaterial color={HAIR} roughness={0.8} flatShading />
        </mesh>
      </group>

      {/* Molekul kalor yang mengorbit */}
      <group ref={orbit} position={[0, 0.1, 0]}>
        <mesh position={[0.98, 0.62, 0]}>
          <sphereGeometry args={[0.085, 10, 8]} />
          <meshStandardMaterial
            color="#f87171"
            emissive="#ef4444"
            emissiveIntensity={0.5}
            roughness={0.4}
            flatShading
          />
        </mesh>
        <mesh position={[-0.98, -0.35, 0.15]}>
          <sphereGeometry args={[0.075, 10, 8]} />
          <meshStandardMaterial
            color="#60a5fa"
            emissive="#3b82f6"
            emissiveIntensity={0.5}
            roughness={0.4}
            flatShading
          />
        </mesh>
      </group>
    </group>
  );
}

export default function ProfessorScene({
  mood = "idle",
  className,
  cameraPosition = [0, 0.12, 4.5] as [number, number, number],
  fov = 33,
}: {
  mood?: ProfessorMood;
  className?: string;
  cameraPosition?: [number, number, number];
  fov?: number;
}) {
  const { theme } = useTheme();
  const dark = theme === "dark";

  return (
    <div className={className} aria-hidden="true">
      <Canvas
        dpr={[1, 1.6]}
        camera={{ position: cameraPosition, fov }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        style={{ background: "transparent" }}
      >
        {/* Pencahayaan menyesuaikan mode terang/gelap */}
        <ambientLight intensity={dark ? 0.72 : 1.05} color={dark ? "#bfdbfe" : "#ffffff"} />
        <directionalLight
          position={[3, 4, 5]}
          intensity={dark ? 1.5 : 2.1}
          color={dark ? "#c7d2fe" : "#fff7ed"}
        />
        <directionalLight
          position={[-4, 1, 2]}
          intensity={dark ? 1.1 : 0.65}
          color={dark ? "#38bdf8" : "#93c5fd"}
        />
        <pointLight
          position={[0, -1.6, 2.5]}
          intensity={dark ? 1.2 : 0.5}
          color={dark ? "#fb7185" : "#fdba74"}
        />
        <ProfessorModel mood={mood} />
      </Canvas>
    </div>
  );
}
