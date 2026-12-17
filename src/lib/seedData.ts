import {
  Fixture,
  LeagueConfig,
  NewsArticle,
  PastSeason,
  Player,
  SeasonTeamLineup,
  Team,
  VideoUpdate,
} from './types';

export const DEFAULT_LEAGUE_CONFIG: LeagueConfig = {
  id: 'ucc-2027',
  name: 'United Chess Championship',
  season: '2027',
  subtitle: 'Pre-Season Preparations',
  currentWeek: 1,
  totalWeeks: 14,
  seasonStarted: false,
  youtubeChannelUrl: '',
  playerOfWeekId: '',
  playerOfWeekNote: '',
  teamOfWeekBoard1Id: '',
  teamOfWeekBoard2Id: '',
  teamOfWeekBoard3Id: '',
  teamOfWeekNote: '',
};

export const TEAM_LOGOS_BY_NAME: Record<string, string> = {
  'Crimson Kings': '/assets/aistudio/Crimson_Kings_7f0ca843.jpg',
  'Board Dominators': '/assets/aistudio/Board_Dominators_2861631b.jpg',
  'Silver Storm': '/assets/aistudio/Silver_Storm_c28263d5.jpg',
  'Azure Attackers': '/assets/aistudio/Azure_Attackers_81279d9f.jpg',
  'Gambit Grandmasters': '/assets/aistudio/Gambit_Grandmasters_a462dad4.jpg',
  'Golden Gryphons': '/assets/aistudio/Golden_Gryphons_1139ef1f.jpg',
  'Emerald Enigmas': '/assets/aistudio/Emerald_Enigmas_08b84489.jpg',
  'Checkmate Calvary': '/assets/aistudio/Checkmate_Calvary_448c3b01.jpg',
  'Obsidian Owls': '/assets/aistudio/Obsidian_Owls_743c6b0b.jpg',
  'Ivory Interceptors': '/assets/aistudio/Ivory_Interceptors_3fd862da.jpg',
};

export const DEFAULT_TEAMS: Team[] = [
  // Christchurch Shield (First 4 teams)
  {
    id: 'crimson-kings',
    name: 'Crimson Kings',
    shortCode: 'CK',
    shield: 'Christchurch',
    primaryColor: '#B91C1C',
    secondaryColor: '#FCA5A5',
    captainPlayerId: 'player-1',
    foundedYear: 2026,
    motto: 'Precision in every endgame.',
    logoUrl: '/assets/aistudio/Crimson_Kings_7f0ca843.jpg',
    seedOrder: 1,
  },
  {
    id: 'board-dominators',
    name: 'Board Dominators',
    shortCode: 'BD',
    shield: 'Christchurch',
    primaryColor: '#0F172A',
    secondaryColor: '#38BDF8',
    captainPlayerId: 'player-5',
    foundedYear: 2026,
    motto: 'Control the center, own the clock.',
    logoUrl: '/assets/aistudio/Board_Dominators_2861631b.jpg',
    seedOrder: 2,
  },
  {
    id: 'silver-storm',
    name: 'Silver Storm',
    shortCode: 'SS',
    shield: 'Christchurch',
    primaryColor: '#475569',
    secondaryColor: '#E2E8F0',
    captainPlayerId: 'player-9',
    foundedYear: 2026,
    motto: 'Relentless calculation under pressure.',
    logoUrl: '/assets/aistudio/Silver_Storm_c28263d5.jpg',
    seedOrder: 3,
  },
  {
    id: 'azure-attackers',
    name: 'Azure Attackers',
    shortCode: 'AA',
    shield: 'Christchurch',
    primaryColor: '#0077B6',
    secondaryColor: '#90E0EF',
    captainPlayerId: 'player-13',
    foundedYear: 2026,
    motto: 'Dynamic initiative from move one.',
    logoUrl: '/assets/aistudio/Azure_Attackers_81279d9f.jpg',
    seedOrder: 4,
  },
  // Malvern Shield (Last 4 teams)
  {
    id: 'gambit-grandmasters',
    name: 'Gambit Grandmasters',
    shortCode: 'GG',
    shield: 'Malvern',
    primaryColor: '#7C2D12',
    secondaryColor: '#FDBA74',
    captainPlayerId: 'player-17',
    foundedYear: 2026,
    motto: 'Bold sacrifices, concrete compensation.',
    logoUrl: '/assets/aistudio/Gambit_Grandmasters_a462dad4.jpg',
    seedOrder: 5,
  },
  {
    id: 'golden-gryphons',
    name: 'Golden Gryphons',
    shortCode: 'GY',
    shield: 'Malvern',
    primaryColor: '#B45309',
    secondaryColor: '#FDE68A',
    captainPlayerId: 'player-21',
    foundedYear: 2026,
    motto: 'Discipline across all three boards.',
    logoUrl: '/assets/aistudio/Golden_Gryphons_1139ef1f.jpg',
    seedOrder: 6,
  },
  {
    id: 'emerald-enigmas',
    name: 'Emerald Enigmas',
    shortCode: 'EE',
    shield: 'Malvern',
    primaryColor: '#047857',
    secondaryColor: '#6EE7B7',
    captainPlayerId: 'player-25',
    foundedYear: 2026,
    motto: 'Quiet preparation, sharp execution.',
    logoUrl: '/assets/aistudio/Emerald_Enigmas_08b84489.jpg',
    seedOrder: 7,
  },
  {
    id: 'checkmate-calvary',
    name: 'Checkmate Calvary',
    shortCode: 'CC',
    shield: 'Malvern',
    primaryColor: '#1D4ED8',
    secondaryColor: '#BFDBFE',
    captainPlayerId: 'player-29',
    foundedYear: 2026,
    motto: 'Unified knights, decisive finishes.',
    logoUrl: '/assets/aistudio/Checkmate_Calvary_448c3b01.jpg',
    seedOrder: 8,
  },
];

// Player 1 to Player 32 (4 per team: Board 1, Board 2, Board 3, Reserve = 4)
export const DEFAULT_PLAYERS: Player[] = DEFAULT_TEAMS.flatMap((team, teamIdx) => {
  const baseNum = teamIdx * 4 + 1;
  return ([1, 2, 3, 4] as const).map((board, offset) => {
    const num = baseNum + offset;
    return {
      id: `player-${num}`,
      name: `Player ${num}`,
      teamId: team.id,
      board,
      initialRating: 1500,
      rating: 1500,
      active: true,
    };
  });
});

