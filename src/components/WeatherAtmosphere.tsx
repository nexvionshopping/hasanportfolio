import React, { useEffect, useRef, useState } from 'react';
import { Snowflake, CloudRain, Sun, CloudLightning, EyeOff } from 'lucide-react';

export type WeatherMode = 'winter' | 'rain' | 'sunny' | 'storm' | 'off';

interface WeatherAtmosphereProps {
  active?: boolean;
}

function getSeasonFallback(): WeatherMode {
  const m = new Date().getMonth(); // 0=Jan ... 11=Dec
  if (m === 11 || m === 0 || m === 1) return 'winter'; // Dec–Feb
  if (m >= 5 && m <= 8) return 'rain'; // Jun–Sep monsoon
  return 'sunny';
}

function mapWmoCode(code: number, tempC: number): WeatherMode {
  if (code >= 95) return 'storm';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86) || tempC <= 20) return 'winter';
  const month = new Date().getMonth();
  if (month === 11 || month === 0 || month === 1) return 'winter';
  return 'sunny';
}

export const WeatherAtmosphere: React.FC<WeatherAtmosphereProps> = ({ active = true }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<WeatherMode>(() => getSeasonFallback());
  const [temp, setTemp] = useState<number | null>(null);
  const [frozen, setFrozen] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const idleTimerRef = useRef<number | null>(null);

  // Fetch live weather for Sylhet, Bangladesh via free Open-Meteo API (no API key needed)
  useEffect(() => {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=24.8949&longitude=91.8687&current=weather_code,temperature_2m')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const cur = data?.current;
        if (!cur) return;
        if (typeof cur.temperature_2m === 'number') setTemp(Math.round(cur.temperature_2m));
        if (typeof cur.weather_code === 'number') {
          setMode(mapWmoCode(cur.weather_code, cur.temperature_2m ?? 22));
        }
      })
      .catch(() => {
        // Keep season fallback (Winter in Dec–Feb)
      });
  }, []);

  // Canvas weather particle engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mode === 'off') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const count = mode === 'storm' ? 110 : mode === 'rain' ? 75 : mode === 'winter' ? 68 : 28;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: mode === 'winter' ? Math.random() * 2.8 + 1.1 : mode === 'sunny' ? Math.random() * 2.4 + 0.8 : Math.random() * 14 + 10,
      vx: mode === 'winter' ? (Math.random() - 0.5) * 0.7 : mode === 'rain' ? -1.4 : mode === 'storm' ? -3.4 : (Math.random() - 0.5) * 0.3,
      vy: mode === 'winter' ? Math.random() * 1.1 + 0.45 : mode === 'rain' ? Math.random() * 5 + 6.5 : mode === 'storm' ? Math.random() * 7 + 11 : -Math.random() * 0.25 - 0.08,
      a: Math.random() * 0.55 + 0.28,
    }));

    let flash = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (mode === 'storm' && Math.random() < 0.004) flash = 0.24;
      if (flash > 0.005) {
        ctx.fillStyle = `rgba(210, 235, 255, ${flash})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        flash *= 0.86;
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
        if (p.y < -25 && mode === 'sunny') { p.y = canvas.height + 15; p.x = Math.random() * canvas.width; }
        if (p.x < -20) p.x = canvas.width + 15;
        if (p.x > canvas.width + 20) p.x = -15;

        if (mode === 'winter') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(226, 244, 255, ${p.a})`;
          ctx.shadowColor = 'rgba(186, 230, 253, 0.85)';
          ctx.shadowBlur = 6;
          ctx.fill();
          ctx.shadowBlur = 0;
        } else if (mode === 'sunny') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253, 224, 71, ${p.a * 0.45})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.8, p.y + p.r);
          ctx.strokeStyle = `rgba(186, 230, 253, ${mode === 'storm' ? p.a * 0.72 : p.a * 0.5})`;
          ctx.lineWidth = mode === 'storm' ? 1.4 : 1.1;
          ctx.stroke();
        }
      }

      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [mode]);

  // Winter 2.8s idle scroll -> Ice Freeze Screen (click anywhere to melt!)
  useEffect(() => {
    if (!active || mode !== 'winter') {
      setFrozen(false);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      return;
    }

    const scheduleFreeze = () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        setFrozen(true);
      }, 2800);
    };

    const onScroll = () => {
      if (frozen) setFrozen(false);
      scheduleFreeze();
    };

    scheduleFreeze();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener('scroll', onScroll);
    };
  }, [active, mode, frozen]);

  const meltIce = () => {
    setFrozen(false);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      if (mode === 'winter') setFrozen(true);
    }, 6500);
  };

  const icons = {
    winter: Snowflake,
    rain: CloudRain,
    sunny: Sun,
    storm: CloudLightning,
    off: EyeOff,
  };
  const ActiveIcon = icons[mode];

  return (
    <>
      {/* Particle Canvas */}
      {mode !== 'off' && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 z-[45]"
          aria-hidden="true"
        />
      )}

      {/* Winter Idle Ice-Freeze Screen Overlay */}
      <div
        onClick={meltIce}
        className={`fixed inset-0 z-[88] flex items-center justify-center transition-all duration-700 cursor-pointer ${
          frozen && mode === 'winter'
            ? 'opacity-100 visible backdrop-blur-[7px]'
            : 'opacity-0 invisible pointer-events-none'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(186,230,253,0.06) 28%, rgba(186,230,253,0.34) 76%, rgba(224,242,254,0.58) 100%)',
          boxShadow: 'inset 0 0 110px rgba(224,242,254,0.75), inset 0 0 28px rgba(255,255,255,0.65)',
        }}
        role="button"
        tabIndex={0}
        aria-label="Screen frozen — click to melt ice"
      >
        {/* Frost corner crystals */}
        <div className="pointer-events-none absolute top-0 left-0 w-44 h-44 bg-gradient-to-br from-sky-100/50 via-sky-200/15 to-transparent rounded-br-full blur-md" />
        <div className="pointer-events-none absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-sky-100/50 via-sky-200/15 to-transparent rounded-bl-full blur-md" />
        <div className="pointer-events-none absolute bottom-0 left-0 w-44 h-44 bg-gradient-to-tr from-sky-100/50 via-sky-200/15 to-transparent rounded-tr-full blur-md" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-44 h-44 bg-gradient-to-tl from-sky-100/50 via-sky-200/15 to-transparent rounded-tl-full blur-md" />

        <div className="px-6 py-3.5 rounded-full bg-[#070B19]/75 border border-sky-200/55 backdrop-blur-xl shadow-[0_12px_40px_rgba(14,165,233,0.35)] flex items-center gap-2.5 text-sky-100 animate-pulse">
          <Snowflake size={18} className="text-sky-300" />
          <span className="text-xs sm:text-sm font-semibold tracking-wide">
            Winter Frost • Click anywhere to melt the ice
          </span>
        </div>
      </div>

      {/* Compact Bottom-Left Weather Indicator & Mode Switcher */}
      <div className="fixed bottom-5 left-5 z-[90]">
        {showPicker && (
          <div className="mb-2 p-1.5 rounded-2xl bg-[#070B19]/92 border border-white/15 backdrop-blur-xl shadow-2xl flex flex-col gap-1 min-w-[130px]">
            {(['winter', 'rain', 'sunny', 'storm', 'off'] as WeatherMode[]).map((m) => {
              const Ico = icons[m];
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setFrozen(false);
                    setShowPicker(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-semibold capitalize transition ${
                    mode === m ? 'bg-sky-500/25 text-sky-200 border border-sky-300/35' : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <Ico size={13} /> {m}
                </button>
              );
            })}
          </div>
        )}
        <button
          type="button"
          onClick={() => setShowPicker((v) => !v)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#070B19]/78 border border-white/15 backdrop-blur-xl text-[11px] font-semibold text-zinc-100 hover:border-sky-300/60 shadow-xl transition"
          title="Live Weather Mode (Click to switch)"
        >
          <ActiveIcon size={13} className={mode === 'winter' ? 'text-sky-300' : mode === 'sunny' ? 'text-amber-300' : 'text-sky-400'} />
          <span className="capitalize">{mode}</span>
          {temp !== null && <span className="text-zinc-400">{temp}°C</span>}
        </button>
      </div>
    </>
  );
};
