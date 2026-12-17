import React, { useEffect } from 'react';
import { ArrowLeft, Mail, MessageCircle, Phone } from 'lucide-react';
import { Fixture, PastSeason, Player, Team } from '../lib/types';
import { FixturesSection } from './FixturesSection';
import { PastSeasonsSection } from './PastSeasonsSection';
import { RulesAndRegistration } from './RulesAndRegistration';

const SubpageHeader: React.FC<{
  eyebrow: string;
  title: string;
  subtitle?: string;
  onBack: () => void;
}> = ({ eyebrow, title, subtitle, onBack }) => (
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

      <p className="mt-4 text-xs font-semibold tracking-wide text-[#38BDF8]">
        {eyebrow}
      </p>
      <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-2 text-sm text-slate-300 max-w-2xl">{subtitle}</p>
      )}
    </div>
  </section>
);

export const SchedulePage: React.FC<{
  fixtures: Fixture[];
  teams: Team[];
  players: Player[];
  currentWeek: number;
  computedRatings: Map<string, number>;
  onSelectFixture: (fixture: Fixture) => void;
  onOpenGamesDb: () => void;
  onBack: () => void;
}> = ({
  fixtures,
  teams,
  players,
  currentWeek,
  computedRatings,
  onSelectFixture,
  onOpenGamesDb,
  onBack,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="pb-14">
      <SubpageHeader
        eyebrow="Match Schedule & Results"
        title="Full 14-Week Schedule"
        subtitle="Browse all 14 league matchweeks, inspect 3-board pairings and lineups, and view weekly results as rounds conclude."
        onBack={onBack}
      />
      <div className="pt-10">
        <FixturesSection
          fixtures={fixtures}
          teams={teams}
          players={players}
          currentWeek={currentWeek}
          computedRatings={computedRatings}
          onSelectFixture={onSelectFixture}
          onOpenGamesDb={onOpenGamesDb}
          defaultFilter="schedule"
        />
      </div>
    </div>
  );
};

export const HistoryPage: React.FC<{
  seasons: PastSeason[];
  onBack: () => void;
}> = ({ seasons, onBack }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="pb-14">
      <SubpageHeader
        eyebrow="Past Seasons Archive"
        title="Championship Roll of Honour"
        subtitle="Official tournament reviews, final league tables, Shield winners, knockout results, and Breakaway League archives from 2024–25 and 2026."
        onBack={onBack}
      />
      <div className="pt-10">
        <PastSeasonsSection seasons={seasons} />
      </div>
    </div>
  );
};

export const AboutPage: React.FC<{
  onBack: () => void;
}> = ({ onBack }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="pb-14">
      <SubpageHeader
        eyebrow="About UCC"
        title="Official Rulebook & Regulations"
        subtitle="Competition format, match schedules, scoring, tiebreak criteria, knockout structure, weekly awards, and UCC Rapid Elo regulations."
        onBack={onBack}
      />
      <div className="pt-10">
        <RulesAndRegistration />
      </div>
    </div>
  );
};

export const ContactPage: React.FC<{
  onBack: () => void;
}> = ({ onBack }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="pb-16">
      <SubpageHeader
        eyebrow="Championship Administration"
        title="Contact the UCC"
        subtitle="Reach the United Chess Championship management team for squad registrations, substitutions, disputes, or partnership enquiries."
        onBack={onBack}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-10 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
              Tournament Manager
            </p>
            <h2 className="font-display text-xl font-bold text-[#0B1320]">
              Chulumanco Njenjesi
            </h2>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-semibold">
              <a
                href="tel:+27648634848"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 text-[#0B1320] hover:bg-slate-200 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#0077B6]" />
                <span>Call (+27 64 863 4848)</span>
              </a>
              <a
                href="https://wa.me/27648634848"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
              Deputy Tournament Manager
            </p>
            <h2 className="font-display text-xl font-bold text-[#0B1320]">
              Leroy Lone
            </h2>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-semibold">
              <a
                href="tel:+26775559970"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 text-[#0B1320] hover:bg-slate-200 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#0077B6]" />
                <span>Call (+267 75 559 970)</span>
              </a>
              <a
                href="https://wa.me/26775559970"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0B1320] text-[#38BDF8] flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
                Official Tournament Email
              </p>
              <a
                href="mailto:dryossolutions@gmail.com"
                className="mt-0.5 block font-display text-lg font-bold text-[#0B1320] hover:text-[#0077B6] transition-colors"
              >
                dryossolutions@gmail.com
              </a>
            </div>
          </div>
          <a
            href="mailto:dryossolutions@gmail.com"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] transition-colors shrink-0 self-start sm:self-auto"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Send Email</span>
          </a>
        </div>
      </div>
    </div>
  );
};