// Balanced Berger 14-round double round-robin (8 teams, alternating Home/Away, max consecutive H/A streak = 2)
export function generateDoubleRoundRobinFixtures(teams: Team[], players: Player[]): Fixture[] {
  const teamList = [...teams].sort((a, b) => a.seedOrder - b.seedOrder);
  const n = teamList.length; // 8
  const leg1Pairings: Array<Array<{ home: Team; away: Team }>> = [];

  for (let r = 0; r < n - 1; r++) {
    const rot: number[] = [];
    for (let i = 0; i < n - 1; i++) {
      rot.push((r + i) % (n - 1));
    }
    const roundPairs: Array<{ home: Team; away: Team }> = [];
    if (r % 2 === 0) {
      roundPairs.push({ home: teamList[n - 1], away: teamList[rot[0]] });
    } else {
      roundPairs.push({ home: teamList[rot[0]], away: teamList[n - 1] });
    }
    for (let k = 1; k < n / 2; k++) {
      const a = rot[k];
      const b = rot[n - 1 - k];
      if (k % 2 === 1) {
        roundPairs.push({ home: teamList[a], away: teamList[b] });
      } else {
        roundPairs.push({ home: teamList[b], away: teamList[a] });
      }
    }
    leg1Pairings.push(roundPairs);
  }

  const playersByTeam = new Map<string, Player[]>();
  for (const p of players) {
    const arr = playersByTeam.get(p.teamId) ?? [];
    arr.push(p);
    playersByTeam.set(p.teamId, arr);
  }

  const fixtures: Fixture[] = [];

  for (let week = 1; week <= 14; week++) {
    const isSecondLeg = week > 7;
    // Shift leg 2 round order by +1 so consecutive H/A streaks stay <= 2 and avoid Week 7->8 back-to-back rematches
    const roundIdx = isSecondLeg ? (week - 8 + 1) % 7 : week - 1;
    const baseRound = leg1Pairings[roundIdx];
    baseRound.forEach((pair, idx) => {
      const home = isSecondLeg ? pair.away : pair.home;
      const away = isSecondLeg ? pair.home : pair.away;
      const hRoster = playersByTeam.get(home.id) ?? [];
      const aRoster = playersByTeam.get(away.id) ?? [];
      fixtures.push({
        id: `w${week}-m${idx + 1}`,
        week,
        stage: 'league',
        homeTeamId: home.id,
        awayTeamId: away.id,
        homeBoard1Id: hRoster.find((p) => p.board === 1)?.id,
        homeBoard2Id: hRoster.find((p) => p.board === 2)?.id,
        homeBoard3Id: hRoster.find((p) => p.board === 3)?.id,
        awayBoard1Id: aRoster.find((p) => p.board === 1)?.id,
        awayBoard2Id: aRoster.find((p) => p.board === 2)?.id,
        awayBoard3Id: aRoster.find((p) => p.board === 3)?.id,
        status: 'upcoming',
        deadlineText: 'Sun 19:00 CAT',
        platform: 'Chess.com or Lichess · 10+0',
      });
    });
  }

  return fixtures;
}

export const DEFAULT_FIXTURES: Fixture[] = generateDoubleRoundRobinFixtures(
  DEFAULT_TEAMS,
  DEFAULT_PLAYERS
);

// Compact docs safe for Firestore /pastSeasons
export const DEFAULT_PAST_SEASONS: PastSeason[] = [
  {
    id: 'ucc-2026',
    year: '2026',
    title: '2026 Season Tournament Review',
    champion: 'Gambit Grandmasters',
    runnerUp: 'Board Dominators',
    thirdPlace: 'Emerald Enigmas',
    christchurchShieldWinner: 'Crimson Kings',
    malvernShieldWinner: 'Gambit Grandmasters',
    finalScore: '5½ – ½',
    bronzeScore: '5 – 1',
    playerOfTournament: 'Starlord_265 (Board 2 · Gambit Grandmasters)',
    highlights: [
      'Gambit Grandmasters defeated Board Dominators 5½ – ½ in the Grand Final after a 3–0 semi-final rematch win over Emerald Enigmas.',
      'Emerald Enigmas claimed 3rd Place by defeating Golden Gryphons 5 – 1 in the Bronze Final.',
      'Crimson Kings went unbeaten (5W–1D–0L) to lift the Christchurch Shield; Gambit Grandmasters won the Malvern Shield.',
      'Obsidian Owls (NYC_Starbucks, mung-olo, Bennykim) won the parallel 2026 Breakaway League.',
    ],
    standings: [
      { rank: 1, team: 'Gambit Grandmasters', played: 14, won: 8, drawn: 3, lost: 3, pointsFor: 24.5, pointsAgainst: 17.5, pointDiff: 6, points: 19 },
      { rank: 2, team: 'Board Dominators', played: 14, won: 7, drawn: 4, lost: 3, pointsFor: 24, pointsAgainst: 17, pointDiff: 7, points: 18 },
      { rank: 3, team: 'Golden Gryphons', played: 14, won: 7, drawn: 2, lost: 5, pointsFor: 23.5, pointsAgainst: 18.5, pointDiff: 5, points: 16 },
      { rank: 4, team: 'Emerald Enigmas', played: 14, won: 7, drawn: 1, lost: 6, pointsFor: 21.5, pointsAgainst: 20.5, pointDiff: 1, points: 15 },
      { rank: 5, team: 'Crimson Kings', played: 14, won: 7, drawn: 1, lost: 6, pointsFor: 18.5, pointsAgainst: 21.5, pointDiff: -3, points: 15 },
      { rank: 6, team: 'Silver Storm', played: 14, won: 5, drawn: 2, lost: 7, pointsFor: 19.5, pointsAgainst: 22.5, pointDiff: -3, points: 12 },
      { rank: 7, team: 'Checkmate Calvary', played: 14, won: 5, drawn: 1, lost: 8, pointsFor: 20, pointsAgainst: 21, pointDiff: -1, points: 11 },
      { rank: 8, team: 'Azure Attackers', played: 14, won: 2, drawn: 2, lost: 10, pointsFor: 14.5, pointsAgainst: 27.5, pointDiff: -13, points: 6 },
    ],
  },
  {
    id: 'ucc-2024-25',
    year: '2024–25',
    title: '2024–25 Inaugural Season Review',
    champion: 'Paarl Gymnasium',
    runnerUp: 'Selborne College',
    thirdPlace: "Hamilton Boys' High",
    plateWinner: 'Stellenberg Gymnasium',
    christchurchShieldWinner: "Hamilton Boys' High",
    malvernShieldWinner: 'Selborne College',
    oxfordShieldWinner: 'Paul Roos Gymnasium',
    finalScore: '4 – 2',
    bronzeScore: '3½ – 2½',
    playerOfTournament: "Amu (Board 3 · Hamilton Boys' High)",
    highlights: [
      'Began in late December 2024 and concluded in 2025 as the inaugural 10-team championship.',
      'Paarl Gymnasium beat Selborne College 4 – 2 in the Grand Final after topping the 18-round league table.',
      "Hamilton Boys' High edged Paul Roos Gymnasium 3½ – 2½ to clinch 3rd Place.",
      'Stellenberg Gymnasium defeated Edinburgh Gymnasium 4 – 2 to lift the Plate Final.',
    ],
    standings: [
      { rank: 1, team: 'Paarl Gym', played: 18, won: 12, drawn: 3, lost: 3, pointDiff: 11, points: 27 },
      { rank: 2, team: 'Hamilton', played: 18, won: 10, drawn: 3, lost: 5, pointDiff: 13, points: 23 },
      { rank: 3, team: 'Selborne', played: 18, won: 8, drawn: 5, lost: 5, pointDiff: 6, points: 21 },
      { rank: 4, team: 'Paul Roos', played: 18, won: 9, drawn: 0, lost: 9, pointDiff: 2, points: 18 },
      { rank: 5, team: 'Edinburgh', played: 18, won: 8, drawn: 2, lost: 8, pointDiff: 0, points: 18 },
      { rank: 6, team: 'Stellenberg', played: 18, won: 8, drawn: 1, lost: 9, pointDiff: 0, points: 17 },
      { rank: 7, team: "Paarl Boys'", played: 18, won: 7, drawn: 3, lost: 8, pointDiff: 0, points: 17 },
      { rank: 8, team: "St John's", played: 18, won: 7, drawn: 2, lost: 9, pointDiff: -9, points: 16 },
      { rank: 9, team: 'Westville', played: 18, won: 5, drawn: 4, lost: 9, pointDiff: -5, points: 14 },
      { rank: 10, team: "Bishop's", played: 18, won: 3, drawn: 3, lost: 12, pointDiff: -18, points: 9 },
    ],
  },
];

