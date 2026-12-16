"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useThree } from "@react-three/fiber";
import { ShaderGradient, ShaderGradientCanvas } from "@shadergradient/react";
import { THEME_EVENT } from "@/components/ui/ThemeToggle";

/*
 * The home hero's field: ShaderGradient water planes. Flat planes, so the
 * sphere's grey lit edge can't appear. Colours come from theme.css
 * (--hero-field-1..3); only the motion and camera live here.
 */
const SCENES = {
  // "Nighty Night": one slow plum wave rising out of the night, with grain.
  dark: {
    type: "waterPlane", uSpeed: 0.3, uStrength: 1.5, uDensity: 1.5, uFrequency: 0, uAmplitude: 0,
    positionX: 0, positionY: 0, positionZ: 0, rotationX: 50, rotationY: 0, rotationZ: -60,
    cAzimuthAngle: 180, cPolarAngle: 80, cDistance: 2.8, cameraZoom: 9.1,
    reflection: 0.1, brightness: 0.9, grain: "on",
  },
  // "Cotton Candy": soft lilac folds drifting across paper.
  light: {
    type: "waterPlane", uSpeed: 0.3, uStrength: 3, uDensity: 1, uFrequency: 5.5, uAmplitude: 0,
    positionX: 0, positionY: 1.8, positionZ: 0, rotationX: 0, rotationY: 0, rotationZ: -90,
    cAzimuthAngle: 180, cPolarAngle: 120, cDistance: 2.9, cameraZoom: 1,
    reflection: 0.1, brightness: 1.2, grain: "off",
  },
} as const;

/* Stops rendering frames while the hero is off screen or the tab is hidden. */
function Pause({ paused }: { paused: boolean }) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    setFrameloop(paused ? "never" : "always");
  }, [paused, setFrameloop]);
  return null;
}

/* Theme + its field colours as one string, so React re-renders on a theme flip. */
function snapshot() {
  const root = document.documentElement;
  const css = getComputedStyle(root);
  const c = [1, 2, 3].map((i) => css.getPropertyValue(`--hero-field-${i}`).trim());
  return [root.dataset.theme === "light" ? "light" : "dark", ...c].join("|");
}
function subscribe(cb: () => void) {
  window.addEventListener(THEME_EVENT, cb);
  return () => window.removeEventListener(THEME_EVENT, cb);
}

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

export default function HeroShader({ className }: { className?: string }) {
  const snap = useSyncExternalStore(subscribe, snapshot, () => "");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const portrait = useMedia("(max-aspect-ratio: 1/1)");
  const box = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), {
      rootMargin: "300px 0px",
    });
    io.observe(el);
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const [theme, color1, color2, color3] = snap.split("|");
  const ready = Boolean(theme && color1 && color2 && color3);
  const scene = SCENES[theme === "light" ? "light" : "dark"];
  // On tall screens Nighty Night's wave falls out of frame; pull the camera back.
  const zoomFix = portrait && theme !== "light" ? { cameraZoom: 4.5 } : {};

  return (
    <div ref={box} className={className} data-on={ready ? "" : undefined}>
      {ready && (
        <ShaderGradientCanvas key={snap} pointerEvents="none" pixelDensity={1} fov={45} lazyLoad={false}>
          <Pause paused={!onScreen || !visible} />
          <ShaderGradient
            control="props"
            animate={reduced ? "off" : "on"}
            uTime={0.2}
            lightType="3d"
            color1={color1}
            color2={color2}
            color3={color3}
            {...scene}
            {...zoomFix}
          />
        </ShaderGradientCanvas>
      )}
    </div>
  );
}
