import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

/*
 * The star at the centre of the map: a shader surface with moving
 * granulation, sunspots and a darker limb, plus solar prominences (glowing
 * loops of plasma) that rise out of the surface and sink back.
 *
 * Colours above 1 are what the bloom pass picks up. These shaders skip tone
 * mapping on purpose so the HDR values reach the bloom intact.
 */

const R = 1.3;

/* ------------------------------- surface -------------------------------- */

// 3D value noise: sampled on the sphere's own positions, so there's no seam
const NOISE = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
`;

const surfaceVert = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const surfaceFrag = /* glsl */ `
  uniform float uTime;
  uniform float uHeat;
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vView;
  ${NOISE}
  void main() {
    vec3 p = normalize(vPos);
    float t = uTime;
    // large slow convection cells, warped so they churn instead of slide
    vec3 warp = vec3(fbm(p * 2.0 + t * 0.03), fbm(p * 2.0 + 7.1 - t * 0.025), 0.0);
    float cells = fbm(p * 3.2 + warp * 1.6 + vec3(0.0, t * 0.04, 0.0));
    // fine granulation
    float grain = noise(p * 26.0 + t * 0.35);
    // a few dark sunspots that drift slowly
    float spots = smoothstep(0.66, 0.74, fbm(p * 1.7 + vec3(13.0, t * 0.01, 4.0)));

    float heat = clamp(cells * 1.15 + (grain - 0.5) * 0.28, 0.0, 1.0);
    vec3 deep = vec3(1.05, 0.28, 0.04);
    vec3 hot  = vec3(2.5, 1.45, 0.5);
    vec3 col = mix(deep, hot, smoothstep(0.25, 0.85, heat));
    col = mix(col, vec3(0.35, 0.08, 0.01), spots * 0.85);

    // limb darkening: the edge of a star looks dimmer and redder than its face
    float mu = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
    col *= mix(vec3(0.55, 0.38, 0.3), vec3(1.0), pow(mu, 0.5));
    gl_FragColor = vec4(col * uHeat, 1.0);
  }
`;

/* ----------------------------- prominences ------------------------------ */

const arcVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const arcFrag = /* glsl */ `
  uniform float uTime;
  uniform float uLife;
  uniform float uSeed;
  uniform float uDark;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    // plasma streaming up one leg and down the other
    float flow = 0.55 + 0.45 * sin(vUv.x * 30.0 - uTime * 2.4 + uSeed * 6.0);
    float knots = 0.75 + 0.25 * sin(vUv.x * 9.0 + uTime * 0.8 + uSeed * 3.0);
    // soft edges: brightest through the tube's centre as seen from the camera
    float facing = abs(dot(normalize(vNormal), normalize(vView)));
    float body = pow(facing, 0.7);
    // fade the very top so loops look like they thin out
    float top = 1.0 - 0.45 * sin(vUv.x * 3.14159);
    vec3 col = mix(vec3(2.6, 0.75, 0.18), vec3(3.0, 1.6, 0.6), flow * knots);
    float a = body * flow * knots * top * uLife * 1.4;
    // additive glow on the night sky; on the light sky additive would wash
    // out to white, so blend normally there instead
    gl_FragColor = uDark > 0.5 ? vec4(col * a, a) : vec4(col * 0.55, clamp(a, 0.0, 1.0));
  }
