import React, { useState } from 'react';
import { TEAM_LOGOS_BY_NAME } from '../lib/seedData';
import { Team } from '../lib/types';

interface TeamCrestProps {
  team?: Pick<Team, 'shortCode' | 'primaryColor' | 'secondaryColor' | 'name' | 'logoUrl'>;
  teamName?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<NonNullable<TeamCrestProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
};

export const TeamCrest: React.FC<TeamCrestProps> = ({ team, teamName, size = 'sm' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const resolvedName = team?.name || teamName || '';
  const logoSrc =
    team?.logoUrl || (resolvedName ? TEAM_LOGOS_BY_NAME[resolvedName] : undefined);

  if (logoSrc && !imgFailed) {
    return (
      <span
        title={resolvedName}
        className={`${SIZE_CLASSES[size]} inline-flex items-center justify-center rounded-md bg-white border border-slate-200 overflow-hidden shrink-0 select-none`}
      >
        <img
          src={logoSrc}
          alt={resolvedName ? `${resolvedName} logo` : 'Team logo'}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain p-0.5"
        />
      </span>
    );
  }

  const code =
    team?.shortCode ||
    (resolvedName
      ? resolvedName
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()
      : 'UC');
  const bg = team?.primaryColor || '#0B1320';
  const accent = team?.secondaryColor || '#38BDF8';

  return (
    <span
      title={resolvedName}
      className={`${SIZE_CLASSES[size]} inline-flex items-center justify-center rounded-md font-display font-bold tracking-tight shrink-0 select-none border`}
      style={{
        backgroundColor: bg,
        color: '#FFFFFF',
        borderColor: accent,
      }}
    >
      {code}
    </span>
  );
};