// Complete PDF-verified archive details keyed by season id
export const PAST_SEASON_DETAILS: Record<string, Partial<PastSeason>> = {
  'ucc-2026': {
    teamResilienceWinner: 'Golden Gryphons',
    teamOfTournament: [
      { board: 'Top Board 1', player: 'Manel_isi', team: 'Golden Gryphons' },
      { board: 'Top Board 2', player: 'Starlord_265', team: 'Gambit Grandmasters' },
      { board: 'Top Board 3', player: 'Proff3550r', team: 'Silver Storm' },
    ],
    individualAwards: [
      { award: 'Rising Star', player: 'Proff3550r', team: 'Silver Storm' },
      { award: 'Rising Star', player: 'Mathematician_2025', team: 'Gambit Grandmasters' },
      { award: 'Breakthrough Player', player: 'Ojackschess', team: 'Checkmate Calvary' },
      { award: 'Breakthrough Player', player: 'Yaa_Kashoggi', team: 'Golden Gryphons' },
      { award: 'Giant Killer', player: 'KUSHINGA PARIREHWA', team: 'Golden Gryphons' },
    ],
    christchurchStandings: [
      { rank: 1, team: 'Crimson Kings', played: 6, won: 5, drawn: 1, lost: 0, pointsFor: 11, pointsAgainst: 6, pointDiff: 5, points: 11 },
      { rank: 2, team: 'Board Dominators', played: 6, won: 3, drawn: 2, lost: 1, pointsFor: 11, pointsAgainst: 6, pointDiff: 5, points: 8 },
      { rank: 3, team: 'Silver Storm', played: 6, won: 2, drawn: 0, lost: 4, pointsFor: 8, pointsAgainst: 10, pointDiff: -2, points: 4 },
      { rank: 4, team: 'Azure Attackers', played: 6, won: 0, drawn: 1, lost: 5, pointsFor: 5, pointsAgainst: 13, pointDiff: -8, points: 1 },
    ],
    malvernStandings: [
      { rank: 1, team: 'Gambit Grandmasters', played: 6, won: 5, drawn: 0, lost: 1, pointsFor: 11.5, pointsAgainst: 6.5, pointDiff: 5, points: 10 },
      { rank: 2, team: 'Golden Gryphons', played: 6, won: 3, drawn: 1, lost: 2, pointsFor: 10, pointsAgainst: 8, pointDiff: 2, points: 7 },
      { rank: 3, team: 'Checkmate Calvary', played: 6, won: 2, drawn: 0, lost: 4, pointsFor: 8.5, pointsAgainst: 9.5, pointDiff: -1, points: 4 },
      { rank: 4, team: 'Emerald Enigmas', played: 6, won: 1, drawn: 1, lost: 4, pointsFor: 6, pointsAgainst: 12, pointDiff: -6, points: 3 },
    ],
    boardRankings: {
      board1: [
        { rank: 1, player: 'Manel_isi', teamCode: 'GGO', played: 14, won: 10, drawn: 1, lost: 3, pointDiff: 7, points: 10.5 },
        { rank: 2, player: 'Shafen', teamCode: 'CK', played: 14, won: 7, drawn: 2, lost: 5, pointDiff: 2, points: 8 },
        { rank: 3, player: 'Stan609', teamCode: 'EE', played: 14, won: 6, drawn: 2, lost: 6, pointDiff: 0, points: 7 },
        { rank: 4, player: 'Jin_mori419', teamCode: 'SS', played: 14, won: 6, drawn: 2, lost: 6, pointDiff: 0, points: 7 },
        { rank: 5, player: 'Kwakhanya101', teamCode: 'GGA', played: 14, won: 6, drawn: 2, lost: 6, pointDiff: 0, points: 7 },
        { rank: 6, player: 'Nastythreat1*', teamCode: 'BD', played: 8, won: 6, drawn: 1, lost: 1, pointDiff: 5, points: 6.5, reserveNote: true },
        { rank: 7, player: 'GMLeroy_Lone', teamCode: 'CC', played: 13, won: 6, drawn: 0, lost: 7, pointDiff: -1, points: 6 },
        { rank: 8, player: 'Rexios_88', teamCode: 'BD', played: 6, won: 2, drawn: 0, lost: 4, pointDiff: -2, points: 2 },
        { rank: 9, player: 'TrustyMatt', teamCode: 'AA', played: 14, won: 2, drawn: 0, lost: 12, pointDiff: -10, points: 2 },
      ],
      board2: [
        { rank: 1, player: 'Starlord_265', teamCode: 'GGA', played: 11, won: 9, drawn: 1, lost: 1, pointDiff: 8, points: 9.5 },
        { rank: 2, player: 'Yaa_Kashoggi', teamCode: 'GGO', played: 14, won: 8, drawn: 3, lost: 3, pointDiff: 5, points: 9.5 },
        { rank: 3, player: 'Ojackschess', teamCode: 'CC', played: 13, won: 8, drawn: 2, lost: 3, pointDiff: 5, points: 9 },
        { rank: 4, player: 'Payaan_1', teamCode: 'EE', played: 14, won: 8, drawn: 0, lost: 6, pointDiff: 2, points: 8 },
        { rank: 5, player: 'SA_KNIGHT_RIDER', teamCode: 'AA', played: 6, won: 2, drawn: 1, lost: 3, pointDiff: -1, points: 5.5 },
        { rank: 6, player: 'chocosir', teamCode: 'BD', played: 6, won: 3, drawn: 1, lost: 2, pointDiff: 1, points: 3.5 },
        { rank: 7, player: 'GM-Fav', teamCode: 'SS', played: 13, won: 2, drawn: 3, lost: 8, pointDiff: -6, points: 3.5 },
        { rank: 8, player: 'Mwenecho', teamCode: 'CK', played: 7, won: 1, drawn: 1, lost: 5, pointDiff: -4, points: 1.5 },
        { rank: 9, player: 'Draco_the_wizard3*', teamCode: 'SS', played: 1, won: 0, drawn: 0, lost: 1, pointDiff: -1, points: 0, reserveNote: true },
      ],
      board3: [
        { rank: 1, player: 'Proff3550r', teamCode: 'SS', played: 14, won: 8, drawn: 2, lost: 4, pointDiff: 4, points: 9 },
        { rank: 2, player: 'Sbu96', teamCode: 'CK', played: 7, won: 3, drawn: 4, lost: 0, pointDiff: 3, points: 8 },
        { rank: 3, player: 'Mathematician_2025*', teamCode: 'GGA', played: 12, won: 5, drawn: 3, lost: 4, pointDiff: 1, points: 6.5, reserveNote: true },
        { rank: 4, player: 'oopsIcheckmated_you*', teamCode: 'BD', played: 9, won: 4, drawn: 3, lost: 2, pointDiff: 2, points: 5.5, reserveNote: true },
        { rank: 5, player: 'Lemuel_1981', teamCode: 'AA', played: 5, won: 2, drawn: 1, lost: 2, pointDiff: 0, points: 5 },
        { rank: 6, player: 'Alexxxander9991', teamCode: 'BD', played: 3, won: 1, drawn: 1, lost: 1, pointDiff: 0, points: 5 },
        { rank: 7, player: 'ASTQ64s*', teamCode: 'EE', played: 7, won: 3, drawn: 1, lost: 3, pointDiff: 0, points: 3.5, reserveNote: true },
        { rank: 8, player: 'KUSHINGA PARIREHWA', teamCode: 'GGO', played: 10, won: 2, drawn: 3, lost: 5, pointDiff: -3, points: 3.5 },
        { rank: 9, player: 'Happiness_nk*', teamCode: 'CC', played: 3, won: 2, drawn: 1, lost: 0, pointDiff: 2, points: 3, reserveNote: true },
        { rank: 10, player: 'Arouna17', teamCode: 'EE', played: 7, won: 3, drawn: 0, lost: 4, pointDiff: -1, points: 3 },
        { rank: 11, player: 'Timi_Frank', teamCode: 'GGA', played: 2, won: 1, drawn: 1, lost: 0, pointDiff: 1, points: 1.5 },
        { rank: 12, player: 'Iwantgambit', teamCode: 'CC', played: 2, won: 0, drawn: 1, lost: 1, pointDiff: -1, points: 1 },
        { rank: 13, player: 'MOLEPOthepoiii*', teamCode: 'CK', played: 7, won: 1, drawn: 0, lost: 6, pointDiff: -5, points: 1, reserveNote: true },
        { rank: 14, player: 'Thato12t*', teamCode: 'GGO', played: 4, won: 0, drawn: 0, lost: 4, pointDiff: -4, points: 0, reserveNote: true },
      ],
    },
    knockouts: [
      {
        roundLabel: 'Final',
        homeTeam: 'Gambit Grandmasters',
        awayTeam: 'Board Dominators',
        score: '5½ – ½',
        boards: [
          { board: 1, homePlayer: 'Kwakhanya101', result: '2 – 0', awayPlayer: 'Jin_mori419' },
          { board: 2, homePlayer: 'Starlord_265', result: '2 – 0', awayPlayer: 'chocosir' },
          { board: 3, homePlayer: 'Mathematician_2025', result: '1½ – ½', awayPlayer: 'Alexxxander9991' },
        ],
        note: 'Match 1: 3 – 0 · Match 2: 2½ – ½',
      },
      {
        roundLabel: 'Bronze Final',
        homeTeam: 'Golden Gryphons',
        awayTeam: 'Emerald Enigmas',
        score: '1 – 5',
        boards: [
          { board: 1, homePlayer: 'Manel_isi', result: '0 – 2', awayPlayer: 'Stan609' },
          { board: 2, homePlayer: 'Yaa_Kashoggi', result: '1 – 1', awayPlayer: 'Payaan_1' },
          { board: 3, homePlayer: 'KUSHINGA PARIREHWA', result: '– – +', awayPlayer: 'Arouna17' },
        ],
        note: 'Emerald Enigmas win Bronze 5 – 1',
      },
      {
        roundLabel: 'Semi-Final 1 (+ Rematch)',
        homeTeam: 'Gambit Grandmasters',
        awayTeam: 'Emerald Enigmas',
        score: '3 – 3 (Rematch 3 – 0)',
        boards: [
          { board: 1, homePlayer: 'Kwakhanya101', result: '0 – 2', rematchResult: '(R: 1 – 0)', awayPlayer: 'Stan609' },
          { board: 2, homePlayer: 'Starlord_265', result: '2 – 0', rematchResult: '(R: 1 – 0)', awayPlayer: 'Payaan_1' },
          { board: 3, homePlayer: 'Mathematician_2025', result: '1 – 1', rematchResult: '(R: 1 – 0)', awayPlayer: 'Arouna17' },
        ],
        note: 'Tied 3 – 3 on aggregate; Gambit Grandmasters swept the rematch 3 – 0.',
      },
      {
        roundLabel: 'Semi-Final 2',
        homeTeam: 'Board Dominators',
        awayTeam: 'Golden Gryphons',
        score: '4 – 2',
        boards: [
          { board: 1, homePlayer: 'Jin_mori419', result: '1 – 1', awayPlayer: 'Manel_isi' },
          { board: 2, homePlayer: 'chocosir', result: '1 – 1', awayPlayer: 'Yaa_Kashoggi' },
          { board: 3, homePlayer: 'Alexxxander9991', result: '2 – 0', awayPlayer: 'KUSHINGA PARIREHWA' },
        ],
        note: 'Won both legs 2 – 1, 2 – 1',
      },
    ],
    breakawayLeague: {
      champion: 'Obsidian Owls',
      championLineup: 'NYC_Starbucks (1), mung-olo (2), Bennykim (3)',
      participants: ['Obsidian Owls', 'Ivory Interceptors', 'Azure Attackers', 'Golden Gryphons'],
      summary:
        'A parallel 2026 side competition contested alongside exhibition friendlies against main UCC clubs, crowned by Obsidian Owls on Point Difference (+2).',
      standings: [
        { rank: 1, team: 'Obsidian Owls', played: 3, won: 1, drawn: 1, lost: 1, pointsFor: 5.5, pointsAgainst: 3.5, pointDiff: 2, points: 3 },
        { rank: 2, team: 'Ivory Interceptors', played: 3, won: 1, drawn: 1, lost: 1, pointsFor: 4, pointsAgainst: 4, pointDiff: 0, points: 3 },
        { rank: 3, team: 'Golden Gryphons', played: 3, won: 1, drawn: 1, lost: 1, pointsFor: 3.5, pointsAgainst: 4.5, pointDiff: -1, points: 3 },
        { rank: 4, team: 'Azure Attackers', played: 3, won: 1, drawn: 1, lost: 1, pointsFor: 4, pointsAgainst: 6, pointDiff: -2, points: 3 },
      ],
      matches: [
        {
          roundLabel: 'Round 1',
          homeTeam: 'Ivory Interceptors',
          awayTeam: 'Azure Attackers',
          score: '3 – 0',
          boards: [
            { homePlayer: 'draco_the_wizard3', result: '1 – 0', awayPlayer: 'TrustyMatt' },
            { homePlayer: 'Timi_frank', result: '1 – 0', awayPlayer: 'SA_KNIGHT_RIDER' },
            { homePlayer: 'G_jojo', result: 'F+ – F-', awayPlayer: 'Lemuel_1981' },
          ],
        },
        {
          roundLabel: 'Round 1',
          homeTeam: 'Golden Gryphons',
          awayTeam: 'Obsidian Owls',
          score: '2 – 1',
          boards: [
            { homePlayer: 'Manel_isi', result: '0 – 1', awayPlayer: 'NYC_Starbucks' },
            { homePlayer: 'Yaa_Kashoggi', result: 'F+ – F-', awayPlayer: 'wandili2' },
            { homePlayer: 'KUSHINGA PARIREHWA', result: '1 – 0', awayPlayer: 'Bennykim' },
          ],
        },
        {
          roundLabel: 'Round 2',
          homeTeam: 'Ivory Interceptors',
          awayTeam: 'Golden Gryphons',
          score: '1 – 1',
          boards: [
            { homePlayer: 'Timi_frank', result: 'F- – F-', awayPlayer: 'KUSHINGA PARIREHWA' },
            { homePlayer: 'BLESSING JAMES', result: '0 – 1', awayPlayer: 'Yaa_Kashoggi' },
            { homePlayer: 'G_jojo', result: 'F+ – F-', awayPlayer: 'Kaligraph_gambits' },
          ],
        },
        {
          roundLabel: 'Round 2',
          homeTeam: 'Azure Attackers',
          awayTeam: 'Obsidian Owls',
          score: '1½ – 1½',
          boards: [
            { homePlayer: 'TrustyMatt', result: '0.5 – 0.5', awayPlayer: 'NYC_Starbucks' },
            { homePlayer: 'SA_KNIGHT_RIDER', result: 'F- – F+', awayPlayer: 'mung-olo' },
            { homePlayer: 'draco_the_wizard3', result: '1 – 0', awayPlayer: 'Bennykim' },
          ],
        },
        {
          roundLabel: 'Round 3',
          homeTeam: 'Obsidian Owls',
          awayTeam: 'Ivory Interceptors',
          score: '3 – 0',
          boards: [
            { homePlayer: 'NYC_Starbucks', result: '1 – 0', awayPlayer: 'BLESSING JAMES' },
            { homePlayer: 'mung-olo', result: '1 – 0', awayPlayer: 'PH4MUD1' },
            { homePlayer: 'Bennykim', result: '1 – 0', awayPlayer: 'G_jojo' },
          ],
        },
        {
          roundLabel: 'Round 3',
          homeTeam: 'Golden Gryphons',
          awayTeam: 'Azure Attackers',
          score: '0.5 – 2.5',
          boards: [
            { homePlayer: 'Manel_isi', result: 'F- – F+', awayPlayer: 'TrustyMatt' },
            { homePlayer: 'Yaa_Kashoggi', result: 'F- – F+', awayPlayer: 'SA_KNIGHT_RIDER' },
            { homePlayer: 'KUSHINGA PARIREHWA', result: '0.5 – 0.5', awayPlayer: 'Lemuel_1981' },
          ],
        },
        {
          roundLabel: 'Friendlies',
          homeTeam: 'Checkmate Calvary',
          awayTeam: 'Ivory Interceptors',
          score: '2 – 1',
          boards: [
            { homePlayer: 'GMLeroy_Lone', result: '1 – 0', awayPlayer: 'draco_the_wizard3' },
            { homePlayer: 'Ojackschess', result: '1 – 0', awayPlayer: 'Timi_frank' },
            { homePlayer: 'Happiness_nk', result: 'F- – F+', awayPlayer: 'G_jojo' },
          ],
        },
        {
          roundLabel: 'Friendlies',
          homeTeam: 'Obsidian Owls',
          awayTeam: 'Silver Storm',
          score: '0 – 3',
          boards: [
            { homePlayer: 'NYC_Starbucks', result: '0 – 1', awayPlayer: 'Jin_mori419' },
            { homePlayer: 'mung-olo', result: '0 – 1', awayPlayer: 'GM-Fav' },
            { homePlayer: 'Bennykim', result: '0 – 1', awayPlayer: 'Proff3550r' },
          ],
        },
        {
          roundLabel: 'Friendlies',
          homeTeam: 'Crimson Kings',
          awayTeam: 'Ivory Interceptors',
          score: '3 – 0',
          boards: [
            { homePlayer: 'Shafen', result: '1 – 0', awayPlayer: 'Timi_frank' },
            { homePlayer: 'Mwenecho', result: '1 – 0', awayPlayer: 'BLESSING JAMES' },
            { homePlayer: 'Sbu96', result: 'F+ – F-', awayPlayer: 'G_jojo' },
          ],
        },
        {
          roundLabel: 'Friendlies',
          homeTeam: 'Obsidian Owls',
          awayTeam: 'Emerald Enigmas',
          score: '1 – 2',
          boards: [
            { homePlayer: 'draco_the_wizard3', result: '0 – 1', awayPlayer: 'Stan609' },
            { homePlayer: 'mung-olo', result: '1 – 0', awayPlayer: 'Payaan_1' },
            { homePlayer: 'Bennykim', result: '0 – 1', awayPlayer: 'Arouna17' },
          ],
        },
        {
          roundLabel: 'Friendlies',
          homeTeam: 'Ivory Interceptors',
          awayTeam: 'Gambit Grandmasters',
          score: '0 – 2',
          boards: [
            { homePlayer: 'BLESSING JAMES', result: 'F- – F-', awayPlayer: 'Kwakhanya101' },
            { homePlayer: 'PH4MUD1', result: '0 – 1', awayPlayer: 'Starlord_265' },
            { homePlayer: 'G_jojo', result: '0 – 1', awayPlayer: 'Timi_Frank' },
          ],
        },
        {
          roundLabel: 'Friendlies',
          homeTeam: 'Board Dominators',
          awayTeam: 'Obsidian Owls',
          score: '2 – 1',
          boards: [
            { homePlayer: 'Rexios_88', result: '1 – 0', awayPlayer: 'NYC_Starbucks' },
            { homePlayer: 'chocosir', result: '0 – 1', awayPlayer: 'mung-olo' },
            { homePlayer: 'Alexxxander9991', result: '1 – 0', awayPlayer: 'Bennykim' },
          ],
        },
      ],
    },
    leagueMatches: [
      { roundLabel: 'Week 1', homeTeam: 'Board Dominators', awayTeam: 'Checkmate Calvary', score: '2.5 – 0.5' },
      { roundLabel: 'Week 1', homeTeam: 'Golden Gryphons', awayTeam: 'Azure Attackers', score: '1 – 2' },
      { roundLabel: 'Week 1', homeTeam: 'Emerald Enigmas', awayTeam: 'Gambit Grandmasters', score: '2 – 1' },
      { roundLabel: 'Week 1', homeTeam: 'Crimson Kings', awayTeam: 'Silver Storm', score: '2 – 1' },
      { roundLabel: 'Week 2', homeTeam: 'Golden Gryphons', awayTeam: 'Board Dominators', score: '1 – 2' },
      { roundLabel: 'Week 2', homeTeam: 'Checkmate Calvary', awayTeam: 'Gambit Grandmasters', score: '1 – 2' },
      { roundLabel: 'Week 2', homeTeam: 'Azure Attackers', awayTeam: 'Crimson Kings', score: '1 – 2' },
      { roundLabel: 'Week 2', homeTeam: 'Silver Storm', awayTeam: 'Emerald Enigmas', score: '2 – 1' },
      { roundLabel: 'Week 3', homeTeam: 'Board Dominators', awayTeam: 'Gambit Grandmasters', score: '1.5 – 1.5' },
      { roundLabel: 'Week 3', homeTeam: 'Golden Gryphons', awayTeam: 'Crimson Kings', score: '1 – 2' },
      { roundLabel: 'Week 3', homeTeam: 'Silver Storm', awayTeam: 'Checkmate Calvary', score: '2 – 1' },
      { roundLabel: 'Week 3', homeTeam: 'Emerald Enigmas', awayTeam: 'Azure Attackers', score: '2.5 – 0.5' },
      { roundLabel: 'Week 4', homeTeam: 'Crimson Kings', awayTeam: 'Board Dominators', score: '1.5 – 0.5' },
      { roundLabel: 'Week 4', homeTeam: 'Gambit Grandmasters', awayTeam: 'Silver Storm', score: '1.5 – 1.5' },
      { roundLabel: 'Week 4', homeTeam: 'Emerald Enigmas', awayTeam: 'Golden Gryphons', score: '1.5 – 1.5' },
      { roundLabel: 'Week 4', homeTeam: 'Checkmate Calvary', awayTeam: 'Azure Attackers', score: '1.5 – 1.5' },
      { roundLabel: 'Week 5', homeTeam: 'Board Dominators', awayTeam: 'Silver Storm', score: '2.5 – 0.5' },
      { roundLabel: 'Week 5', homeTeam: 'Crimson Kings', awayTeam: 'Emerald Enigmas', score: '0 – 3' },
      { roundLabel: 'Week 5', homeTeam: 'Azure Attackers', awayTeam: 'Gambit Grandmasters', score: '0 – 3' },
      { roundLabel: 'Week 5', homeTeam: 'Golden Gryphons', awayTeam: 'Checkmate Calvary', score: '2 – 1' },
      { roundLabel: 'Week 6', homeTeam: 'Emerald Enigmas', awayTeam: 'Board Dominators', score: '2 – 1' },
      { roundLabel: 'Week 6', homeTeam: 'Silver Storm', awayTeam: 'Azure Attackers', score: '2.5 – 0.5' },
      { roundLabel: 'Week 6', homeTeam: 'Checkmate Calvary', awayTeam: 'Crimson Kings', score: '2 – 0' },
      { roundLabel: 'Week 6', homeTeam: 'Gambit Grandmasters', awayTeam: 'Golden Gryphons', score: '2 – 1' },
      { roundLabel: 'Week 7', homeTeam: 'Board Dominators', awayTeam: 'Azure Attackers', score: '3 – 0' },
      { roundLabel: 'Week 7', homeTeam: 'Emerald Enigmas', awayTeam: 'Checkmate Calvary', score: '0 – 3' },
      { roundLabel: 'Week 7', homeTeam: 'Golden Gryphons', awayTeam: 'Silver Storm', score: '2 – 1' },
      { roundLabel: 'Week 7', homeTeam: 'Crimson Kings', awayTeam: 'Gambit Grandmasters', score: '1 – 2' },
      { roundLabel: 'Week 8', homeTeam: 'Checkmate Calvary', awayTeam: 'Board Dominators', score: '1 – 2' },
      { roundLabel: 'Week 8', homeTeam: 'Azure Attackers', awayTeam: 'Golden Gryphons', score: '1 – 2' },
      { roundLabel: 'Week 8', homeTeam: 'Gambit Grandmasters', awayTeam: 'Emerald Enigmas', score: '2.5 – 0.5' },
      { roundLabel: 'Week 8', homeTeam: 'Silver Storm', awayTeam: 'Crimson Kings', score: '1 – 2' },
      { roundLabel: 'Week 9', homeTeam: 'Board Dominators', awayTeam: 'Golden Gryphons', score: '0.5 – 2.5' },
      { roundLabel: 'Week 9', homeTeam: 'Gambit Grandmasters', awayTeam: 'Checkmate Calvary', score: '2 – 1' },
      { roundLabel: 'Week 9', homeTeam: 'Crimson Kings', awayTeam: 'Azure Attackers', score: '2 – 1' },
      { roundLabel: 'Week 9', homeTeam: 'Emerald Enigmas', awayTeam: 'Silver Storm', score: '2 – 1' },
      { roundLabel: 'Week 10', homeTeam: 'Gambit Grandmasters', awayTeam: 'Board Dominators', score: '1.5 – 1.5' },
      { roundLabel: 'Week 10', homeTeam: 'Crimson Kings', awayTeam: 'Golden Gryphons', score: '0.5 – 2.5' },
      { roundLabel: 'Week 10', homeTeam: 'Checkmate Calvary', awayTeam: 'Silver Storm', score: '2.5 – 0.5' },
      { roundLabel: 'Week 10', homeTeam: 'Azure Attackers', awayTeam: 'Emerald Enigmas', score: '1 – 2' },
      { roundLabel: 'Week 11', homeTeam: 'Board Dominators', awayTeam: 'Crimson Kings', score: '1.5 – 1.5' },
      { roundLabel: 'Week 11', homeTeam: 'Silver Storm', awayTeam: 'Gambit Grandmasters', score: '2 – 1' },
      { roundLabel: 'Week 11', homeTeam: 'Golden Gryphons', awayTeam: 'Emerald Enigmas', score: '2 – 1' },
      { roundLabel: 'Week 11', homeTeam: 'Azure Attackers', awayTeam: 'Checkmate Calvary', score: '2.5 – 0.5' },
      { roundLabel: 'Week 12', homeTeam: 'Silver Storm', awayTeam: 'Board Dominators', score: '1 – 2' },
      { roundLabel: 'Week 12', homeTeam: 'Emerald Enigmas', awayTeam: 'Crimson Kings', score: '2 – 1' },
      { roundLabel: 'Week 12', homeTeam: 'Gambit Grandmasters', awayTeam: 'Azure Attackers', score: '2 – 1' },
      { roundLabel: 'Week 12', homeTeam: 'Checkmate Calvary', awayTeam: 'Golden Gryphons', score: '0.5 – 2.5' },
      { roundLabel: 'Week 13', homeTeam: 'Board Dominators', awayTeam: 'Emerald Enigmas', score: '2 – 1' },
      { roundLabel: 'Week 13', homeTeam: 'Azure Attackers', awayTeam: 'Silver Storm', score: '1 – 2' },
      { roundLabel: 'Week 13', homeTeam: 'Crimson Kings', awayTeam: 'Checkmate Calvary', score: '0.5 – 2.5' },
      { roundLabel: 'Week 13', homeTeam: 'Golden Gryphons', awayTeam: 'Gambit Grandmasters', score: '1 – 2' },
      { roundLabel: 'Week 14', homeTeam: 'Azure Attackers', awayTeam: 'Board Dominators', score: '1.5 – 1.5' },
      { roundLabel: 'Week 14', homeTeam: 'Checkmate Calvary', awayTeam: 'Emerald Enigmas', score: '2 – 1' },
      { roundLabel: 'Week 14', homeTeam: 'Silver Storm', awayTeam: 'Golden Gryphons', score: '1.5 – 1.5' },
      { roundLabel: 'Week 14', homeTeam: 'Gambit Grandmasters', awayTeam: 'Crimson Kings', score: '0.5 – 2.5' },
    ],
  },
  'ucc-2024-25': {
    teamOfTournament: [
      { board: 'Best Board 1', player: 'Amu', team: "Hamilton Boys' High" },
      { board: 'Best Board 2', player: 'Matthew', team: "Paarl Boys' High" },
      { board: 'Best Board 3', player: 'Varnika', team: 'Selborne College' },
    ],
    knockouts: [
      {
        roundLabel: 'Final',
        homeTeam: 'Paarl Gymnasium',
        awayTeam: 'Selborne College',
        score: '4 – 2',
        boards: [
          { board: 1, homePlayer: 'JayJay', result: '2 – 0', awayPlayer: 'Sbu' },
          { board: 2, homePlayer: 'Cench', result: '2 – 0', awayPlayer: 'Henri Ani' },
          { board: 3, homePlayer: 'Mozeez', result: '0 – 2', awayPlayer: 'Varnika' },
        ],
      },
      {
        roundLabel: 'Bronze Final',
        homeTeam: "Hamilton Boys' High",
        awayTeam: 'Paul Roos Gymnasium',
        score: '3½ – 2½',
        boards: [
          { board: 1, homePlayer: 'Amu', result: '1½ – ½', awayPlayer: 'Best James' },
          { board: 2, homePlayer: 'Lostan', result: '2 – 0', awayPlayer: 'Smallblaze' },
          { board: 3, homePlayer: 'Mathematician', result: '0 – 2', awayPlayer: 'Ansaree' },
        ],
      },
      {
        roundLabel: 'Semi-Final 1',
        homeTeam: 'Paarl Gymnasium',
        awayTeam: 'Paul Roos Gymnasium',
        score: '4½ – 1½',
        boards: [
          { board: 1, homePlayer: 'JayJay', result: '2 – 0', awayPlayer: 'Best James' },
          { board: 2, homePlayer: 'Cench', result: '2 – 0', awayPlayer: 'Smallblaze' },
          { board: 3, homePlayer: 'Mozeez', result: '½ – 1½', awayPlayer: 'Ansaree' },
        ],
      },
      {
        roundLabel: 'Semi-Final 2',
        homeTeam: "Hamilton Boys' High",
        awayTeam: 'Selborne College',
        score: '½ – 5½',
        boards: [
          { board: 1, homePlayer: 'Amu', result: '0 – 2', awayPlayer: 'Sbu' },
          { board: 2, homePlayer: 'LoStan', result: '0 – 2', awayPlayer: 'Henri Ani' },
          { board: 3, homePlayer: 'Mathematician', result: '½ – 1½', awayPlayer: 'Varnika' },
        ],
      },
      {
        roundLabel: 'Plate Final',
        homeTeam: 'Edinburgh Gymnasium',
        awayTeam: 'Stellenberg Gymnasium',
        score: '2 – 4',
        boards: [
          { board: 1, homePlayer: 'Teekay', result: '0 – 2', awayPlayer: 'Daniel' },
          { board: 2, homePlayer: 'Mpodol', result: '1 – 1', awayPlayer: 'Garang' },
          { board: 3, homePlayer: 'Arouna', result: '1 – 1', awayPlayer: 'Aaron' },
        ],
      },
    ],
    leagueMatches: [
      { roundLabel: 'Pre-League', homeTeam: "Paarl Boys' High", awayTeam: 'Stellenberg Gymnasium', score: '1 – 2' },
      { roundLabel: 'Pre-League', homeTeam: 'Stellenberg Gymnasium', awayTeam: 'Selborne College', score: '1 – 2' },
      { roundLabel: 'Week 1', homeTeam: 'Stellenberg Gymnasium', awayTeam: "Hamilton Boys' High", score: '0 – 3' },
      { roundLabel: 'Week 1', homeTeam: "St John's College", awayTeam: "Paarl Boys' High", score: '2 – 1' },
      { roundLabel: 'Week 1', homeTeam: "Westville Boys' High", awayTeam: 'Bishops College', score: '1½ – 1½' },
      { roundLabel: 'Week 1', homeTeam: "Hamilton Boys' High", awayTeam: 'Selborne College', score: '1½ – 1½' },
      { roundLabel: 'Week 1', homeTeam: 'Paarl Gymnasium', awayTeam: 'Paul Roos Gymnasium', score: '½ – 2½' },
      { roundLabel: 'Week 2', homeTeam: 'Bishops College', awayTeam: 'Edinburgh Gymnasium', score: '2 – 1' },
      { roundLabel: 'Week 2', homeTeam: "St John's College", awayTeam: 'Selborne College', score: '1 – 2' },
      { roundLabel: 'Week 2', homeTeam: "Hamilton Boys' High", awayTeam: 'Paarl Gymnasium', score: '1½ – 1½' },
      { roundLabel: 'Week 2', homeTeam: "Paarl Boys' High", awayTeam: 'Paul Roos Gymnasium', score: '3 – 0' },
      { roundLabel: 'Week 2', homeTeam: "Westville Boys' High", awayTeam: 'Stellenberg Gymnasium', score: '1 – 2' },
      { roundLabel: 'Week 4', homeTeam: 'Paarl Gymnasium', awayTeam: "Paarl Boys' High", score: '2 – 1' },
      { roundLabel: 'Week 5', homeTeam: 'Paarl Gymnasium', awayTeam: "St John's College", score: '2½ – ½' },
      { roundLabel: 'Week 6', homeTeam: 'Edinburgh Gymnasium', awayTeam: 'Paul Roos Gymnasium', score: '2 – 1' },
      { roundLabel: 'Week 7', homeTeam: "Hamilton Boys' High", awayTeam: "Paarl Boys' High", score: '2 – 1' },
      { roundLabel: 'Week 8', homeTeam: 'Stellenberg Gymnasium', awayTeam: "St John's College", score: '3 – 0' },
      { roundLabel: 'Week 9', homeTeam: 'Paarl Gymnasium', awayTeam: 'Bishops College', score: '3 – 0' },
      { roundLabel: 'Week 10', homeTeam: 'Paarl Gymnasium', awayTeam: "Hamilton Boys' High", score: '0 – 3' },
      { roundLabel: 'Week 11', homeTeam: 'Bishops College', awayTeam: "Hamilton Boys' High", score: '0 – 3' },
      { roundLabel: 'Week 12', homeTeam: 'Paul Roos Gymnasium', awayTeam: 'Edinburgh Gymnasium', score: '0 – 3' },
      { roundLabel: 'Week 13', homeTeam: 'Stellenberg Gymnasium', awayTeam: 'Bishops College', score: '3 – 0' },
      { roundLabel: 'Week 14', homeTeam: 'Selborne College', awayTeam: 'Paarl Gymnasium', score: '1 – 2' },
      { roundLabel: 'Week 15', homeTeam: 'Edinburgh Gymnasium', awayTeam: "Hamilton Boys' High", score: '2½ – ½' },
      { roundLabel: 'Week 16', homeTeam: 'Paul Roos Gymnasium', awayTeam: 'Paarl Gymnasium', score: '3 – 0' },
      { roundLabel: 'Week 17', homeTeam: 'Bishops College', awayTeam: 'Paarl Gymnasium', score: '0 – 3' },
      { roundLabel: 'Week 18', homeTeam: 'Stellenberg Gymnasium', awayTeam: 'Edinburgh Gymnasium', score: '½ – 2½' },
      { roundLabel: 'Week 18', homeTeam: "Westville Boys' High", awayTeam: 'Edinburgh Gymnasium', score: '2 – 1' },
    ],
  },
};

