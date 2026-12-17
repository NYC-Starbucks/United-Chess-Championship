import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Database, ExternalLink, Search } from 'lucide-react';
import { formatPoints, resolveFixtureBoardIds } from '../lib/ratings';
import { Fixture, Player, Team } from '../lib/types';
import { isValidChessGameUrl } from '../lib/validation';
import { TeamCrest } from './TeamCrest';

interface GamesDatabasePageProps {
  fixtures: Fixture[];
  teams: Team[];
  players: Player[];
  onBack: () => void;
  onViewFixtures: () => void;
  onSelectTeam: (team: Team, scope: 'overall' | 'shield') => void;
  onSelectPlayer: (player: Player) => void;
  onSelectFixture: (fixture: Fixture) => void;
}

interface GameDatabaseRow {
  id: string;
  fixture: Fixture;
  week: number;
  stageLabel: string;
  board: 1 | 2 | 3;
  homeTeam: Team | undefined;
  awayTeam: Team | undefined;
  homePlayer: Player | undefined;
  awayPlayer: Player | undefined;
  homeScore: number | undefined;
  awayScore: number | undefined;
  gameUrl: string;
  platform: 'Chess.com' | 'Lichess';
}

function getGamePlatform(url: string): 'Chess.com' | 'Lichess' {
  return url.toLowerCase().includes('lichess.org') ? 'Lichess' : 'Chess.com';
}

function formatStageLabel(stage: Fixture['stage']): string {
  switch (stage) {
    case 'semi-final':
      return 'Semi-Final';
    case 'final':
      return 'Grand Final';
    case 'bronze-final':
      return 'Bronze Final';
    default:
      return 'League';
  }
}

