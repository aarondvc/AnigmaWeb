import { useCallback, useEffect, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { usePointerParallax } from "@/hooks/usePointerParallax";

/*
 * Stars are split across three depth layers. Each layer moves as one
 * GPU-composited element (transform only), so parallax costs three
 * transforms per frame no matter how many stars there are.
 *   layer 0 = far (small, slow), layer 2 = near (bigger, moves most)
 */
const LAYERS = [
  { pointer: 6, scroll: -40, sizeMin: 0.8, sizeRange: 1.2 },
  { pointer: 14, scroll: -110, sizeMin: 1.2, sizeRange: 1.6 },
  { pointer: 26, scroll: -220, sizeMin: 1.8, sizeRange: 1.8 },
];

const makeStars = () => {
  const count = Math.min(
    220,
    Math.floor((window.innerWidth * window.innerHeight) / 9000)
  );
  return Array.from({ length: count }, (_, i) => {
    // skew towards far layers: most stars are distant
    const r = Math.random();
    const layer = r < 0.55 ? 0 : r < 0.85 ? 1 : 2;
    const L = LAYERS[layer];
    return {
      id: i,
      layer,
      size: L.sizeMin + Math.random() * L.sizeRange,
      x: Math.random() * 100,
      // extra height so scroll parallax never reveals an empty edge
      y: Math.random() * 130 - 10,
      opacity: Math.random() * 0.5 + 0.5,
      animationDuration: Math.random() * 4 + 2,
    };
  });
};

const randomMeteor = (id) => ({
  id,
  spawnId: Math.random(),
  size: Math.random() * 1 + 1,
  x: Math.random() * 100,
  y: Math.random() * 30,
  delay: Math.random() * 15,
  animationDuration: Math.random() * 3 + 3,
});

// Puff shapes are generated with the cloud (not during render), so clouds
// don't change shape every time this component re-renders.
const randomCloud = (id) => ({
  id,
  spawnId: Math.random(),
  top: Math.random() * 80,
  size: 120 + Math.random() * 100,
  duration: 20 + Math.random() * 20,
  puffs: Array.from({ length: 3 }, () => ({
    width: 20 + Math.random() * 40,
    height: 20 + Math.random() * 30,
    left: -10 + Math.random() * 120,
    top: -20 + Math.random() * 60,
  })),
});

const StarLayer = ({ stars, depth, px, py, scrollY }) => {
  const L = LAYERS[depth];
  const x = useTransform(px, (v) => v * -L.pointer);
  const pointerY = useTransform(py, (v) => v * -L.pointer);
  const scrollShift = useTransform(scrollY, [0, 1], [0, L.scroll]);
  const y = useTransform(() => pointerY.get() + scrollShift.get());

  return (
    <motion.div className="absolute inset-0 will-change-transform" style={{ x, y }}>
      {stars.map((star) => (
        <div
          key={star.id}
          className="star animate-pulse-subtle"
          style={{
            width: star.size + "px",
            height: star.size + "px",
            left: star.x + "%",
            top: star.y + "%",
            opacity: star.opacity,
            animationDuration: star.animationDuration + "s",
          }}
        />
      ))}
    </motion.div>
  );
};

export const SkyBackground = () => {
  const [stars, setStars] = useState([]);
  const [meteors, setMeteors] = useState([]);
  const [clouds, setClouds] = useState([]);
  const { x: px, y: py } = usePointerParallax();
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    setStars(makeStars());
    setMeteors(Array.from({ length: 5 }, (_, i) => randomMeteor(i)));
    setClouds(Array.from({ length: 6 }, (_, i) => randomCloud(i)));

    let t;
    const handleResize = () => {
      clearTimeout(t);
      t = setTimeout(() => setStars(makeStars()), 200);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleMeteorEnd = useCallback((id) => {
    setMeteors((prev) => prev.map((m) => (m.id === id ? randomMeteor(id) : m)));
  }, []);

  const handleCloudEnd = useCallback((id) => {
    setClouds((prev) => prev.map((c) => (c.id === id ? randomCloud(id) : c)));
  }, []);

  return (
    <div
      aria-hidden
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
    >
      {/* Nebula light: dark mode only */}
      <div className="nebula-glow -top-40 -left-40 h-[36rem] w-[36rem] bg-nebula dark:opacity-25" />
      <div className="nebula-glow top-1/3 -right-48 h-[30rem] w-[30rem] bg-primary dark:opacity-20" />

      {/* ⭐ Stars, far → near */}
      {LAYERS.map((_, depth) => (
        <StarLayer
          key={depth}
          depth={depth}
          stars={stars.filter((s) => s.layer === depth)}
          px={px}
          py={py}
          scrollY={scrollYProgress}
        />
      ))}

      {/* ☄️ Meteors */}
      {meteors.map((meteor) => (
        <div
          key={meteor.id + "-" + meteor.spawnId}
          className="meteor animate-meteor"
          style={{
            width: meteor.size * 50 + "px",
            height: meteor.size * 2 + "px",
            left: meteor.x + "%",
            top: meteor.y + "%",
            animationDelay: meteor.delay + "s",
            animationDuration: meteor.animationDuration + "s",
            position: "absolute",
          }}
          onAnimationEnd={() => handleMeteorEnd(meteor.id)}
        />
      ))}

      {/* ☁️ Clouds (light mode) */}
      {clouds.map((cloud) => (
        <div
          key={cloud.id + "-" + cloud.spawnId}
          className="cloud"
          style={{
            top: `${cloud.top}%`,
            width: `${cloud.size}px`,
            height: `${cloud.size * 0.6}px`,
            animationDuration: `${cloud.duration}s`,
          }}
          onAnimationEnd={() => handleCloudEnd(cloud.id)}
        >
          {cloud.puffs.map((p, i) => (
            <span
              key={i}
              className="puff"
              style={{
                width: `${p.width}px`,
                height: `${p.height}px`,
                left: `${p.left}%`,
                top: `${p.top}%`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
