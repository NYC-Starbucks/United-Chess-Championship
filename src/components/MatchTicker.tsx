import React from 'react';
import { Fixture, Team } from '../lib/types';

interface MatchTickerProps {
  fixtures: Fixture[];
  teams: Team[];
  currentWeek: number;
  onSelectFixture: (fixture: Fixture) => void;
}

export const MatchTicker: React.FC<MatchTickerProps> = ({
  fixtures,
  teams,
  currentWeek,
  onSelectFixture,
}) => {
  const teamMap = new Map(teams.map((t) => [t.id, t]));
  const weekFixtures = fixtures.filter((f) => f.week === currentWeek);

  if (weekFixtures.length === 0) return null;

  return (
    <div className="bg-[#060B14] text-slate-200 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-4 overflow-x-auto no-scrollbar">
        <span className="text-xs font-semibold tracking-wide text-[#38BDF8] whitespace-nowrap shrink-0">
          Week {currentWeek} Slate
        </span>
        <span className="text-slate-600 shrink-0" aria-hidden="true">
          |
        </span>
        <div className="flex items-center gap-3 min-w-0">
          {weekFixtures.map((fx) => {
            const home = teamMap.get(fx.homeTeamId);
            const away = teamMap.get(fx.awayTeamId);
            const homePts =
              (fx.homeBoard1Score ?? 0) + (fx.homeBoard2Score ?? 0) + (fx.homeBoard3Score ?? 0);
            const awayPts =
              (fx.awayBoard1Score ?? 0) + (fx.awayBoard2Score ?? 0) + (fx.awayBoard3Score ?? 0);

            return (
              <button
                key={fx.id}
                type="button"
                onClick={() => onSelectFixture(fx)}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#0B1320] hover:bg-slate-800 border border-slate-800 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="font-semibold text-white">{home?.shortCode || 'HM'}</span>
                <span className="font-mono tabular-nums text-[#38BDF8]">
                  {fx.status === 'completed' ? `${homePts}–${awayPts}` : 'vs'}
                </span>
                <span className="font-semibold text-white">{away?.shortCode || 'AW'}</span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-400">{fx.deadlineText}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
