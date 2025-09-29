import { Request, Response } from 'express';
import RiotApiService from '../services/RiotApiService';
import MatchAnalyzer from '../services/MatchAnalyzer';
import axios from 'axios';

// Test endpoint to verify API key status
export const testApiKey = async (_req: Request, res: Response): Promise<void> => {
  try {
    const apiKey = process.env.RIOT_API_KEY?.trim();
    
    if (!apiKey) {
      res.status(503).json({
        success: false,
        error: 'RIOT_API_KEY não configurada',
        tests: {
          keyConfigured: false
        }
      });
      return;
    }

    const tests = {
      keyConfigured: true,
      keyFormat: apiKey.startsWith('RGAPI-'),
      keyLength: apiKey.length,
      accountApiTest: false,
      accountApiStatus: 0,
      matchApiTest: false,
      matchApiStatus: 0
    };

    // Test Account API
    try {
      const accountResponse = await axios.get(
        'https://americas.api.riotgames.com/riot/account/v1/accounts/by-riot-id/drauziovariola/VAR',
        {
          headers: {
            'X-Riot-Token': apiKey,
            'Accept': 'application/json'
          },
          timeout: 5000
        }
      );
      tests.accountApiTest = accountResponse.status === 200;
      tests.accountApiStatus = accountResponse.status;
    } catch (error: any) {
      tests.accountApiTest = false;
      tests.accountApiStatus = error.response?.status || 0;
    }

    // Test Match API with a known PUUID (if account test succeeded)
    if (tests.accountApiTest) {
      try {
        const matchResponse = await axios.get(
          'https://americas.api.riotgames.com/lol/match/v5/matches/by-puuid/eoSGv8D4Z1TGle4Tq2BFunjXFsVl5AzUKsCkiD0kv_ImaEpG8iOalKY_XL6MXrwO7CqMjitU_yoheQ/ids?start=0&count=1',
          {
            headers: {
              'X-Riot-Token': apiKey,
              'Accept': 'application/json'
            },
            timeout: 5000
          }
        );
        tests.matchApiTest = matchResponse.status === 200;
        tests.matchApiStatus = matchResponse.status;
      } catch (error: any) {
        tests.matchApiTest = false;
        tests.matchApiStatus = error.response?.status || 0;
      }
    }

    res.status(200).json({
      success: true,
      message: 'API Key tests completed',
      tests,
      recommendation: !tests.matchApiTest ? 'Check if your API Key has access to Match API v5 or consider upgrading to Production API Key' : 'All tests passed'
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to test API key',
      details: error.message
    });
  }
};

export const getSummonerByName = async (req: Request, res: Response): Promise<void> => {
  try {
    const { gameName, tagLine } = req.params;
    
    if (!gameName || !tagLine) {
      res.status(400).json({
        success: false,
        error: 'Game name and tag line are required'
      });
      return;
    }

    const account = await RiotApiService.getAccountByRiotId(gameName, tagLine);
    
    res.status(200).json({
      success: true,
      data: account
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to fetch account data'
    });
  }
};

export const getMatchHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { gameName, tagLine } = req.params;
    const { count = '10', start = '0' } = req.query;
    
    if (!gameName || !tagLine) {
      res.status(400).json({
        success: false,
        error: 'Game name and tag line are required'
      });
      return;
    }

    // First get the account to obtain puuid
    const account = await RiotApiService.getAccountByRiotId(gameName, tagLine);
    const matches = await RiotApiService.getMatchHistory(
      account.puuid,
      parseInt(count as string),
      parseInt(start as string)
    );
    
    res.status(200).json({
      success: true,
      data: {
        account: account,
        matches: matches
      }
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to fetch match history'
    });
  }
};

export const getMatchDetails = async (req: Request, res: Response): Promise<void> => {
  try {
    const { matchId } = req.params;
    const { puuid } = req.query; // Optional puuid for mock data fallback
    
    if (!matchId) {
      res.status(400).json({
        success: false,
        error: 'Match ID is required'
      });
      return;
    }

    const matchDetails = await RiotApiService.getMatchDetails(matchId, puuid as string);
    
    res.status(200).json({
      success: true,
      data: matchDetails
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to fetch match details'
    });
  }
};

export const getMatchSummary = async (req: Request, res: Response): Promise<void> => {
  try {
    const { matchId, gameName, tagLine } = req.params;
    
    if (!matchId) {
      res.status(400).json({
        success: false,
        error: 'Match ID is required'
      });
      return;
    }

    if (!gameName || !tagLine) {
      res.status(400).json({
        success: false,
        error: 'Game name and tag line are required for match summary'
      });
      return;
    }

    // Get account to obtain puuid
    const account = await RiotApiService.getAccountByRiotId(gameName, tagLine);
    const matchDetails = await RiotApiService.getMatchDetails(matchId, account.puuid);
    const summary = MatchAnalyzer.analyzeMatch(matchDetails, account.puuid);
    
    res.status(200).json({
      success: true,
      data: {
        account: account,
        match: matchDetails,
        summary
      }
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to analyze match'
    });
  }
};

// Complete match analysis endpoint with mock data fallback
export const getCompleteMatchAnalysis = async (req: Request, res: Response): Promise<void> => {
  try {
    const { gameName, tagLine } = req.params;
    const { count = '5' } = req.query;
    
    if (!gameName || !tagLine) {
      res.status(400).json({
        success: false,
        error: 'Game name and tag line are required'
      });
      return;
    }

    // Get account information
    const account = await RiotApiService.getAccountByRiotId(gameName, tagLine);
    
    // Get match history (will use mock data if API returns 403)
    const matchIds = await RiotApiService.getMatchHistory(
      account.puuid,
      parseInt(count as string),
      0
    );
    
    // Get detailed match data for analysis
    const matches = await RiotApiService.getMultipleMatchDetails(matchIds.slice(0, 3), account.puuid); // Limit to 3 for demo
    
    // Analyze each match
    const matchAnalyses = matches.map(match => ({
      matchId: match.metadata.matchId,
      analysis: MatchAnalyzer.analyzeMatch(match, account.puuid),
      basicInfo: {
        gameMode: match.info.gameMode,
        gameDuration: Math.floor(match.info.gameDuration / 60), // Convert to minutes
        gameCreation: new Date(match.info.gameCreation).toLocaleString()
      }
    }));
    
    // Generate overall summary
    const totalWins = matchAnalyses.filter(m => m.analysis.victory).length;
    const totalMatches = matchAnalyses.length;
    const winRate = totalMatches > 0 ? Math.round((totalWins / totalMatches) * 100) : 0;
    
    const overallStats = {
      totalMatches,
      wins: totalWins,
      losses: totalMatches - totalWins,
      winRate: `${winRate}%`,
      averageKDA: matchAnalyses.length > 0 
        ? (matchAnalyses.reduce((sum, m) => sum + m.analysis.kda.ratio, 0) / matchAnalyses.length).toFixed(2)
        : '0.00'
    };
    
    res.status(200).json({
      success: true,
      data: {
        account,
        overallStats,
        recentMatches: matchAnalyses,
        note: matchIds.length > 0 && matches.length > 0 
          ? 'Data retrieved successfully (may include mock data due to API limitations)'
          : 'Using mock data for demonstration'
      }
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to fetch complete match analysis'
    });
  }
};