import { cn } from '@lib/utils';
import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useAnimationFrame,
} from 'motion/react';

export const DraggableCardBody = ({
  className,
  children,
  phaseX = 0,
  phaseY = 0,
  freqX = 1.0,
  freqY = 0.75,
  amplitude = 42,
  speed = 0.00055,
}) => {
  const x    = useMotionValue(0);
  const y    = useMotionValue(0);
  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);

  const springCfg = { stiffness: 48, damping: 14, mass: 0.6 };
  const rotateX    = useSpring(rxRaw, springCfg);
  const rotateY    = useSpring(ryRaw, springCfg);
  const glareOp    = useSpring(useTransform(x, [-amplitude, 0, amplitude], [0.14, 0, 0.14]), springCfg);
  const opacity    = useSpring(useTransform(y, [-amplitude, 0, amplitude], [0.88, 1, 0.88]), springCfg);

  const t    = useRef(phaseX * 3.7 + phaseY * 1.9); // unique start per card
  const prevX = useRef(0);
  const prevY = useRef(0);

  useAnimationFrame((_, delta) => {
    if (delta > 120) return; // guard against tab-switch jumps
    t.current += delta * speed;

    const nx = amplitude * Math.sin(t.current * freqX + phaseX);
    const ny = amplitude * Math.sin(t.current * freqY + phaseY);

    // tilt toward direction of travel
    const vx = nx - prevX.current;
    const vy = ny - prevY.current;
    ryRaw.set(vx * 3.2);
    rxRaw.set(-vy * 3.2);

    x.set(nx);
    y.set(ny);
    prevX.current = nx;
    prevY.current = ny;
  });

  return (
    <motion.div
      style={{ x, y, rotateX, rotateY, opacity, willChange: 'transform' }}
      className={cn(
        'relative w-72 overflow-hidden rounded-2xl bg-neutral-100 p-5 shadow-2xl [transform-style:preserve-3d] dark:bg-neutral-900',
        className,
      )}
    >
      {children}
      <motion.div
        style={{ opacity: glareOp }}
        className="pointer-events-none absolute inset-0 rounded-2xl bg-white select-none"
      />
    </motion.div>
  );
};

export const DraggableCardContainer = ({ className, children }) => (
  <div className={cn('[perspective:2400px]', className)}>{children}</div>
);
