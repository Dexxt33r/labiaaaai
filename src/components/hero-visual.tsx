"use client";
import dynamic from "next/dynamic";

const HeroScene = dynamic(() => import("./hero-scene"), {
  ssr: false,
  loading: () => (
    <div className="scene-fallback" aria-hidden="true">
      <div className="orbit orbit-a" />
      <div className="orbit orbit-b" />
      <div className="core-glow" />
      <div className="core-shape" />
    </div>
  ),
});

export default function HeroVisual() {
  return (
    <div className="hero-visual-frame">
      <HeroScene />
    </div>
  );
}
