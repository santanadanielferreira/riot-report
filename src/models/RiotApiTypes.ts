// Account data structure (RiotId)
export interface Account {
  puuid: string;
  gameName: string;
  tagLine: string;
}

// Summoner data structure
export interface Summoner {
  accountId: string;
  profileIconId: number;
  revisionDate: number;
  name: string;
  id: string;
  puuid: string;
  summonerLevel: number;
}

// Match participant data
export interface Participant {
  puuid: string;
  participantId: number;
  teamId: number;
  championId: number;
  championName: string;
  summonerName: string;
  kills: number;
  deaths: number;
  assists: number;
  totalDamageDealtToChampions: number;
  totalDamageTaken: number;
  goldEarned: number;
  totalMinionsKilled: number;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
  win: boolean;
  lane: string;
  role: string;
  spell1Casts: number;
  spell2Casts: number;
  summoner1Id: number;
  summoner2Id: number;
  wardsPlaced: number;
  wardsKilled: number;
  visionScore: number;
  timePlayed: number;
}

// Team data
export interface Team {
  teamId: number;
  win: boolean;
  firstBlood: boolean;
  firstTower: boolean;
  firstInhibitor: boolean;
  firstRiftHerald: boolean;
  firstBaron: boolean;
  firstDragon: boolean;
  towerKills: number;
  inhibitorKills: number;
  baronKills: number;
  dragonKills: number;
  riftHeraldKills: number;
}

// Match metadata
export interface MatchMetadata {
  dataVersion: string;
  matchId: string;
  participants: string[];
}

// Match info
export interface MatchInfo {
  gameCreation: number;
  gameDuration: number;
  gameEndTimestamp: number;
  gameId: number;
  gameMode: string;
  gameName: string;
  gameStartTimestamp: number;
  gameType: string;
  gameVersion: string;
  mapId: number;
  participants: Participant[];
  platformId: string;
  queueId: number;
  teams: Team[];
  tournamentCode: string;
}

// Complete match data
export interface Match {
  metadata: MatchMetadata;
  info: MatchInfo;
}

// Match history (list of match IDs)
export interface MatchHistory {
  matches: string[];
  startIndex: number;
  endIndex: number;
  totalGames: number;
}

// Riot API Error
export interface RiotApiError {
  status: number;
  message: string;
  details?: any;
}

// Match summary for analysis
export interface MatchSummary {
  matchId: string;
  gameMode: string;
  gameDuration: number;
  victory: boolean;
  champion: string;
  kda: {
    kills: number;
    deaths: number;
    assists: number;
    ratio: number;
  };
  performance: {
    damage: number;
    gold: number;
    cs: number;
    visionScore: number;
  };
  items: number[];
  gameCreation: string;
  analysis: {
    grade: 'S+' | 'S' | 'S-' | 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D';
    strengths: string[];
    improvements: string[];
    summary: string;
  };
}

// Champion data (basic info)
export interface Champion {
  id: number;
  name: string;
  key: string;
}