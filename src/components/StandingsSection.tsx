import React, { useState } from 'react';
import { formatPoints, formatSigned } from '../lib/ratings';
import { Fixture, Team, TeamStandingRow } from '../lib/types';
import { TeamCrest } from './TeamCrest';

interface StandingsSectionProps {
  fixtures: Fixture[];
  overallStandings: TeamStandingRow[];
  christchurchStandings: TeamStandingRow[];
  malvernStandings: TeamStandingRow[];
  onSelectTeam: (team: Team, scope: 'overall' | 'shield') => void;
  forcedView?: StandingsView;
}

type StandingsView = 'all' | 'overall' | 'shields';

interface StandingsTableProps {
  title?: string;
  subtitle?: string;
  rows: TeamStandingRow[];
  scope: 'overall' | 'shield';
  showPlayoffCut?: boolean;
  footerNote?: string;
  onSelectTeam: (team: Team, scope: 'overall' | 'shield') => void;
}

const StandingsTable: React.FC<StandingsTableProps> = ({
  title,
  subtitle,
  rows,
  scope,
  showPlayoffCut = false,
  footerNote,
  onSelectTeam,
}) => (
  <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
    {(title || subtitle) && (
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div>
          {title && <h3 className="font-display text-base font-bold text-[#0B1320]">{title}</h3>}
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        <span className="text-xs font-medium text-[#0077B6]">
          Click any club for {scope === 'shield' ? 'Shield-only profile & TPR' : 'full squad & results'}
        </span>
      </div>
    )}

    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#0B1320] text-slate-200 text-xs font-semibold">
            <th className="py-3 px-3 sm:px-4 w-10 text-center">#</th>
            <th className="py-3 px-3 sm:px-4">Team</th>
            <th className="py-3 px-2 sm:px-3 text-right">Rtg</th>
            <th className="py-3 px-2 sm:px-3 text-right">TPR</th>
            <th className="py-3 px-2 sm:px-3 text-right">P</th>
            <th className="py-3 px-2 sm:px-3 text-right">W</th>
            <th className="py-3 px-2 sm:px-3 text-right">D</th>
            <th className="py-3 px-2 sm:px-3 text-right">L</th>
            <th className="py-3 px-2 sm:px-3 text-right hidden sm:table-cell">PF</th>
            <th className="py-3 px-2 sm:px-3 text-right hidden sm:table-cell">PA</th>
            <th
              className="py-3 px-2 sm:px-3 text-right text-white"
              title="Point Difference (Points For minus Points Against)"
            >
              PD
            </th>
            <th className="py-3 px-3 sm:px-4 text-right font-bold text-white">PTS</th>
            <th className="py-3 px-3 sm:px-4 text-right hidden md:table-cell">Form</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {rows.map((row, index) => {
            const isPlayoffZone = showPlayoffCut && index < 4;
            const pdColor =
              row.pointDiff > 0
                ? 'text-emerald-700 font-semibold'
                : row.pointDiff < 0
                  ? 'text-rose-700 font-semibold'
                  : 'text-slate-600';

            return (
              <tr
                key={`${scope}-${row.team.id}`}
                onClick={() => onSelectTeam(row.team, scope)}
                className={`hover:bg-slate-50/90 transition-colors cursor-pointer ${
                  showPlayoffCut && index === 3 ? 'border-b-2 border-[#0096C7]/40' : ''
                }`}
              >
                <td className="py-3 px-3 sm:px-4 text-center font-mono tabular-nums text-xs font-semibold text-slate-600">
                  <span
                    className={`inline-block w-6 py-0.5 rounded ${
                      isPlayoffZone
                        ? 'bg-[#0096C7]/12 text-[#0077B6]'
                        : scope === 'shield' && index === 0
                          ? 'bg-emerald-50 text-emerald-700'
                          : ''
                    }`}
                  >
                    {index + 1}
                  </span>
                </td>
                <td className="py-3 px-3 sm:px-4">
                  <div className="flex items-center gap-3 min-w-[160px]">
                    <TeamCrest team={row.team} size="sm" />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0B1320] truncate">
                        {row.team.name}
                      </p>
                      <p className="text-xs text-slate-500">{row.team.shield} Shield</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-2 sm:px-3 text-right font-mono tabular-nums text-xs font-semibold text-[#0077B6]">
                  {row.weeklyRating}
                </td>
                <td className="py-3 px-2 sm:px-3 text-right font-mono tabular-nums text-xs text-slate-600">
                  {row.teamTpr !== null ? row.teamTpr : '—'}
                </td>
                <td className="py-3 px-2 sm:px-3 text-right font-mono tabular-nums text-slate-700">
                  {row.played}
                </td>
                <td className="py-3 px-2 sm:px-3 text-right font-mono tabular-nums text-slate-700">
                  {row.won}
                </td>
                <td className="py-3 px-2 sm:px-3 text-right font-mono tabular-nums text-slate-700">
                  {row.drawn}
                </td>
                <td className="py-3 px-2 sm:px-3 text-right font-mono tabular-nums text-slate-700">
                  {row.lost}
                </td>
                <td className="py-3 px-2 sm:px-3 text-right font-mono tabular-nums text-slate-600 hidden sm:table-cell">
                  {formatPoints(row.pointsFor)}
                </td>
                <td className="py-3 px-2 sm:px-3 text-right font-mono tabular-nums text-slate-600 hidden sm:table-cell">
                  {formatPoints(row.pointsAgainst)}
                </td>
                <td className={`py-3 px-2 sm:px-3 text-right font-mono tabular-nums ${pdColor}`}>
                  {formatSigned(row.pointDiff)}
                </td>
                <td className="py-3 px-3 sm:px-4 text-right font-mono tabular-nums font-bold text-[#0B1320]">
                  {row.matchPoints}
                </td>
                <td className="py-3 px-3 sm:px-4 text-right hidden md:table-cell">
                  {row.form.length === 0 ? (
                    <span className="text-xs text-slate-400">—</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold">
                      {row.form.map((res, idx) => (
                        <span
                          key={idx}
                          className={`w-5 h-5 inline-flex items-center justify-center rounded ${
                            res === 'W'
                              ? 'bg-emerald-50 text-emerald-700'
                              : res === 'D'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {res}
                        </span>
                      ))}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>{footerNote || 'Top 4 advance to Semi-Finals (1st vs 4th · 2nd vs 3rd)'}</span>
        <span aria-hidden="true">·</span>
        <span>PD = Point Difference (PF − PA)</span>
      </div>
      <span>Tiebreaks: PTS · Wins · PD · PF · H2H</span>
    </div>
  </div>
);

export const StandingsSection: React.FC<StandingsSectionProps> = ({
  fixtures,
  overallStandings,
  christchurchStandings,
  malvernStandings,
  onSelectTeam,
  forcedView,
}) => {
  const [internalView, setInternalView] = useState<StandingsView>('all');
  const view = forcedView ?? internalView;

  const maxCompletedWeek = fixtures
    .filter((f) => f.stage === 'league' && f.status === 'completed')
    .reduce((max, f) => Math.max(max, f.week), 0);

  const timingLabel =
    maxCompletedWeek > 0 ? `after Week ${maxCompletedWeek}` : 'before Week 1';

  return (
    <section id="standings" className="py-12 lg:py-14 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
            Championship Standings
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1320]">
            2027 League &amp; Shield Tables · Standings {timingLabel}
          </h2>
        </div>

        {/* View Segmented Filter (hidden when controlled by StandingsPage) */}
        {!forcedView && (
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start md:self-auto">
            {(
              [
                { id: 'all', label: 'All Tables' },
                { id: 'overall', label: 'League Table' },
                { id: 'shields', label: 'Shield Tables' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setInternalView(item.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  view === item.id
                    ? 'bg-white text-[#0B1320] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1320]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-8">
        {(view === 'all' || view === 'overall') && (
          <StandingsTable
            title="Overall Team Rankings"
            subtitle="All 14 league rounds · Top 4 qualify for Semi-Finals"
            rows={overallStandings}
            scope="overall"
            showPlayoffCut
            onSelectTeam={onSelectTeam}
          />
        )}

        {(view === 'all' || view === 'shields') && (
          <div className="space-y-6">
            <StandingsTable
              title="Christchurch Shield"
              subtitle="Intra-group standings, Shield TPR, and direct group fixtures only"
              rows={christchurchStandings}
              scope="shield"
              footerNote="1st place lifts the Christchurch Shield (intra-group fixtures only)"
              onSelectTeam={onSelectTeam}
            />

            <StandingsTable
              title="Malvern Shield"
              subtitle="Intra-group standings, Shield TPR, and direct group fixtures only"
              rows={malvernStandings}
              scope="shield"
              footerNote="1st place lifts the Malvern Shield (intra-group fixtures only)"
              onSelectTeam={onSelectTeam}
            />
          </div>
        )}
      </div>
    </section>
  );
};
