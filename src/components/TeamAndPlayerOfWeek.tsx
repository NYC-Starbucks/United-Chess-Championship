import React from 'react';
import { Award, ArrowRight, Trophy } from 'lucide-react';
import { LeagueConfig, Player, Team } from '../lib/types';
import { TeamCrest } from './TeamCrest';

interface TeamAndPlayerOfWeekProps {
  league: LeagueConfig;
  players: Player[];
  teams: Team[];
  computedRatings: Map<string, number>;
  onSelectPlayer: (player: Player) => void;
}

export const TeamAndPlayerOfWeek: React.FC<TeamAndPlayerOfWeekProps> = ({
  league,
  players,
  teams,
  computedRatings,
  onSelectPlayer,
}) => {
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const teamMap = new Map(teams.map((t) => [t.id, t]));

  const totwSlots = [
    { label: 'Board 1', player: league.teamOfWeekBoard1Id ? playerMap.get(league.teamOfWeekBoard1Id) : undefined },
    { label: 'Board 2', player: league.teamOfWeekBoard2Id ? playerMap.get(league.teamOfWeekBoard2Id) : undefined },
    { label: 'Board 3', player: league.teamOfWeekBoard3Id ? playerMap.get(league.teamOfWeekBoard3Id) : undefined },
  ];

  const potw = league.playerOfWeekId ? playerMap.get(league.playerOfWeekId) : undefined;
  const potwTeam = potw ? teamMap.get(potw.teamId) : undefined;

  return (
    <section id="honours" className="pb-12 lg:pb-14 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
            Weekly Recognition
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1320]">
            {league.season} Weekly Honours
          </h2>
        </div>

        <a
          href="#rules"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0077B6] hover:text-[#0096C7] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Selection Criteria</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team of the Week */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#0096C7]/10 text-[#0077B6] flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#0B1320]">
                Team of the Week
              </h3>
            </div>
            <span className="text-xs text-slate-500">Week {league.currentWeek}</span>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {totwSlots.map((slot) => {
              const p = slot.player;
              const t = p ? teamMap.get(p.teamId) : undefined;
              const rtg = p ? (computedRatings.get(p.id) ?? p.rating) : null;

              return (
                <div
                  key={slot.label}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <span className="text-xs font-semibold text-slate-500 w-16 shrink-0">
                    {slot.label}
                  </span>
                  {p ? (
                    <button
                      type="button"
                      onClick={() => onSelectPlayer(p)}
                      className="flex-1 flex items-center justify-between gap-3 text-left hover:text-[#0096C7] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <TeamCrest team={t} size="xs" />
                        <span className="font-semibold text-sm text-[#0B1320] truncate">
                          {p.name}
                        </span>
                        <span className="text-xs text-slate-500 truncate">
                          {t?.shortCode}
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-xs font-semibold text-[#0077B6] shrink-0">
                        Rtg {rtg}
                      </span>
                    </button>
                  ) : (
                    <span className="flex-1 text-sm text-slate-400">Awaiting selection</span>
                  )}
                </div>
              );
            })}
          </div>

          {league.teamOfWeekNote && (
            <p className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
              {league.teamOfWeekNote}
            </p>
          )}
        </div>

        {/* Player of the Week */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#0096C7]/10 text-[#0077B6] flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B1320]">
                  Player of the Week
                </h3>
              </div>
              <span className="text-xs text-slate-500">Week {league.currentWeek}</span>
            </div>

            {potw ? (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onSelectPlayer(potw)}
                  className="w-full text-left flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <TeamCrest team={potwTeam} size="md" />
                    <div className="min-w-0">
                      <p className="font-display text-lg font-bold text-[#0B1320] truncate">
                        {potw.name}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {potwTeam?.name} · Board {potw.board === 4 ? 'Reserve' : potw.board}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-slate-500">Rtg</p>
                    <p className="font-mono tabular-nums text-lg font-bold text-[#0077B6]">
                      {computedRatings.get(potw.id) ?? potw.rating}
                    </p>
                  </div>
                </button>
                {league.playerOfWeekNote && (
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {league.playerOfWeekNote}
                  </p>
                )}
              </div>
            ) : (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-slate-500">
                  Awaiting Week {league.currentWeek} selection
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Published by the Tournament Desk following matchweek completion.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
