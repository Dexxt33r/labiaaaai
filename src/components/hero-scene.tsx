"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import type { Group, Mesh } from "three";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

function Core({ reduced }: { reduced: boolean }) {
  const ref = useRef<Mesh>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    if (reduced) {
      ref.current.rotation.x = 0.25;
      ref.current.rotation.y = 0.35;
      return;
    }
    ref.current.rotation.y += delta * 0.16;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.25) * 0.14;
    ref.current.rotation.z += delta * 0.06;
  });
  return (
    <Float
      speed={reduced ? 0 : 1.1}
      rotationIntensity={reduced ? 0 : 0.16}
      floatIntensity={reduced ? 0 : 0.35}
    >
      <mesh ref={ref}>
        <icosahedronGeometry args={[1.08, 1]} />
        <MeshDistortMaterial
          color="#ff5a1f"
          metalness={0.72}
          roughness={0.28}
          distort={reduced ? 0 : 0.18}
          speed={reduced ? 0 : 1.4}
        />
      </mesh>
      <mesh scale={1.42}>
        <icosahedronGeometry args={[1.08, 1]} />
        <meshBasicMaterial
          color="#ff7a4a"
          wireframe
          transparent
          opacity={0.22}
        />
      </mesh>
    </Float>
  );
}

function Scene({ reduced }: { reduced: boolean }) {
  const group = useRef<Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    if (reduced) {
      group.current.rotation.y = 0.18;
      group.current.rotation.x = -0.08;
      return;
    }
    const t = state.clock.elapsedTime;
    group.current.rotation.y = Math.sin(t * 0.18) * 0.22 + 0.12;
    group.current.rotation.x = Math.cos(t * 0.14) * 0.08 - 0.06;
  });
  return (
    <group ref={group}>
      <Core reduced={reduced} />
      <mesh rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[1.78, 0.007, 16, 120]} />
        <meshBasicMaterial color="#ff5a1f" transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[0.85, 0.35, 0.45]}>
        <torusGeometry args={[2.08, 0.004, 12, 120]} />
        <meshBasicMaterial color="#c8c0b8" transparent opacity={0.28} />
      </mesh>
      <mesh rotation={[-0.4, 0.6, 0.1]}>
        <torusGeometry args={[2.35, 0.0025, 8, 100]} />
        <meshBasicMaterial color="#ff5a1f" transparent opacity={0.18} />
      </mesh>
      <points>
        <sphereGeometry args={[2.6, 32, 32]} />
        <pointsMaterial
          color="#ff9a78"
          size={0.012}
          transparent
          opacity={0.55}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

export default function HeroScene() {
  const reduced = usePrefersReducedMotion();
  return (
    <div className="scene" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.8], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={1.0} />
        <pointLight position={[3.5, 3, 4]} intensity={26} color="#ff7a4a" />
        <pointLight position={[-3, -2, 2]} intensity={10} color="#7a8ea8" />
        <pointLight position={[0, -2, 3]} intensity={4} color="#ffffff" />
        <Scene reduced={reduced} />
      </Canvas>
    </div>
  );
}
