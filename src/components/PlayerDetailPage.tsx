import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, History } from 'lucide-react';
import {
  computePlayerProfile,
  formatPoints,
  formatSigned,
  SeasonComputationResult,
} from '../lib/ratings';
import { Fixture, Player, Team } from '../lib/types';
import { isValidChessGameUrl } from '../lib/validation';
import { TeamCrest } from './TeamCrest';

interface PlayerDetailPageProps {
  playerId: string;
  teams: Team[];
  players: Player[];
  fixtures: Fixture[];
  metrics: SeasonComputationResult;
  onBack: () => void;
  onSelectTeam: (team: Team, scope: 'overall' | 'shield') => void;
  onSelectPlayer: (player: Player) => void;
  onSelectFixture: (fixture: Fixture) => void;
}

const BOARD_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Board 1',
  2: 'Board 2',
  3: 'Board 3',
  4: 'Reserve',
};

export const PlayerDetailPage: React.FC<PlayerDetailPageProps> = ({
  playerId,
  teams,
  players,
  fixtures,
  metrics,
  onBack,
  onSelectTeam,
  onSelectPlayer,
  onSelectFixture,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [playerId]);

  const profile = computePlayerProfile(playerId, teams, players, fixtures, metrics);

  if (!profile) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <p className="text-base font-semibold text-[#0B1320]">Player profile not found.</p>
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

  const { rankingRow, rankIndex, games } = profile;
  const { player, team } = rankingRow;
  const fixtureMap = new Map(fixtures.map((f) => [f.id, f]));

  return (
    <div className="pb-14">
      {/* Dark Player Profile Header */}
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
                  <span>{BOARD_LABELS[player.board]}</span>
                  {team && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{team.shield} Shield</span>
                    </>
                  )}
                  {player.handle && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>@{player.handle}</span>
                    </>
                  )}
                </div>
                <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                  {player.name}
                </h1>
                {team && (
                  <p className="mt-1 text-sm text-slate-300">
                    Club: <span className="font-semibold text-white">{team.name}</span>
                  </p>
                )}
              </div>
            </div>

            {team && (
              <button
                type="button"
                onClick={() => onSelectTeam(team, 'overall')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#0B1320] border border-slate-700 text-white hover:border-[#38BDF8] transition-colors self-start lg:self-auto cursor-pointer"
              >
                <span>Open {team.name} Page</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8]" />
              </button>
            )}
          </div>

          {/* Player KPI Cards */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { label: 'Overall Rank', value: `#${rankIndex + 1}`, accent: false },
              {
                label: 'UCC Rapid Rtg',
                value: `${rankingRow.rating}${
                  rankingRow.ratingDelta !== 0 ? ` (${formatSigned(rankingRow.ratingDelta)})` : ''
                }`,
                accent: true,
              },
              {
                label: 'TPR',
                value: rankingRow.tpr !== null ? String(rankingRow.tpr) : '—',
                accent: false,
              },
              { label: 'Total Points', value: formatPoints(rankingRow.points), accent: false },
              {
                label: 'Record (W-D-L)',
                value: `${rankingRow.won}-${rankingRow.drawn}-${rankingRow.lost}`,
                accent: false,
              },
              { label: 'Games Played', value: String(rankingRow.played), accent: false },
              { label: 'PD (W − L)', value: formatSigned(rankingRow.pointDiff), accent: false },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl bg-[#0B1320] border border-slate-800 px-3.5 py-3"
              >
                <p className="text-[11px] text-slate-400">{kpi.label}</p>
                <p
                  className={`mt-1 font-mono tabular-nums text-base sm:text-lg font-bold ${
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 space-y-6">
        {/* Chronological Match-by-Match Results & Schedule */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#0077B6]" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B1320]">
                  2027 Game Log &amp; Elo Progression (K = 20)
                </h2>
                <p className="text-xs text-slate-500">
                  Starting baseline {player.initialRating} Elo · Home club plays White on all boards, Away plays Black.
                </p>
              </div>
            </div>

            {rankingRow.form.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 mr-1">Form:</span>
                {rankingRow.form.map((res, idx) => (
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
                  <th className="py-3 px-4">Week</th>
                  <th className="py-3 px-3">Board</th>
                  <th className="py-3 px-3">Colour</th>
                  <th className="py-3 px-4">Opponent</th>
                  <th className="py-3 px-3 text-right">Opp Rtg</th>
                  <th className="py-3 px-3 text-center">Score</th>
                  <th className="py-3 px-3 text-right">ΔR</th>
                  <th className="py-3 px-4 text-right text-white font-bold">Post Rtg</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {games.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-sm text-slate-500">
                      No scheduled pairings assigned yet for this player.
                    </td>
                  </tr>
                ) : (
                  games.map((g) => {
                    const fx = fixtureMap.get(g.fixtureId);
                    const resBadge =
                      g.resultLabel === 'W'
                        ? 'bg-emerald-50 text-emerald-700'
                        : g.resultLabel === 'D'
                          ? 'bg-amber-50 text-amber-700'
                          : g.resultLabel === 'L'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-slate-100 text-slate-600';

                    return (
                      <tr
                        key={`${g.fixtureId}-b${g.board}`}
                        onClick={() => fx && onSelectFixture(fx)}
                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4 font-mono tabular-nums text-xs font-semibold text-slate-600 whitespace-nowrap">
                          Week {g.week}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                          Board {g.board}
                        </td>
                        <td className="py-3 px-3 text-xs font-medium text-slate-700">
                          {g.color}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-between gap-2.5 min-w-[200px]">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <TeamCrest team={g.opponentTeam} size="xs" />
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    if (g.opponentPlayer) {
                                      e.stopPropagation();
                                      onSelectPlayer(g.opponentPlayer);
                                    }
                                  }}
                                  className="font-semibold text-[#0B1320] hover:text-[#0077B6] text-left truncate block cursor-pointer"
                                >
                                  {g.opponentPlayer?.name || 'TBA'}
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    if (g.opponentTeam) {
                                      e.stopPropagation();
                                      onSelectTeam(g.opponentTeam, 'overall');
                                    }
                                  }}
                                  className="text-xs text-slate-500 hover:text-[#0077B6] text-left truncate block cursor-pointer"
                                >
                                  {g.opponentTeam?.name || 'Opponent'}
                                </button>
                              </div>
                            </div>

                            {isValidChessGameUrl(g.gameUrl) && (
                              <a
                                href={g.gameUrl.trim()}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 text-[11px] font-semibold text-[#0077B6] hover:border-[#0096C7] hover:bg-sky-50/60 transition-colors shrink-0"
                                title={`Open Board ${g.board} game vs ${g.opponentPlayer?.name || 'opponent'}`}
                              >
                                <span>
                                  {g.gameUrl.toLowerCase().includes('lichess.org')
                                    ? 'Lichess'
                                    : 'Chess.com'}
                                </span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-600">
                          {g.opponentRatingBefore}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {g.score !== null && g.opponentScore !== null ? (
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-mono tabular-nums text-xs font-semibold ${resBadge}`}
                            >
                              {formatPoints(g.score)} – {formatPoints(g.opponentScore)} ({g.resultLabel})
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">{g.deadlineText}</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-xs font-semibold">
                          {g.ratingDelta !== null ? (
                            <span
                              className={
                                g.ratingDelta > 0
                                  ? 'text-emerald-700'
                                  : g.ratingDelta < 0
                                    ? 'text-rose-700'
                                    : 'text-slate-600'
                              }
                            >
                              {formatSigned(g.ratingDelta)}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#0B1320]">
                          {g.ratingAfter !== null ? g.ratingAfter : '—'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
