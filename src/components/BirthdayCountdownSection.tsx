import React, { useEffect, useRef, useState } from 'react';

const BASE_BIRTHDAY_YEAR = 2026;
const BASE_ANNIVERSARY = 4; // 2026-11-27 is 4th anniversary
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const FIFTEEN_DAYS_MS = 15 * 24 * 60 * 60 * 1000;

const CELEBRATION_COLORS = [
  '#f7a4ca',
  '#8fd8ff',
  '#fff0a3',
  '#c6a0ff',
  '#a5f0d0',
  '#ffb6a2',
];

const ROSE_PETAL_COLORS = [
  '#e11d48', // rich crimson rose
  '#f43f5e', // vibrant rose red
  '#fb7185', // soft rose pink
  '#fda4af', // blush petal
  '#be123c', // deep ruby rose
];

const toBanglaDigits = (value: number | string): string =>
  String(value).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

interface BirthdayState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isBirthdayPeriod: boolean;
  isFullDesign: boolean;
  showOffer: boolean;
  anniversaryNumber: number;
}

const getBirthdayTimestamp = (year: number): number =>
  new Date(`${year}-11-27T00:00:00+06:00`).getTime();

const computeBirthdayState = (): BirthdayState => {
  const now = Date.now();

  // Determine active cycle year in Dhaka (+06:00) calendar
  const approxDhakaYear = new Date(now + 6 * 3600000).getUTCFullYear();
  let cycleYear = Math.max(BASE_BIRTHDAY_YEAR, approxDhakaYear);

  // If 15 days after this year's birthday has already passed, roll over to next year's countdown
  while (now >= getBirthdayTimestamp(cycleYear) + FIFTEEN_DAYS_MS) {
    cycleYear += 1;
  }

  const targetDate = getBirthdayTimestamp(cycleYear);
  const offerEndDate = targetDate + FIFTEEN_DAYS_MS;
  const sevenDaysBefore = targetDate - SEVEN_DAYS_MS;
  const anniversaryNumber = Math.max(
    BASE_ANNIVERSARY,
    BASE_ANNIVERSARY + (cycleYear - BASE_BIRTHDAY_YEAR)
  );

  // Within 7 days before birthday through 15 days after birthday => Full Celebration Design + Offer
  const isFullDesign = now >= sevenDaysBefore && now < offerEndDate;
  const showOffer = isFullDesign;
  const diff = targetDate - now;

  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isBirthdayPeriod: true,
      isFullDesign,
      showOffer,
      anniversaryNumber,
    };
  }

  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
    isBirthdayPeriod: false,
    isFullDesign,
    showOffer,
    anniversaryNumber,
  };
};

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface RosePetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  flip: number;
  vFlip: number;
  swayPhase: number;
  color: string;
  alpha: number;
}