export const DEFAULT_NEWS: NewsArticle[] = [
  {
    id: 'news-2027-season-blueprint',
    title: '2027 Season Format & Eight-Team Roster Lineup Confirmed',
    category: 'Official Notice',
    week: 1,
    summary:
      'Eight clubs prepare across 14 double round-robin matchweeks with K = 20 Rapid Elo, rolling reserve substitutions, and the Top-4 Knockout Finals.',
    body:
      'Preparations for the 2027 United Chess Championship are underway. Eight franchises — split equally between the Christchurch Shield (Crimson Kings, Board Dominators, Silver Storm, Azure Attackers) and the Malvern Shield (Gambit Grandmasters, Golden Gryphons, Emerald Enigmas, Checkmate Calvary) — will contest 14 league rounds before the Top-4 Knockouts. Teams field 3 boards weekly with rolling substitutions from their 4-player squad, competing on Chess.com or Lichess under 10+0 rapid rules before each Sunday 19:00 CAT deadline.',
    authorName: 'Tournament Desk',
    publishedDate: 'Pre-Season 2027',
    featured: true,
  },
  {
    id: 'news-2027-ratings-tpr',
    title: 'UCC Rapid Elo (K = 20) & Weekly Team Rating Formula Explained',
    category: 'Player Spotlight',
    week: 1,
    summary:
      'All 32 players begin 2027 at 1500 Elo with live game-by-game K = 20 updates, individual TPR, and weekly 3-board Team Rtg.',
    body:
      'Every registered player begins the 2027 championship on a level 1500 Rapid Elo baseline. After each completed round, ratings update chronologically using the FIDE/CHESSA K = 20 formula. Weekly Team Rating (Rtg) reflects solely the average rating of the three players fielded on Boards 1–3 for that matchweek, ensuring rolling reserve substitutions immediately reflect true over-the-board strength.',
    authorName: 'Ratings Committee',
    publishedDate: 'Pre-Season 2027',
    featured: false,
  },
];

