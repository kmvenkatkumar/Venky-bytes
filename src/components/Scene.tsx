import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Float, Sparkles } from "@react-three/drei";
import { useRef } from "react";
import type { Group } from "three";

// Nested gold film frames that drift apart and follow the pointer
function Frames() {
  const g = useRef<Group>(null);
  useFrame(({ pointer, clock }) => {
    if (!g.current) return;
    g.current.rotation.y += (pointer.x * 0.6 - g.current.rotation.y) * 0.05;
    g.current.rotation.x += (-pointer.y * 0.4 - g.current.rotation.x) * 0.05;
    g.current.children.forEach((c, i) => {
      c.rotation.z = Math.sin(clock.elapsedTime * 0.35 + i * 0.5) * 0.25;
      c.position.z = Math.sin(clock.elapsedTime * 0.6 + i * 0.7) * 0.5 - i * 0.25;
    });
  });
  return (
    <group ref={g}>
      {[0, 1, 2, 3, 4].map((i) => {
        const w = 4.6 - i * 0.7, h = w * 1.3, t = 0.07;
        return (
          <group key={i}>
            {[[0, h / 2, w, t], [0, -h / 2, w, t], [-w / 2, 0, t, h], [w / 2, 0, t, h]].map(([x, y, a, b], k) => (
              <mesh key={k} position={[x, y, 0]}>
                <boxGeometry args={[a + t, b, t]} />
                <meshStandardMaterial color="#d4ad55" metalness={1} roughness={0.22} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

export default function Scene() {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <Canvas camera={{ position: [0, 0, 9], fov: 45 }} dpr={[1, 1.5]} frameloop={still ? "demand" : "always"} style={{ touchAction: "pan-y" }}>
      <ambientLight intensity={0.3} />
      <Float speed={still ? 0 : 1.5}><Frames /></Float>
      <Sparkles count={90} scale={10} size={2} speed={0.3} color="#f3e3b0" />
      <Environment resolution={128}>
        <Lightformer intensity={4} position={[0, 4, 4]} scale={[8, 2, 1]} />
        <Lightformer intensity={2} color="#ffd98a" position={[-5, 0, 2]} scale={[2, 8, 1]} />
        <Lightformer intensity={2} position={[5, -2, 2]} scale={[2, 6, 1]} />
      </Environment>
    </Canvas>
  );
}
