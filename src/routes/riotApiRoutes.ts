import { Router } from 'express';
import { 
  testApiKey,
  getSummonerByName, 
  getMatchHistory, 
  getMatchDetails,
  getMatchSummary,
  getCompleteMatchAnalysis
} from '../controllers/riotApiController';

const router = Router();

// Test endpoint to verify API key status
router.get('/test-api-key', testApiKey);

// Get account by riot id (gameName + tagLine)
router.get('/account/:gameName/:tagLine', getSummonerByName);

// Get match history for a player by riot id
router.get('/matches/:gameName/:tagLine', getMatchHistory);

// Get complete match analysis with summaries (RECOMMENDED FOR DEMO)
router.get('/analysis/:gameName/:tagLine', getCompleteMatchAnalysis);

// Get specific match details
router.get('/match/:matchId', getMatchDetails);

// Get match summary with analysis
router.get('/match/:matchId/summary/:gameName/:tagLine', getMatchSummary);

export default router;