export const BirthdayCountdownSection: React.FC = () => {
  const [state, setState] = useState<BirthdayState>(computeBirthdayState);
  const [isCakeVisible, setIsCakeVisible] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const cakeStageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const petalsCanvasRef = useRef<HTMLCanvasElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLDivElement>(null);

  // Countdown tick every second
  useEffect(() => {
    setState(computeBirthdayState());
    const interval = window.setInterval(() => {
      setState(computeBirthdayState());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Trigger cake drop-in animation when customer scrolls down to this section
  useEffect(() => {
    if (!state.isFullDesign) {
      setIsCakeVisible(false);
      return;
    }
    const el = sectionRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsCakeVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsCakeVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [state.isFullDesign]);

  // Balloons overlay (Full Celebration Design only — no falling paper confetti)
  useEffect(() => {
    const container = particlesRef.current;
    if (!container) return;

    if (!state.isFullDesign) {
      container.replaceChildren();
      return;
    }

    const timeouts: number[] = [];

    const spawnBalloon = () => {
      const el = document.createElement('div');
      const color =
        CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)];
      const duration = 9 + Math.random() * 8;

      el.className = 'tctt-bday-balloon';
      el.style.background = color;
      el.style.color = color;
      el.style.left = `${Math.random() * 94}%`;
      el.style.animationDuration = `${duration}s`;

      container.appendChild(el);
      const removeId = window.setTimeout(() => el.remove(), duration * 1000);
      timeouts.push(removeId);
    };

    for (let i = 0; i < 7; i += 1) {
      timeouts.push(window.setTimeout(spawnBalloon, i * 400));
    }
    const balloonInterval = window.setInterval(spawnBalloon, 1100);

    return () => {
      window.clearInterval(balloonInterval);
      timeouts.forEach((id) => window.clearTimeout(id));
      container.replaceChildren();
    };
  }, [state.isFullDesign]);

  // Abundant Rapid-Salvo Fireworks Canvas Animation (2-3 bursts together, one after another)
  useEffect(() => {
    const canvas = canvasRef.current;
    const scene = sceneRef.current;
    if (!canvas || !scene) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!state.isFullDesign) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let width = scene.clientWidth || 600;
    let height = scene.clientHeight || 600;
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    let animFrameId = 0;
    const timers: number[] = [];

    const resize = () => {
      const rect = scene.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      width = rect.width || 600;
      height = rect.height || 600;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(scene);
    }

    const launchAt = (zone: 'left' | 'mid' | 'right') => {
      const startX =
        zone === 'left'
          ? 24 + Math.random() * Math.max(40, width * 0.22)
          : zone === 'right'
            ? width - 24 - Math.random() * Math.max(40, width * 0.22)
            : width * 0.35 + Math.random() * Math.max(40, width * 0.3);

      const vx =
        zone === 'left'
          ? 0.4 + Math.random() * 1.1
          : zone === 'right'
            ? -(0.4 + Math.random() * 1.1)
            : (Math.random() - 0.5) * 1.2;

      rockets.push({
        x: startX,
        y: Math.max(40, height - 4),
        vx,
        vy: -(4.2 + Math.random() * 2.1),
        targetY: 42 + Math.random() * (height * 0.38),
        color:
          CELEBRATION_COLORS[
            Math.floor(Math.random() * CELEBRATION_COLORS.length)
          ],
      });
    };

    const burst = (x: number, y: number, color: string) => {
      const count = 46;
      const secondaryColor =
        CELEBRATION_COLORS[
          Math.floor(Math.random() * CELEBRATION_COLORS.length)
        ];
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
        const isOuter = i % 3 !== 0;
        const speed = isOuter
          ? 1.7 + Math.random() * 2.7
          : 0.7 + Math.random() * 1.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 48 + Math.random() * 24,
          color: isOuter ? color : secondaryColor,
        });
      }
    };

    const animateFireworks = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY) {
          burst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.036;
        s.vx *= 0.984;
        s.vy *= 0.984;
        s.life -= 1;

        ctx.globalAlpha = Math.max(0, s.life / 65);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.1, 0, Math.PI * 2);
        ctx.fill();

        if (s.life <= 0) {
          sparks.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;
      animFrameId = window.requestAnimationFrame(animateFireworks);
    };

    animFrameId = window.requestAnimationFrame(animateFireworks);

    let salvoToggle = 0;
    const launchSalvo = () => {
      const count = salvoToggle % 2 === 0 ? 3 : 2;
      salvoToggle += 1;

      const zones: Array<'left' | 'mid' | 'right'> =
        count === 3
          ? ['left', 'mid', 'right']
          : Math.random() > 0.5
            ? ['left', 'right']
            : ['left', 'mid'];

      zones.forEach((zone, idx) => {
        if (idx === 0) {
          launchAt(zone);
        } else {
          timers.push(
            window.setTimeout(() => launchAt(zone), idx * 140 + Math.random() * 120)
          );
        }
      });
    };

    launchSalvo();
    const launchInterval = window.setInterval(launchSalvo, 1150);

    return () => {
      window.cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', resize);
      if (resizeObserver) resizeObserver.disconnect();
      window.clearInterval(launchInterval);
      timers.forEach((id) => window.clearTimeout(id));
      rockets = [];
      sparks = [];
    };
  }, [state.isFullDesign]);

  // Airplane Flying Left -> Center (Above Cake) -> Dropping Rose Petals -> Exiting Right
  useEffect(() => {
    const pCanvas = petalsCanvasRef.current;
    const scene = sceneRef.current;
    const planeEl = planeRef.current;
    if (!pCanvas || !scene || !planeEl) return;
    const ctx = pCanvas.getContext('2d');
    if (!ctx) return;

    if (!state.isFullDesign) {
      ctx.clearRect(0, 0, pCanvas.width, pCanvas.height);
      planeEl.style.opacity = '0';
      return;
    }

    let width = scene.clientWidth || 600;
    let height = scene.clientHeight || 600;
    let petals: RosePetal[] = [];
    let animId = 0;

    const resize = () => {
      const rect = scene.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      width = rect.width || 600;
      height = rect.height || 600;

      pCanvas.width = width * dpr;
      pCanvas.height = height * dpr;
      pCanvas.style.width = `${width}px`;
      pCanvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(scene);
    }

    const FLIGHT_MS = 6400; // left -> right flight duration
    const CYCLE_MS = 9500; // total loop interval
    let startTime = performance.now() - 800; // start first flight promptly
    let lastDropAt = 0;

    const spawnPetals = (originX: number, originY: number, count: number) => {
      for (let i = 0; i < count; i += 1) {
        petals.push({
          x: originX + (Math.random() - 0.5) * 34,
          y: originY + Math.random() * 8,
          vx: (Math.random() - 0.5) * 1.4,
          vy: 1.05 + Math.random() * 1.25,
          size: 5 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.07,
          flip: Math.random() * Math.PI * 2,
          vFlip: 0.05 + Math.random() * 0.06,
          swayPhase: Math.random() * Math.PI * 2,
          color:
            ROSE_PETAL_COLORS[
              Math.floor(Math.random() * ROSE_PETAL_COLORS.length)
            ],
          alpha: 0.95,
        });
      }
    };

    const drawPetal = (p: RosePetal) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const tilt = 0.45 + 0.55 * Math.abs(Math.cos(p.flip));
      ctx.scale(1, tilt);
      ctx.globalAlpha = p.alpha;

      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.95, -s * 0.85, s * 1.05, s * 0.45, 0, s);
      ctx.bezierCurveTo(-s * 1.05, s * 0.45, -s * 0.95, -s * 0.85, 0, -s);
      ctx.closePath();

      ctx.fillStyle = p.color;
      ctx.fill();

      // Delicate inner highlight vein
      ctx.strokeStyle = 'rgba(255, 228, 236, 0.35)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.65);
      ctx.quadraticCurveTo(s * 0.15, 0, 0, s * 0.65);
      ctx.stroke();

      ctx.restore();
    };

    const animate = (now: number) => {
      const elapsed = (now - startTime) % CYCLE_MS;
      const sceneRect = scene.getBoundingClientRect();
      const cakeRect = cakeStageRef.current?.getBoundingClientRect();

      const cakeCenterX = cakeRect
        ? cakeRect.left - sceneRect.left + cakeRect.width / 2
        : width / 2;
      const cakeTopY = cakeRect
        ? cakeRect.top - sceneRect.top
        : Math.max(85, height * 0.25);
      const cakeBottomY = cakeRect
        ? cakeRect.bottom - sceneRect.top + 35
        : height * 0.65;

      // Plane flies horizontally right above the cake & candle
      const baseFlightY = Math.max(76, cakeTopY - 14);

      if (elapsed <= FLIGHT_MS) {
        const t = elapsed / FLIGHT_MS;
        const startX = -110;
        const endX = width + 110;
        const planeX = startX + (endX - startX) * t;
        const bobY = Math.sin(t * Math.PI * 2) * 4.5;
        const pitch = Math.cos(t * Math.PI * 2) * 3.5;
        const planeY = baseFlightY + bobY;

        planeEl.style.opacity = '1';
        planeEl.style.transform = `translate3d(${planeX - 82}px, ${planeY - 16}px, 0) rotate(${pitch}deg)`;

        // Drop rose petals directly over the cake zone
        const overCakeZone = Math.abs(planeX - cakeCenterX) <= 95;
        if (overCakeZone && now - lastDropAt >= 50) {
          spawnPetals(planeX, planeY + 10, 3);
          lastDropAt = now;
        }
      } else {
        planeEl.style.opacity = '0';
      }

      // Draw & update fluttering rose petals
      ctx.clearRect(0, 0, width, height);
      for (let i = petals.length - 1; i >= 0; i -= 1) {
        const p = petals[i];
        p.swayPhase += 0.045;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
        p.y += p.vy;
        p.vx *= 0.99;
        p.rot += p.vRot;
        p.flip += p.vFlip;

        if (p.y > cakeBottomY) {
          p.alpha -= 0.018;
        }

        if (p.alpha <= 0.02 || p.y > height + 20) {
          petals.splice(i, 1);
          continue;
        }

        drawPetal(p);
      }

      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      if (resizeObserver) resizeObserver.disconnect();
      petals = [];
      planeEl.style.opacity = '0';
    };
  }, [state.isFullDesign]);

  const padBangla = (val: number) => toBanglaDigits(String(val).padStart(2, '0'));

  return (
    <section
      ref={sectionRef}
      id="birthday-countdown"
      className="tctt-bday-font relative z-10 w-full bg-[#171421] text-white py-5 sm:py-7 px-3 border-t border-white/15 no-print"
    >
      <div
        className={`tctt-bday-outer ${
          state.isFullDesign ? '' : 'tctt-bday-outer-compact'
        }`}
      >
        <div
          ref={sceneRef}
          className={`tctt-bday-scene ${
            state.isFullDesign ? '' : 'tctt-bday-scene-compact'
          } ${isCakeVisible ? 'tctt-bday-active' : ''}`}
        >
          {/* Fireworks Canvas */}
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 w-full h-full z-1"
            aria-hidden="true"
          />

          {/* Balloons & Confetti Particle Layer */}
          <div
            ref={particlesRef}
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          />

          {/* Rose Petals Falling Canvas (Above Cake) */}
          <canvas
            ref={petalsCanvasRef}
            className="pointer-events-none absolute inset-0 w-full h-full z-6"
            aria-hidden="true"
          />

          {/* Flying Airplane (Left -> Above Cake -> Right) */}
          <div
            ref={planeRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-7 opacity-0 will-change-transform"
          >
            <div className="relative flex items-center">
              {/* Soft glowing exhaust trail behind airplane */}
              <div className="w-14 h-1.5 -mr-2 rounded-full bg-linear-to-r from-transparent via-rose-300/45 to-white/80 blur-[1px]" />
              <svg
                width="68"
                height="32"
                viewBox="0 0 68 32"
                fill="none"
                className="drop-shadow-[0_3px_8px_rgba(255,140,185,0.45)]"
              >
                {/* Tail Fin */}
                <path
                  d="M10 16 L4 4 L14 6 L20 15 Z"
                  fill="#ff4d8d"
                />
                {/* Rear Stabilizer */}
                <path
                  d="M12 18 L5 23 L13 22 Z"
                  fill="#ffd1e6"
                />
                {/* Far Wing */}
                <path
                  d="M32 14 L24 4 L31 4 L42 14 Z"
                  fill="#c9d7f8"
                />
                {/* Main Airplane Body */}
                <path
                  d="M10 15 Q26 11 52 13 Q64 14 66 17 Q64 21 50 21 L14 20 Q9 19 10 15 Z"
                  fill="#ffffff"
                />
                {/* Toto Pink Accent Stripe */}
                <path
                  d="M14 17.5 L56 17.2 L54 18.8 L14 18.8 Z"
                  fill="#f43f5e"
                />
                {/* Cockpit Window */}
                <path
                  d="M54 14.3 Q60 14.6 62.5 16.4 L54 16.4 Z"
                  fill="#38eaff"
                />
                {/* Passenger Windows */}
                <circle cx="24" cy="15.8" r="1.1" fill="#334155" />
                <circle cx="29" cy="15.8" r="1.1" fill="#334155" />
                <circle cx="34" cy="15.8" r="1.1" fill="#334155" />
                <circle cx="39" cy="15.8" r="1.1" fill="#334155" />
                <circle cx="44" cy="15.8" r="1.1" fill="#334155" />
                <circle cx="49" cy="15.8" r="1.1" fill="#334155" />
                {/* Near Wing */}
                <path
                  d="M28 19 L19 29 L28 29 L40 19 Z"
                  fill="#e2e8f0"
                />
                {/* Wing Rose Accent */}
                <path
                  d="M21 27 L27 27 L29 24 L23 24 Z"
                  fill="#fb7185"
                />
              </svg>
            </div>
          </div>

          {state.isFullDesign && (
            <>
              {/* Heading */}
              <header
                className={`tctt-bday-heading relative z-4 text-center px-2 ${
                  isCakeVisible ? 'tctt-bday-heading-anim' : ''
                }`}
              >
                <h1 className="font-bold">
                  {state.isBirthdayPeriod
                    ? '🎂 শুভ জন্মদিন 🎂'
                    : '🎉 শুভ জন্মদিন 🎉'}
                </h1>
                <p className="font-semibold text-[#f3dcff] text-sm sm:text-base mt-1">
                  টোটো কোম্পানি ট্যুর এন্ড ট্রাভেলস
                </p>
                {!state.isBirthdayPeriod && (
                  <p className="text-xs text-[#c9c1d7] mt-1">
                    একটি বিশেষ দিনের অপেক্ষায়...
                  </p>
                )}
              </header>

              {/* Animated 3-Tier Birthday Cake SVG */}
              <div ref={cakeStageRef} className="tctt-bday-cake-stage">
                <svg
                  className="tctt-bday-cake-svg"
                  viewBox="0 -28 250 242"
                  role="img"
                  aria-label="জন্মদিনের কেক"
                >
                  <defs>
                    <linearGradient id="tcttPinkCake" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#ff5b9c" />
                      <stop offset="1" stopColor="#d92770" />
                    </linearGradient>

                    <linearGradient id="tcttPinkTop" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#ff76ad" />
                      <stop offset="1" stopColor="#e6387c" />
                    </linearGradient>
                  </defs>

                  <ellipse
                    className="tctt-bday-plate"
                    cx="125"
                    cy="202"
                    rx="111"
                    ry="7"
                    fill="#eee6f2"
                  />

                  {/* Bottom Cake Tier */}
                  <g className="tctt-bday-tier tctt-bday-tier-bottom">
                    <rect
                      x="23"
                      y="130"
                      width="204"
                      height="67"
                      rx="8"
                      fill="url(#tcttPinkCake)"
                    />
                    <path
                      d="M23 143 Q40 158 57 143 Q74 158 91 143 Q108 158 125 143 Q142 158 159 143 Q176 158 193 143 Q210 158 227 143"
                      fill="none"
                      stroke="#fff7f4"
                      strokeWidth="4"
                    />
                    <path
                      className="tctt-bday-icing-drip"
                      d="M30 145 L30 158 Q30 169 42 169 Q54 169 54 158 L54 147 M91 146 L91 162 Q91 174 103 174 Q115 174 115 162 L115 147 M158 146 L158 160 Q158 172 170 172 Q182 172 182 160 L182 146 M210 145 L210 158"
                    />
                  </g>

                  {/* Middle Cake Tier */}
                  <g className="tctt-bday-tier tctt-bday-tier-middle">
                    <rect
                      x="48"
                      y="82"
                      width="154"
                      height="53"
                      rx="8"
                      fill="url(#tcttPinkCake)"
                    />
                    <path
                      d="M48 94 Q62 107 76 94 Q90 107 104 94 Q118 107 132 94 Q146 107 160 94 Q174 107 188 94 Q195 100 202 94"
                      fill="none"
                      stroke="#fff7f4"
                      strokeWidth="4"
                    />
                    <path
                      className="tctt-bday-icing-drip"
                      d="M57 96 L57 108 Q57 118 68 118 Q79 118 79 108 L79 96 M112 96 L112 109 Q112 119 123 119 Q134 119 134 109 L134 96 M168 96 L168 108 Q168 118 179 118 Q190 118 190 108 L190 96"
                    />
                  </g>

                  {/* Top Cake Tier */}
                  <g className="tctt-bday-tier tctt-bday-tier-top">
                    <rect
                      x="75"
                      y="43"
                      width="100"
                      height="43"
                      rx="8"
                      fill="url(#tcttPinkTop)"
                    />
                    <path
                      d="M75 54 Q87 66 99 54 Q111 66 123 54 Q135 66 147 54 Q159 66 171 54"
                      fill="none"
                      stroke="#fff7f4"
                      strokeWidth="4"
                    />
                    <path
                      className="tctt-bday-icing-drip"
                      d="M84 55 L84 65 Q84 74 94 74 Q104 74 104 65 L104 55 M123 55 L123 65 Q123 74 133 74 Q143 74 143 65 L143 55 M157 55 L157 64 Q157 72 166 72"
                    />
                  </g>

                  {/* Anniversary Candle */}
                  <g className="tctt-bday-candle-four">
                    <text
                      x="125"
                      y="34"
                      textAnchor="middle"
                      fontFamily="Georgia, serif"
                      fontSize="61"
                      fontWeight="bold"
                      fill="#ffbf36"
                      stroke="#f2a51e"
                      strokeWidth="1"
                    >
                      {state.anniversaryNumber}
                    </text>

                    <path
                      d="M125 -17 C113 -4 120 4 125 5 C133 2 136 -10 125 -17Z"
                      fill="#fff1a2"
                    >
                      <animate
                        attributeName="opacity"
                        values="1;.65;1"
                        dur="0.45s"
                        repeatCount="indefinite"
                      />
                    </path>

                    <path
                      d="M125 -10 C121 -4 124 0 126 0 C130 -3 129 -7 125 -10Z"
                      fill="#ffb34d"
                    />
                  </g>
                </svg>
              </div>

              {/* Birthday Wish */}
              <div className="tctt-bday-wish">
                <h2 className="font-bold">Happy Birthday!</h2>
              </div>
            </>
          )}

          {/* Countdown & Special Offer */}
          <div
            className={`w-full text-center relative z-4 ${
              state.isFullDesign ? 'mt-4' : 'my-1'
            }`}
          >
            {state.showOffer && (
              <div className="tctt-bday-offer">
                শুভ জন্মদিন উপলক্ষে টোটো কোম্পানি ট্যুর এন্ড ট্রাভেলস-এর পক্ষ থেকে থাকছে বিশেষ অফার
              </div>
            )}

            <div className="text-[16px] text-[#f1d9ff] mb-1 font-semibold">
              জন্মদিনের কাউন্টডাউন
            </div>

            <div className="text-[13px] text-[#d7c6e9] mb-[13px]">
              {state.isBirthdayPeriod ? (
                <span>শুভ জন্মদিন!</span>
              ) : (
                <>
                  আর মাত্র{' '}
                  <strong className="text-[22px] text-[#f7c7e8] mx-[3px] font-bold">
                    {toBanglaDigits(state.days)}
                  </strong>{' '}
                  দিন বাকি
                </>
              )}
            </div>

            <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5 w-[min(530px,90%)] mx-auto">
              <div className="tctt-bday-timebox">
                <b className="tctt-bday-num">{padBangla(state.days)}</b>
                <label className="text-[10px] sm:text-[11px] text-[#c4b5d6]">
                  দিন
                </label>
              </div>

              <div className="tctt-bday-timebox">
                <b className="tctt-bday-num">{padBangla(state.hours)}</b>
                <label className="text-[10px] sm:text-[11px] text-[#c4b5d6]">
                  ঘণ্টা
                </label>
              </div>

              <div className="tctt-bday-timebox">
                <b className="tctt-bday-num">{padBangla(state.minutes)}</b>
                <label className="text-[10px] sm:text-[11px] text-[#c4b5d6]">
                  মিনিট
                </label>
              </div>

              <div className="tctt-bday-timebox">
                <b className="tctt-bday-num">{padBangla(state.seconds)}</b>
                <label className="text-[10px] sm:text-[11px] text-[#c4b5d6]">
                  সেকেন্ড
                </label>
              </div>
            </div>
          </div>

          {state.isFullDesign && (
            <p className="mt-4 text-[11px] text-[#aaa0b9] text-center relative z-4">
              ✨ A Beautiful Journey, A Special Day ✨
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
