import { useEffect, useMemo, useState } from "react";

function clamp(n: number, min = 0, max = 100) {
  return Math.min(Math.max(n, min), max);
}

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)] as const;
}

function formatHsl(h: number, s: number, l: number) {
  // Tailwind expects CSS var values without hsl(), like: "220 90% 50%"
  return `${Math.round(h)} ${clamp(s)}% ${clamp(l)}%`;
}

function shiftHue(h: number, delta: number) {
  const x = (h + delta) % 360;
  return x < 0 ? x + 360 : x;
}

export default function usePaletteFromImage(imageSrc: string) {
  const [vars, setVars] = useState<React.CSSProperties>({});

  useEffect(() => {
    if (!imageSrc) return;

    const img = new Image();
    img.crossOrigin = "anonymous"; // safe for local/static assets
    img.src = imageSrc;

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;

        const target = 64;
        const ratio = img.width / img.height;
        canvas.width = target;
        canvas.height = Math.max(1, Math.round(target / (ratio || 1)));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);

        // Simple dominant color via quantized histogram
        const buckets = new Map<number, number>();
        for (let i = 0; i < data.length; i += 4 * 4) { // stride for speed
          const a = data[i + 3];
          if (a < 128) continue; // skip transparent
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const rq = r >> 4; // 0-15
          const gq = g >> 4;
          const bq = b >> 4;
          const key = (rq << 8) | (gq << 4) | bq;
          buckets.set(key, (buckets.get(key) || 0) + 1);
        }

        let bestKey = 0, bestCount = -1;
        for (const [k, c] of buckets) {
          if (c > bestCount) { bestKey = k; bestCount = c; }
        }

        // Convert bucket back to approx RGB
        const rq = (bestKey >> 8) & 0xF;
        const gq = (bestKey >> 4) & 0xF;
        const bq = bestKey & 0xF;
        const r = rq * 16 + 8;
        const g = gq * 16 + 8;
        const b = bq * 16 + 8;

        const [h, s, l] = rgbToHsl(r, g, b);

        // Build palette (light theme)
        const primaryH = h;
        const primaryS = Math.max(50, s); // ensure decent saturation
        const primaryL = clamp(l < 45 ? 45 : l); // avoid too dark for light theme

        const primaryHoverL = clamp(primaryL - 8, 20, 80);
        const accentH = shiftHue(primaryH, 28);
        const accentS = clamp(primaryS - 5, 30, 95);
        const accentL = clamp(primaryL + 5, 25, 85);

        const primaryFg = primaryL < 55 ? "0 0% 98%" : "224 71% 4%"; // white vs near-black from shadcn palette
        const accentFg = accentL < 55 ? "0 0% 98%" : "224 71% 4%";

        const newVars: React.CSSProperties = {
          // Core brand tokens
          ["--primary" as any]: formatHsl(primaryH, primaryS, primaryL),
          ["--primary-hover" as any]: formatHsl(primaryH, primaryS, primaryHoverL),
          ["--primary-foreground" as any]: primaryFg,

          ["--accent" as any]: formatHsl(accentH, accentS, accentL),
          ["--accent-foreground" as any]: accentFg,
        };

        setVars(newVars);
      } catch (e) {
        // fail silently if canvas blocked
        console.warn("Palette extraction failed", e);
      }
    };
  }, [imageSrc]);

  // memo to keep stable reference after set
  return useMemo(() => vars, [vars]);
}
