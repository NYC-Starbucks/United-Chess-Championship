import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { formatPoints, formatSigned } from '../lib/ratings';
import { Player, PlayerRankingRow } from '../lib/types';
import { TeamCrest } from './TeamCrest';

interface BoardRankingsSectionProps {
  rankings: PlayerRankingRow[];
  onSelectPlayer: (player: Player) => void;
}

type BoardFilter = '1' | '2' | '3' | '4' | 'all';

const BOARD_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Board 1',
  2: 'Board 2',
  3: 'Board 3',
  4: 'Reserve',
};

export const BoardRankingsSection: React.FC<BoardRankingsSectionProps> = ({
  rankings,
  onSelectPlayer,
}) => {
  const [boardTab, setBoardTab] = useState<BoardFilter>('1');
  const [queryText, setQueryText] = useState('');

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return rankings.filter((row) => {
      if (boardTab !== 'all' && String(row.player.board) !== boardTab) return false;
      if (!q) return true;
      return (
        row.player.name.toLowerCase().includes(q) ||
        (row.team?.name.toLowerCase().includes(q) ?? false) ||
        (row.team?.shortCode.toLowerCase().includes(q) ?? false)
      );
    });
  }, [rankings, boardTab, queryText]);

  const showBoardColumn = boardTab === 'all';

  return (
    <section id="board-rankings" className="pb-12 lg:pb-14 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
            Board Leaderboards &amp; Live Elo
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1320]">
            Individual Standings
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Board Filter Segmented Tabs */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
            {(
              [
                { id: '1', label: 'Board 1' },
                { id: '2', label: 'Board 2' },
                { id: '3', label: 'Board 3' },
                { id: '4', label: 'Reserves' },
                { id: 'all', label: 'All Players' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setBoardTab(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  boardTab === item.id
                    ? 'bg-white text-[#0B1320] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1320]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search player or club..."
              className="pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-[#0B1320] placeholder:text-slate-400 focus:outline-none focus:border-[#0096C7] w-full sm:w-52"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0B1320] text-slate-200 text-xs font-semibold">
                <th className="py-3 px-3 sm:px-4 w-10 text-center">#</th>
                <th className="py-3 px-3 sm:px-4">Player</th>
                {showBoardColumn && <th className="py-3 px-2 sm:px-3">Board</th>}
                <th className="py-3 px-2 sm:px-3 text-right">Rtg</th>
                <th className="py-3 px-2 sm:px-3 text-right">TPR</th>
                <th className="py-3 px-2 sm:px-3 text-right">P</th>
                <th className="py-3 px-2 sm:px-3 text-right">W</th>
                <th className="py-3 px-2 sm:px-3 text-right">D</th>
                <th className="py-3 px-2 sm:px-3 text-right">L</th>
                <th
                  className="py-3 px-2 sm:px-3 text-right text-white"
                  title="Individual Point Difference (Wins minus Losses)"
                >
                  PD
                </th>
                <th className="py-3 px-3 sm:px-4 text-right font-bold text-white">Pts</th>
                <th className="py-3 px-3 sm:px-4 text-right hidden md:table-cell">Form</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={showBoardColumn ? 12 : 11} className="py-8 text-center text-sm text-slate-500">
                    No players match your search filter.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => {
                  const pdClass =
                    row.pointDiff > 0
                      ? 'text-emerald-700 font-semibold'
                      : row.pointDiff < 0
                        ? 'text-rose-700 font-semibold'
                        : 'text-slate-600';

                  return (
                    <tr
                      key={row.player.id}
                      onClick={() => onSelectPlayer(row.player)}
                      className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-3 sm:px-4 text-center font-mono tabular-nums text-xs font-semibold text-slate-500">
                        <span
                          className={`inline-block w-6 py-0.5 rounded ${
                            idx === 0 ? 'bg-emerald-50 text-emerald-700' : ''
                          }`}
                        >
                          {idx + 1}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 sm:px-4">
                        <div className="flex items-center gap-2.5 min-w-[150px]">
                          <TeamCrest team={row.team} size="xs" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0B1320] truncate">
                              {row.player.name}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {row.team?.name || 'Unassigned'}
                            </p>
                          </div>
                        </div>
                      </td>
                      {showBoardColumn && (
                        <td className="py-2.5 px-2 sm:px-3 text-xs font-medium text-slate-600 whitespace-nowrap">
                          {BOARD_LABELS[row.player.board]}
                        </td>
                      )}
                      <td className="py-2.5 px-2 sm:px-3 text-right font-mono tabular-nums text-xs font-semibold text-[#0077B6]">
                        {row.rating}
                        {row.ratingDelta !== 0 && (
                          <span
                            className={`ml-1 text-[11px] ${
                              row.ratingDelta > 0 ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            ({formatSigned(row.ratingDelta)})
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 sm:px-3 text-right font-mono tabular-nums text-xs text-slate-600">
                        {row.tpr !== null ? row.tpr : '—'}
                      </td>
                      <td className="py-2.5 px-2 sm:px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.played}
                      </td>
                      <td className="py-2.5 px-2 sm:px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.won}
                      </td>
                      <td className="py-2.5 px-2 sm:px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.drawn}
                      </td>
                      <td className="py-2.5 px-2 sm:px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.lost}
                      </td>
                      <td className={`py-2.5 px-2 sm:px-3 text-right font-mono tabular-nums ${pdClass}`}>
                        {formatSigned(row.pointDiff)}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums font-bold text-[#0B1320]">
                        {formatPoints(row.points)}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 text-right hidden md:table-cell">
                        {row.form.length === 0 ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold">
                            {row.form.map((res, i) => (
                              <span
                                key={i}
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
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>UCC Rapid Elo (K = 20) · PD = Point Difference (Wins − Losses) · Click any player for profile</span>
          <span>Tiebreaks: Points · Wins · PD (W − L) · Head-to-Head</span>
        </div>
      </div>
    </section>
  );
};
