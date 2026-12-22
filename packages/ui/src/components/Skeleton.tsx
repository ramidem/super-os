import React from 'react';

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
}

export function Skeleton({
  width = '100%',
  height = '1rem',
  radius = '8px',
}: SkeletonProps) {
  return (
    <div
      className="so-skeleton"
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}
