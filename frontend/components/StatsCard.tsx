'use client';

import React from 'react';

interface Props {
  label: string;
  value: string | number;
  hint?: string;
}

export function StatsCard({ label, value, hint }: Props) {
  return (
    <div className="card">
      <div className="small-text">{label}</div>
      <div style={{ fontSize: '22px', fontWeight: 700 }}>{value}</div>
      {hint && <div className="small-text">{hint}</div>}
    </div>
  );
}
