import { readableOn } from "@/lib/color";
import type { Palette } from "@/lib/occasions";

export function buttonStyles(p: Palette) {
  return {
    primary: { background: p.accent, color: readableOn(p.accent) },
    secondary: { borderColor: `${p.ink}40`, color: p.ink },
  };
}
