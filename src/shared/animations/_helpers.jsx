// Shared helper for intro/outro variant previews. Each catalog file
// just renders <IntroOutroPreview variant="intro1" .../> and gets a
// self-contained Stage with the recommended duration + scrubber.
import React from 'react';
import { Stage, Sprite } from '@lib/stage';
import { IntroOutro, INTRO_OUTRO_DURATIONS } from '@shared/components/intro-outro';

export function IntroOutroPreview({
  variant,
  title,
  subtitle,
  url,
  align = 'center',
  theme = 'light',
}) {
  const duration = INTRO_OUTRO_DURATIONS[variant] || 5;
  const persistKey = `studio-component-${variant}`;
  const isOutro = variant.startsWith('outro');
  return (
    <Stage
      width={1920}
      height={1080}
      duration={duration}
      background={theme === 'dark' ? '#0a0a0a' : '#ffffff'}
      persistKey={persistKey}
      autoplay
    >
      <Sprite start={0} end={duration}>
        <div className="theme" data-theme={theme} style={{ position: 'absolute', inset: 0 }}>
          <IntroOutro
            variant={variant}
            theme={theme}
            align={align}
            title={title}
            subtitle={isOutro ? undefined : subtitle}
            url={isOutro ? url : undefined}
          />
        </div>
      </Sprite>
    </Stage>
  );
}
