import React, { useMemo, useState } from 'react';
import { Calendar, Database, Download } from 'lucide-react';
import { formatPoints, resolveFixtureBoardIds } from '../lib/ratings';
import { Fixture, Player, Team } from '../lib/types';
import { TeamCrest } from './TeamCrest';

interface FixturesSectionProps {
  fixtures: Fixture[];
  teams: Team[];
  players: Player[];
  currentWeek: number;
  computedRatings: Map<string, number>;
  onSelectFixture: (fixture: Fixture) => void;
  onOpenGamesDb?: () => void;
  onOpenFullSchedule?: () => void;
  homeOnly?: boolean;
  defaultFilter?: FixtureFilter;
}

type FixtureFilter = 'current' | 'schedule';

export const FixturesSection: React.FC<FixturesSectionProps> = ({
  fixtures,
  teams,
  players,
  currentWeek,
  computedRatings,
  onSelectFixture,
  onOpenGamesDb,
  onOpenFullSchedule,
  homeOnly = false,
  defaultFilter = 'current',
}) => {
  const [filter, setFilter] = useState<FixtureFilter>(defaultFilter);
  const [selectedWeek, setSelectedWeek] = useState<number>(currentWeek);

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);
  const playersByTeam = useMemo(() => {
    const m = new Map<string, Player[]>();
    for (const p of players) {
      const list = m.get(p.teamId) ?? [];
      list.push(p);
      m.set(p.teamId, list);
    }
    return m;
  }, [players]);

  const computeFixtureTeamRating = (fx: Fixture, side: 'home' | 'away'): number => {
    const resolved = resolveFixtureBoardIds(fx, playersByTeam);
    const ids = side === 'home' ? resolved.homeIds : resolved.awayIds;
    const vals = ids
      .filter((id): id is string => Boolean(id))
      .map((id) => computedRatings.get(id) ?? 1500);
    if (vals.length === 0) return 1500;
    return Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
  };

  const activeFilter: FixtureFilter = homeOnly ? 'current' : filter;

  const displayedFixtures = useMemo(() => {
    if (activeFilter === 'current') {
      return fixtures.filter((f) => f.week === currentWeek);
    }
    return fixtures.filter((f) => f.week === selectedWeek);
  }, [fixtures, activeFilter, currentWeek, selectedWeek]);

  const handleExportCsv = () => {
    const header = [
      'Week',
      'Stage',
      'Home Team',
      'Away Team',
      'Status',
      'Home Score',
      'Away Score',
      'Deadline',
      'Hub',
    ].join(',');
    const rows = fixtures.map((fx) => {
      const h = teamMap.get(fx.homeTeamId)?.name || fx.homeTeamId;
      const a = teamMap.get(fx.awayTeamId)?.name || fx.awayTeamId;
      const hs =
        fx.status === 'completed'
          ? (fx.homeBoard1Score ?? 0) + (fx.homeBoard2Score ?? 0) + (fx.homeBoard3Score ?? 0)
          : '';
      const as =
        fx.status === 'completed'
          ? (fx.awayBoard1Score ?? 0) + (fx.awayBoard2Score ?? 0) + (fx.awayBoard3Score ?? 0)
          : '';
      return [
        fx.week,
        fx.stage,
        `"${h}"`,
        `"${a}"`,
        fx.status,
        hs,
        as,
        `"${fx.deadlineText}"`,
        `"${fx.platform}"`,
      ].join(',');
    });
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ucc-2027-fixtures.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="fixtures" className="pb-12 lg:pb-14 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
            Match Schedule &amp; Results
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1320]">
            2027 Fixtures &amp; Weekly Lineups
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!homeOnly ? (
            <>
              <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                <button
                  type="button"
                  onClick={() => setFilter('current')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === 'current'
                      ? 'bg-white text-[#0B1320] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1320]'
                  }`}
                >
                  Week {currentWeek} Upcoming
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('schedule')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === 'schedule'
                      ? 'bg-white text-[#0B1320] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1320]'
                  }`}
                >
                  14-Week Schedule
                </button>
              </div>

              {filter === 'schedule' && (
                <select
                  aria-label="Select matchweek"
                  value={selectedWeek}
                  onChange={(e) => setSelectedWeek(Number(e.target.value))}
                  className="px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-[#0B1320] focus:outline-none focus:border-[#0096C7]"
                >
                  {Array.from({ length: 14 }, (_, i) => i + 1).map((wk) => (
                    <option key={wk} value={wk}>
                      Week {wk}
                    </option>
                  ))}
                </select>
              )}
            </>
          ) : (
            onOpenFullSchedule && (
              <button
                type="button"
                onClick={onOpenFullSchedule}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-[#0B1320] hover:border-[#0096C7] hover:text-[#0077B6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-[#0077B6]" />
                <span>Full 14-Week Schedule</span>
              </button>
            )
          )}

          {onOpenGamesDb && (
            <button
              type="button"
              onClick={onOpenGamesDb}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-[#0077B6] hover:border-[#0096C7] hover:bg-sky-50/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Games Database</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-[#0096C7] hover:text-[#0077B6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {displayedFixtures.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="mt-3 text-sm font-semibold text-[#0B1320]">
            No fixtures recorded under this filter yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Completed results will populate here as weekly rounds conclude.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedFixtures.map((fx) => {
            const home = teamMap.get(fx.homeTeamId);
            const away = teamMap.get(fx.awayTeamId);
            const homeRtg = computeFixtureTeamRating(fx, 'home');
            const awayRtg = computeFixtureTeamRating(fx, 'away');
            const homePts =
              (fx.homeBoard1Score ?? 0) + (fx.homeBoard2Score ?? 0) + (fx.homeBoard3Score ?? 0);
            const awayPts =
              (fx.awayBoard1Score ?? 0) + (fx.awayBoard2Score ?? 0) + (fx.awayBoard3Score ?? 0);

            const isDerby =
              fx.stage === 'league' &&
              Boolean(home?.shield && away?.shield && home.shield === away.shield);
            const derbyShield = isDerby ? home?.shield : undefined;
            const cardBorderClass =
              derbyShield === 'Christchurch'
                ? 'border-emerald-500/75 hover:border-emerald-600'
                : derbyShield === 'Malvern'
                  ? 'border-rose-500/75 hover:border-rose-600'
                  : 'border-slate-200 hover:border-[#0096C7]';

            return (
              <button
                key={fx.id}
                type="button"
                onClick={() => onSelectFixture(fx)}
                className={`text-left bg-white border ${cardBorderClass} rounded-xl p-5 shadow-xs transition-colors cursor-pointer`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 pb-3 border-b border-slate-100">
                  <span className="font-semibold text-[#0077B6]">
                    Week {fx.week} · {fx.stage === 'league' ? 'League Match' : fx.stage}
                    {derbyShield && (
                      <span
                        className={`ml-1.5 ${
                          derbyShield === 'Christchurch' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        · {derbyShield} Derby
                      </span>
                    )}
                  </span>
                  <span>
                    {fx.deadlineText} · {fx.platform}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-11 items-center gap-2">
                  {/* Home Team (Left) */}
                  <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                    <TeamCrest team={home} size="sm" />
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-[#0B1320] truncate">
                        {home?.name || fx.homeTeamId}
                      </p>
                      <p className="font-mono tabular-nums text-xs text-slate-500">
                        Rtg {homeRtg}
                      </p>
                    </div>
                  </div>

                  {/* Score / Vs Center */}
                  <div className="col-span-1 text-center font-mono tabular-nums text-sm font-bold text-[#0B1320]">
                    {fx.status === 'completed'
                      ? `${formatPoints(homePts)}–${formatPoints(awayPts)}`
                      : 'vs'}
                  </div>

                  {/* Away Team (Right) */}
                  <div className="col-span-5 flex items-center justify-end gap-2.5 min-w-0 text-right">
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-[#0B1320] truncate">
                        {away?.name || fx.awayTeamId}
                      </p>
                      <p className="font-mono tabular-nums text-xs text-slate-500">
                        Rtg {awayRtg}
                      </p>
                    </div>
                    <TeamCrest team={away} size="sm" />
                  </div>
                </div>

                <div className="mt-4 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {fx.status === 'completed'
                      ? 'Final 3-Board Result'
                      : 'Click to inspect 3-board pairing & lineups'}
                  </span>
                  <span className="font-semibold text-[#0077B6]">Match Card →</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
