// Reference component preview — Message Morph.
// Source lives at @lib/message-morph (centroid-traced morph extracted
// from a reference clip). Edit there, not here.
import React from 'react';
import MessageMorph from '@shared/components/message-morph';

export default function MessageMorphPreview() {
  return <MessageMorph persistKey="studio-component-message-morph" />;
}
