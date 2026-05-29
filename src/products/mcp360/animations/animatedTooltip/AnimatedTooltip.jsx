import React, { useState, useRef, useEffect } from 'react';
import {
  motion,
  useTransform,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useAnimationFrame,
} from 'motion/react';

// Per-avatar floating animation — each gets its own phase so they bob independently
function FloatingAvatar({ item, isActive, onMouseEnter, onMouseLeave, onMouseMove, index }) {
  const y = useMotionValue(0);
  const smoothY = useSpring(y, { stiffness: 40, damping: 10 });
  const t = useRef(index * 1.1); // stagger start phase

  useAnimationFrame((_, delta) => {
    if (delta > 100) return;
    t.current += delta * 0.0014;
    y.set(Math.sin(t.current) * 6);
  });

  return (
    <motion.img
      style={{ y: smoothY }}
      onMouseMove={onMouseMove}
      height={100}
      width={100}
      src={item.image}
      alt={item.name}
      animate={{ scale: isActive ? 1.12 : 1, zIndex: isActive ? 30 : 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="relative !m-0 h-14 w-14 rounded-full border-2 border-white object-cover object-top !p-0 cursor-pointer"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    />
  );
}

export const AnimatedTooltip = ({ items, autoPlay = true, interval = 1600 }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [autoIndex, setAutoIndex]       = useState(0);
  const isManual = useRef(false);
  const timerRef = useRef(null);

  const springConfig = { stiffness: 100, damping: 15 };
  const x = useMotionValue(0);
  const rotate     = useSpring(useTransform(x, [-100, 100], [-45, 45]),  springConfig);
  const translateX = useSpring(useTransform(x, [-100, 100], [-50, 50]),  springConfig);

  // Auto-cycle through avatars
  useEffect(() => {
    if (!autoPlay) return;
    timerRef.current = setInterval(() => {
      if (!isManual.current) {
        setAutoIndex((i) => (i + 1) % items.length);
      }
    }, interval);
    return () => clearInterval(timerRef.current);
  }, [autoPlay, interval, items.length]);

  const activeId = isManual.current ? hoveredIndex : items[autoIndex]?.id;

  const handleMouseEnter = (id) => {
    isManual.current = true;
    setHoveredIndex(id);
  };

  const handleMouseLeave = () => {
    isManual.current = false;
    setHoveredIndex(null);
  };

  const handleMouseMove = (event) => {
    const halfWidth = event.target.offsetWidth / 2;
    x.set(event.nativeEvent.offsetX - halfWidth);
  };

  return (
    <>
      {items.map((item, idx) => (
        <div className="relative -mr-4" key={item.name}>
          <AnimatePresence>
            {activeId === item.id && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.6 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 10 } }}
                exit={{ opacity: 0, y: 20, scale: 0.6 }}
                style={{ translateX, rotate, whiteSpace: 'nowrap' }}
                className="absolute -top-16 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center justify-center rounded-md bg-black px-4 py-2 text-xs shadow-xl pointer-events-none"
              >
                <div className="absolute inset-x-10 -bottom-px z-30 h-px w-[20%] bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
                <div className="absolute -bottom-px left-10 z-30 h-px w-[40%] bg-gradient-to-r from-transparent via-sky-500 to-transparent" />
                <div className="relative z-30 text-base font-bold text-white">{item.name}</div>
                <div className="text-xs text-white">{item.designation}</div>
              </motion.div>
            )}
          </AnimatePresence>
          <FloatingAvatar
            item={item}
            index={idx}
            isActive={activeId === item.id}
            onMouseEnter={() => handleMouseEnter(item.id)}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
          />
        </div>
      ))}
    </>
  );
};
