import React from 'react';
import { LeagueConfig } from '../lib/types';

interface HeroProps {
  league: LeagueConfig;
  hasRegistered: boolean;
  onOpenRegister: () => void;
  onOpenProfile: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  league,
  hasRegistered,
  onOpenRegister,
  onOpenProfile,
}) => {
  const statusLine = league.seasonStarted
    ? `Matchweek ${league.currentWeek} of ${league.totalWeeks}`
    : 'Pre-Season Preparations';

  return (
    <section
      id="top"
      className="bg-[#060B14] text-white border-b border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Focal Column */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div>
              <div className="text-sm font-medium text-[#38BDF8] space-y-0.5">
                <p>{league.season} Season</p>
                <p className="text-slate-300">{statusLine}</p>
              </div>

              <h1
                className="mt-4 font-display font-extrabold tracking-tight text-white leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)' }}
              >
                {league.name}
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                An exhilarating 14-week league featuring 8 teams, each composed of 3 players and 1 optional reserve.
              </p>

              <div className="mt-7">
                {!hasRegistered ? (
                  <button
                    type="button"
                    onClick={onOpenRegister}
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold rounded-lg bg-[#00B4D8] text-[#060B14] hover:bg-[#38BDF8] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Register for {league.season}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenProfile}
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold rounded-lg bg-[#0B1320] border border-[#38BDF8]/50 text-[#38BDF8] hover:bg-[#00B4D8] hover:text-[#060B14] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    View My Profile
                  </button>
                )}
              </div>
            </div>

            {/* Stage Architecture Overview (League + Knockouts) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="rounded-xl bg-[#0B1320] border border-slate-800 p-4">
                <p className="text-xs font-medium text-[#38BDF8]">Stage 1 · League Phase</p>
                <p className="mt-1 font-display text-lg font-bold text-white">
                  8 Teams · 14 Rounds
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Double round-robin on Chess.com or Lichess with weekly 3-board matches.
                </p>
              </div>
              <div className="rounded-xl bg-[#0B1320] border border-slate-800 p-4">
                <p className="text-xs font-medium text-[#38BDF8]">Stage 2 · Knockout Finals</p>
                <p className="mt-1 font-display text-lg font-bold text-white">
                  Top 4 Advance · 2 Weeks
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Semi-Finals (1v4, 2v3), Bronze Final, and Grand Final championship tie.
                </p>
              </div>
            </div>
          </div>

          {/* Right Trophy Carrier */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex-1 rounded-2xl bg-[#0B1320] border border-slate-800 p-6 flex flex-col items-center justify-center text-center">
              <div className="w-full max-w-xs aspect-square flex items-center justify-center">
                <img
                  src="/assets/aistudio/UCC_Trophy_4e031c40.png"
                  alt="The United Chess Championship Trophy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain drop-shadow-[0_12px_28px_rgba(0,180,216,0.25)]"
                />
              </div>
              <p className="mt-4 font-display text-base font-semibold text-white">
                The United Chess Championship Trophy
              </p>
            </div>
          </div>
        </div>

        {/* Bottom 3-Column Utility Strip */}
        <div className="mt-10 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-[#0B1320] border border-slate-800 px-4 py-3">
            <p className="text-xs text-slate-400">Format</p>
            <p className="mt-0.5 text-sm font-semibold text-white">
              14-Round Double Round-Robin + 2-Week Knockouts
            </p>
          </div>
          <div className="rounded-xl bg-[#0B1320] border border-slate-800 px-4 py-3">
            <p className="text-xs text-slate-400">Time Control</p>
            <p className="mt-0.5 text-sm font-semibold text-white">
              10+0
            </p>
          </div>
          <div className="rounded-xl bg-[#0B1320] border border-slate-800 px-4 py-3">
            <p className="text-xs text-slate-400">Matchweek</p>
            <p className="mt-0.5 text-sm font-semibold text-white">
              Monday – Sunday 19:00 CAT
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
