import React, { useEffect } from 'react';
import { ArrowLeft, Award, Shield, Trophy } from 'lucide-react';
import {
  Fixture,
  Player,
  PlayerRankingRow,
  Team,
  TeamStandingRow,
} from '../lib/types';
import { BoardRankingsSection } from './BoardRankingsSection';
import { StandingsSection } from './StandingsSection';

export type StandingsTab = 'overall' | 'shields' | 'individual';

interface StandingsPageProps {
  tab: StandingsTab;
  onChangeTab: (tab: StandingsTab) => void;
  fixtures: Fixture[];
  overallStandings: TeamStandingRow[];
  christchurchStandings: TeamStandingRow[];
  malvernStandings: TeamStandingRow[];
  playerRankings: PlayerRankingRow[];
  onBack: () => void;
  onSelectTeam: (team: Team, scope: 'overall' | 'shield') => void;
  onSelectPlayer: (player: Player) => void;
}

export const StandingsPage: React.FC<StandingsPageProps> = ({
  tab,
  onChangeTab,
  fixtures,
  overallStandings,
  christchurchStandings,
  malvernStandings,
  playerRankings,
  onBack,
  onSelectTeam,
  onSelectPlayer,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [tab]);

  const titles: Record<StandingsTab, { eyebrow: string; title: string }> = {
    overall: {
      eyebrow: 'Main Tournament Table',
      title: '2027 Overall League Standings',
    },
    shields: {
      eyebrow: 'Intra-Group Competitions',
      title: '2027 Shield Standings',
    },
    individual: {
      eyebrow: 'Board Leaderboards & Live Elo',
      title: '2027 Individual Standings',
    },
  };

  return (
    <div className="pb-14">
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
            {titles[tab].eyebrow}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            {titles[tab].title}
          </h1>

          <div className="mt-6 inline-flex flex-wrap items-center gap-1.5 p-1 bg-[#0B1320] border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => onChangeTab('overall')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'overall'
                  ? 'bg-[#0096C7] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Main Tournament Standings</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('shields')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'shields'
                  ? 'bg-[#0096C7] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Shields</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('individual')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'individual'
                  ? 'bg-[#0096C7] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Individual Standings</span>
            </button>
          </div>
        </div>
      </section>

      <div className="mt-2">
        {tab === 'individual' ? (
          <div className="pt-10">
            <BoardRankingsSection
              rankings={playerRankings}
              onSelectPlayer={onSelectPlayer}
            />
          </div>
        ) : (
          <StandingsSection
            fixtures={fixtures}
            overallStandings={overallStandings}
            christchurchStandings={christchurchStandings}
            malvernStandings={malvernStandings}
            onSelectTeam={onSelectTeam}
            forcedView={tab === 'shields' ? 'shields' : 'overall'}
          />
        )}
      </div>
    </div>
  );
};
