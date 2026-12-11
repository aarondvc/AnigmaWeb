import { useCallback, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, OrbitControls, Stars } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { PlanetBody } from "./PlanetBodies";
import { Sun } from "./Sun";

/*
 * One orbit per project, from the star outward.
 *   radius: orbit radius (world units)   size: planet radius
 *   period: seconds per orbit            start: starting angle (radians)
 */
const ORBITS = [
  { radius: 4.5, size: 1.15, period: 70, start: 0.9, tilt: 1.15 },
  { radius: 6.3, size: 0.9, period: 85, start: 2.0, tilt: -0.3 },
  { radius: 7.9, size: 0.86, period: 100, start: 3.2, tilt: 0.25 },
  { radius: 9.5, size: 0.78, period: 120, start: 4.3, tilt: -0.2 },
  { radius: 11.0, size: 0.72, period: 145, start: 5.3, tilt: 0.15 },
  { radius: 12.5, size: 0.66, period: 175, start: 6.1, tilt: 0.4 },
];

const UP = new THREE.Vector3(0, 1, 0);

/* ------------------------------ orbit paths ----------------------------- */

const OrbitPath = ({ radius, isDark, highlight }) => {
  const points = useMemo(
    () =>
      Array.from({ length: 161 }, (_, i) => {
        const a = (i / 160) * Math.PI * 2;
        return [Math.cos(a) * radius, 0, Math.sin(a) * radius];
      }),
    [radius]
  );
  return (
    <Line
      points={points}
      color={isDark ? "#8FA4FF" : "#1E3A6B"}
      transparent
      opacity={highlight ? 0.55 : isDark ? 0.22 : 0.25}
      lineWidth={highlight ? 1.6 : 1}
      dashed={!highlight}
      dashSize={0.25}
      gapSize={0.25}
    />
  );
};

/* --------------------------- an orbiting planet -------------------------- */

const OrbitingPlanet = ({
  project,
  orbit,
  register,
  pausedRef,
  reduce,
  hovered,
  onHover,
  onSelect,
  boost = 1,
}) => {
  const group = useRef(null);
  const body = useRef(null);
  const halo = useRef(null);
  const angle = useRef(orbit.start);

  useEffect(() => register(project.id, group.current, orbit.size), [register, project.id, orbit.size]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    if (!pausedRef.current && !reduce) angle.current += d * ((Math.PI * 2) / orbit.period);
    group.current.position.set(
      Math.cos(angle.current) * orbit.radius,
      0,
      Math.sin(angle.current) * orbit.radius
    );
    if (!reduce) body.current.rotation.y += d * 0.25;
    const target = (hovered ? 1.18 : 1) * boost;
    const s = THREE.MathUtils.damp(group.current.scale.x, target, 10, d);
    group.current.scale.setScalar(s);
    halo.current.material.opacity = THREE.MathUtils.damp(
      halo.current.material.opacity,
      hovered ? 0.22 : 0,
      10,
      d
    );
  });

  return (
    <group ref={group}>
      <group ref={body} rotation={[0, 0, orbit.tilt]}>
        <PlanetBody kind={project.planet} r={orbit.size} />
      </group>

      {/* Larger invisible hit area (easier to click) that doubles as a hover halo */}
      <mesh
        ref={halo}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(project.id);
        }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => {
          // ignore the click that ends a drag-to-spin
          if (e.delta > 6) return;
          e.stopPropagation();
          onSelect(project.id);
        }}
      >
        <sphereGeometry args={[orbit.size * 1.55, 32, 16]} />
        <meshBasicMaterial
          color={project.accent}
          transparent
          opacity={0}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

    </group>
  );
};

/* ------------------------------ camera rig ------------------------------ */

/**
 * In "orbit" mode OrbitControls owns the camera. When landing, this rig
 * takes over and flies to a spot just above the picked planet, so its
 * curve fills the bottom of the screen like a horizon; leaving flies back.
 */
