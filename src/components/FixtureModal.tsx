import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import { formatPoints, resolveFixtureBoardIds } from '../lib/ratings';
import { Fixture, Player, Team } from '../lib/types';
import { isValidChessGameUrl } from '../lib/validation';
import { TeamCrest } from './TeamCrest';

interface FixtureModalProps {
  fixture: Fixture | null;
  teams: Team[];
  players: Player[];
  computedRatings: Map<string, number>;
  onClose: () => void;
}

export const FixtureModal: React.FC<FixtureModalProps> = ({
  fixture,
  teams,
  players,
  computedRatings,
  onClose,
}) => {
  if (!fixture) return null;

  const teamMap = new Map(teams.map((t) => [t.id, t]));
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const playersByTeam = new Map<string, Player[]>();
  for (const p of players) {
    const arr = playersByTeam.get(p.teamId) ?? [];
    arr.push(p);
    playersByTeam.set(p.teamId, arr);
  }

  const home = teamMap.get(fixture.homeTeamId);
  const away = teamMap.get(fixture.awayTeamId);
  const resolved = resolveFixtureBoardIds(fixture, playersByTeam);

  const isDerby =
    fixture.stage === 'league' &&
    Boolean(home?.shield && away?.shield && home.shield === away.shield);

  const boards = [
    {
      num: 1,
      homePlayer: resolved.homeIds[0] ? playerMap.get(resolved.homeIds[0]) : undefined,
      awayPlayer: resolved.awayIds[0] ? playerMap.get(resolved.awayIds[0]) : undefined,
      hScore: fixture.homeBoard1Score,
      aScore: fixture.awayBoard1Score,
      gameUrl: fixture.board1GameUrl,
    },
    {
      num: 2,
      homePlayer: resolved.homeIds[1] ? playerMap.get(resolved.homeIds[1]) : undefined,
      awayPlayer: resolved.awayIds[1] ? playerMap.get(resolved.awayIds[1]) : undefined,
      hScore: fixture.homeBoard2Score,
      aScore: fixture.awayBoard2Score,
      gameUrl: fixture.board2GameUrl,
    },
    {
      num: 3,
      homePlayer: resolved.homeIds[2] ? playerMap.get(resolved.homeIds[2]) : undefined,
      awayPlayer: resolved.awayIds[2] ? playerMap.get(resolved.awayIds[2]) : undefined,
      hScore: fixture.homeBoard3Score,
      aScore: fixture.awayBoard3Score,
      gameUrl: fixture.board3GameUrl,
    },
  ];

  const avgRtg = (ids: (string | undefined)[]) => {
    const vals = ids
      .filter((id): id is string => Boolean(id))
      .map((id) => computedRatings.get(id) ?? 1500);
    return vals.length ? Math.round(vals.reduce((s, v) => s + v, 0) / vals.length) : 1500;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs font-semibold text-[#0077B6]">
              Week {fixture.week} · {fixture.deadlineText}
              {isDerby && (
                <span
                  className={`ml-1.5 ${
                    home?.shield === 'Christchurch' ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  · {home?.shield} Derby
                </span>
              )}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-[#0B1320]">
              {home?.name || fixture.homeTeamId} vs {away?.name || fixture.awayTeamId}
            </h3>
            <p className="text-xs text-slate-500">{fixture.platform}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fixture modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2.5">
            <TeamCrest team={home} size="sm" />
            <div>
              <p className="text-sm font-bold text-[#0B1320]">{home?.name}</p>
              <p className="font-mono tabular-nums text-xs text-slate-500">
                Rtg {avgRtg(resolved.homeIds)}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2.5 text-right">
            <div>
              <p className="text-sm font-bold text-[#0B1320]">{away?.name}</p>
              <p className="font-mono tabular-nums text-xs text-slate-500">
                Rtg {avgRtg(resolved.awayIds)}
              </p>
            </div>
            <TeamCrest team={away} size="sm" />
          </div>
        </div>

        <div className="mt-5 divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
          {boards.map((b) => {
            const validGame = isValidChessGameUrl(b.gameUrl);
            const platformName = b.gameUrl?.toLowerCase().includes('lichess.org')
              ? 'Lichess'
              : 'Chess.com';

            const content = (
              <>
                <div className="col-span-4 min-w-0">
                  <p className="font-semibold text-[#0B1320] truncate">
                    {b.homePlayer?.name || 'TBA'}
                  </p>
                  <p className="font-mono tabular-nums text-xs text-slate-500">
                    Rtg {b.homePlayer ? (computedRatings.get(b.homePlayer.id) ?? b.homePlayer.rating) : 1500}
                  </p>
                </div>
                <div className="col-span-3 text-center">
                  <p className="text-[11px] font-semibold text-slate-400">Board {b.num}</p>
                  <p className="font-mono tabular-nums font-bold text-[#0B1320]">
                    {fixture.status === 'completed' &&
                    typeof b.hScore === 'number' &&
                    typeof b.aScore === 'number'
                      ? `${formatPoints(b.hScore)} – ${formatPoints(b.aScore)}`
                      : 'vs'}
                  </p>
                  {validGame && (
                    <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0077B6]">
                      <span>{platformName}</span>
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <div className="col-span-4 text-right min-w-0">
                  <p className="font-semibold text-[#0B1320] truncate">
                    {b.awayPlayer?.name || 'TBA'}
                  </p>
                  <p className="font-mono tabular-nums text-xs text-slate-500">
                    Rtg {b.awayPlayer ? (computedRatings.get(b.awayPlayer.id) ?? b.awayPlayer.rating) : 1500}
                  </p>
                </div>
              </>
            );

            if (validGame) {
              return (
                <a
                  key={b.num}
                  href={b.gameUrl!.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 grid grid-cols-11 items-center gap-2 text-sm hover:bg-sky-50/70 transition-colors cursor-pointer"
                  title={`Open Board ${b.num} game on ${platformName}`}
                >
                  {content}
                </a>
              );
            }

            return (
              <div
                key={b.num}
                className="px-4 py-3 grid grid-cols-11 items-center gap-2 text-sm"
              >
                {content}
              </div>
            );
          })}
        </div>

        {fixture.notes && (
          <p className="mt-4 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
            {fixture.notes}
          </p>
        )}
      </div>
    </div>
  );
};
