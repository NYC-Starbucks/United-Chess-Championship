import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FixtureModal } from './components/FixtureModal';
import { FixturesSection } from './components/FixturesSection';
import { Footer } from './components/Footer';
import { GamesDatabasePage } from './components/GamesDatabasePage';
import { Hero } from './components/Hero';
import { HostDesk } from './components/HostDesk';
import {
  AboutPage,
  ContactPage,
  HistoryPage,
  SchedulePage,
} from './components/InfoPages';
import { MatchTicker } from './components/MatchTicker';
import { Navbar } from './components/Navbar';
import { NewsAndVideosSection } from './components/NewsAndVideosSection';
import { PlayerDetailPage } from './components/PlayerDetailPage';
import { RegistrationPage } from './components/RegistrationPage';
import { StandingsPage, StandingsTab } from './components/StandingsPage';
import { TeamAndPlayerOfWeek } from './components/TeamAndPlayerOfWeek';
import { TeamDetailPage } from './components/TeamDetailPage';
import { UserProfilePage } from './components/UserProfilePage';
import { auth, googleProvider, HOST_ADMIN_EMAIL } from './lib/firebase';
import {
  subscribeFixtures,
  subscribeLeagueConfig,
  subscribeNews,
  subscribePastSeasons,
  subscribePlayers,
  subscribeRegistrations,
  subscribeTeams,
  subscribeVideos,
} from './lib/leagueService';
import { computeSeasonMetrics } from './lib/ratings';
import {
  DEFAULT_FIXTURES,
  DEFAULT_LEAGUE_CONFIG,
  DEFAULT_NEWS,
  DEFAULT_PAST_SEASONS,
  DEFAULT_PLAYERS,
  DEFAULT_TEAMS,
  DEFAULT_VIDEOS,
  TEAM_LOGOS_BY_NAME,
} from './lib/seedData';
import {
  Fixture,
  LeagueConfig,
  NewsArticle,
  PastSeason,
  Player,
  Registration,
  Team,
  VideoUpdate,
} from './lib/types';
import { getPreferredDisplayName } from './lib/validation';

type ActiveView =
  | { type: 'home' }
  | { type: 'standings'; tab: StandingsTab }
  | { type: 'schedule' }
  | { type: 'history' }
  | { type: 'about' }
  | { type: 'contact' }
  | { type: 'register' }
  | { type: 'profile' }
  | { type: 'games' }
  | { type: 'team'; teamId: string; scope: 'overall' | 'shield' }
  | { type: 'player'; playerId: string };

function parseHashToView(hash: string): ActiveView {
  if (hash === '#register') return { type: 'register' };
  if (hash === '#profile') return { type: 'profile' };
  if (hash === '#games') return { type: 'games' };
  if (hash === '#schedule') return { type: 'schedule' };
  if (hash === '#history') return { type: 'history' };
  if (hash === '#about' || hash === '#rules') return { type: 'about' };
  if (hash === '#contact') return { type: 'contact' };
  if (hash === '#standings' || hash === '#standings/overall') {
    return { type: 'standings', tab: 'overall' };
  }
  if (hash === '#standings/shields') {
    return { type: 'standings', tab: 'shields' };
  }
  if (hash === '#standings/individual' || hash === '#board-rankings') {
    return { type: 'standings', tab: 'individual' };
  }
  if (hash.startsWith('#team/')) {
    const raw = hash.slice('#team/'.length);
    const [teamIdPart, queryPart] = raw.split('?');
    const teamId = decodeURIComponent(teamIdPart || '');
    const params = new URLSearchParams(queryPart || '');
    const scope = params.get('scope') === 'shield' ? 'shield' : 'overall';
    if (teamId) return { type: 'team', teamId, scope };
  }
  if (hash.startsWith('#player/')) {
    const playerId = decodeURIComponent(hash.slice('#player/'.length));
    if (playerId) return { type: 'player', playerId };
  }
  return { type: 'home' };
}