const CameraRig = ({ mode, selectedId, getPlanet, controls, onLanded, onReturned, reduce }) => {
  const { camera, size, scene } = useThree();
  const saved = useRef(null);
  const look = useRef(new THREE.Vector3());
  const reported = useRef(false);
  const tmp = useMemo(
    () => ({ p: new THREE.Vector3(), back: new THREE.Vector3(), pos: new THREE.Vector3(), at: new THREE.Vector3() }),
    []
  );

  // how far from the star the camera belongs in orbit, for this screen size
  const homeDist = useRef(21);

  // pull the camera back on tall/narrow screens so the whole system fits
  useEffect(() => {
    const aspect = size.width / size.height;
    // fit the outermost orbit (plus label room) inside the horizontal field of view
    const halfWidth = ORBITS[ORBITS.length - 1].radius + 1.2;
    const fitDist = halfWidth / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect);
    const dist = Math.min(Math.max(21, fitDist * 0.92), 70);
    homeDist.current = aspect < 0.8 ? dist * 0.9 : dist;
    if (scene.fog) {
      scene.fog.near = dist + 6;
      scene.fog.far = dist + 45;
    }
    // resized while at a planet: the flight back uses the new distance
    if (mode !== "orbit") return;
    if (aspect < 0.8) {
      // portrait: look down from higher up so the orbits fill the height
      camera.position.setFromSphericalCoords(homeDist.current, 0.6, 0);
    } else {
      camera.position.setLength(homeDist.current);
    }
    controls.current?.update();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height]);

  // On wide screens, slide the system to the right of the intro text. A view
  // offset shifts the projection, so drag-to-spin still pivots on the star.
  // It eases to 0 while landing so the planet ends up centred.
  const offset = useRef(0);
  const lastSize = useRef("");
  useFrame((_, dt) => {
    const sizeKey = `${size.width}x${size.height}`;
    const resized = sizeKey !== lastSize.current;
    lastSize.current = sizeKey;
    const wide = size.width / size.height > 1.25;
    const target = wide && mode === "orbit" ? -0.11 : 0;
    const next = reduce ? target : THREE.MathUtils.damp(offset.current, target, 3, Math.min(dt, 0.05));
    if (!resized && Math.abs(next - offset.current) < 1e-4 && offset.current === target) return;
    offset.current = Math.abs(next - target) < 1e-4 ? target : next;
    if (offset.current === 0) camera.clearViewOffset();
    else camera.setViewOffset(size.width, size.height, size.width * offset.current, 0, size.width, size.height);
  });

  // distance left to fly when leaving started, so we can hand back early
  const leaveFrom = useRef(0);
  const landFrom = useRef(0);
  // after an early hand-back, the camera still has a few percent left to ease
  const settling = useRef(false);

  useEffect(() => {
    reported.current = false;
    if (mode === "landing" && controls.current) {
      settling.current = false;
      landFrom.current = 0; // measured on the first landing frame
      // Save the direction we're viewing from, not the exact spot: if the last
      // return hasn't finished settling, its leftover error would add up.
      saved.current = {
        pos: camera.position.clone().sub(controls.current.target).setLength(homeDist.current),
        target: new THREE.Vector3(), // the star
      };
      look.current.copy(controls.current.target);
    }
    if (mode === "leaving" && saved.current) {
      saved.current.pos.setLength(homeDist.current);
      leaveFrom.current = camera.position.distanceTo(saved.current.pos);
    }
  }, [mode, camera, controls]);

  useFrame((_, dt) => {
    const k = reduce ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 2.8);

    if (mode === "orbit") {
      // finish the last few percent of the return: ease the pivot onto the star
      // and the camera out to its home distance, while dragging already works
      if (settling.current && controls.current) {
        const { target } = controls.current;
        tmp.pos.copy(camera.position).sub(target);
        const dist = THREE.MathUtils.lerp(tmp.pos.length(), homeDist.current, k);
        target.multiplyScalar(1 - k);
        if (target.length() < 0.005 && Math.abs(dist - homeDist.current) < 0.005) {
          target.set(0, 0, 0);
          tmp.pos.setLength(homeDist.current);
          settling.current = false;
        } else {
          tmp.pos.setLength(dist);
        }
        camera.position.copy(target).add(tmp.pos);
      }
      return;
    }
    if (!saved.current) return;

    if (mode === "landing" || mode === "landed") {
      const planet = getPlanet(selectedId);
      if (!planet) return;
      planet.obj.getWorldPosition(tmp.p);
      const r = planet.r;
      tmp.back.copy(saved.current.pos).sub(tmp.p).setY(0).normalize();
      tmp.pos.copy(tmp.p).addScaledVector(tmp.back, r * 2.0).addScaledVector(UP, r * 1.3);
      tmp.at.copy(tmp.p).addScaledVector(tmp.back, -r * 2.6).addScaledVector(UP, r * 1.0);
    } else {
      tmp.pos.copy(saved.current.pos);
      tmp.at.copy(saved.current.target);
    }

    camera.position.lerp(tmp.pos, k);
    look.current.lerp(tmp.at, k);
    camera.lookAt(look.current);

    if (reported.current) return;
    const left = camera.position.distanceTo(tmp.pos);
    // Show the title and details while the camera is still settling in; it
    // keeps easing toward the planet underneath them in "landed" mode.
    if (mode === "landing") {
      if (!landFrom.current) landFrom.current = left;
      if (left < Math.max(0.03, landFrom.current * 0.06)) {
        reported.current = true;
        onLanded();
      }
    }
    // The exponential ease spends over a second on its last few percent, which
    // kept the labels and dock hidden. Hand back once it's nearly home instead.
    if (mode === "leaving" && left < Math.max(0.03, leaveFrom.current * 0.04)) {
      reported.current = true;
      if (controls.current) {
        controls.current.target.copy(look.current);
        settling.current = true;
      }
      onReturned();
    }
  });

  return null;
};

/* ------------------------------ DOM labels ------------------------------ */

