import React, { useEffect } from 'react';
import { ArrowLeft, Calendar, Shield } from 'lucide-react';
import {
  computeScopedTeamProfile,
  formatPoints,
  formatSigned,
  SeasonComputationResult,
} from '../lib/ratings';
import { Fixture, Player, Team } from '../lib/types';
import { TeamCrest } from './TeamCrest';

interface TeamDetailPageProps {
  teamId: string;
  scope: 'overall' | 'shield';
  teams: Team[];
  players: Player[];
  fixtures: Fixture[];
  metrics: SeasonComputationResult;
  onChangeScope: (scope: 'overall' | 'shield') => void;
  onBack: () => void;
  onSelectPlayer: (player: Player) => void;
  onSelectTeam: (team: Team, scope: 'overall' | 'shield') => void;
  onSelectFixture: (fixture: Fixture) => void;
}

const BOARD_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Board 1',
  2: 'Board 2',
  3: 'Board 3',
  4: 'Reserve',
};

export const TeamDetailPage: React.FC<TeamDetailPageProps> = ({
  teamId,
  scope,
  teams,
  players,
  fixtures,
  metrics,
  onChangeScope,
  onBack,
  onSelectPlayer,
  onSelectTeam,
  onSelectFixture,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [teamId, scope]);

  const profile = computeScopedTeamProfile(teamId, scope, teams, players, fixtures, metrics);

  if (!profile) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <p className="text-base font-semibold text-[#0B1320]">Team profile not found.</p>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Championship</span>
        </button>
      </div>
    );
  }

  const { team, rank, standing, squadRows, teamFixtures } = profile;
  const teamMap = new Map(teams.map((t) => [t.id, t]));

  return (
    <div className="pb-14">
      {/* Dark Club Header */}
      <section className="bg-[#060B14] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#38BDF8] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Championship</span>
          </button>

          <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-5">
              <TeamCrest team={team} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#38BDF8]">
                  <span>{team.shield} Shield</span>
                  <span aria-hidden="true">·</span>
                  <span>Code {team.shortCode}</span>
                  {team.foundedYear && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Est. {team.foundedYear}</span>
                    </>
                  )}
                </div>
                <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                  {team.name}
                </h1>
                {team.motto && (
                  <p className="mt-1 text-sm italic text-slate-300">&ldquo;{team.motto}&rdquo;</p>
                )}
              </div>
            </div>

            {/* Overall vs Shield-Only Scope Toggle */}
            <div className="inline-flex items-center gap-1 p-1 bg-[#0B1320] border border-slate-800 rounded-lg self-start lg:self-auto">
              <button
                type="button"
                onClick={() => onChangeScope('overall')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  scope === 'overall'
                    ? 'bg-[#00B4D8] text-[#060B14]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Overall Championship
              </button>
              <button
                type="button"
                onClick={() => onChangeScope('shield')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  scope === 'shield'
                    ? 'bg-[#00B4D8] text-[#060B14]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {team.shield} Shield Only
              </button>
            </div>
          </div>

          {/* Scope Context Banner */}
          <div className="mt-6 rounded-xl bg-[#0B1320] border border-slate-800 px-4 py-3 flex items-center gap-2.5 text-xs text-slate-300">
            <Shield className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <span>
              {scope === 'shield'
                ? `Shield Scope Active: Displaying ${team.shield} Shield standings rank, Shield-only Team TPR, intra-shield player scoring, and direct ${team.shield} Shield fixtures only.`
                : 'Championship Scope Active: Displaying overall league rank, full-season Team TPR, squad statistics, and all 14 league fixtures.'}
            </span>
          </div>

          {/* KPI Strip */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {[
              { label: scope === 'shield' ? 'Shield Rank' : 'League Rank', value: rank > 0 ? `#${rank}` : '—', accent: false },
              { label: 'Weekly Rtg', value: String(standing.weeklyRating), accent: true },
              { label: scope === 'shield' ? 'Shield TPR' : 'Team TPR', value: standing.teamTpr !== null ? String(standing.teamTpr) : '—', accent: false },
              { label: 'Match PTS', value: String(standing.matchPoints), accent: false },
              { label: 'Record (W-D-L)', value: `${standing.won}-${standing.drawn}-${standing.lost}`, accent: false },
              { label: 'PF', value: formatPoints(standing.pointsFor), accent: false },
              { label: 'PA', value: formatPoints(standing.pointsAgainst), accent: false },
              { label: 'PD', value: formatSigned(standing.pointDiff), accent: false },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl bg-[#0B1320] border border-slate-800 px-3.5 py-3"
              >
                <p className="text-[11px] text-slate-400">{kpi.label}</p>
                <p
                  className={`mt-1 font-mono tabular-nums text-lg font-bold ${
                    kpi.accent ? 'text-[#38BDF8]' : 'text-white'
                  }`}
                >
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 space-y-8">
        {/* Squad Roster & Reserves Table */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1320]">
                Squad Players &amp; Reserve
              </h2>
              <p className="text-xs text-slate-500">
                {scope === 'shield'
                  ? `Player stats and TPR computed strictly across ${team.shield} Shield fixtures. Live UCC Elo reflects full rated play.`
                  : 'Click any player to open their individual Elo progression and full match log.'}
              </p>
            </div>
            {standing.form.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 mr-1">Form:</span>
                {standing.form.map((res, idx) => (
                  <span
                    key={idx}
                    className={`w-6 h-6 inline-flex items-center justify-center rounded font-mono font-semibold ${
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
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#0B1320] text-slate-200 text-xs font-semibold">
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-3 text-right">UCC Rtg</th>
                  <th className="py-3 px-3 text-right">
                    {scope === 'shield' ? 'Shield TPR' : 'TPR'}
                  </th>
                  <th className="py-3 px-3 text-right">P</th>
                  <th className="py-3 px-3 text-right">W</th>
                  <th className="py-3 px-3 text-right">D</th>
                  <th className="py-3 px-3 text-right">L</th>
                  <th className="py-3 px-3 text-right text-white">PD</th>
                  <th className="py-3 px-4 text-right text-white font-bold">Pts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {squadRows.map((row) => {
                  const pdColor =
                    row.pointDiff > 0
                      ? 'text-emerald-700 font-semibold'
                      : row.pointDiff < 0
                        ? 'text-rose-700 font-semibold'
                        : 'text-slate-600';

                  return (
                    <tr
                      key={row.player.id}
                      onClick={() => onSelectPlayer(row.player)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 text-xs font-semibold text-slate-600 whitespace-nowrap">
                        {BOARD_LABELS[row.player.board]}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0B1320]">
                        {row.player.name}
                        {team.captainPlayerId === row.player.id && (
                          <span className="ml-2 text-[11px] font-medium text-[#0077B6]">
                            (Captain)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs font-semibold text-[#0077B6]">
                        {row.rating}
                        {row.ratingDelta !== 0 && (
                          <span
                            className={`ml-1 ${
                              row.ratingDelta > 0 ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            ({formatSigned(row.ratingDelta)})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-600">
                        {row.tpr !== null ? row.tpr : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.played}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.won}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.drawn}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.lost}
                      </td>
                      <td className={`py-3 px-3 text-right font-mono tabular-nums ${pdColor}`}>
                        {formatSigned(row.pointDiff)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#0B1320]">
                        {formatPoints(row.points)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Scoped Team Schedule & Results */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0077B6]" />
              <h2 className="font-display text-lg font-bold text-[#0B1320]">
                {scope === 'shield'
                  ? `${team.shield} Shield Fixtures & Results`
                  : '2027 Season Schedule & Results'}
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              {teamFixtures.length} {teamFixtures.length === 1 ? 'match' : 'matches'}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {teamFixtures.map((fx) => {
              const isHome = fx.homeTeamId === team.id;
              const oppId = isHome ? fx.awayTeamId : fx.homeTeamId;
              const oppTeam = teamMap.get(oppId);
              const homeTeam = teamMap.get(fx.homeTeamId);
              const awayTeam = teamMap.get(fx.awayTeamId);
              const hScore =
                (fx.homeBoard1Score ?? 0) + (fx.homeBoard2Score ?? 0) + (fx.homeBoard3Score ?? 0);
              const aScore =
                (fx.awayBoard1Score ?? 0) + (fx.awayBoard2Score ?? 0) + (fx.awayBoard3Score ?? 0);
              const myScore = isHome ? hScore : aScore;
              const oppScore = isHome ? aScore : hScore;

              let badgeLabel = 'Upcoming';
              let badgeClass = 'bg-slate-100 text-slate-600';
              if (fx.status === 'completed') {
                if (myScore > oppScore) {
                  badgeLabel = 'Win';
                  badgeClass = 'bg-emerald-50 text-emerald-700';
                } else if (myScore < oppScore) {
                  badgeLabel = 'Loss';
                  badgeClass = 'bg-rose-50 text-rose-700';
                } else {
                  badgeLabel = 'Draw';
                  badgeClass = 'bg-amber-50 text-amber-700';
                }
              }

              const isIntrashield =
                fx.stage === 'league' &&
                Boolean(homeTeam?.shield && awayTeam?.shield && homeTeam.shield === awayTeam.shield);

              return (
                <div
                  key={fx.id}
                  onClick={() => onSelectFixture(fx)}
                  className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-500 w-16 shrink-0">
                      Week {fx.week}
                    </span>
                    <div className="flex items-center gap-2 text-sm">
                      <span
                        onClick={(e) => {
                          if (homeTeam && homeTeam.id !== team.id) {
                            e.stopPropagation();
                            onSelectTeam(homeTeam, scope);
                          }
                        }}
                        className={`inline-flex items-center gap-2 ${
                          homeTeam?.id === team.id ? 'font-bold text-[#0B1320]' : 'text-slate-700 hover:text-[#0077B6]'
                        }`}
                      >
                        <TeamCrest team={homeTeam} size="xs" />
                        <span>{homeTeam?.name || fx.homeTeamId}</span>
                      </span>
                      <span className="text-xs text-slate-400">vs</span>
                      <span
                        onClick={(e) => {
                          if (awayTeam && awayTeam.id !== team.id) {
                            e.stopPropagation();
                            onSelectTeam(awayTeam, scope);
                          }
                        }}
                        className={`inline-flex items-center gap-2 ${
                          awayTeam?.id === team.id ? 'font-bold text-[#0B1320]' : 'text-slate-700 hover:text-[#0077B6]'
                        }`}
                      >
                        <TeamCrest team={awayTeam} size="xs" />
                        <span>{awayTeam?.name || fx.awayTeamId}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 text-xs">
                    {isIntrashield && (
                      <span
                        className={`font-semibold hidden md:inline ${
                          team.shield === 'Christchurch' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {team.shield} Derby
                      </span>
                    )}
                    <span className="font-mono tabular-nums font-semibold text-[#0B1320]">
                      {fx.status === 'completed'
                        ? `${formatPoints(hScore)} – ${formatPoints(aScore)}`
                        : fx.deadlineText}
                    </span>
                    <span className={`px-2 py-0.5 rounded font-semibold ${badgeClass}`}>
                      {badgeLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
