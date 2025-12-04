'use client';

import React from 'react';

interface Props {
  role: 'user' | 'assistant';
  content: string;
}

export function MessageBubble({ role, content }: Props) {
  return (
    <div className={`message ${role}`}>
      <div className="bubble">
        <div className="meta">{role === 'user' ? 'You' : 'Agent'}</div>
        <div>{content}</div>
      </div>
    </div>
  );
}
