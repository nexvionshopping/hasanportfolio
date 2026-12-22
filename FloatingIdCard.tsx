import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface FloatingIdCardProps {
  name: string;
  subtitle: string;
  photoSrc: string;
  badgeText?: string;
}

export const FloatingIdCard: React.FC<FloatingIdCardProps> = ({
  name,
  subtitle,
  photoSrc,
  badgeText = 'SYL • BD',
}) => {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 30, my: 20 });

  return (
    <div className="flex flex-col items-center lg:-mt-28 z-10" style={{ perspective: 1200 }}>
      <motion.div
        className="flex flex-col items-center origin-top select-none"
        animate={{ rotate: [6, -4, 6] }}
        transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Crimson Lanyard Strap */}
        <div className="relative w-6 h-28 bg-gradient-to-b from-[#6e0d19] via-accent to-accent2 rounded-b shadow-[0_12px_28px_rgba(200,30,50,0.45)] flex items-center justify-center">
          <span className="text-[8px] font-bold tracking-[0.26em] text-white/75 -rotate-90 whitespace-nowrap">
            HASAN
          </span>
        </div>

        {/* Metallic Clip */}
        <div className="relative z-10 -mt-1.5 w-8 h-6 rounded-md bg-gradient-to-b from-zinc-100 via-zinc-400 to-zinc-600 border border-white/50 shadow-lg" />

        {/* 3D Flippable Badge Stage */}
        <div
          className="relative -mt-2 w-[292px] h-[454px] cursor-pointer"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.rx}deg) rotateY(${(flipped ? 180 : 0) + tilt.ry}deg)`,
            transition: tilt.rx === 0 && tilt.ry === 0 ? 'transform 0.7s cubic-bezier(0.22,1,0.36,1)' : 'transform 0.08s ease-out',
          }}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            setTilt({ rx: (0.5 - py) * 24, ry: (px - 0.5) * 34, mx: px * 100, my: py * 100 });
          }}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0, mx: 30, my: 20 })}
          onClick={() => setFlipped((f) => !f)}
          title="Move to tilt 3D • Click to flip"
        >
          {/* Extruded Rim Thickness */}
          <div
            className="absolute inset-0.5 rounded-[21px] bg-gradient-to-br from-zinc-300 via-zinc-600 to-accent pointer-events-none"
            style={{ transform: 'translateZ(0px)' }}
          />

          {/* FRONT FACE */}
          <div
            className="absolute inset-0 rounded-[22px] text-white p-4 border border-white/35 backdrop-blur-2xl shadow-[0_36px_85px_rgba(0,0,0,0.72),0_0_58px_rgba(200,30,50,0.28),inset_0_1px_0_rgba(255,255,255,0.45)] overflow-hidden"
            style={{ backfaceVisibility: 'hidden', transform: 'translateZ(5px)', transformStyle: 'preserve-3d', background: 'linear-gradient(155deg, rgba(255,255,255,0.20) 0%, rgba(200,30,50,0.14) 52%, rgba(20,22,30,0.52) 100%)' }}
          >
            <div
              className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-70"
              style={{
                background: `radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.55), rgba(239,35,60,0.14) 28%, transparent 62%)`,
              }}
            />
            <div className="w-14 h-2.5 rounded-full bg-bg mx-auto mb-3.5 shadow-inner" />
            <div
              className="w-full aspect-[4/4.35] rounded-2xl overflow-hidden bg-zinc-200 border border-black/10 mb-3.5"
              style={{ transform: 'translateZ(14px)' }}
            >
              <img src={photoSrc} alt={name} className="w-full h-full object-cover object-top" />
            </div>
            <div className="flex items-center justify-between text-[9.5px] font-bold tracking-[0.16em] uppercase text-rose-300 mb-1" style={{ transform: 'translateZ(20px)' }}>
              <span>Creative Creator</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent2" /> ID • 01
              </span>
            </div>
            <p className="font-display text-xl font-bold leading-tight text-white" style={{ transform: 'translateZ(22px)' }}>{name}</p>
            <p className="text-[11.5px] text-white/75 font-medium mt-0.5 mb-3" style={{ transform: 'translateZ(12px)' }}>{subtitle}</p>
            <div className="pt-2.5 border-t border-white/20 flex items-center justify-between gap-2.5" style={{ transform: 'translateZ(10px)' }}>
              <div
                className="h-5 flex-1 opacity-85"
                style={{
                  background:
                    'repeating-linear-gradient(90deg,rgba(255,255,255,0.9) 0px,rgba(255,255,255,0.9) 2px,transparent 2px,transparent 4px,rgba(255,255,255,0.9) 4px,rgba(255,255,255,0.9) 5px,transparent 5px,transparent 8px,rgba(255,255,255,0.9) 8px,rgba(255,255,255,0.9) 11px,transparent 11px,transparent 13px)',
                }}
              />
              <span className="font-mono text-[9px] text-white/75 font-semibold">{badgeText}</span>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            className="absolute inset-0 rounded-[22px] bg-gradient-to-br from-[#161923] via-[#090a0f] to-[#1d0c11] text-white p-4 border border-accent2/40 shadow-[0_36px_85px_rgba(0,0,0,0.82),0_0_54px_rgba(200,30,50,0.28)] flex flex-col justify-between overflow-hidden"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg) translateZ(5px)' }}
          >
            <div>
              <div className="w-14 h-2.5 rounded-full bg-black mx-auto mb-3.5" />
              <div className="h-9 -mx-4 bg-gradient-to-r from-black via-zinc-800 to-black border-y border-white/10 mb-5" />
              <div className="text-center">
                <p className="text-[10px] tracking-[0.24em] uppercase font-bold text-accent2">Official Creator Pass</p>
                <p className="font-display text-2xl font-bold mt-1">HASAN</p>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Creative Web Developer<br />2D &amp; 3D Animation Creator
                </p>
              </div>
              <div className="mt-5 p-3 rounded-2xl bg-white/5 border border-white/10 text-xs">
                <p className="text-[9px] uppercase tracking-[0.16em] text-accent2 font-bold mb-1">Founder • E-Commerce</p>
                <p className="font-semibold">NEXVION SHOPPING</p>
                <p className="text-muted text-[11px]">nexvionshopping.sellshop.bd</p>
              </div>
            </div>
            <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[9px] font-mono text-muted">
              <span>SYLHET, BD</span>
              <span className="text-accent2 font-bold">VERIFIED 2026</span>
            </div>
          </div>
        </div>
      </motion.div>
      <span className="mt-4 text-[10px] uppercase tracking-[0.2em] text-white/45">
        Move to tilt 3D • Click card to flip
      </span>
    </div>
  );
};
