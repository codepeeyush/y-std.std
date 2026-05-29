import React from 'react';
import { DraggableCardBody, DraggableCardContainer } from './DraggableCard.jsx';

// Each card gets unique Lissajous params so they never move in sync.
// phaseX/phaseY: starting phase offset (radians)
// freqX/freqY:   horizontal/vertical frequency multipliers
// amplitude:     float range in px
const items = [
  {
    title: 'Tyler Durden',
    image: 'https://images.unsplash.com/photo-1732310216648-603c0255c000?q=80&w=3540&auto=format&fit=crop',
    className: 'absolute top-10 left-[18%] rotate-[-5deg]',
    phaseX: 0.0,  phaseY: 0.8,  freqX: 0.85, freqY: 1.10, amplitude: 38,
  },
  {
    title: 'The Narrator',
    image: 'https://images.unsplash.com/photo-1697909623564-3dae17f6c20b?q=80&w=2667&auto=format&fit=crop',
    className: 'absolute top-44 left-[24%] rotate-[-7deg]',
    phaseX: 1.3,  phaseY: 2.1,  freqX: 1.10, freqY: 0.80, amplitude: 44,
  },
  {
    title: 'Iceland',
    image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?q=80&w=2600&auto=format&fit=crop',
    className: 'absolute top-4 left-[40%] rotate-[8deg]',
    phaseX: 2.5,  phaseY: 0.4,  freqX: 0.95, freqY: 1.25, amplitude: 36,
  },
  {
    title: 'Japan',
    image: 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?q=80&w=3648&auto=format&fit=crop',
    className: 'absolute top-36 left-[55%] rotate-[10deg]',
    phaseX: 3.8,  phaseY: 1.6,  freqX: 1.20, freqY: 0.90, amplitude: 50,
  },
  {
    title: 'Norway',
    image: 'https://images.unsplash.com/photo-1421789665209-c9b2a435e3dc?q=80&w=3542&auto=format&fit=crop',
    className: 'absolute top-16 right-[30%] rotate-[2deg]',
    phaseX: 0.9,  phaseY: 3.2,  freqX: 0.78, freqY: 1.05, amplitude: 40,
  },
  {
    title: 'New Zealand',
    image: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?q=80&w=3070&auto=format&fit=crop',
    className: 'absolute top-28 left-[44%] rotate-[-7deg]',
    phaseX: 4.5,  phaseY: 0.9,  freqX: 1.05, freqY: 0.72, amplitude: 46,
  },
  {
    title: 'Canada',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2560&auto=format&fit=crop',
    className: 'absolute top-6 left-[30%] rotate-[4deg]',
    phaseX: 2.0,  phaseY: 4.1,  freqX: 0.92, freqY: 1.15, amplitude: 34,
  },
];

export default function DraggableCardDemo() {
  return (
    <DraggableCardContainer className="relative flex min-h-screen w-full items-center justify-center overflow-clip bg-white dark:bg-neutral-950">
      <p className="absolute top-1/2 mx-auto max-w-sm -translate-y-3/4 text-center text-2xl font-black text-neutral-400 md:text-4xl dark:text-neutral-800 select-none pointer-events-none">
        If its your first day at Fight Club, you have to fight.
      </p>
      {items.map((item) => (
        <DraggableCardBody
          key={item.title}
          className={item.className}
          phaseX={item.phaseX}
          phaseY={item.phaseY}
          freqX={item.freqX}
          freqY={item.freqY}
          amplitude={item.amplitude}
        >
          <img
            src={item.image}
            alt={item.title}
            className="pointer-events-none relative z-10 h-72 w-full object-cover rounded-lg"
          />
          <h3 className="mt-3 text-center text-xl font-bold text-neutral-700 dark:text-neutral-300">
            {item.title}
          </h3>
        </DraggableCardBody>
      ))}
    </DraggableCardContainer>
  );
}
