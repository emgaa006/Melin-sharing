"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Particles } from "@/components/effects/Particles";
import { GiftBox } from "@/components/experience/GiftBox";
import { OCCASIONS } from "@/lib/occasions";

const p = OCCASIONS.christmas.palette;

export function HeroBackdrop({ burst }: { burst: number }) {
  return (
    <Particles
      mode="snow"
      colors={p.particles}
      burstColors={[p.accent, p.accent2, "#ffffff"]}
      burst={burst}
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

export function HeroGift() {
  const router = useRouter();
  const [burst, setBurst] = useState(0);
  return (
    <>
      <HeroBackdrop burst={burst} />
      <div className="relative">
        <GiftBox
          palette={p}
          to="Maya"
          from="Leo"
          hint="Tap the present to open an example"
          onOpenStart={() => setBurst((b) => b + 1)}
          onOpened={() => router.push("/g/demo?open=1")}
          scale={1.08}
        />
      </div>
    </>
  );
}