export const GamesDatabasePage: React.FC<GamesDatabasePageProps> = ({
  fixtures,
  teams,
  players,
  onBack,
  onViewFixtures,
  onSelectTeam,
  onSelectPlayer,
  onSelectFixture,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [weekFilter, setWeekFilter] = useState<string>('all');
  const [boardFilter, setBoardFilter] = useState<string>('all');
  const [teamFilter, setTeamFilter] = useState<string>('all');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);
  const playerMap = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);
  const playersByTeam = useMemo(() => {
    const m = new Map<string, Player[]>();
    for (const p of players) {
      const arr = m.get(p.teamId) ?? [];
      arr.push(p);
      m.set(p.teamId, arr);
    }
    for (const [tid, list] of m.entries()) {
      list.sort(
        (a, b) => a.board - b.board || a.name.localeCompare(b.name, undefined, { numeric: true })
      );
      m.set(tid, list);
    }
    return m;
  }, [players]);

  const allGames = useMemo<GameDatabaseRow[]>(() => {
    const rows: GameDatabaseRow[] = [];
    const sorted = [...fixtures].sort(
      (a, b) => a.week - b.week || a.id.localeCompare(b.id)
    );

    for (const fx of sorted) {
      const { homeIds, awayIds } = resolveFixtureBoardIds(fx, playersByTeam);
      const boards: Array<{
        board: 1 | 2 | 3;
        hId?: string;
        aId?: string;
        hScore?: number;
        aScore?: number;
        url?: string;
      }> = [
        {
          board: 1,
          hId: homeIds[0],
          aId: awayIds[0],
          hScore: fx.homeBoard1Score,
          aScore: fx.awayBoard1Score,
          url: fx.board1GameUrl,
        },
        {
          board: 2,
          hId: homeIds[1],
          aId: awayIds[1],
          hScore: fx.homeBoard2Score,
          aScore: fx.awayBoard2Score,
          url: fx.board2GameUrl,
        },
        {
          board: 3,
          hId: homeIds[2],
          aId: awayIds[2],
          hScore: fx.homeBoard3Score,
          aScore: fx.awayBoard3Score,
          url: fx.board3GameUrl,
        },
      ];

      for (const b of boards) {
        if (!isValidChessGameUrl(b.url)) continue;
        rows.push({
          id: `${fx.id}-b${b.board}`,
          fixture: fx,
          week: fx.week,
          stageLabel: formatStageLabel(fx.stage),
          board: b.board,
          homeTeam: teamMap.get(fx.homeTeamId),
          awayTeam: teamMap.get(fx.awayTeamId),
          homePlayer: b.hId ? playerMap.get(b.hId) : undefined,
          awayPlayer: b.aId ? playerMap.get(b.aId) : undefined,
          homeScore: b.hScore,
          awayScore: b.aScore,
          gameUrl: b.url.trim(),
          platform: getGamePlatform(b.url),
        });
      }
    }

    return rows;
  }, [fixtures, playersByTeam, teamMap, playerMap]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGames.filter((g) => {
      if (weekFilter !== 'all' && String(g.week) !== weekFilter) return false;
      if (boardFilter !== 'all' && String(g.board) !== boardFilter) return false;
      if (
        teamFilter !== 'all' &&
        g.fixture.homeTeamId !== teamFilter &&
        g.fixture.awayTeamId !== teamFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        (g.homePlayer?.name.toLowerCase().includes(q) ?? false) ||
        (g.awayPlayer?.name.toLowerCase().includes(q) ?? false) ||
        (g.homeTeam?.name.toLowerCase().includes(q) ?? false) ||
        (g.awayTeam?.name.toLowerCase().includes(q) ?? false) ||
        g.platform.toLowerCase().includes(q)
      );
    });
  }, [allGames, searchQuery, weekFilter, boardFilter, teamFilter]);

  const chessComCount = allGames.filter((g) => g.platform === 'Chess.com').length;
  const lichessCount = allGames.filter((g) => g.platform === 'Lichess').length;
  const roundsCovered = new Set(allGames.map((g) => g.week)).size;

  return (
    <div className="pb-16">
      {/* Dark Database Header */}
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

          <div className="mt-5 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-[#38BDF8] flex items-center gap-2">
                <Database className="w-3.5 h-3.5" />
                <span>2027 Season Match Archive</span>
              </p>
              <h1 className="mt-1.5 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                2027 Games Database
              </h1>
              <p className="mt-2 text-sm text-slate-300 max-w-2xl">
                Official directory of Chess.com and Lichess game links from every Board 1, Board 2, and Board 3 fixture across the 2027 season.
              </p>
            </div>
          </div>

          {/* Summary KPI Grid */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Recorded Games', value: String(allGames.length), accent: true },
              { label: 'Chess.com Links', value: String(chessComCount), accent: false },
              { label: 'Lichess Links', value: String(lichessCount), accent: false },
              { label: 'Matchweeks Indexed', value: `${roundsCovered} / 14`, accent: false },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl bg-[#0B1320] border border-slate-800 px-4 py-3"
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 space-y-6">
        {/* Filter Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search player, club, or platform..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0B1320] placeholder:text-slate-400 focus:outline-none focus:border-[#0096C7]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <select
              value={weekFilter}
              onChange={(e) => setWeekFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg bg-white text-[#0B1320] font-medium"
            >
              <option value="all">All Matchweeks</option>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((w) => (
                <option key={w} value={String(w)}>
                  Week {w}
                </option>
              ))}
            </select>

            <select
              value={boardFilter}
              onChange={(e) => setBoardFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg bg-white text-[#0B1320] font-medium"
            >
              <option value="all">All Boards</option>
              <option value="1">Board 1</option>
              <option value="2">Board 2</option>
              <option value="3">Board 3</option>
            </select>

            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg bg-white text-[#0B1320] font-medium"
            >
              <option value="all">All Clubs</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Games Table or Blank Pre-Season Empty State */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          {allGames.length === 0 ? (
            <div className="px-6 py-14 text-center max-w-xl mx-auto space-y-4">
              <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0077B6]">
                <Database className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-lg font-bold text-[#0B1320]">
                  No 2027 Games Recorded Yet
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  The 2027 season has not started yet, so the Games Database is currently empty. As rounds are played and Chess.com or Lichess game links are added by Tournament Management, every board game will be indexed here.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onViewFixtures}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] transition-colors cursor-pointer"
                >
                  <span>View 2027 Fixtures</span>
                </button>
              </div>
            </div>
          ) : filteredGames.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No recorded games match your selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#0B1320] text-slate-200 text-xs font-semibold">
                    <th className="py-3 px-4">Round</th>
                    <th className="py-3 px-3">Board</th>
                    <th className="py-3 px-4">White (Home)</th>
                    <th className="py-3 px-3 text-center">Result</th>
                    <th className="py-3 px-4">Black (Away)</th>
                    <th className="py-3 px-4 text-right text-white">Game Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredGames.map((entry) => {
                    const hasScore =
                      entry.fixture.status === 'completed' &&
                      typeof entry.homeScore === 'number' &&
                      typeof entry.awayScore === 'number';

                    return (
                      <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onSelectFixture(entry.fixture)}
                            className="text-left hover:text-[#0077B6] cursor-pointer"
                          >
                            <span className="font-mono tabular-nums text-xs font-semibold text-[#0B1320] block">
                              Week {entry.week}
                            </span>
                            <span className="text-[11px] text-slate-500">{entry.stageLabel}</span>
                          </button>
                        </td>

                        <td className="py-3 px-3 text-xs font-medium text-slate-600 whitespace-nowrap">
                          Board {entry.board}
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5 min-w-[160px]">
                            <TeamCrest team={entry.homeTeam} size="xs" />
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() =>
                                  entry.homePlayer && onSelectPlayer(entry.homePlayer)
                                }
                                className="font-semibold text-[#0B1320] hover:text-[#0077B6] truncate block text-left cursor-pointer"
                              >
                                {entry.homePlayer?.name || 'TBA'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  entry.homeTeam && onSelectTeam(entry.homeTeam, 'overall')
                                }
                                className="text-xs text-slate-500 hover:text-[#0077B6] truncate block text-left cursor-pointer"
                              >
                                {entry.homeTeam?.name || 'Home'}
                              </button>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onSelectFixture(entry.fixture)}
                            className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 font-mono tabular-nums text-xs font-semibold text-[#0B1320] cursor-pointer"
                          >
                            {hasScore
                              ? `${formatPoints(entry.homeScore!)} – ${formatPoints(
                                  entry.awayScore!
                                )}`
                              : 'vs'}
                          </button>
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5 min-w-[160px]">
                            <TeamCrest team={entry.awayTeam} size="xs" />
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() =>
                                  entry.awayPlayer && onSelectPlayer(entry.awayPlayer)
                                }
                                className="font-semibold text-[#0B1320] hover:text-[#0077B6] truncate block text-left cursor-pointer"
                              >
                                {entry.awayPlayer?.name || 'TBA'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  entry.awayTeam && onSelectTeam(entry.awayTeam, 'overall')
                                }
                                className="text-xs text-slate-500 hover:text-[#0077B6] truncate block text-left cursor-pointer"
                              >
                                {entry.awayTeam?.name || 'Away'}
                              </button>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <a
                            href={entry.gameUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#0077B6] hover:border-[#0096C7] hover:bg-sky-50/50 transition-colors"
                          >
                            <span>{entry.platform}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
