import { Match } from '../models/RiotApiTypes';

/**
 * Mock data service for testing purposes when Riot API is not accessible
 * This simulates real match data structure for development and testing
 */
export class MockDataService {
  
  /**
   * Generate mock match IDs for testing
   */
  static getMockMatchIds(count: number = 5): string[] {
    const mockIds = [
      'BR1_2847123456',
      'BR1_2847123457',
      'BR1_2847123458',
      'BR1_2847123459',
      'BR1_2847123460',
      'BR1_2847123461',
      'BR1_2847123462',
      'BR1_2847123463',
      'BR1_2847123464',
      'BR1_2847123465'
    ];
    
    return mockIds.slice(0, count);
  }

  /**
   * Generate mock match details for testing
   */
  static getMockMatchDetails(matchId: string, playerPuuid: string): Match {
    const champions = [
      { id: 266, name: 'Aatrox' },
      { id: 103, name: 'Ahri' },
      { id: 84, name: 'Akali' },
      { id: 12, name: 'Alistar' },
      { id: 32, name: 'Amumu' },
      { id: 34, name: 'Anivia' },
      { id: 1, name: 'Annie' },
      { id: 22, name: 'Ashe' },
      { id: 136, name: 'Aurelion Sol' },
      { id: 268, name: 'Azir' },
    ];

    const items = [3006, 3047, 3742, 3053, 3065, 0]; // Mock item IDs
    
    // Create 10 participants (5 per team)
    const participants = [];
    for (let i = 0; i < 10; i++) {
      const isPlayer = i === 0; // First participant is always the player
      const teamId = i < 5 ? 100 : 200; // Team 100 and Team 200
      const champion = champions[i % champions.length];
      const won = Math.random() > 0.5;
      
      participants.push({
        puuid: isPlayer ? playerPuuid : `mock-puuid-${i}`,
        participantId: i + 1,
        teamId: teamId,
        championId: champion.id,
        championName: champion.name,
        summonerName: isPlayer ? 'drauziovariola' : `Player${i}`,
        kills: Math.floor(Math.random() * 20),
        deaths: Math.floor(Math.random() * 15),
        assists: Math.floor(Math.random() * 25),
        totalDamageDealtToChampions: Math.floor(Math.random() * 50000) + 10000,
        totalDamageTaken: Math.floor(Math.random() * 40000) + 8000,
        goldEarned: Math.floor(Math.random() * 20000) + 8000,
        totalMinionsKilled: Math.floor(Math.random() * 200) + 50,
        item0: items[0],
        item1: items[1],
        item2: items[2],
        item3: items[3],
        item4: items[4],
        item5: items[5],
        item6: 0,
        win: teamId === 100 ? won : !won,
        lane: i % 5 === 0 ? 'TOP' : i % 5 === 1 ? 'JUNGLE' : i % 5 === 2 ? 'MIDDLE' : i % 5 === 3 ? 'BOTTOM' : 'UTILITY',
        role: i % 5 === 0 ? 'SOLO' : i % 5 === 1 ? 'NONE' : i % 5 === 2 ? 'SOLO' : i % 5 === 3 ? 'CARRY' : 'SUPPORT',
        spell1Casts: Math.floor(Math.random() * 50) + 10,
        spell2Casts: Math.floor(Math.random() * 30) + 5,
        summoner1Id: 4, // Flash
        summoner2Id: 12, // Teleport
        wardsPlaced: Math.floor(Math.random() * 30) + 5,
        wardsKilled: Math.floor(Math.random() * 10) + 1,
        visionScore: Math.floor(Math.random() * 50) + 10,
        timePlayed: Math.floor(Math.random() * 1800) + 900
      });
    }

    const team100Won = participants[0].win; // Use first participant's win status

    return {
      metadata: {
        matchId: matchId,
        participants: participants.map(p => p.puuid),
        dataVersion: '2'
      },
      info: {
        gameId: parseInt(matchId.split('_')[1]),
        gameCreation: Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000),
        gameDuration: Math.floor(Math.random() * 1800) + 900,
        gameEndTimestamp: Date.now() - Math.floor(Math.random() * 6 * 24 * 60 * 60 * 1000),
        gameMode: 'CLASSIC',
        gameName: 'teambuilder-match-' + Math.floor(Math.random() * 1000000),
        gameStartTimestamp: Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000),
        gameType: 'MATCHED_GAME',
        gameVersion: '13.24.519.9417',
        mapId: 11,
        participants: participants,
        platformId: 'BR1',
        queueId: 420,
        tournamentCode: '',
        teams: [
          {
            teamId: 100,
            win: team100Won,
            firstBlood: Math.random() > 0.5,
            firstTower: Math.random() > 0.5,
            firstInhibitor: Math.random() > 0.5,
            firstRiftHerald: Math.random() > 0.5,
            firstBaron: Math.random() > 0.5,
            firstDragon: Math.random() > 0.5,
            towerKills: Math.floor(Math.random() * 11) + 1,
            inhibitorKills: Math.floor(Math.random() * 3),
            baronKills: Math.floor(Math.random() * 2),
            dragonKills: Math.floor(Math.random() * 4) + 1,
            riftHeraldKills: Math.floor(Math.random() * 2)
          },
          {
            teamId: 200,
            win: !team100Won,
            firstBlood: Math.random() < 0.5,
            firstTower: Math.random() < 0.5,
            firstInhibitor: Math.random() < 0.5,
            firstRiftHerald: Math.random() < 0.5,
            firstBaron: Math.random() < 0.5,
            firstDragon: Math.random() < 0.5,
            towerKills: Math.floor(Math.random() * 11) + 1,
            inhibitorKills: Math.floor(Math.random() * 3),
            baronKills: Math.floor(Math.random() * 2),
            dragonKills: Math.floor(Math.random() * 4) + 1,
            riftHeraldKills: Math.floor(Math.random() * 2)
          }
        ]
      }
    };
  }

  /**
   * Check if we should use mock data based on environment or API availability
   */
  static shouldUseMockData(): boolean {
    return process.env.USE_MOCK_DATA === 'true' || process.env.NODE_ENV === 'development';
  }
}

export default MockDataService;