import { useEffect, useRef, useState, type CSSProperties } from 'react';

type Flower = {
  id: number;
  x: number;
  y: number;
  size: number;
  rotation: number;
  driftX: number;
  driftY: number;
  duration: number;
  delay: number;
  color: string;
  centerColor: string;
};

const LIGHT_COLORS = ['#032C7D', '#0841C9', '#1D97F1', '#FF8562', '#C4C7F2'];
const LIGHT_CENTER_COLORS = ['#C4C7F2', '#F2C66D', '#FFB38D', '#F5F7FF'];
const DARK_COLORS = ['#6EA8FF', '#9AB8FF', '#C6D3EE', '#4F78BE', '#8A9CC3'];
const DARK_CENTER_COLORS = ['#F3F4F6', '#AEB9D8', '#D6DEF0', '#6EA8FF'];

export default function FlowerTrail() {
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const nextId = useRef(0);
  const lastPosition = useRef({ x: 0, y: 0 });
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;

      const distance = Math.hypot(
        event.clientX - lastPosition.current.x,
        event.clientY - lastPosition.current.y,
      );

      if (distance < 24) return;
      lastPosition.current = { x: event.clientX, y: event.clientY };

      // Cada aparición deja varias flores alrededor del puntero, no solo debajo de él.
      const darkMode = document.documentElement.classList.contains('dark');
      const colors = darkMode ? DARK_COLORS : LIGHT_COLORS;
      const centerColors = darkMode ? DARK_CENTER_COLORS : LIGHT_CENTER_COLORS;
      const newFlowers = Array.from({ length: 5 }, (_, index) => {
        // Cinco ángulos distribuyen las flores alrededor de los 360° del puntero.
        const angle = (index * Math.PI * 2) / 5 + (Math.random() - 0.5) * 0.3;
        const radius = 20 + Math.random() * 11;

        return {
          id: nextId.current++,
          x: event.clientX + Math.cos(angle) * radius,
          y: event.clientY + Math.sin(angle) * radius,
          size: 2.4 + Math.random() * 1.8,
          rotation: Math.random() * 40 - 20,
          driftX: Math.cos(angle) * (7 + Math.random() * 10),
          driftY: Math.sin(angle) * (7 + Math.random() * 10) - 4,
          duration: 900 + Math.random() * 260,
          delay: Math.random() * 55,
          color: colors[Math.floor(Math.random() * colors.length)],
          centerColor: centerColors[Math.floor(Math.random() * centerColors.length)],
        };
      });

      setFlowers((current) => [...current.slice(-20), ...newFlowers]);

      const timer = window.setTimeout(() => {
        const ids = new Set(newFlowers.map((flower) => flower.id));
        setFlowers((current) => current.filter((flower) => !ids.has(flower.id)));
        timers.current = timers.current.filter((item) => item !== timer);
      }, 1350);

      timers.current.push(timer);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return (
    <div className="flower-trail-layer" aria-hidden="true">
      {flowers.map((flower) => {
        const style = {
          '--flower-x': `${flower.x}px`,
          '--flower-y': `${flower.y}px`,
          '--flower-size': `${flower.size}px`,
          '--flower-rotation': `${flower.rotation}deg`,
          '--flower-drift-x': `${flower.driftX}px`,
          '--flower-drift-y': `${flower.driftY}px`,
          '--flower-duration': `${flower.duration}ms`,
          '--flower-delay': `${flower.delay}ms`,
          '--flower-color': flower.color,
          '--flower-center-color': flower.centerColor,
        } as CSSProperties;

        return <span key={flower.id} className="flower-trail-flower" style={style} />;
      })}

      <style>{`
        .flower-trail-layer { position: fixed; inset: 0; z-index: 110; pointer-events: none; overflow: hidden; }
        .flower-trail-flower {
          position: absolute;
          top: var(--flower-y);
          left: var(--flower-x);
          width: var(--flower-size);
          height: var(--flower-size);
          border-radius: 50%;
          background: var(--flower-color);
          opacity: 0;
          transform: translate(-50%, -50%) scale(.15) rotate(var(--flower-rotation));
          will-change: transform, opacity;
          box-shadow: calc(var(--flower-size) * .72) 0 0 var(--flower-color), calc(var(--flower-size) * -.72) 0 0 var(--flower-color), 0 calc(var(--flower-size) * .72) 0 var(--flower-color), 0 calc(var(--flower-size) * -.72) 0 var(--flower-color);
          animation: flower-trail-bloom var(--flower-duration) cubic-bezier(.22, 1, .36, 1) var(--flower-delay) forwards;
        }
        .flower-trail-flower::after { content: ''; position: absolute; top: 50%; left: 50%; width: 26%; height: 26%; border-radius: 50%; background: var(--flower-center-color); transform: translate(-50%, -50%); }
        @keyframes flower-trail-bloom {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(.15) rotate(var(--flower-rotation)); }
          14% { opacity: .86; transform: translate(calc(-50% + var(--flower-drift-x) * .12), calc(-50% + var(--flower-drift-y) * .12)) scale(1.08) rotate(calc(var(--flower-rotation) + 8deg)); }
          32% { opacity: .78; transform: translate(calc(-50% + var(--flower-drift-x) * .3), calc(-50% + var(--flower-drift-y) * .3)) scale(.94) rotate(calc(var(--flower-rotation) + 2deg)); }
          52% { opacity: .42; transform: translate(calc(-50% + var(--flower-drift-x) * .62), calc(-50% + var(--flower-drift-y) * .62)) scale(.62) rotate(calc(var(--flower-rotation) - 7deg)); }
          76% { opacity: .12; transform: translate(calc(-50% + var(--flower-drift-x) * .88), calc(-50% + var(--flower-drift-y) * .88)) scale(.25) rotate(calc(var(--flower-rotation) - 14deg)); }
          100% { opacity: 0; transform: translate(calc(-50% + var(--flower-drift-x)), calc(-50% + var(--flower-drift-y))) scale(.01) rotate(calc(var(--flower-rotation) - 22deg)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .flower-trail-flower {
            opacity: .72;
            transform: translate(-50%, -50%) scale(.85) rotate(var(--flower-rotation));
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
