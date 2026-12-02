import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { LEGO, planetTexture } from "./textures";

/*
 * 3D bodies for each project planet. Every body is centred on the origin
 * with radius `r`; the scene positions and spins them.
 */

const Surface = ({ kind, r, roughness = 0.65, metalness = 0.05 }) => {
  const map = useMemo(() => planetTexture(kind), [kind]);
  return (
    <mesh castShadow receiveShadow>
      <sphereGeometry args={[r, 64, 48]} />
      <meshStandardMaterial map={map} roughness={roughness} metalness={metalness} />
    </mesh>
  );
};

/* ---------- Brickology: studs actually stick out of the surface ---------- */

const STUDS = 220;

const BrickBody = ({ r }) => {
  const ref = useRef(null);
  const studR = r * 0.075;

  useLayoutEffect(() => {
    const mesh = ref.current;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const n = new THREE.Vector3();
    const s = new THREE.Vector3(1, 1, 1);
    const color = new THREE.Color();
    // Fibonacci sphere: evenly spread points without clumping at the poles
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < STUDS; i++) {
      const y = 1 - (i / (STUDS - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = golden * i;
      n.set(Math.cos(th) * rad, y, Math.sin(th) * rad);
      q.setFromUnitVectors(up, n);
      m.compose(n.clone().multiplyScalar(r + studR * 0.35), q, s);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, color.set(LEGO[(i * 7) % LEGO.length]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  }, [r, studR]);

  return (
    <group>
      <Surface kind="brick" r={r} roughness={0.35} />
      <instancedMesh ref={ref} args={[undefined, undefined, STUDS]} castShadow>
        <cylinderGeometry args={[studR, studR, studR * 0.9, 20]} />
        <meshStandardMaterial roughness={0.3} />
      </instancedMesh>
    </group>
  );
};

/* ---------- Cherry On Top: a cake with a cherry on its north pole ---------- */

const CakeBody = ({ r }) => {
  const stem = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, r * 1.32, 0),
        new THREE.Vector3(r * 0.08, r * 1.55, 0),
        new THREE.Vector3(r * 0.25, r * 1.7, 0),
      ]),
    [r]
  );
  return (
    <group>
      <Surface kind="cake" r={r} roughness={0.8} />
      {/* whipped cream */}
      <mesh position={[0, r * 0.98, 0]} scale={[1, 0.55, 1]}>
        <sphereGeometry args={[r * 0.32, 32, 16]} />
        <meshStandardMaterial color="#FFF8F0" roughness={0.9} />
      </mesh>
      {/* the cherry */}
      <mesh position={[0, r * 1.2, 0]} castShadow>
        <sphereGeometry args={[r * 0.24, 32, 24]} />
        <meshPhysicalMaterial color="#C8102E" roughness={0.15} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <mesh>
        <tubeGeometry args={[stem, 16, r * 0.025, 8, false]} />
        <meshStandardMaterial color="#3E7B27" />
      </mesh>
    </group>
  );
};

/* ---------- Ride-Share: a road-wrapped world with a map pin ---------- */

const RouteBody = ({ r }) => {
  // pin stands on the surface, tilted along its normal
  const normal = useMemo(() => new THREE.Vector3(0.45, 0.8, 0.4).normalize(), []);
  const quat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal),
    [normal]
  );
  return (
    <group>
      <Surface kind="route" r={r} roughness={0.55} />
      <group position={normal.clone().multiplyScalar(r)} quaternion={quat}>
        <mesh position={[0, r * 0.22, 0]} rotation={[Math.PI, 0, 0]} castShadow>
          <coneGeometry args={[r * 0.12, r * 0.42, 24]} />
          <meshStandardMaterial color="#FF5A5F" roughness={0.35} />
        </mesh>
        <mesh position={[0, r * 0.5, 0]} castShadow>
          <sphereGeometry args={[r * 0.17, 32, 16]} />
          <meshStandardMaterial color="#FF5A5F" roughness={0.35} />
        </mesh>
        <mesh position={[0, r * 0.5, r * 0.12]}>
          <sphereGeometry args={[r * 0.07, 16, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
};

/* ---------- Portfolio: wireframe globe with a ring (it's this site) ---------- */

const WireBody = ({ r }) => (
  <group>
    <Surface kind="wire" r={r} roughness={0.4} metalness={0.3} />
    <mesh>
      <sphereGeometry args={[r * 1.04, 18, 12]} />
      <meshBasicMaterial color="#4FA8FF" wireframe transparent opacity={0.55} toneMapped={false} />
    </mesh>
    <mesh rotation={[Math.PI / 2.4, 0.25, 0]}>
      <ringGeometry args={[r * 1.45, r * 1.75, 96]} />
      <meshBasicMaterial color="#9D85FF" side={THREE.DoubleSide} transparent opacity={0.6} toneMapped={false} />
    </mesh>
  </group>
);

const BODIES = { brick: BrickBody, cake: CakeBody, route: RouteBody, wire: WireBody };

export const PlanetBody = ({ kind, r }) => {
  const Body = BODIES[kind] ?? WireBody;
  return <Body r={r} />;
};
