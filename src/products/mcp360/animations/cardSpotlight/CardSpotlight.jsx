import { useMotionValue, motion, useMotionTemplate, useAnimationFrame } from 'motion/react';
import React, { useRef } from 'react';
import { CanvasRevealEffect } from './CanvasRevealEffect.jsx';
import { cn } from '@lib/utils';

export const CardSpotlight = ({
  children,
  radius = 350,
  color = '#262626',
  className,
  ...props
}) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const cardRef = useRef(null);
  const t = useRef(0);

  // Lissajous path — spotlight drifts in a figure-8 pattern automatically
  useAnimationFrame((_, delta) => {
    t.current += delta * 0.0004;
    const el = cardRef.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const cx = width  / 2 + Math.sin(t.current * 1.3) * width  * 0.38;
    const cy = height / 2 + Math.sin(t.current * 0.9) * height * 0.34;
    mouseX.set(cx);
    mouseY.set(cy);
  });

  return (
    <div
      ref={cardRef}
      className={cn(
        'p-10 rounded-md relative border border-neutral-800 bg-black dark:border-neutral-800',
        className
      )}
      {...props}
    >
      <motion.div
        className="pointer-events-none absolute z-0 -inset-px rounded-md"
        style={{
          backgroundColor: color,
          maskImage: useMotionTemplate`
            radial-gradient(
              ${radius}px circle at ${mouseX}px ${mouseY}px,
              white,
              transparent 80%
            )
          `,
        }}
      >
        <CanvasRevealEffect
          animationSpeed={5}
          containerClassName="bg-transparent absolute inset-0 pointer-events-none"
          colors={[
            [59, 130, 246],
            [139, 92, 246],
          ]}
          dotSize={3}
        />
      </motion.div>
      {children}
    </div>
  );
};
