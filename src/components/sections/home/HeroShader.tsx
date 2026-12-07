"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useThree } from "@react-three/fiber";
import { ShaderGradient, ShaderGradientCanvas } from "@shadergradient/react";
import { THEME_EVENT } from "@/components/ui/ThemeToggle";

/*
 * The hero's background as a live ShaderGradient (a trial): a slow plane of
 * light whose three colours come from the theme (--shader-1..3), so the
 * light and dark versions are the same motion in different colours.
 */

type Colours = [string, string, string];
const FALLBACK: Colours = ["#6b1fb1", "#1a0b2e", "#c9a3ff"];

function read(): string {
  const cs = getComputedStyle(document.documentElement);
  return [1, 2, 3].map((i) => cs.getPropertyValue(`--shader-${i}`).trim()).join(" ");
}
function subscribe(cb: () => void) {
  window.addEventListener(THEME_EVENT, cb);
  return () => window.removeEventListener(THEME_EVENT, cb);
}
const still = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isLight = () => document.documentElement.dataset.theme === "light";

/*
 * Two scenes: "plane", a slow plane of light across the hero, and
 * "interstella" (ShaderGradient's preset of that name), a sphere of light seen
 * from inside it. Same colours either way.
 */
const SCENES = {
  plane: {
    type: "plane",
    uSpeed: 0.12,
    uStrength: 2.2,
    uDensity: 1.1,
    uFrequency: 5.5,
    uAmplitude: 1,
    positionX: 0,
    positionY: 0,
    positionZ: 0,
    rotationX: 0,
    rotationY: 10,
    rotationZ: 50,
    cAzimuthAngle: 180,
    cPolarAngle: 90,
    cDistance: 2.4,
    cameraZoom: 1,
    reflection: 0.1,
    brightness: { dark: 1.2, light: 1.3 },
  },
  interstella: {
    type: "sphere",
    uSpeed: 0.2,
    uStrength: 0.3,
    uDensity: 0.8,
    uFrequency: 5.5,
    uAmplitude: 3.2,
    positionX: -0.1,
    positionY: 0,
    positionZ: 0,
    rotationX: 0,
    rotationY: 130,
    rotationZ: 70,
    cAzimuthAngle: 270,
    cPolarAngle: 180,
    cDistance: 0.5,
    cameraZoom: 15.1,
    reflection: 0.4,
    // Lit by the plain 3D light (the preset's photo lighting loads from another site): more of it.
    brightness: { dark: 1.5, light: 1.5 },
  },
} as const;

export type ShaderScene = keyof typeof SCENES;

/**
 * Stops the render loop while the hero is off screen and restarts it on
 * return. The canvas itself stays mounted (see below), so this is what keeps
 * it from drawing a full-screen shader the whole time the page is read.
 */
function Pause({ paused }: { paused: boolean }) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    setFrameloop(paused ? "never" : "always");
  }, [paused, setFrameloop]);
  return null;
}

export default function HeroShader({
  className,
  scene = "plane",
}: {
  className?: string;
  scene?: ShaderScene;
}) {
  const key = useSyncExternalStore(subscribe, read, () => "");
  // Daylight drifts a little faster: pale colours hide motion that dark shows.
  const light = useSyncExternalStore(subscribe, isLight, () => false);
  const box = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // Wakes a little before the hero is back in view, so it is already moving.
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), {
      rootMargin: "300px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [key]);
  if (!key) return null;
  const { brightness, ...base } = SCENES[scene];
  const parts = key.split(" ");
  const [c1, c2, c3] = (parts.length === 3 && parts.every(Boolean) ? parts : FALLBACK) as Colours;

  return (
    // lazyLoad off: by default the canvas is torn down whenever the hero scrolls
    // out of view and rebuilt on return, and the rebuilt one comes back grey.
    // Instead it stays mounted and Pause stops its render loop off screen.
    <div ref={box} className={className}>
      <ShaderGradientCanvas pointerEvents="none" pixelDensity={1} fov={45} lazyLoad={false}>
        <Pause paused={!onScreen} />
        <ShaderGradient
          control="props"
          {...base}
          uSpeed={light ? base.uSpeed * 1.5 : base.uSpeed}
          animate={still() ? "off" : "on"}
          uTime={0}
          color1={c1}
          color2={c2}
          color3={c3}
          lightType="3d"
          brightness={light ? brightness.light : brightness.dark}
          grain={light ? "off" : "on"}
        />
      </ShaderGradientCanvas>
    </div>
  );
}
