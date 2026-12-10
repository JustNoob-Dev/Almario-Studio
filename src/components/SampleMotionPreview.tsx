import React, { useEffect, useRef } from 'react';
import type { PreviewMotionStyle } from '../data/samples';

interface SampleMotionPreviewProps {
  styleType: PreviewMotionStyle;
  palette: [string, string, string];
  active: boolean;
}

/**
 * Lightweight animated HTML5 Canvas cinematic motion preview so every sample card
 * loops smoothly like a real video reel without relying on brittle external URLs.
 */
export const SampleMotionPreview: React.FC<SampleMotionPreviewProps> = ({
  styleType,
  palette,
  active
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let t = Math.random() * 100;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Base atmospheric gradient
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, palette[0]);
      bg.addColorStop(0.55, `${palette[1]}44`);
      bg.addColorStop(1, '#070709');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (styleType === 'cyberpunk-rain' || styleType === 'noir-detective') {
        // Neon horizon glow + falling rain streaks
        const glow = ctx.createRadialGradient(w * 0.72, h * 0.45, 5, w * 0.72, h * 0.45, w * 0.55);
        glow.addColorStop(0, `${palette[2]}66`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = `${palette[1]}88`;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 36; i++) {
          const x = ((i * 29 + t * 14) % (w + 40)) - 20;
          const y = ((i * 47 + t * 95) % (h + 40)) - 20;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 4, y + 18);
          ctx.stroke();
        }
      } else if (styleType === 'aurora-fjord') {
        // Flowing aurora ribbons
        for (let band = 0; band < 3; band++) {
          ctx.beginPath();
          ctx.moveTo(0, h * 0.5);
          for (let x = 0; x <= w; x += 12) {
            const y =
              h * (0.32 + band * 0.12) +
              Math.sin(x * 0.02 + t * 0.9 + band * 1.4) * 20 +
              Math.cos(x * 0.01 - t * 0.6) * 10;
            ctx.lineTo(x, y);
          }
          ctx.strokeStyle = band === 1 ? `${palette[2]}aa` : `${palette[1]}aa`;
          ctx.lineWidth = 14;
          ctx.stroke();
        }
      } else if (styleType === 'watch-orbit' || styleType === 'macro-droplet') {
        // Expanding concentric optical rings
        const cx = w * 0.5;
        const cy = h * 0.48;
        for (let r = 0; r < 5; r++) {
          const radius = ((t * 22 + r * 26) % 130) + 12;
          const alpha = Math.max(0, 1 - radius / 145);
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `${palette[1]}${Math.floor(alpha * 180)
            .toString(16)
            .padStart(2, '0')}`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else if (styleType === 'fpv-canyon' || styleType === 'city-hyperlapse') {
        // Radial perspective speed lines
        const cx = w * 0.5;
        const cy = h * 0.46;
        for (let i = 0; i < 24; i++) {
          const angle = (i / 24) * Math.PI * 2 + Math.sin(t * 0.3) * 0.1;
          const dist = ((t * 55 + i * 19) % 150) + 15;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist * 0.6);
          ctx.lineTo(
            cx + Math.cos(angle) * (dist + 28),
            cy + Math.sin(angle) * (dist + 28) * 0.6
          );
          ctx.strokeStyle = i % 2 === 0 ? `${palette[1]}aa` : `${palette[2]}aa`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else {
        // Swirling golden embers / crema / sakura petals / wok sparks
        for (let i = 0; i < 28; i++) {
          const px = (Math.sin(i * 1.7 + t * 0.8) * 0.45 + 0.5) * w;
          const py = ((h - ((t * 28 + i * 23) % (h + 20))) + h) % h;
          const size = 2.5 + (i % 4) * 1.4;
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fillStyle = i % 3 === 0 ? `${palette[2]}cc` : `${palette[1]}aa`;
          ctx.fill();
        }
      }

      if (active) {
        t += 0.032;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [styleType, palette, active]);

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={202}
      style={{ width: '100%', height: '100%', display: 'block' }}
      aria-hidden="true"
    />
  );
};
