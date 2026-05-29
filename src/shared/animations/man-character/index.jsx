// Preview for the segmented ManCharacter — cycles through every pose
// using the studio's Stage time so you can see each in-context with the
// continuous idle loops (breathing + blinking) running underneath.
import React from 'react';
import { Stage, Sprite, useSprite } from '@lib/stage';
import { ManCharacter } from '@shared/components/illustrations/man-character';

const POSES = ['idle', 'wave', 'point-left', 'point-right', 'thumbs-up', 'confused', 'nod', 'shake'];
const POSE_DUR = 2.0;

function CycleAllPoses() {
  const { localTime } = useSprite();
  const idx = Math.min(POSES.length - 1, Math.floor(localTime / POSE_DUR));
  const pose = POSES[idx];
  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 24,
    }}>
      <div style={{
        fontSize: 56, fontWeight: 700,
        color: 'hsl(var(--foreground))',
        letterSpacing: '-0.02em',
        textTransform: 'capitalize',
      }}>
        {pose.replace('-', ' ')}
      </div>
      <ManCharacter pose={pose} scale={6} />
    </div>
  );
}

export default function ManCharacterPreview() {
  return (
    <Stage
      width={1920}
      height={1080}
      duration={POSE_DUR * POSES.length}
      background="hsl(var(--background))"
      persistKey="studio-component-man-character"
    >
      <Sprite start={0} end={POSE_DUR * POSES.length}>
        <CycleAllPoses />
      </Sprite>
    </Stage>
  );
}