// Final 2026 Season Lineups & Reserves (Final / Bronze Final for top 4; Week 14 for teams 5–8)
export const SEASON_2026_LINEUPS: SeasonTeamLineup[] = [
  {
    teamName: 'Gambit Grandmasters',
    shield: 'Malvern',
    stageReached: '2026 Champions (Final)',
    board1: 'Kwakhanya101',
    board2: 'Starlord_265',
    board3: 'Mathematician_2025',
    reserves: ['Timi_Frank'],
  },
  {
    teamName: 'Board Dominators',
    shield: 'Christchurch',
    stageReached: 'Runners-Up (Final)',
    board1: 'Jin_mori419',
    board2: 'chocosir',
    board3: 'Alexxxander9991',
    reserves: ['Nastythreat1', 'oopsIcheckmated_you', 'Rexios_88'],
  },
  {
    teamName: 'Emerald Enigmas',
    shield: 'Malvern',
    stageReached: '3rd Place (Bronze Final)',
    board1: 'Stan609',
    board2: 'Payaan_1',
    board3: 'Arouna17',
    reserves: ['ASTQ64s'],
  },
  {
    teamName: 'Golden Gryphons',
    shield: 'Malvern',
    stageReached: '4th Place (Bronze Final)',
    board1: 'Manel_isi',
    board2: 'Yaa_Kashoggi',
    board3: 'KUSHINGA PARIREHWA',
    reserves: ['Thato12t'],
  },
  {
    teamName: 'Crimson Kings',
    shield: 'Christchurch',
    stageReached: 'Christchurch Shield Winners (Week 14)',
    board1: 'Shafen',
    board2: 'Mwenecho',
    board3: 'Sbu96',
    reserves: ['MOLEPOthepoiii'],
  },
  {
    teamName: 'Silver Storm',
    shield: 'Christchurch',
    stageReached: 'League Stage (Week 14)',
    board1: 'Jin_mori419',
    board2: 'GM-Fav',
    board3: 'Proff3550r',
    reserves: ['Draco_the_wizard3'],
  },
  {
    teamName: 'Checkmate Calvary',
    shield: 'Malvern',
    stageReached: 'League Stage (Week 14)',
    board1: 'GMLeroy_Lone',
    board2: 'Ojackschess',
    board3: 'Iwantgambit',
    reserves: ['PH4MUD1', 'Happiness_nk'],
  },
  {
    teamName: 'Azure Attackers',
    shield: 'Christchurch',
    stageReached: 'League Stage (Week 14)',
    board1: 'TrustyMatt',
    board2: 'SA_KNIGHT_RIDER',
    board3: 'Lemuel_1981',
    reserves: ['Happiness_nk', 'draco_the_wizard3'],
  },
];

// Never invent fake YouTube URLs — admins publish verified YouTube links via Host Desk
export const DEFAULT_VIDEOS: VideoUpdate[] = [];
