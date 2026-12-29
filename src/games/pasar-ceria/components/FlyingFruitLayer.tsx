import React, { useEffect, useRef } from 'react';
import { animate, motion, useReducedMotion, type AnimationPlaybackControls } from 'motion/react';
import { FruitArt } from '../art/art';
import type { FruitType } from '../logic/types';
import styles from '../styles/pasarCeria.module.css';

export interface FlyingFruitFx {
  id: number;
  type: FruitType;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  size: number;
  onArrive: () => void;
}

export interface SparkleBurstFx {
  id: number;
  x: number;
  y: number;
  particles: Array<{ dx: number; dy: number; color: string }>;
}

export interface FloatingNumFx {
  id: number;
  x: number;
  y: number;
  text: string;
}

const FlyingFruitNode: React.FC<{ fx: FlyingFruitFx; onComplete: (id: number) => void }> = ({
  fx,
  onComplete
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const arrivedRef = useRef(false);
  const onArriveRef = useRef(fx.onArrive);
  const onCompleteRef = useRef(onComplete);
  onArriveRef.current = fx.onArrive;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const finish = () => {
      if (arrivedRef.current) return;
      arrivedRef.current = true;
      onArriveRef.current();
      onCompleteRef.current(fx.id);
    };

    if (reduced) {
      const timer = setTimeout(finish, 80);
      return () => clearTimeout(timer);
    }

    const dx = fx.endX - fx.startX;
    const dy = fx.endY - fx.startY;
    const peakY = Math.min(dy * 0.4 - 78, -62);

    controlsRef.current = animate(
      el,
      {
        x: [0, dx * 0.52, dx],
        y: [0, peakY, dy],
        scale: [1, 0.94, 0.54],
        rotate: [0, -14, 12]
      },
      {
        duration: 0.44,
        ease: [0.22, 0.85, 0.34, 1],
        onComplete: finish
      }
    );

    const safety = setTimeout(finish, 520);

    return () => {
      clearTimeout(safety);
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [fx.endX, fx.endY, fx.id, fx.startX, fx.startY, reduced]);

  return (
    <div
      ref={ref}
      className={styles.flyingFruit}
      style={{
        width: fx.size,
        height: fx.size,
        left: fx.startX - fx.size / 2,
        top: fx.startY - fx.size / 2
      }}
    >
      <FruitArt type={fx.type} />
    </div>
  );
};

interface FlyingFruitLayerProps {
  flyingFruits: readonly FlyingFruitFx[];
  sparkles: readonly SparkleBurstFx[];
  floatingNums: readonly FloatingNumFx[];
  onFlyingDone: (id: number) => void;
}

export const FlyingFruitLayer: React.FC<FlyingFruitLayerProps> = ({
  flyingFruits,
  sparkles,
  floatingNums,
  onFlyingDone
}) => {
  return (
    <div id="fx-layer" className={styles.fxLayer} aria-hidden="true">
      {flyingFruits.map((fx) => (
        <FlyingFruitNode key={fx.id} fx={fx} onComplete={onFlyingDone} />
      ))}

      {sparkles.map((burst) =>
        burst.particles.map((p, idx) => (
          <motion.span
            key={`${burst.id}-${idx}`}
            className={styles.sparkle}
            style={{ left: burst.x, top: burst.y }}
            initial={{ x: '-50%', y: '-50%', scale: 0.4, rotate: 0, opacity: 1 }}
            animate={{
              x: `calc(-50% + ${p.dx.toFixed(1)}px)`,
              y: `calc(-50% + ${p.dy.toFixed(1)}px)`,
              scale: 1.08,
              rotate: 160,
              opacity: 0
            }}
            transition={{ duration: 0.66, ease: 'easeOut' }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
              <path
                d="M12 2l2.6 6.8L21 12l-6.4 3.2L12 22l-2.6-6.8L3 12l6.4-3.2L12 2Z"
                fill={p.color}
                stroke="#4A2C1D"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
          </motion.span>
        ))
      )}

      {floatingNums.map((num) => (
        <motion.div
          key={num.id}
          className={styles.floatingNum}
          style={{ left: num.x, top: num.y }}
          initial={{ x: '-50%', y: '-50%', scale: 0.4, opacity: 0 }}
          animate={{ x: '-50%', y: ['-50%', '-90%', '-155%'], scale: [0.4, 1.22, 1], opacity: [0, 1, 0] }}
          transition={{ duration: 0.88, ease: [0.22, 1, 0.36, 1] }}
        >
          {num.text}
        </motion.div>
      ))}
    </div>
  );
};
