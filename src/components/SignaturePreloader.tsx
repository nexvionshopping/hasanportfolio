import React, { useEffect, useRef, useState } from 'react';

interface SignaturePreloaderProps {
  visible: boolean;
  onComplete: () => void;
}

const STROKES = [
  { w: 3.2, delay: 0.06, dur: 0.54, d: 'M 190 228 C 298 198, 468 168, 614 148 C 482 170, 376 190, 314 206 C 332 152, 348 92, 348 74 C 348 52, 304 52, 240 80 C 142 124, 62 214, 72 288 C 82 356, 178 368, 308 344 C 464 316, 658 268, 804 256 C 876 250, 922 260, 948 276' },
  { w: 3.5, delay: 0.60, dur: 0.14, d: 'M 314 206 C 300 244, 286 286, 274 318 C 268 334, 278 336, 294 318' },
  { w: 3.5, delay: 0.74, dur: 0.14, d: 'M 426 112 C 408 168, 378 248, 360 298 C 354 314, 366 312, 384 292' },
  { w: 3.3, delay: 0.88, dur: 0.14, d: 'M 452 214 C 444 202, 422 204, 404 232 C 386 260, 390 290, 412 288 C 434 286, 452 250, 462 210 C 454 242, 444 276, 456 282 C 468 288, 490 262, 506 230' },
  { w: 3.3, delay: 1.02, dur: 0.14, d: 'M 506 230 C 518 208, 530 194, 534 206 C 536 214, 522 230, 526 244 C 530 260, 536 274, 522 284 C 508 294, 488 288, 490 274 C 492 262, 512 270, 530 264 C 548 258, 562 236, 576 214' },
  { w: 3.3, delay: 1.16, dur: 0.14, d: 'M 612 198 C 604 186, 582 188, 564 216 C 546 244, 550 274, 572 272 C 594 270, 612 234, 620 194 C 612 226, 602 260, 614 266 C 626 272, 644 246, 658 214' },
  { w: 3.3, delay: 1.30, dur: 0.14, d: 'M 658 214 C 662 200, 656 232, 644 262 C 658 228, 680 190, 698 190 C 712 190, 704 222, 696 244 C 690 262, 704 266, 728 252 C 748 240, 766 226, 780 218' },
  { w: 3.0, delay: 1.42, dur: 0.40, d: 'M 702 296 C 644 358, 560 434, 464 476 C 368 518, 266 516, 240 476 C 214 438, 272 384, 408 338 C 536 296, 678 276, 804 274' },
  { w: 1.6, delay: 1.62, dur: 0.26, d: 'M 468 338 C 574 308, 686 292, 784 290' },
];

const EMBERS = [
  { left: '14%', size: 2, dur: 6.2, delay: 0.0 },
  { left: '22%', size: 3, dur: 7.8, delay: 1.1 },
  { left: '31%', size: 2, dur: 5.9, delay: 0.4 },
  { left: '38%', size: 3, dur: 8.2, delay: 1.8 },
  { left: '46%', size: 2, dur: 6.6, delay: 0.7 },
  { left: '54%', size: 4, dur: 7.4, delay: 0.2 },
  { left: '61%', size: 2, dur: 6.0, delay: 1.5 },
  { left: '68%', size: 3, dur: 8.0, delay: 0.9 },
  { left: '76%', size: 2, dur: 6.8, delay: 1.3 },
  { left: '84%', size: 3, dur: 7.2, delay: 0.5 },
];

type Phase = 'drawing' | 'jet' | 'portfolio' | 'exit' | 'done';

