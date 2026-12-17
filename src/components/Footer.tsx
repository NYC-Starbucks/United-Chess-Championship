import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Team } from '../lib/types';
import { TeamCrest } from './TeamCrest';

interface FooterProps {
  teams: Team[];
  onNavigateAbout: () => void;
  onNavigateContact: () => void;
  onSelectTeam: (team: Team, scope: 'overall' | 'shield') => void;
}

export const Footer: React.FC<FooterProps> = ({
  teams,
  onNavigateAbout,
  onNavigateContact,
  onSelectTeam,
}) => {
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const leagueTeams = [...teams]
    .sort((a, b) => a.seedOrder - b.seedOrder)
    .slice(0, 8);

  return (
    <footer className="bg-[#060B14] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8 space-y-9">
        {/* Centered UCC Crest */}
        <div className="flex flex-col items-center text-center">
          <img
            src="/assets/aistudio/United_Chess_Championship_Logo_d3884d32.png"
            alt="United Chess Championship Logo"
            referrerPolicy="no-referrer"
            className="w-14 h-14 object-contain"
          />
        </div>

        {/* Official Partners Space (intentionally blank until partners are onboarded) */}
        <div className="text-center">
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-slate-200">
            OFFICIAL PARTNERS
          </p>
          <div className="min-h-[56px]" aria-label="Official partners reserved space" />
        </div>

        {/* Follow the UCC Social Icons */}
        <div className="text-center space-y-4">
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-slate-200">
            FOLLOW THE UCC
          </p>

          <div className="flex items-center justify-center gap-6">
            {/* X (Twitter) */}
            <button
              type="button"
              aria-label="Follow UCC on X"
              onClick={() =>
                setSocialNotice('No X (Twitter) account for the tournament created yet.')
              }
              className="p-2 text-slate-200 hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </button>

            {/* Instagram */}
            <button
              type="button"
              aria-label="Follow UCC on Instagram"
              onClick={() =>
                setSocialNotice('No Instagram account for the tournament created yet.')
              }
              className="p-2 text-slate-200 hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </button>

            {/* Facebook */}
            <button
              type="button"
              aria-label="Follow UCC on Facebook"
              onClick={() =>
                setSocialNotice('No Facebook account for the tournament created yet.')
              }
              className="p-2 text-slate-200 hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M13.5 9H16l.5-3H13.5V4.5c0-.9.3-1.5 1.6-1.5H16.6V.3C16.3.2 15.2.1 14 .1c-2.6 0-4.4 1.6-4.4 4.5V6H7v3h2.6v9h3.9V9z" />
              </svg>
            </button>
          </div>

          {socialNotice && (
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-lg bg-[#0B1320] border border-slate-700 text-xs text-slate-200">
              <span>{socialNotice}</span>
              <button
                type="button"
                onClick={() => setSocialNotice(null)}
                aria-label="Dismiss notice"
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Footer Text Links (About UCC & Contact) */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-x-12 gap-y-3 text-xs font-bold tracking-[0.18em] uppercase text-slate-200">
          <button
            type="button"
            onClick={onNavigateAbout}
            className="hover:text-[#38BDF8] transition-colors cursor-pointer"
          >
            ABOUT UCC
          </button>
          <button
            type="button"
            onClick={onNavigateContact}
            className="hover:text-[#38BDF8] transition-colors cursor-pointer"
          >
            CONTACT
          </button>
        </div>

        {/* Bottom Copyright Line */}
        <div className="pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
          <span>© 2027 United Chess Championship</span>
          <span>United Chess Championship</span>
        </div>
      </div>

      {/* Bottom White Participating Team Crests Strip */}
      <div className="bg-white border-t border-slate-200 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-center gap-5 sm:gap-8">
          {leagueTeams.map((team) => (
            <button
              key={team.id}
              type="button"
              onClick={() => onSelectTeam(team, 'overall')}
              title={team.name}
              aria-label={`Open ${team.name} team page`}
              className="group p-1 rounded-lg hover:scale-110 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0096C7]"
            >
              {team.logoUrl ? (
                <img
                  src={team.logoUrl}
                  alt={`${team.name} logo`}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 sm:w-11 sm:h-11 object-contain"
                />
              ) : (
                <TeamCrest team={team} size="md" />
              )}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
};
