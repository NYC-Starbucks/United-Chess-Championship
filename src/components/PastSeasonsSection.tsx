import React, { useMemo, useState } from 'react';
import { Award, History, Shield, Trophy } from 'lucide-react';
import { formatPoints, formatSigned } from '../lib/ratings';
import { PAST_SEASON_DETAILS } from '../lib/seedData';
import { PastBoardEntry, PastSeason, PastStandingEntry } from '../lib/types';
import { TeamCrest } from './TeamCrest';

interface PastSeasonsSectionProps {
  seasons: PastSeason[];
}

type ArchiveTab = 'overview' | 'tables' | 'boards' | 'knockouts' | 'fixtures';

const CODE_TO_TEAM_NAME: Record<string, string> = {
  CK: 'Crimson Kings',
  BD: 'Board Dominators',
  SS: 'Silver Storm',
  AA: 'Azure Attackers',
  GGA: 'Gambit Grandmasters',
  GGO: 'Golden Gryphons',
  EE: 'Emerald Enigmas',
  CC: 'Checkmate Calvary',
};

const StandingTableCard: React.FC<{
  title: string;
  rows: PastStandingEntry[];
  showBoardTotals?: boolean;
}> = ({ title, rows, showBoardTotals = false }) => (
  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
      <h4 className="font-display text-sm font-bold text-[#0B1320]">{title}</h4>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="bg-[#0B1320] text-slate-200 text-xs font-semibold">
            <th className="py-2.5 px-3 w-10 text-center">#</th>
            <th className="py-2.5 px-3">Team</th>
            <th className="py-2.5 px-3 text-right">GP</th>
            <th className="py-2.5 px-3 text-right">W</th>
            <th className="py-2.5 px-3 text-right">D</th>
            <th className="py-2.5 px-3 text-right">L</th>
            {showBoardTotals && (
              <>
                <th className="py-2.5 px-3 text-right hidden sm:table-cell">PF</th>
                <th className="py-2.5 px-3 text-right hidden sm:table-cell">PA</th>
              </>
            )}
            <th className="py-2.5 px-3 text-right text-white">PD</th>
            <th className="py-2.5 px-3 text-right text-white font-bold">PTS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={`${title}-${row.team}`} className="hover:bg-slate-50">
              <td className="py-2 px-3 text-center font-mono tabular-nums text-xs text-slate-500">
                {row.rank}
              </td>
              <td className="py-2 px-3">
                <div className="flex items-center gap-2.5">
                  <TeamCrest teamName={row.team} size="xs" />
                  <span className="font-semibold text-[#0B1320]">{row.team}</span>
                </div>
              </td>
              <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                {row.played}
              </td>
              <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                {row.won}
              </td>
              <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                {row.drawn}
              </td>
              <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                {row.lost}
              </td>
              {showBoardTotals && (
                <>
                  <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-600 hidden sm:table-cell">
                    {typeof row.pointsFor === 'number' ? formatPoints(row.pointsFor) : '—'}
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-600 hidden sm:table-cell">
                    {typeof row.pointsAgainst === 'number' ? formatPoints(row.pointsAgainst) : '—'}
                  </td>
                </>
              )}
              <td
                className={`py-2 px-3 text-right font-mono tabular-nums font-semibold ${
                  row.pointDiff > 0
                    ? 'text-emerald-700'
                    : row.pointDiff < 0
                      ? 'text-rose-700'
                      : 'text-slate-600'
                }`}
              >
                {formatSigned(row.pointDiff)}
              </td>
              <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-[#0B1320]">
                {row.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const BoardArchiveTable: React.FC<{ title: string; rows: PastBoardEntry[] }> = ({
  title,
  rows,
}) => (
  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
      <h4 className="font-display text-sm font-bold text-[#0B1320]">{title}</h4>
      <span className="text-[11px] text-slate-500">* Became a Reserve / Pulled out</span>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="bg-[#0B1320] text-slate-200 text-xs font-semibold">
            <th className="py-2.5 px-3 w-10 text-center">#</th>
            <th className="py-2.5 px-3">Player</th>
            <th className="py-2.5 px-3">Team</th>
            <th className="py-2.5 px-3 text-right">GP</th>
            <th className="py-2.5 px-3 text-right">W</th>
            <th className="py-2.5 px-3 text-right">D</th>
            <th className="py-2.5 px-3 text-right">L</th>
            <th className="py-2.5 px-3 text-right text-white">PD</th>
            <th className="py-2.5 px-3 text-right text-white font-bold">PTS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={`${title}-${row.player}`} className="hover:bg-slate-50">
              <td className="py-2 px-3 text-center font-mono tabular-nums text-xs text-slate-500">
                {row.rank}
              </td>
              <td className="py-2 px-3 font-semibold text-[#0B1320]">{row.player}</td>
              <td className="py-2 px-3">
                <div className="flex items-center gap-2">
                  <TeamCrest teamName={CODE_TO_TEAM_NAME[row.teamCode] || row.teamCode} size="xs" />
                  <span className="text-xs font-medium text-slate-600">{row.teamCode}</span>
                </div>
              </td>
              <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                {row.played}
              </td>
              <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                {row.won}
              </td>
              <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                {row.drawn}
              </td>
              <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                {row.lost}
              </td>
              <td
                className={`py-2 px-3 text-right font-mono tabular-nums font-semibold ${
                  row.pointDiff > 0
                    ? 'text-emerald-700'
                    : row.pointDiff < 0
                      ? 'text-rose-700'
                      : 'text-slate-600'
                }`}
              >
                {formatSigned(row.pointDiff)}
              </td>
              <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-[#0B1320]">
                {formatPoints(row.points)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const PastSeasonsSection: React.FC<PastSeasonsSectionProps> = ({ seasons }) => {
  const mergedSeasons = useMemo(
    () =>
      seasons.map((s) => ({
        ...s,
        ...(PAST_SEASON_DETAILS[s.id] ?? {}),
      })),
    [seasons]
  );

  const [selectedId, setSelectedId] = useState<string>(mergedSeasons[0]?.id ?? '');
  const [subTab, setSubTab] = useState<ArchiveTab>('overview');
  const [roundFilter, setRoundFilter] = useState<string>('ALL');

  const activeSeason = mergedSeasons.find((s) => s.id === selectedId) ?? mergedSeasons[0];
  if (!activeSeason) return null;

  const hasBoards = Boolean(activeSeason.boardRankings);
  const availableTabs: Array<{ id: ArchiveTab; label: string }> = [
    { id: 'overview', label: 'Overview & Awards' },
    { id: 'tables', label: 'League & Shield Tables' },
    ...(hasBoards ? [{ id: 'boards' as const, label: 'Board Rankings' }] : []),
    {
      id: 'knockouts',
      label: activeSeason.breakawayLeague ? 'Knockouts & Breakaway' : 'Knockouts',
    },
    { id: 'fixtures', label: 'Fixtures & Results' },
  ];

  const effectiveTab = availableTabs.some((t) => t.id === subTab) ? subTab : 'overview';

  const leagueRounds = Array.from(
    new Set((activeSeason.leagueMatches ?? []).map((m) => m.roundLabel))
  );
  const visibleMatches =
    roundFilter === 'ALL'
      ? activeSeason.leagueMatches ?? []
      : (activeSeason.leagueMatches ?? []).filter((m) => m.roundLabel === roundFilter);

  return (
    <section id="history" className="pb-12 lg:pb-14 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
            Championship Roll of Honour
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1320]">
            Past Seasons Archive
          </h2>
        </div>

        {/* Season Selector */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start md:self-auto">
          {mergedSeasons.map((season) => (
            <button
              key={season.id}
              type="button"
              onClick={() => {
                setSelectedId(season.id);
                setRoundFilter('ALL');
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeSeason.id === season.id
                  ? 'bg-white text-[#0B1320] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1320]'
              }`}
            >
              {season.year}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-6">
        {/* Season Header + Sub-tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0096C7]/10 text-[#0077B6] flex items-center justify-center shrink-0">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#0B1320]">
                {activeSeason.title}
              </h3>
              <p className="text-xs text-slate-500">
                Final: {activeSeason.finalScore || '—'} · Bronze Final: {activeSeason.bronzeScore || '—'}
                {activeSeason.year === '2024–25' &&
                  ' · Inaugural season (Dec 2024 – 2025)'}
              </p>
            </div>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto">
            {availableTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  effectiveTab === t.id
                    ? 'bg-white text-[#0B1320] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1320]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Overview & Awards */}
        {effectiveTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex items-center gap-3">
                <TeamCrest teamName={activeSeason.champion} size="md" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Champions</p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#0B1320] truncate">
                    {activeSeason.champion}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex items-center gap-3">
                <TeamCrest teamName={activeSeason.runnerUp} size="md" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Runners-Up</p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#0B1320] truncate">
                    {activeSeason.runnerUp}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex items-center gap-3">
                <TeamCrest teamName={activeSeason.thirdPlace} size="md" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">3rd Place</p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#0B1320] truncate">
                    {activeSeason.thirdPlace}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                <p className="text-xs text-slate-500">Shields &amp; Honours</p>
                <div className="mt-1.5 space-y-1 text-xs font-semibold text-[#0B1320]">
                  {activeSeason.christchurchShieldWinner && (
                    <p>Christchurch Shield: {activeSeason.christchurchShieldWinner}</p>
                  )}
                  {activeSeason.malvernShieldWinner && (
                    <p>Malvern Shield: {activeSeason.malvernShieldWinner}</p>
                  )}
                  {activeSeason.oxfordShieldWinner && (
                    <p>Oxford Shield: {activeSeason.oxfordShieldWinner}</p>
                  )}
                  {activeSeason.plateWinner && <p>UCC Plate: {activeSeason.plateWinner}</p>}
                  {activeSeason.teamResilienceWinner && (
                    <p>Team Resilience Award: {activeSeason.teamResilienceWinner}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {activeSeason.teamOfTournament && activeSeason.teamOfTournament.length > 0 && (
                <div className="rounded-xl border border-slate-200 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Trophy className="w-4 h-4 text-[#0077B6]" />
                    <h4 className="font-display text-sm font-bold text-[#0B1320]">
                      Team of the Tournament
                    </h4>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {activeSeason.teamOfTournament.map((item) => (
                      <div
                        key={item.board}
                        className="py-2.5 flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="text-xs font-semibold text-slate-500">{item.board}</span>
                        <div className="flex items-center gap-2">
                          <TeamCrest teamName={item.team} size="xs" />
                          <span className="font-semibold text-[#0B1320]">{item.player}</span>
                          <span className="text-xs text-slate-500">({item.team})</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 p-5 space-y-4">
                {activeSeason.playerOfTournament && (
                  <div>
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#0077B6]" />
                      <h4 className="font-display text-sm font-bold text-[#0B1320]">
                        Player of the Tournament
                      </h4>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#0077B6]">
                      {activeSeason.playerOfTournament}
                    </p>
                  </div>
                )}

                {activeSeason.individualAwards && activeSeason.individualAwards.length > 0 && (
                  <div>
                    <h4 className="font-display text-sm font-bold text-[#0B1320] mb-2">
                      Individual Accolades
                    </h4>
                    <div className="divide-y divide-slate-100">
                      {activeSeason.individualAwards.map((a, idx) => (
                        <div
                          key={`${a.award}-${a.player}-${idx}`}
                          className="py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-medium text-slate-500">{a.award}</span>
                          <div className="flex items-center gap-2">
                            <TeamCrest teamName={a.team} size="xs" />
                            <span className="font-semibold text-[#0B1320]">{a.player}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {activeSeason.highlights && activeSeason.highlights.length > 0 && (
              <ul className="space-y-1.5 text-sm text-slate-600 pt-1">
                {activeSeason.highlights.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Tab 2: League & Shield Tables */}
        {effectiveTab === 'tables' && (
          <div className="space-y-6">
            {activeSeason.standings && activeSeason.standings.length > 0 && (
              <StandingTableCard
                title={`${activeSeason.year} League Standings`}
                rows={activeSeason.standings}
                showBoardTotals={activeSeason.standings.some(
                  (r) => typeof r.pointsFor === 'number'
                )}
              />
            )}

            {(activeSeason.christchurchStandings || activeSeason.malvernStandings) && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {activeSeason.christchurchStandings && (
                  <StandingTableCard
                    title="Christchurch Shield Table"
                    rows={activeSeason.christchurchStandings}
                    showBoardTotals
                  />
                )}
                {activeSeason.malvernStandings && (
                  <StandingTableCard
                    title="Malvern Shield Table"
                    rows={activeSeason.malvernStandings}
                    showBoardTotals
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Board Rankings (2026) */}
        {effectiveTab === 'boards' && activeSeason.boardRankings && (
          <div className="space-y-6">
            <BoardArchiveTable
              title="Board 1 Final Standings"
              rows={activeSeason.boardRankings.board1}
            />
            <BoardArchiveTable
              title="Board 2 Final Standings"
              rows={activeSeason.boardRankings.board2}
            />
            <BoardArchiveTable
              title="Board 3 Final Standings"
              rows={activeSeason.boardRankings.board3}
            />
          </div>
        )}

        {/* Tab 4: Knockouts & Breakaway League */}
        {effectiveTab === 'knockouts' && (
          <div className="space-y-8">
            {activeSeason.knockouts && activeSeason.knockouts.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {activeSeason.knockouts.map((ko, idx) => (
                  <div
                    key={`${ko.roundLabel}-${idx}`}
                    className="border border-slate-200 rounded-xl p-4 bg-slate-50/60 space-y-3"
                  >
                    <div>
                      <span className="text-xs font-semibold text-[#0077B6]">{ko.roundLabel}</span>
                    </div>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-sm font-bold text-[#0B1320]">
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <TeamCrest teamName={ko.homeTeam} size="xs" />
                        <span className="truncate">{ko.homeTeam}</span>
                      </span>
                      <span className="font-mono tabular-nums text-xs sm:text-sm font-bold text-[#0B1320] px-2 text-center whitespace-nowrap">
                        {ko.score}
                      </span>
                      <span className="inline-flex items-center justify-end gap-2 min-w-0">
                        <span className="truncate text-right">{ko.awayTeam}</span>
                        <TeamCrest teamName={ko.awayTeam} size="xs" />
                      </span>
                    </div>
                    {ko.boards && ko.boards.length > 0 && (
                      <div className="divide-y divide-slate-200/70 border-t border-slate-200/70 pt-2 text-xs">
                        {ko.boards.map((b, bIdx) => (
                          <div key={bIdx} className="py-1.5 grid grid-cols-8 items-center gap-2">
                            <span className="col-span-3 font-medium text-[#0B1320] truncate">
                              {b.homePlayer}
                            </span>
                            <div className="col-span-2 flex flex-col items-center justify-center font-mono tabular-nums leading-tight">
                              <span className="font-semibold text-[#0077B6]">{b.result}</span>
                              {b.rematchResult && (
                                <span className="text-[11px] font-semibold text-slate-600">
                                  {b.rematchResult}
                                </span>
                              )}
                            </div>
                            <span className="col-span-3 text-right font-medium text-[#0B1320] truncate">
                              {b.awayPlayer}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {ko.note && <p className="text-xs text-slate-500">{ko.note}</p>}
                  </div>
                ))}
              </div>
            )}

            {/* 2026 Breakaway League */}
            {activeSeason.breakawayLeague && (
              <div className="border border-slate-200 rounded-xl p-5 space-y-5 bg-slate-50/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#0B1320] text-[#38BDF8] flex items-center justify-center shrink-0">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-display text-base font-bold text-[#0B1320]">
                        2026 Breakaway League
                      </h4>
                      <p className="text-xs text-slate-600">
                        {activeSeason.breakawayLeague.summary}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-xs shrink-0 flex items-center gap-2.5">
                    <TeamCrest teamName={activeSeason.breakawayLeague.champion} size="sm" />
                    <div>
                      <p className="text-slate-500">Breakaway League Champions</p>
                      <p className="font-bold text-[#0B1320]">
                        {activeSeason.breakawayLeague.champion}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        {activeSeason.breakawayLeague.championLineup}
                      </p>
                    </div>
                  </div>
                </div>

                {activeSeason.breakawayLeague.standings &&
                  activeSeason.breakawayLeague.standings.length > 0 && (
                    <StandingTableCard
                      title="2026 Breakaway League Table"
                      rows={activeSeason.breakawayLeague.standings}
                      showBoardTotals
                    />
                  )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeSeason.breakawayLeague.matches.map((m, idx) => (
                    <div
                      key={`${m.roundLabel}-${m.homeTeam}-${m.awayTeam}-${idx}`}
                      className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-2"
                    >
                      <div className="text-xs">
                        <span className="font-semibold text-[#0077B6]">{m.roundLabel}</span>
                      </div>
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs font-semibold text-[#0B1320]">
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <TeamCrest teamName={m.homeTeam} size="xs" />
                          <span className="truncate">{m.homeTeam}</span>
                        </span>
                        <span className="font-mono tabular-nums font-bold text-[#0B1320] px-1.5 text-center whitespace-nowrap">
                          {m.score}
                        </span>
                        <span className="inline-flex items-center justify-end gap-1.5 min-w-0">
                          <span className="truncate text-right">{m.awayTeam}</span>
                          <TeamCrest teamName={m.awayTeam} size="xs" />
                        </span>
                      </div>
                      {m.boards && m.boards.length > 0 && (
                        <div className="pt-1.5 border-t border-slate-100 space-y-1 text-[11px] text-slate-600">
                          {m.boards.map((b, bIdx) => (
                            <div key={bIdx} className="grid grid-cols-8 items-center gap-1">
                              <span className="col-span-3 truncate">{b.homePlayer}</span>
                              <span className="col-span-2 text-center font-mono tabular-nums font-semibold text-[#0077B6]">
                                {b.result}
                              </span>
                              <span className="col-span-3 text-right truncate">{b.awayPlayer}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 5: League Fixtures & Results */}
        {effectiveTab === 'fixtures' && (
          <div className="space-y-4">
            {leagueRounds.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setRoundFilter('ALL')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    roundFilter === 'ALL'
                      ? 'bg-[#0B1320] text-white border-[#0B1320]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  All Rounds
                </button>
                {leagueRounds.map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setRoundFilter(label)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                      roundFilter === label
                        ? 'bg-[#0B1320] text-white border-[#0B1320]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {visibleMatches.map((m, idx) => (
                <div
                  key={`${m.roundLabel}-${m.homeTeam}-${m.awayTeam}-${idx}`}
                  className="rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between gap-3 bg-slate-50/50"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-[11px] font-semibold text-[#0077B6]">{m.roundLabel}</p>
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0B1320]">
                      <TeamCrest teamName={m.homeTeam} size="xs" />
                      <span className="truncate">{m.homeTeam}</span>
                      <span className="text-slate-400 font-normal">vs</span>
                      <span className="truncate">{m.awayTeam}</span>
                      <TeamCrest teamName={m.awayTeam} size="xs" />
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-xs sm:text-sm font-bold text-[#0B1320] shrink-0">
                    {m.score}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