function AppShell() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [leagueConfig, setLeagueConfig] = useState<LeagueConfig>(DEFAULT_LEAGUE_CONFIG);
  const [rawTeams, setRawTeams] = useState<Team[]>(DEFAULT_TEAMS);
  const [players, setPlayers] = useState<Player[]>(DEFAULT_PLAYERS);
  const [fixtures, setFixtures] = useState<Fixture[]>(DEFAULT_FIXTURES);
  const [pastSeasons, setPastSeasons] = useState<PastSeason[]>(DEFAULT_PAST_SEASONS);
  const [news, setNews] = useState<NewsArticle[]>(DEFAULT_NEWS);
  const [videos, setVideos] = useState<VideoUpdate[]>(DEFAULT_VIDEOS);
  const [registrations, setRegistrations] = useState<Registration[]>([]);

  const [activeView, setActiveView] = useState<ActiveView>(() =>
    typeof window !== 'undefined' ? parseHashToView(window.location.hash) : { type: 'home' }
  );
  const [selectedFixture, setSelectedFixture] = useState<Fixture | null>(null);
  const [hostDeskOpen, setHostDeskOpen] = useState(false);

  // Hydrate official team logos even if existing Firestore docs were seeded before logos existed
  const teams = useMemo(
    () =>
      rawTeams.map((t) => ({
        ...t,
        logoUrl: t.logoUrl || TEAM_LOGOS_BY_NAME[t.name],
      })),
    [rawTeams]
  );

  useEffect(() => {
    const onHashChange = () => {
      setActiveView(parseHashToView(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToTeam = useCallback((team: Team, scope: 'overall' | 'shield' = 'overall') => {
    const nextHash = `#team/${encodeURIComponent(team.id)}?scope=${scope}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setActiveView({ type: 'team', teamId: team.id, scope });
  }, []);

  const navigateToPlayer = useCallback((player: Player) => {
    const nextHash = `#player/${encodeURIComponent(player.id)}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setActiveView({ type: 'player', playerId: player.id });
  }, []);

  const navigateToRegister = useCallback(() => {
    if (window.location.hash !== '#register') {
      window.location.hash = '#register';
    }
    setActiveView({ type: 'register' });
  }, []);

  const navigateToProfile = useCallback(() => {
    if (window.location.hash !== '#profile') {
      window.location.hash = '#profile';
    }
    setActiveView({ type: 'profile' });
  }, []);

  const navigateToGamesDb = useCallback(() => {
    if (window.location.hash !== '#games') {
      window.location.hash = '#games';
    }
    setActiveView({ type: 'games' });
  }, []);

  const navigateToStandings = useCallback((tab: StandingsTab = 'overall') => {
    const nextHash = `#standings/${tab}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setActiveView({ type: 'standings', tab });
  }, []);

  const navigateToSchedule = useCallback(() => {
    if (window.location.hash !== '#schedule') {
      window.location.hash = '#schedule';
    }
    setActiveView({ type: 'schedule' });
  }, []);

  const navigateToHistory = useCallback(() => {
    if (window.location.hash !== '#history') {
      window.location.hash = '#history';
    }
    setActiveView({ type: 'history' });
  }, []);

  const navigateToAbout = useCallback(() => {
    if (window.location.hash !== '#about') {
      window.location.hash = '#about';
    }
    setActiveView({ type: 'about' });
  }, []);

  const navigateToContact = useCallback(() => {
    if (window.location.hash !== '#contact') {
      window.location.hash = '#contact';
    }
    setActiveView({ type: 'contact' });
  }, []);

  const navigateHome = useCallback((hashTarget?: string) => {
    const targetHash = hashTarget && hashTarget.startsWith('#') ? hashTarget : '#top';
    setActiveView({ type: 'home' });
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    requestAnimationFrame(() => {
      if (targetHash === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.querySelector(targetHash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isAdmin = Boolean(
    user?.emailVerified &&
      user.email?.toLowerCase() === HOST_ADMIN_EMAIL.toLowerCase()
  );

  // Public live subscriptions (fall back cleanly to DEFAULT_* seed values until admin syncs)
  useEffect(() => {
    const unsubLeague = subscribeLeagueConfig((cfg) => {
      if (cfg) setLeagueConfig(cfg);
    });
    const unsubTeams = subscribeTeams((list) => {
      if (list.length > 0) setRawTeams(list);
    });
    const unsubPlayers = subscribePlayers((list) => {
      if (list.length > 0) setPlayers(list);
    });
    const unsubFixtures = subscribeFixtures((list) => {
      if (list.length > 0) setFixtures(list);
    });
    const unsubPast = subscribePastSeasons((list) => {
      if (list.length > 0) setPastSeasons(list);
    });
    const unsubNews = subscribeNews((list) => {
      if (list.length > 0) setNews(list);
    });
    const unsubVideos = subscribeVideos((list) => {
      setVideos(list);
    });

    return () => {
      unsubLeague();
      unsubTeams();
      unsubPlayers();
      unsubFixtures();
      unsubPast();
      unsubNews();
      unsubVideos();
    };
  }, []);

  // Scoped PII Registrations listener gated strictly by authReady + user
  useEffect(() => {
    if (!authReady || !user) {
      setRegistrations([]);
      return;
    }
    return subscribeRegistrations(isAdmin, user.uid, setRegistrations);
  }, [authReady, user, isAdmin]);

  const metrics = useMemo(
    () => computeSeasonMetrics(teams, players, fixtures, leagueConfig.currentWeek),
    [teams, players, fixtures, leagueConfig.currentWeek]
  );

  const handleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const latestUserReg = useMemo(() => {
    if (!user) return null;
    const mine = registrations.filter((r) => r.ownerUid === user.uid);
    return mine.length > 0 ? mine[mine.length - 1] : null;
  }, [user, registrations]);

  const hasRegistered = Boolean(latestUserReg);
  const profileDisplayName = hasRegistered
    ? getPreferredDisplayName(latestUserReg, user?.displayName, user?.email)
    : user?.displayName?.split(' ')[0] || 'Profile';

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#0B1320]">
      <Navbar
        user={user}
        profileName={profileDisplayName}
        hasRegistered={hasRegistered}
        isAdmin={isAdmin}
        onOpenHostDesk={() => setHostDeskOpen(true)}
        onOpenRegister={navigateToRegister}
        onOpenProfile={navigateToProfile}
        onOpenGamesDb={navigateToGamesDb}
        onOpenStandings={navigateToStandings}
        onOpenSchedule={navigateToSchedule}
        onOpenHistory={navigateToHistory}
        onOpenAbout={navigateToAbout}
        onOpenContact={navigateToContact}
        onNavigateHome={navigateHome}
      />

      <MatchTicker
        fixtures={fixtures}
        teams={teams}
        currentWeek={leagueConfig.currentWeek}
        onSelectFixture={setSelectedFixture}
      />

      <main className="flex-1">
        {activeView.type === 'standings' ? (
          <StandingsPage
            tab={activeView.tab}
            onChangeTab={navigateToStandings}
            fixtures={fixtures}
            overallStandings={metrics.overallStandings}
            christchurchStandings={metrics.christchurchStandings}
            malvernStandings={metrics.malvernStandings}
            playerRankings={metrics.playerRankings}
            onBack={() => navigateHome('#top')}
            onSelectTeam={navigateToTeam}
            onSelectPlayer={navigateToPlayer}
          />
        ) : activeView.type === 'schedule' ? (
          <SchedulePage
            fixtures={fixtures}
            teams={teams}
            players={players}
            currentWeek={leagueConfig.currentWeek}
            computedRatings={metrics.computedPlayerRatings}
            onSelectFixture={setSelectedFixture}
            onOpenGamesDb={navigateToGamesDb}
            onBack={() => navigateHome('#top')}
          />
        ) : activeView.type === 'history' ? (
          <HistoryPage
            seasons={pastSeasons}
            onBack={() => navigateHome('#top')}
          />
        ) : activeView.type === 'about' ? (
          <AboutPage onBack={() => navigateHome('#top')} />
        ) : activeView.type === 'contact' ? (
          <ContactPage onBack={() => navigateHome('#top')} />
        ) : activeView.type === 'register' ? (
          <RegistrationPage
            user={user}
            hasRegistered={hasRegistered}
            onSignIn={handleSignIn}
            onBack={() => navigateHome('#top')}
            onSubmitted={() => navigateHome('#top')}
            onOpenProfile={navigateToProfile}
          />
        ) : activeView.type === 'profile' ? (
          <UserProfilePage
            user={user}
            registrations={registrations}
            teams={teams}
            players={players}
            fixtures={fixtures}
            metrics={metrics}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onBack={() => navigateHome('#top')}
            onOpenRegister={navigateToRegister}
            onSelectTeam={navigateToTeam}
            onSelectPlayer={navigateToPlayer}
            onSelectFixture={setSelectedFixture}
          />
        ) : activeView.type === 'games' ? (
          <GamesDatabasePage
            fixtures={fixtures}
            teams={teams}
            players={players}
            onBack={() => navigateHome('#top')}
            onViewFixtures={navigateToSchedule}
            onSelectTeam={navigateToTeam}
            onSelectPlayer={navigateToPlayer}
            onSelectFixture={setSelectedFixture}
          />
        ) : activeView.type === 'team' ? (
          <TeamDetailPage
            teamId={activeView.teamId}
            scope={activeView.scope}
            teams={teams}
            players={players}
            fixtures={fixtures}
            metrics={metrics}
            onChangeScope={(nextScope) => {
              const target = teams.find((t) => t.id === activeView.teamId);
              if (target) navigateToTeam(target, nextScope);
            }}
            onBack={() => navigateToStandings(activeView.scope === 'shield' ? 'shields' : 'overall')}
            onSelectPlayer={navigateToPlayer}
            onSelectTeam={navigateToTeam}
            onSelectFixture={setSelectedFixture}
          />
        ) : activeView.type === 'player' ? (
          <PlayerDetailPage
            playerId={activeView.playerId}
            teams={teams}
            players={players}
            fixtures={fixtures}
            metrics={metrics}
            onBack={() => navigateToStandings('individual')}
            onSelectTeam={navigateToTeam}
            onSelectPlayer={navigateToPlayer}
            onSelectFixture={setSelectedFixture}
          />
        ) : (
          <>
            <Hero
              league={leagueConfig}
              hasRegistered={hasRegistered}
              onOpenRegister={navigateToRegister}
              onOpenProfile={navigateToProfile}
            />

            {/* 1. Weekly Recognition */}
            <div className="pt-10">
              <TeamAndPlayerOfWeek
                league={leagueConfig}
                players={players}
                teams={teams}
                computedRatings={metrics.computedPlayerRatings}
                onSelectPlayer={navigateToPlayer}
              />
            </div>

            {/* 2. Current Matchweek Schedule & Results (Current Week Only on Home) */}
            <FixturesSection
              fixtures={fixtures}
              teams={teams}
              players={players}
              currentWeek={leagueConfig.currentWeek}
              computedRatings={metrics.computedPlayerRatings}
              onSelectFixture={setSelectedFixture}
              onOpenGamesDb={navigateToGamesDb}
              onOpenFullSchedule={navigateToSchedule}
              homeOnly
            />

            {/* 3. Championship Desk & Broadcast and Analysis */}
            <NewsAndVideosSection
              articles={news}
              videos={videos}
              youtubeChannelUrl={leagueConfig.youtubeChannelUrl}
            />
          </>
        )}
      </main>

      <Footer
        teams={teams}
        onNavigateAbout={navigateToAbout}
        onNavigateContact={navigateToContact}
        onSelectTeam={navigateToTeam}
      />

      <FixtureModal
        fixture={selectedFixture}
        teams={teams}
        players={players}
        computedRatings={metrics.computedPlayerRatings}
        onClose={() => setSelectedFixture(null)}
      />

      <HostDesk
        open={hostDeskOpen}
        onClose={() => setHostDeskOpen(false)}
        user={user}
        isAdmin={isAdmin}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        league={leagueConfig}
        teams={teams}
        players={players}
        fixtures={fixtures}
        news={news}
        videos={videos}
        registrations={registrations}
        computedRatings={metrics.computedPlayerRatings}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