/**
 * Projects each planet's position to screen space every frame and moves its
 * DOM label with a transform. Labels are plain DOM (crisp text, no React
 * re-renders per frame).
 */
const LabelProjector = ({ getPlanet, labels, projects }) => {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    for (const p of projects) {
      const el = labels.current.get(p.id);
      const planet = getPlanet(p.id);
      if (!el || !planet) continue;
      planet.obj.getWorldPosition(v);
      v.y += planet.r * (p.planet === "cake" ? 1.9 : 1.45);
      v.project(camera);
      const hidden = v.z > 1;
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
      el.style.opacity = hidden ? "0" : "1";
    }
  });
  return null;
};

/* -------------------------------- scene -------------------------------- */

export const OrbitScene = ({
  projects,
  mode,
  selectedId,
  hoveredId,
  isDark,
  reduce,
  onHover,
  onSelect,
  onLanded,
  onReturned,
}) => {
  const controls = useRef(null);
  const planets = useRef(new Map());
  const labels = useRef(new Map());
  const pausedRef = useRef(false);
  pausedRef.current = mode !== "orbit" || hoveredId !== null;

  const register = useCallback((id, obj, r) => {
    planets.current.set(id, { obj, r });
    return () => planets.current.delete(id);
  }, []);
  const getPlanet = useCallback((id) => {
    const p = planets.current.get(id);
    return p ? { obj: p.obj, r: p.r * p.obj.scale.x } : null;
  }, []);

  useEffect(() => {
    document.body.style.cursor = hoveredId && mode === "orbit" ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hoveredId, mode]);

  const bg = isDark ? "#090D2B" : "#A9D4F5";
  const narrow = typeof window !== "undefined" && window.innerWidth / window.innerHeight < 0.8;

  return (
    <>
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.75]}
      camera={{ position: [0, 10, 18], fov: 42, near: 0.1, far: 300 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onPointerMissed={() => onHover(null)}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 30, 70]} />
      <ambientLight intensity={isDark ? 0.28 : 0.9} />
      <hemisphereLight args={[isDark ? "#6B7CFF" : "#ffffff", isDark ? "#140A2E" : "#7FB4E0", isDark ? 0.35 : 0.6]} />
      {isDark && <Stars radius={90} depth={50} count={4000} factor={3.5} saturation={0} fade speed={reduce ? 0 : 0.6} />}

      <Sun isDark={isDark} reduce={reduce} />
      {projects.map((p, i) => (
        <OrbitPath
          key={p.id}
          radius={ORBITS[i % ORBITS.length].radius}
          isDark={isDark}
          highlight={hoveredId === p.id}
        />
      ))}
      {projects.map((p, i) => (
        <OrbitingPlanet
          key={p.id}
          project={p}
          orbit={ORBITS[i % ORBITS.length]}
          register={register}
          pausedRef={pausedRef}
          reduce={reduce}
          hovered={hoveredId === p.id && mode === "orbit"}
          onHover={(id) => mode === "orbit" && onHover(id)}
          onSelect={onSelect}
          boost={narrow ? 1.45 : 1}
        />
      ))}

      <OrbitControls
        ref={controls}
        makeDefault
        enabled={mode === "orbit"}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.55}
        minPolarAngle={0.55}
        maxPolarAngle={1.32}
        autoRotate={!reduce && mode === "orbit" && hoveredId === null}
        autoRotateSpeed={0.35}
      />
      <LabelProjector getPlanet={getPlanet} labels={labels} projects={projects} />
      <CameraRig
        mode={mode}
        selectedId={selectedId}
        getPlanet={getPlanet}
        controls={controls}
        onLanded={onLanded}
        onReturned={onReturned}
        reduce={reduce}
      />

      <EffectComposer>
        <Bloom mipmapBlur intensity={isDark ? 0.85 : 0.5} luminanceThreshold={1} luminanceSmoothing={0.25} />
        <Vignette eskil={false} offset={0.25} darkness={isDark ? 0.4 : 0.15} />
      </EffectComposer>
    </Canvas>

    {/* planet names, positioned by LabelProjector */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-300"
      style={{ opacity: mode === "orbit" ? 1 : 0 }}
    >
      {projects.map((p) => (
        <div
          key={p.id}
          ref={(el) => {
            if (el) labels.current.set(p.id, el);
            else labels.current.delete(p.id);
          }}
          className="absolute left-0 top-0 select-none whitespace-nowrap text-center will-change-transform"
          style={{ opacity: 0 }}
        >
          <div
            className={
              "font-display text-[13px] font-semibold text-foreground transition-transform duration-200 drop-shadow-[0_1px_8px_rgb(0_0_0/0.45)] " +
              (hoveredId === p.id ? "scale-110" : "")
            }
          >
            {p.title}
          </div>
          {(p.featured || p.badge) && (
            <span
              className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold text-[hsl(231_63%_8%)]"
              style={{ background: p.accent }}
            >
              {p.featured ? "Newest" : p.badge}
            </span>
          )}
        </div>
      ))}
    </div>
    </>
  );
};

export default OrbitScene;
