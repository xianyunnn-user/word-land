import { useEffect, useRef } from 'react';

interface WaveLayer {
  y: number;
  amplitude: number;
  frequency: number;
  speed: number;
  color: string;
  offset: number;
}

export default function OceanScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * Math.min(window.devicePixelRatio, 2);
      canvas.height = height * Math.min(window.devicePixelRatio, 2);
      ctx.scale(Math.min(window.devicePixelRatio, 2), Math.min(window.devicePixelRatio, 2));
    };
    resize();
    window.addEventListener('resize', resize);

    // Sky color stops: top to horizon
    const skyColors = ['#0A3D7A', '#1565A8', '#2A8BCF', '#4DAEE8', '#7BC8F0'];
    const horizonY = height * 0.38;

    // Wave layers - back to front
    const waves: WaveLayer[] = [
      {
        y: horizonY - 8,
        amplitude: 4,
        frequency: 0.004,
        speed: 0.3,
        color: 'rgba(30, 100, 160, 0.6)',
        offset: 0,
      },
      {
        y: horizonY + 2,
        amplitude: 6,
        frequency: 0.005,
        speed: 0.4,
        color: 'rgba(25, 120, 180, 0.7)',
        offset: 100,
      },
      {
        y: horizonY + 14,
        amplitude: 8,
        frequency: 0.006,
        speed: 0.5,
        color: 'rgba(20, 140, 200, 0.75)',
        offset: 200,
      },
      {
        y: horizonY + 30,
        amplitude: 10,
        frequency: 0.007,
        speed: 0.6,
        color: 'rgba(18, 155, 215, 0.8)',
        offset: 300,
      },
      {
        y: horizonY + 52,
        amplitude: 12,
        frequency: 0.008,
        speed: 0.7,
        color: 'rgba(15, 165, 225, 0.85)',
        offset: 150,
      },
      {
        y: horizonY + 78,
        amplitude: 14,
        frequency: 0.006,
        speed: 0.5,
        color: 'rgba(12, 175, 235, 0.88)',
        offset: 400,
      },
      {
        y: horizonY + 108,
        amplitude: 16,
        frequency: 0.007,
        speed: 0.6,
        color: 'rgba(10, 185, 240, 0.9)',
        offset: 50,
      },
      {
        y: horizonY + 142,
        amplitude: 12,
        frequency: 0.005,
        speed: 0.45,
        color: 'rgba(8, 190, 245, 0.92)',
        offset: 250,
      },
      {
        y: horizonY + 175,
        amplitude: 10,
        frequency: 0.004,
        speed: 0.35,
        color: 'rgba(6, 195, 248, 0.94)',
        offset: 350,
      },
      {
        y: horizonY + 210,
        amplitude: 8,
        frequency: 0.003,
        speed: 0.25,
        color: 'rgba(4, 200, 250, 0.96)',
        offset: 180,
      },
      {
        y: horizonY + 260,
        amplitude: 6,
        frequency: 0.002,
        speed: 0.2,
        color: 'rgba(3, 205, 252, 0.98)',
        offset: 500,
      },
    ];

    // Sparkle particles on water surface
    const sparkles: { x: number; y: number; size: number; speed: number; life: number; maxLife: number }[] = [];
    const createSparkle = () => {
      const waveIndex = 2 + Math.floor(Math.random() * (waves.length - 2));
      const wave = waves[waveIndex];
      const x = Math.random() * width;
      return {
        x,
        y: wave.y + (Math.random() - 0.5) * 20,
        size: 0.5 + Math.random() * 2,
        speed: 0.2 + Math.random() * 0.5,
        life: 0,
        maxLife: 60 + Math.random() * 120,
      };
    };

    // Initialize sparkles
    for (let i = 0; i < 30; i++) {
      const s = createSparkle();
      s.life = Math.random() * s.maxLife;
      sparkles.push(s);
    }

    // Mouse interaction for wave distortion
    const mouseRef = { x: -1000, y: -1000, active: false };
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.x = e.clientX;
      mouseRef.y = e.clientY;
      mouseRef.active = true;
    };
    const handleMouseLeave = () => {
      mouseRef.active = false;
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    // Click ripple
    const ripples: { x: number; y: number; age: number; maxAge: number }[] = [];
    const handleClick = (e: MouseEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        age: 0,
        maxAge: 80,
      });
    };
    window.addEventListener('click', handleClick);

    const drawWave = (wave: WaveLayer, time: number) => {
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, wave.y);

      for (let x = 0; x <= width; x += 2) {
        let y = wave.y;
        y += Math.sin(x * wave.frequency + time * wave.speed + wave.offset * 0.01) * wave.amplitude;
        y += Math.sin(x * wave.frequency * 1.5 + time * wave.speed * 0.7 + wave.offset * 0.02) * wave.amplitude * 0.5;
        y += Math.sin(x * wave.frequency * 0.5 + time * wave.speed * 1.3) * wave.amplitude * 0.3;

        // Mouse influence
        if (mouseRef.active) {
          const dx = x - mouseRef.x;
          const dy = y - mouseRef.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            const influence = (1 - dist / 150) * 8;
            y += influence * Math.sin(dist * 0.05 + time * 2);
          }
        }

        ctx.lineTo(x, y);
      }

      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = wave.color;
      ctx.fill();
    };

    const drawSky = () => {
      const gradient = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyColors.forEach((color, i) => {
        gradient.addColorStop(i / (skyColors.length - 1), color);
      });
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, horizonY);

      // Soft clouds
      const drawCloud = (cx: number, cy: number, cr: number, opacity: number) => {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.arc(cx + cr * 0.6, cy - cr * 0.15, cr * 0.85, 0, Math.PI * 2);
        ctx.arc(cx + cr * 1.2, cy, cr * 0.7, 0, Math.PI * 2);
        ctx.arc(cx + cr * 0.3, cy + cr * 0.1, cr * 0.6, 0, Math.PI * 2);
        ctx.arc(cx + cr * 0.9, cy + cr * 0.08, cr * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.fill();
      };

      // Drifting clouds
      const cloudTime = timeRef.current * 0.02;
      drawCloud((width * 0.15 + cloudTime * 3) % (width + 200) - 100, horizonY * 0.25, 35, 0.08);
      drawCloud((width * 0.5 + cloudTime * 5) % (width + 200) - 100, horizonY * 0.35, 28, 0.06);
      drawCloud((width * 0.8 + cloudTime * 4) % (width + 200) - 100, horizonY * 0.2, 40, 0.07);
      drawCloud((width * 0.35 + cloudTime * 2.5) % (width + 200) - 100, horizonY * 0.45, 22, 0.05);
    };

    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      timeRef.current += 0.016;
      const time = timeRef.current;

      ctx.clearRect(0, 0, width, height);

      // Sky
      drawSky();

      // Sun glow on horizon
      const sunGlow = ctx.createRadialGradient(width * 0.7, horizonY * 0.6, 0, width * 0.7, horizonY * 0.6, 120);
      sunGlow.addColorStop(0, 'rgba(255, 220, 120, 0.15)');
      sunGlow.addColorStop(0.5, 'rgba(255, 200, 80, 0.05)');
      sunGlow.addColorStop(1, 'rgba(255, 200, 80, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, width, height);

      // Waves back to front
      waves.forEach((wave) => drawWave(wave, time));

      // Sparkles
      sparkles.forEach((s, i) => {
        s.life++;
        s.x += s.speed;
        if (s.life > s.maxLife || s.x > width + 10) {
          sparkles[i] = createSparkle();
          return;
        }

        const alpha = Math.sin((s.life / s.maxLife) * Math.PI) * 0.6;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();

        // Cross sparkle
        ctx.strokeStyle = `rgba(200, 235, 255, ${alpha * 0.5})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(s.x - s.size * 2, s.y);
        ctx.lineTo(s.x + s.size * 2, s.y);
        ctx.moveTo(s.x, s.y - s.size * 2);
        ctx.lineTo(s.x, s.y + s.size * 2);
        ctx.stroke();
      });

      // Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.age++;
        const progress = r.age / r.maxAge;
        const radius = progress * 100;
        const alpha = (1 - progress) * 0.4;

        ctx.beginPath();
        ctx.ellipse(r.x, r.y, radius, radius * 0.3, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(r.x, r.y, radius * 0.6, radius * 0.18, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(200, 240, 255, ${alpha * 0.6})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        if (r.age >= r.maxAge) {
          ripples.splice(i, 1);
        }
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
