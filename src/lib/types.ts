export type ShieldGroup = 'Christchurch' | 'Malvern';
export type FixtureStage = 'league' | 'semi-final' | 'final' | 'bronze-final';
export type FixtureStatus = 'upcoming' | 'completed' | 'postponed';

export interface LeagueConfig {
  id: string;
  name: string;
  season: string;
  subtitle?: string;
  currentWeek: number;
  totalWeeks: number;
  seasonStarted: boolean;
  youtubeChannelUrl?: string;
  playerOfWeekId?: string;
  playerOfWeekNote?: string;
  teamOfWeekBoard1Id?: string;
  teamOfWeekBoard2Id?: string;
  teamOfWeekBoard3Id?: string;
  teamOfWeekNote?: string;
  updatedAt?: unknown;
}

export interface Team {
  id: string;
  name: string;
  shortCode: string;
  shield: ShieldGroup;
  primaryColor: string;
  secondaryColor: string;
  captainPlayerId?: string;
  foundedYear?: number;
  motto?: string;
  logoUrl?: string;
  seedOrder: number;
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
  board: 1 | 2 | 3 | 4;
  initialRating: number;
  rating: number;
  active: boolean;
  handle?: string;
}

export interface Fixture {
  id: string;
  week: number;
  stage: FixtureStage;
  homeTeamId: string;
  awayTeamId: string;
  homeBoard1Id?: string;
  homeBoard2Id?: string;
  homeBoard3Id?: string;
  awayBoard1Id?: string;
  awayBoard2Id?: string;
  awayBoard3Id?: string;
  status: FixtureStatus;
  deadlineText: string;
  platform: string;
  homeBoard1Score?: number;
  homeBoard2Score?: number;
  homeBoard3Score?: number;
  awayBoard1Score?: number;
  awayBoard2Score?: number;
  awayBoard3Score?: number;
  board1GameUrl?: string;
  board2GameUrl?: string;
  board3GameUrl?: string;
  replayWinnerTeamId?: string;
  tiebreakFormat?: string;
  notes?: string;
  updatedAt?: unknown;
}

export interface PastStandingEntry {
  rank: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  pointsFor?: number;
  pointsAgainst?: number;
  pointDiff: number;
  points: number;
}

export interface PastBoardEntry {
  rank: number;
  player: string;
  teamCode: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  pointDiff: number;
  points: number;
  reserveNote?: boolean;
}

export interface PastMatchRecord {
  roundLabel: string;
  homeTeam: string;
  awayTeam: string;
  score: string;
  boards?: Array<{
    board?: number;
    homePlayer: string;
    result: string;
    rematchResult?: string;
    awayPlayer: string;
  }>;
  note?: string;
}

export interface SeasonTeamLineup {
  teamName: string;
  shield: ShieldGroup;
  stageReached: string;
  board1: string;
  board2: string;
  board3: string;
  reserves: string[];
}

export interface PastSeason {
  id: string;
  year: string;
  title: string;
  champion: string;
  runnerUp: string;
  thirdPlace: string;
  plateWinner?: string;
  christchurchShieldWinner?: string;
  malvernShieldWinner?: string;
  oxfordShieldWinner?: string;
  teamResilienceWinner?: string;
  finalScore?: string;
  bronzeScore?: string;
  playerOfTournament?: string;
  teamOfTournament?: Array<{ board: string; player: string; team: string }>;
  individualAwards?: Array<{ award: string; player: string; team: string }>;
  breakawayLeague?: {
    champion: string;
    championLineup: string;
    participants: string[];
    summary: string;
    standings?: PastStandingEntry[];
    matches: PastMatchRecord[];
  };
  highlights?: string[];
  standings?: PastStandingEntry[];
  christchurchStandings?: PastStandingEntry[];
  malvernStandings?: PastStandingEntry[];
  boardRankings?: {
    board1: PastBoardEntry[];
    board2: PastBoardEntry[];
    board3: PastBoardEntry[];
  };
  knockouts?: PastMatchRecord[];
  leagueMatches?: PastMatchRecord[];
  links?: Array<{ label: string; url: string }>;
}

export type RegistrationType = 'team' | 'player';
export type RegistrationStatus = 'pending' | 'reviewed' | 'approved';
export type MainPlatform = 'Chess.com' | 'Lichess';

export interface Registration {
  id: string;
  type: RegistrationType;
  applicantName: string;
  firstName?: string;
  surname?: string;
  chessComUsername?: string;
  lichessUsername?: string;
  mainPlatform?: MainPlatform;
  playedIn2026?: 'Yes' | 'No';
  teamPreference2026?: 'Stay in the team I was part of' | 'Join a new team' | '';
  suggestions?: string;
  teamName?: string;
  preferredShield: ShieldGroup | 'Any';
  preferredBoard: 'Board 1' | 'Board 2' | 'Board 3' | 'Reserve' | 'Full Squad';
  platformHandle: string;
  estimatedRating?: number;
  contactPhone?: string;
  contactEmail: string;
  notes?: string;
  ownerUid: string;
  ownerEmail?: string;
  status: RegistrationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type NewsCategory =
  | 'Matchweek Review'
  | 'Official Notice'
  | 'Player Spotlight'
  | 'Knockout Watch';

export interface NewsArticle {
  id: string;
  title: string;
  category: NewsCategory;
  week: number;
  summary: string;
  body: string;
  authorName: string;
  publishedDate: string;
  featured: boolean;
  updatedAt?: unknown;
}

export type VideoCategory =
  | 'Weekly Review'
  | 'Match Highlights'
  | 'Rating & TPR Breakdown'
  | 'Tournament Preview';

export interface VideoUpdate {
  id: string;
  title: string;
  week: number;
  category: VideoCategory;
  youtubeUrl: string;
  duration?: string;
  summary?: string;
  publishedDate: string;
  updatedAt?: unknown;
}

export interface TeamStandingRow {
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  pointsFor: number;
  pointsAgainst: number;
  pointDiff: number;
  matchPoints: number;
  weeklyRating: number;
  teamTpr: number | null;
  form: ('W' | 'D' | 'L')[];
}

export interface PlayerRankingRow {
  player: Player;
  team: Team | undefined;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
  pointDiff: number;
  rating: number;
  ratingDelta: number;
  tpr: number | null;
  form: ('W' | 'D' | 'L')[];
}
