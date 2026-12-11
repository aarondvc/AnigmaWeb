import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { LEGO, planetTexture } from "./textures";

/*
 * 3D bodies for each project planet. Every body is centred on the origin
 * with radius `r`; the scene positions and spins them.
 */

const Surface = ({ kind, r, roughness = 0.65, metalness = 0.05, glow = 0 }) => {
  const map = useMemo(() => planetTexture(kind), [kind]);
  return (
    <mesh castShadow receiveShadow>
      <sphereGeometry args={[r, 64, 48]} />
      <meshStandardMaterial
        map={map}
        roughness={roughness}
        metalness={metalness}
        // a little self-illumination keeps the colours readable on the night side
        emissive={glow ? "#ffffff" : "#000000"}
        emissiveMap={glow ? map : null}
        emissiveIntensity={glow}
      />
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

/* ---- Goods Unite Us: money flowing from corporations to politicians ---- */

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const dir = (x, y, z) => new THREE.Vector3(x, y, z).normalize();

// where things stand on the surface (unit normals)
const CORPS = [dir(0.9, 0.35, 0.2), dir(0.3, 0.6, 0.75), dir(-0.2, 0.85, 0.45), dir(0.55, -0.1, 0.85), dir(0.95, 0.1, -0.35)];
const CAPITOLS = [dir(-0.55, 0.55, -0.6), dir(-0.85, 0.2, 0.45), dir(0.1, 0.7, -0.7)];
// which corporation funds which politician
const FLOWS = [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2], [3, 1], [4, 2], [4, 0]];

const standOn = (n, r, lift) => ({
  position: n.clone().multiplyScalar(r + lift).toArray(),
  quaternion: new THREE.Quaternion().setFromUnitVectors(UP_AXIS, n),
});

const Tower = ({ n, r, h }) => {
  const { position, quaternion } = standOn(n, r, (r * h) / 2);
  return (
    <group position={position} quaternion={quaternion}>
      <mesh>
        <boxGeometry args={[r * 0.1, r * h, r * 0.1]} />
        <meshStandardMaterial color="#F5F8FF" roughness={0.3} metalness={0.2} />
      </mesh>
      {/* lit top floor */}
      <mesh position={[0, (r * h) / 2 + r * 0.008, 0]}>
        <boxGeometry args={[r * 0.105, r * 0.016, r * 0.105]} />
        <meshBasicMaterial color={[0.6, 1.2, 2.6]} toneMapped={false} />
      </mesh>
    </group>
  );
};

const Capitol = ({ n, r }) => {
  const { position, quaternion } = standOn(n, r, 0);
  return (
    <group position={position} quaternion={quaternion}>
      <mesh position={[0, r * 0.03, 0]}>
        <cylinderGeometry args={[r * 0.11, r * 0.12, r * 0.06, 24]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
      </mesh>
      <mesh position={[0, r * 0.06, 0]}>
        <sphereGeometry args={[r * 0.08, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </mesh>
      <mesh position={[0, r * 0.16, 0]}>
        <cylinderGeometry args={[r * 0.008, r * 0.008, r * 0.05, 8]} />
        <meshBasicMaterial color={[0.6, 1.2, 2.6]} toneMapped={false} />
      </mesh>
    </group>
  );
};

const FlowBody = ({ r }) => {
  const curves = useMemo(
    () =>
      FLOWS.map(([c, p]) => {
        const a = CORPS[c].clone().multiplyScalar(r * 1.02);
        const b = CAPITOLS[p].clone().multiplyScalar(r * 1.02);
        const lift = 1.25 + a.angleTo(b) * 0.25;
        const mid = CORPS[c].clone().add(CAPITOLS[p]).normalize().multiplyScalar(r * lift);
        return new THREE.QuadraticBezierCurve3(a, mid, b);
      }),
    [r]
  );
  const pulses = useRef([]);

  // money moving along each arc, corporation → politician
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    pulses.current.forEach((m, i) => {
      if (!m) return;
      const curve = curves[Math.floor(i / 2)];
      const u = (t * 0.22 + (i % 2) * 0.5 + i * 0.13) % 1;
      curve.getPoint(u, m.position);
      m.scale.setScalar(0.6 + Math.sin(u * Math.PI) * 0.6);
    });
  });

  return (
    <group>
      <Surface kind="flow" r={r} roughness={0.5} glow={0.25} />
      {CORPS.map((n, i) => (
        <Tower key={`t${i}`} n={n} r={r} h={0.2 + (i % 3) * 0.07} />
      ))}
      {CAPITOLS.map((n, i) => (
        <Capitol key={`c${i}`} n={n} r={r} />
      ))}
      {curves.map((curve, i) => (
        <mesh key={`a${i}`}>
          <tubeGeometry args={[curve, 48, r * 0.01, 6, false]} />
          <meshBasicMaterial color={[0.35, 0.75, 2]} toneMapped={false} transparent opacity={0.85} />
        </mesh>
      ))}
      {curves.flatMap((_, i) =>
        [0, 1].map((k) => (
          <mesh key={`p${i}-${k}`} ref={(m) => {
              pulses.current[i * 2 + k] = m;
            }}>
            <sphereGeometry args={[r * 0.03, 12, 8]} />
            <meshBasicMaterial color={[1.6, 2.2, 3.2]} toneMapped={false} />
          </mesh>
        ))
      )}
    </group>
  );
};

/* ---- HP Sales: a circuit-board world with a processor and a laptop ---- */

const CHIP_AT = dir(0.15, 0.95, 0.25);
const LAPTOP_AT = dir(0.75, 0.3, 0.6);

const ChipBody = ({ r }) => {
  const core = useRef(null);
  const chip = standOn(CHIP_AT, r, r * 0.02);
  const laptop = standOn(LAPTOP_AT, r, 0);
  const pins = useMemo(() => {
    const out = [];
    const n = 5;
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n - 0.5) * r * 0.42;
      out.push([t, r * 0.25], [t, -r * 0.25], [r * 0.25, t], [-r * 0.25, t]);
    }
    return out;
  }, [r]);

  // the processor's core breathes, like it is working
  useFrame((state) => {
    if (!core.current) return;
    const k = 0.75 + Math.sin(state.clock.elapsedTime * 2) * 0.25;
    core.current.color.setRGB(2.4 * k, 0.5 * k, 0.55 * k);
  });

  return (
    <group>
      <Surface kind="chip" r={r} roughness={0.45} metalness={0.25} glow={0.3} />

      {/* processor package with pins on all four sides */}
      <group position={chip.position} quaternion={chip.quaternion}>
        <mesh position={[0, r * 0.03, 0]} castShadow>
          <boxGeometry args={[r * 0.48, r * 0.06, r * 0.48]} />
          <meshStandardMaterial color="#1B2333" roughness={0.4} metalness={0.4} />
        </mesh>
        <mesh position={[0, r * 0.07, 0]}>
          <boxGeometry args={[r * 0.3, r * 0.03, r * 0.3]} />
          <meshStandardMaterial color="#C9D3E0" roughness={0.25} metalness={0.9} />
        </mesh>
        <mesh position={[0, r * 0.09, 0]}>
          <boxGeometry args={[r * 0.14, r * 0.012, r * 0.14]} />
          <meshBasicMaterial ref={core} color={[2.4, 0.5, 0.55]} toneMapped={false} />
        </mesh>
        {pins.map(([x, z], i) => (
          <mesh key={i} position={[x, r * 0.015, z]}>
            <boxGeometry args={[r * 0.035, r * 0.03, r * 0.035]} />
            <meshStandardMaterial color="#E8C26A" roughness={0.3} metalness={0.9} />
          </mesh>
        ))}
      </group>

      {/* an open laptop: base and a lit screen tilted back */}
      <group position={laptop.position} quaternion={laptop.quaternion}>
        <mesh position={[0, r * 0.012, 0]} castShadow>
          <boxGeometry args={[r * 0.34, r * 0.024, r * 0.22]} />
          <meshStandardMaterial color="#D9DEE6" roughness={0.3} metalness={0.7} />
        </mesh>
        <group position={[0, r * 0.024, -r * 0.11]} rotation={[-0.3, 0, 0]}>
          <mesh position={[0, r * 0.11, 0]} castShadow>
            <boxGeometry args={[r * 0.34, r * 0.22, r * 0.015]} />
            <meshStandardMaterial color="#D9DEE6" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh position={[0, r * 0.11, r * 0.009]}>
            <planeGeometry args={[r * 0.3, r * 0.18]} />
            <meshBasicMaterial color={[0.3, 1.1, 2.2]} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const BODIES = {
  brick: BrickBody,
  cake: CakeBody,
  route: RouteBody,
  wire: WireBody,
  flow: FlowBody,
  chip: ChipBody,
};

export const PlanetBody = ({ kind, r }) => {
  const Body = BODIES[kind] ?? WireBody;
  return <Body r={r} />;
};