export const SignaturePreloader: React.FC<SignaturePreloaderProps> = ({ visible, onComplete }) => {
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const [phase, setPhase] = useState<Phase>('drawing');

  useEffect(() => {
    if (!visible) {
      setPhase('done');
      return;
    }

    setPhase('drawing');
    pathRefs.current.forEach((p, i) => {
      if (!p) return;
      const len = p.getTotalLength();
      p.style.animation = 'none';
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      void p.getBoundingClientRect();
      p.style.animation = `drawStroke ${STROKES[i].dur}s cubic-bezier(0.22, 1, 0.36, 1) ${STROKES[i].delay}s forwards`;
    });

    // 2.15s: morph preloader into Jet Plane and fly off
    const tJet = window.setTimeout(() => setPhase('jet'), 2150);
    // 2.55s: reveal big frosted Glassmorphism "PORTFOLIO" splash
    const tPort = window.setTimeout(() => setPhase('portfolio'), 2550);
    // 4.15s (~1.6s display): smoothly dismiss "PORTFOLIO" splash
    const tExit = window.setTimeout(() => setPhase('exit'), 4150);
    // 4.65s: complete & unblock page
    const tDone = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 4650);

    return () => {
      window.clearTimeout(tJet);
      window.clearTimeout(tPort);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, [visible, onComplete]);

  if (!visible && phase === 'done') return null;

  const showSignatureStage = phase === 'drawing' || phase === 'jet';
  const showPortfolioStage = phase === 'portfolio' || phase === 'exit';

  return (
    <div
      className={`fixed inset-0 z-[9999] overflow-hidden ${
        phase === 'exit' ? 'bg-[#08090D]/0 transition-colors duration-500 pointer-events-none' : 'bg-[#08090D]/65 backdrop-blur-sm'
      }`}
      aria-label="Loading Ahmed Al Hasan Chowdhury portfolio"
    >
      {/* Supersonic Crimson Vapor Trail during Jet launch */}
      {phase === 'jet' && (
        <div
          className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[140vw] h-[10px] rounded-full jet-vapor-trail z-[10002]"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(239,35,60,0.45) 35%, rgba(255,255,255,0.95) 68%, rgba(239,35,60,0.8) 85%, transparent 100%)',
            boxShadow: '0 0 36px rgba(239,35,60,0.85), 0 0 14px rgba(255,255,255,0.75)',
          }}
        />
      )}

      {/* Stage 1: Concept 3 Signature Preloader (morphs into Jet Plane & flies away!) */}
      {showSignatureStage && (
        <div
          className={`fixed inset-0 z-[10001] flex flex-col items-center justify-center bg-[#08090D] overflow-hidden ${
            phase === 'jet' ? 'jet-launch-active' : ''
          }`}
        >
          {/* Crimson Mist Aura */}
          <div className="pointer-events-none absolute inset-[-12%] overflow-hidden">
            <div
              className="absolute left-[18%] top-[26%] w-[56vw] h-[36vw] max-w-[720px] max-h-[460px] rounded-full blur-[78px] opacity-45 mix-blend-screen mist-a"
              style={{ background: 'radial-gradient(ellipse at center, rgba(200,30,50,0.72), rgba(120,12,28,0.28) 48%, transparent 74%)' }}
            />
            <div
              className="absolute right-[16%] top-[32%] w-[48vw] h-[30vw] max-w-[620px] max-h-[380px] rounded-full blur-[78px] opacity-40 mix-blend-screen mist-b"
              style={{ background: 'radial-gradient(ellipse at center, rgba(239,35,60,0.52), rgba(100,10,24,0.22) 52%, transparent 75%)' }}
            />
          </div>

          {/* Floating Crimson Embers */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {EMBERS.map((e, i) => (
              <span
                key={i}
                className="absolute -bottom-2 rounded-full bg-accent2 shadow-[0_0_8px_#EF233C] ember-rise opacity-0"
                style={{
                  left: e.left,
                  width: e.size,
                  height: e.size,
                  animationDuration: `${e.dur}s`,
                  animationDelay: `${e.delay}s`,
                }}
              />
            ))}
          </div>

          {/* Viewfinder Corners */}
          <div className="pointer-events-none absolute top-7 left-7 w-11 h-11 border-t-[1.5px] border-l-[1.5px] border-white/40 rounded-tl-[18px]" />
          <div className="pointer-events-none absolute top-7 right-7 w-11 h-11 border-t-[1.5px] border-r-[1.5px] border-white/40 rounded-tr-[18px]" />
          <div className="pointer-events-none absolute bottom-7 left-7 w-11 h-11 border-b-[1.5px] border-l-[1.5px] border-white/40 rounded-bl-[18px]" />
          <div className="pointer-events-none absolute bottom-7 right-7 w-11 h-11 border-b-[1.5px] border-r-[1.5px] border-white/40 rounded-br-[18px]" />

          {/* Live Animated HASAN Signature SVG */}
          <div className="relative z-10 w-[min(84vw,520px)] aspect-[1000/560]">
            <svg viewBox="0 0 1000 560" fill="none" className="w-full h-full overflow-visible">
              <defs>
                <filter id="hasan-glow" x="-20%" y="-30%" width="140%" height="160%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="2.8" result="b1" />
                  <feColorMatrix in="b1" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.55 0" result="g1" />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="b2" />
                  <feColorMatrix in="b2" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.30 0" result="g2" />
                  <feMerge>
                    <feMergeNode in="g2" />
                    <feMergeNode in="g1" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <g filter="url(#hasan-glow)">
                {STROKES.map((s, idx) => (
                  <path
                    key={idx}
                    ref={(el) => { pathRefs.current[idx] = el; }}
                    d={s.d}
                    strokeWidth={s.w}
                    className="sig-stroke"
                  />
                ))}
              </g>
            </svg>
          </div>

          <div className="absolute bottom-9 z-10 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-bg2/75 backdrop-blur-md border border-white/15 shadow-xl">
            <span className="w-1.5 h-1.5 rounded-full bg-accent2 shadow-[0_0_10px_#EF233C] animate-pulse" />
            <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-white/90">
              Loading Experience
            </span>
          </div>
        </div>
      )}

      {/* Stage 2: Bold Frosted Glassmorphism "PORTFOLIO" Splash (~1.6s) */}
      {showPortfolioStage && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-5">
          {/* Glowing ruby backdrop orbs */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] max-w-[780px] h-[340px] rounded-full bg-accent2/35 blur-[120px]" />
          </div>

          <div
            className={`portfolio-glass-card rounded-[34px] px-5 sm:px-12 py-11 sm:py-14 text-center max-w-5xl w-full ${
              phase === 'exit' ? 'portfolio-splash-exit' : 'portfolio-splash-enter'
            }`}
          >
            {/* Corner glass ticks */}
            <span className="pointer-events-none absolute top-4 left-4 w-5 h-5 border-t border-l border-white/45 rounded-tl-lg" />
            <span className="pointer-events-none absolute top-4 right-4 w-5 h-5 border-t border-r border-white/45 rounded-tr-lg" />
            <span className="pointer-events-none absolute bottom-4 left-4 w-5 h-5 border-b border-l border-white/45 rounded-bl-lg" />
            <span className="pointer-events-none absolute bottom-4 right-4 w-5 h-5 border-b border-r border-white/45 rounded-br-lg" />

            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.42em] text-accent2 mb-4">
              Ahmed Al Hasan Chowdhury
            </p>
            <h1
              className="portfolio-font-unique font-extrabold uppercase tracking-[0.04em] leading-[1.14] py-1 px-1 whitespace-nowrap text-transparent bg-clip-text"
              style={{
                fontSize: 'clamp(1.65rem, 6vw, 4.75rem)',
                backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F4F4F5 52%, rgba(239,35,60,0.88) 100%)',
                filter: 'drop-shadow(0 12px 34px rgba(239,35,60,0.42))',
              }}
            >
              PORTFOLIO
            </h1>
            <div className="mx-auto mt-6 h-[2px] w-28 rounded-full bg-gradient-to-r from-transparent via-accent2 to-transparent" />
            <p className="mt-4 text-[11px] sm:text-xs tracking-[0.26em] uppercase text-white/70">
              Web • UI/UX • 2D &amp; 3D • Motion
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
