import React from 'react';
import { BrandIntroOutroAnimation } from '@shared/components/brand-intro-outro/preview';
import { brand } from '../../brand.js';

export default function Animation() {
  return <BrandIntroOutroAnimation brand={brand} variant="outro-1" />;
}
