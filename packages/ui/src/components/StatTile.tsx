import React from 'react';
import { InfoTip } from './InfoTip';
import { Pill, type PillTone } from './Pill';

export interface StatTileProps {
  label: string;
  value: React.ReactNode;
  tone?: 'default' | 'move' | 'exercise' | 'stand' | 'warn' | 'purple' | 'tint';
  badgeText?: string;
  badgeTone?: PillTone;
  info?: string;
}

export function StatTile({
  label,
  value,
  tone = 'default',
  badgeText,
  badgeTone = 'muted',
  info,
}: StatTileProps) {
  const toneClass = tone === 'default' ? '' : `so-c-${tone}`;
  return (
    <div className="so-stat-tile">
      {info && <InfoTip text={info} label={`About ${label}`} corner />}
      <div className={`so-stat-tile-top ${info ? 'has-info' : ''}`.trim()}>
        <span className="so-stat-label">{label}</span>
        {badgeText && <Pill tone={badgeTone}>{badgeText}</Pill>}
      </div>
      <div className={`so-stat-val ${toneClass}`.trim()}>{value}</div>
    </div>
  );
}
