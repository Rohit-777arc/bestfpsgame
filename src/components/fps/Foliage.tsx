// Swaying grass blades and scattered rocks, drawn as instanced meshes.
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CRATES } from "@/game/sim/arena";

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const bladeGeo = (() => {
  const g = new THREE.PlaneGeometry(0.09, 0.55, 1, 3);
  g.translate(0, 0.275, 0);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setX(i, pos.getX(i) * (1 - y / 0.6)); // taper to a point
  }
  return g;
})();

/** Grass ring (minRadius..maxRadius) or a full field when minRadius = 0. */
export function Grass({ count, minRadius, maxRadius, color, tip }: { count: number; minRadius: number; maxRadius: number; color: string; tip: string }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.9 });
    const tipColor = new THREE.Color(tip);
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.uniforms.uTip = { value: tipColor };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime;\nvarying float vH;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           vH = position.y / 0.55;
           vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
           float sway = sin(uTime * 1.8 + wp.x * 0.35 + wp.z * 0.27) * 0.12 + sin(uTime * 3.1 + wp.z) * 0.04;
           transformed.x += sway * vH * vH;
           transformed.z += sway * 0.6 * vH * vH;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform vec3 uTip;\nvarying float vH;")
        .replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb * 0.55, uTip, vH * 0.8);");
    };
    return m;
  }, [color, tip, uniforms]);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const rand = seeded(count * 7 + Math.round(maxRadius));
    const o = new THREE.Object3D();
    let placed = 0;
    for (let tries = 0; placed < count && tries < count * 4; tries++) {
      const a = rand() * Math.PI * 2;
      const r = minRadius + Math.sqrt(rand()) * (maxRadius - minRadius);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (CRATES.some((c) => Math.abs(x - c.x) < c.s / 2 + 0.2 && Math.abs(z - c.z) < c.s / 2 + 0.2)) continue;
      o.position.set(x, 0, z);
      o.rotation.set(0, rand() * Math.PI, (rand() - 0.5) * 0.3);
      o.scale.setScalar(0.7 + rand() * 0.8);
      o.updateMatrix();
      m.setMatrixAt(placed++, o.matrix);
    }
    m.count = placed;
    m.instanceMatrix.needsUpdate = true;
  }, [count, minRadius, maxRadius]);

  useFrame((_, dt) => {
    uniforms.uTime.value += Math.min(dt, 0.05);
  });

  return <instancedMesh ref={mesh} args={[bladeGeo, material, count]} frustumCulled={false} />;
}

const rockGeo = new THREE.DodecahedronGeometry(0.4, 0);

export function Rocks({ count, color, seed = 3 }: { count: number; color: string; seed?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const rand = seeded(seed);
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = 6 + rand() * 32;
      o.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r);
      o.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      const s = 0.25 + rand() * 0.9;
      o.scale.set(s, s * (0.5 + rand() * 0.4), s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [count, seed]);
  return (
    <instancedMesh ref={mesh} args={[rockGeo, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.95} flatShading />
    </instancedMesh>
  );
}
