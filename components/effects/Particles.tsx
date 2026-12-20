"use client";

import { useEffect, useRef } from "react";
import type { EffectMode } from "@/lib/occasions";

type Shape = "dot" | "rect" | "heart" | "star";

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vr: number;
  color: string;
  alpha: number;
  life: number;
  max: number;
  shape: Shape;
  phase: number;
  gravity: number;
  drag: number;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Props {
  mode: EffectMode;
  colors: string[];
  /** colors for celebration bursts; defaults to `colors` */
  burstColors?: string[];
  /** increment to fire a celebration burst */
  burst?: number;
  /** 0..1 multiplier for ambient particle count */
  density?: number;
  className?: string;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.78, x, y + s);
  ctx.bezierCurveTo(x, y + s * 0.78, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
  ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
  ctx.fill();
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function draw(ctx: CanvasRenderingContext2D, p: P) {
  ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
  ctx.fillStyle = p.color;
  switch (p.shape) {
    case "dot":
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "rect":
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.phase));
      ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
      ctx.restore();
      break;
    case "heart":
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      heart(ctx, 0, -p.r / 2, p.r);
      ctx.restore();
      break;
    case "star":
      star(ctx, p.x, p.y, p.r);
      break;
  }
}

export function Particles({ mode, colors, burstColors, burst = 0, density = 1, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fireRef = useRef<(() => void) | null>(null);
  const colorKey = colors.join(",");
  const burstKey = (burstColors ?? colors).join(",");

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const palette = colorKey.split(",");
    const burstPalette = burstKey.split(",");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = reduce ? 0.25 : 1;

    let w = 0;
    let h = 0;
    const ambient: P[] = [];
    const sparks: P[] = [];
    const rockets: Rocket[] = [];
    let nextRocket = 0.6;
    let t = 0;

    const base = (over: Partial<P>): P => ({
      x: 0, y: 0, vx: 0, vy: 0, r: 2, rot: 0, vr: 0, color: pick(palette), alpha: 1,
      life: 0, max: Infinity, shape: "dot", phase: rand(0, Math.PI * 2), gravity: 0, drag: 0, ...over,
    });

    function spawnAmbient(anywhere: boolean): P {
      switch (mode) {
        case "snow": {
          const r = rand(0.8, 3.4);
          return base({ x: rand(0, w), y: anywhere ? rand(0, h) : -8, vy: rand(14, 30) * (0.6 + r / 3), r, alpha: rand(0.45, 0.95) });
        }
        case "hearts": {
          const r = rand(7, 16);
          return base({ x: rand(0, w), y: anywhere ? rand(0, h) : h + 20, vy: -rand(16, 34), r, shape: "heart", alpha: rand(0.35, 0.8), rot: rand(-0.4, 0.4) });
        }
        case "sparkles":
          return base({ x: rand(0, w), y: anywhere ? rand(0, h) : h + 8, vy: -rand(3, 9), r: rand(2, 5.5), shape: "star" });
        case "confetti": {
          const r = rand(3, 6);
          return base({ x: rand(0, w), y: anywhere ? rand(0, h) : -10, vy: rand(18, 42), vx: rand(-8, 8), r, shape: Math.random() < 0.7 ? "rect" : "dot", rot: rand(0, Math.PI), vr: rand(-2, 2), alpha: 0.85 });
        }
        case "fireworks":
          return base({ x: rand(0, w), y: rand(0, h * 0.7), r: rand(0.6, 1.5), color: "#ffffff", alpha: 0.6 });
      }
    }

    function seed() {
      ambient.length = 0;
      const area = w * h;
      const counts: Record<EffectMode, number> = {
        snow: Math.min(170, area / 6500),
        hearts: Math.min(22, area / 30000),
        sparkles: Math.min(46, area / 14000),
        confetti: Math.min(34, area / 18000),
        fireworks: Math.min(50, area / 12000),
      };
      const n = Math.round(counts[mode] * density * (reduce ? 0.4 : 1));
      for (let i = 0; i < n; i++) ambient.push(spawnAmbient(true));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas!.clientWidth;
      h = canvas!.clientHeight;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function explode(x: number, y: number, count: number, cols: string[], power = 1) {
      for (let i = 0; i < count; i++) {
        const a = rand(0, Math.PI * 2);
        const s = rand(40, 230) * power;
        sparks.push(base({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(1.2, 2.4), color: pick(cols), gravity: 90, drag: 1.4, max: rand(1, 1.7) }));
      }
    }

    function celebrate() {
      const n = reduce ? 30 : 150;
      const cx = w / 2;
      const cy = h * 0.46;
      for (let i = 0; i < n; i++) {
        const a = rand(-Math.PI * 0.95, -Math.PI * 0.05);
        const s = rand(260, 820) * (reduce ? 0.4 : 1);
        const shape: Shape =
          mode === "hearts" && Math.random() < 0.5 ? "heart" : mode === "sparkles" && Math.random() < 0.4 ? "star" : Math.random() < 0.75 ? "rect" : "dot";
        sparks.push(
          base({
            x: cx + rand(-30, 30), y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
            r: shape === "heart" ? rand(8, 14) : rand(3.5, 6.5), shape, color: pick(burstPalette),
            rot: rand(0, Math.PI), vr: rand(-8, 8), gravity: 760, drag: 1.9, max: rand(2.2, 3.4),
          }),
        );
      }
      if (mode === "fireworks" && !reduce) {
        explode(w * 0.25, h * 0.25, 70, burstPalette, 1.2);
        setTimeout(() => explode(w * 0.75, h * 0.2, 70, burstPalette, 1.2), 250);
        setTimeout(() => explode(w * 0.5, h * 0.12, 90, burstPalette, 1.4), 520);
      }
    }
    fireRef.current = celebrate;

    function step(dt: number) {
      t += dt;
      ctx!.clearRect(0, 0, w, h);
      const sdt = dt * speed;

      for (let i = 0; i < ambient.length; i++) {
        const p = ambient[i];
        switch (mode) {
          case "snow":
            p.y += p.vy * sdt;
            p.x += Math.sin(t * 0.7 + p.phase) * 14 * sdt;
            if (p.y > h + 10) ambient[i] = spawnAmbient(false);
            break;
          case "hearts":
            p.y += p.vy * sdt;
            p.x += Math.sin(t * 0.9 + p.phase) * 16 * sdt;
            p.alpha = Math.min(0.8, Math.max(0, p.y / h) * 1.4);
            if (p.y < -24) ambient[i] = spawnAmbient(false);
            break;
          case "sparkles":
            p.y += p.vy * sdt;
            p.alpha = 0.1 + 0.9 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 + p.phase * 3), 3);
            if (p.y < -10) ambient[i] = spawnAmbient(false);
            break;
          case "confetti":
            p.y += p.vy * sdt;
            p.x += (p.vx + Math.sin(t + p.phase) * 10) * sdt;
            p.rot += p.vr * sdt;
            p.phase += 3 * sdt;
            if (p.y > h + 12) ambient[i] = spawnAmbient(false);
            break;
          case "fireworks":
            p.alpha = 0.2 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.5 + p.phase * 4));
            break;
        }
        draw(ctx!, p);
      }

      if (mode === "fireworks" && !reduce) {
        nextRocket -= dt;
        if (nextRocket <= 0) {
          rockets.push({ x: rand(w * 0.15, w * 0.85), y: h + 6, vy: -rand(h * 0.9, h * 1.2), targetY: rand(h * 0.12, h * 0.42), color: pick(palette) });
          nextRocket = rand(0.9, 2.1);
        }
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.y += r.vy * dt;
          ctx!.globalAlpha = 0.9;
          ctx!.fillStyle = r.color;
          ctx!.fillRect(r.x - 1, r.y, 2, 9);
          if (r.y <= r.targetY) {
            explode(r.x, r.y, 46 + Math.floor(Math.random() * 24), [r.color, pick(palette), "#ffffff"]);
            rockets.splice(i, 1);
          }
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += dt;
        const k = Math.exp(-p.drag * dt);
        p.vx *= k;
        p.vy = p.vy * k + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.phase += 6 * dt;
        const remaining = 1 - p.life / p.max;
        p.alpha = Math.min(1, remaining * 2.2);
        if (remaining <= 0 || p.y > h + 40) {
          sparks.splice(i, 1);
          continue;
        }
        draw(ctx!, p);
      }
      ctx!.globalAlpha = 1;
    }

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    raf = requestAnimationFrame(frame);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      fireRef.current = null;
    };
  }, [mode, colorKey, burstKey, density]);

  useEffect(() => {
    if (burst > 0) fireRef.current?.();
  }, [burst]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className ?? "pointer-events-none fixed inset-0 h-full w-full"}
    />
  );
}