`;

// where each loop stands on the surface, how wide/tall it is, and its cycle
const ARCS = [
  { n: [0.6, 0.75, 0.3], spin: 0.4, w: 0.42, h: 0.85, period: 9, phase: 0.0 },
  { n: [-0.8, 0.35, 0.5], spin: 1.6, w: 0.34, h: 0.7, period: 11, phase: 0.35 },
  { n: [0.2, -0.3, 0.95], spin: 2.4, w: 0.48, h: 0.95, period: 13, phase: 0.6 },
  { n: [-0.3, 0.9, -0.4], spin: 0.9, w: 0.36, h: 0.75, period: 10, phase: 0.8 },
  { n: [0.95, 0.05, -0.3], spin: 2.9, w: 0.44, h: 0.9, period: 12, phase: 0.18 },
  { n: [-0.5, -0.6, -0.6], spin: 0.2, w: 0.32, h: 0.65, period: 8, phase: 0.52 },
  { n: [-0.95, -0.1, -0.2], spin: 1.1, w: 0.4, h: 0.8, period: 14, phase: 0.7 },
];

const UP = new THREE.Vector3(0, 1, 0);

const Prominence = ({ arc, index, reduce, isDark }) => {
  const group = useRef(null);
  const { position, quaternion, geometry, material } = useMemo(() => {
    const n = new THREE.Vector3(...arc.n).normalize();
    // stand the loop on the surface (local y = the surface normal), then twist it
    const q = new THREE.Quaternion()
      .setFromUnitVectors(UP, n)
      .multiply(new THREE.Quaternion().setFromAxisAngle(UP, arc.spin));
    const { w, h } = arc;
    const sink = -0.08; // feet start just under the surface
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(-w, sink, 0),
      new THREE.Vector3(-w * 1.25, h * 1.3, w * 0.25),
      new THREE.Vector3(w * 1.25, h * 1.3, -w * 0.25),
      new THREE.Vector3(w, sink, 0)
    );
    return {
      position: n.multiplyScalar(R),
      quaternion: q,
      geometry: new THREE.TubeGeometry(curve, 80, 0.075, 12, false),
      material: new THREE.ShaderMaterial({
        vertexShader: arcVert,
        fragmentShader: arcFrag,
        uniforms: { uTime: { value: 0 }, uLife: { value: 0.8 }, uSeed: { value: index * 1.37 }, uDark: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    };
  }, [arc, index]);

  useEffect(() => {
    material.uniforms.uDark.value = isDark ? 1 : 0;
    material.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    material.needsUpdate = true;
  }, [material, isDark]);

  useFrame((state) => {
    if (reduce) return; // a still loop at full height
    const t = state.clock.elapsedTime;
    material.uniforms.uTime.value = t;
    // each loop rises, holds, and sinks back on its own cycle
    const cycle = (t / arc.period + arc.phase) % 1;
    const life = Math.sin(cycle * Math.PI);
    group.current.scale.set(1, 0.25 + 0.75 * life, 1);
    material.uniforms.uLife.value = THREE.MathUtils.smoothstep(life, 0.05, 0.6);
  });

  return (
    <group ref={group} position={position} quaternion={quaternion}>
      <mesh geometry={geometry} material={material} />
    </group>
  );
};

/* --------------------------------- glow --------------------------------- */

const glowVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const glowFrag = /* glsl */ `
  uniform float uPulse;
  varying vec2 vUv;
  void main() {
    // distance from centre in sun radii (the quad is 5 radii across)
    float d = length(vUv - 0.5) * 5.0;
    float g = pow(max(0.0, 1.0 - (d - 1.0) / (1.5 * uPulse)), 2.6) * step(0.98, d);
    vec3 col = vec3(1.0, 0.42, 0.08) * g * 0.55;
    gl_FragColor = vec4(col, g);
  }
`;

/* --------------------------------- sun ---------------------------------- */

export const Sun = ({ isDark, reduce }) => {
  const corona = useRef(null);
  const body = useRef(null);
  const surface = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: surfaceVert,
        fragmentShader: surfaceFrag,
        uniforms: { uTime: { value: 0 }, uHeat: { value: 1 } },
      }),
    []
  );
  surface.uniforms.uHeat.value = isDark ? 1 : 0.9;
  const glow = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: glowVert,
        fragmentShader: glowFrag,
        uniforms: { uPulse: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame((state, dt) => {
    if (reduce) return;
    const t = state.clock.elapsedTime;
    surface.uniforms.uTime.value = t;
    // slow spin so features move across the face
    body.current.rotation.y += Math.min(dt, 0.05) * 0.04;
    glow.uniforms.uPulse.value = 1 + Math.sin(t * 1.3) * 0.08;
  });

  // keep the glow quad facing the camera (also when motion is reduced)
  useFrame(({ camera }) => {
    corona.current.quaternion.copy(camera.quaternion);
  });

  return (
    <group>
      <group ref={body}>
        <mesh material={surface}>
          <sphereGeometry args={[R, 96, 48]} />
        </mesh>
        {ARCS.map((arc, i) => (
          <Prominence key={i} arc={arc} index={i} reduce={reduce} isDark={isDark} />
        ))}
      </group>
      {/* soft glow around the disc; a camera-facing quad with a radial falloff */}
      <mesh ref={corona} material={glow} renderOrder={-1}>
        <planeGeometry args={[R * 5, R * 5]} />
      </mesh>
      <pointLight intensity={isDark ? 3.2 : 2.2} decay={0} color="#FFE2B0" />
    </group>
  );
};
