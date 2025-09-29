import axios, { AxiosInstance } from 'axios';
import { 
  Account,
  Summoner, 
  Match, 
  RiotApiError 
} from '../models/RiotApiTypes';
import MockDataService from './MockDataService';

class RiotApiService {
  private apiClient: AxiosInstance;
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor() {
    this.apiKey = process.env.RIOT_API_KEY?.trim() || '';
    this.baseUrl = process.env.RIOT_BASE_URL || 'https://br1.api.riotgames.com';

    this.apiClient = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        'X-Riot-Token': this.apiKey,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    this.setupInterceptors();
  }

  async getAccountByRiotId(gameName: string, tagLine: string): Promise<Account> {
    if (!this.apiKey || this.apiKey.trim().length === 0) {
      throw {
        name: 'ConfigurationError',
        message: 'RIOT_API_KEY não configurada. Configure sua API Key no arquivo .env',
        statusCode: 503
      };
    }

    try {
      // Use Americas routing for account API
      const accountApiUrl = 'https://americas.api.riotgames.com';
      const response = await axios.get(
        `${accountApiUrl}/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`,
        {
          headers: {
            'X-Riot-Token': this.apiKey,
            'Accept': 'application/json'
          },
          timeout: 10000
        }
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error, `Failed to fetch account: ${gameName}#${tagLine}`);
    }
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.apiClient.interceptors.request.use(
      (config) => {
        console.log(`Making request to: ${config.url}`);
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.apiClient.interceptors.response.use(
      (response) => {
        return response;
      },
      (error) => {
        if (error.response) {
          const riotError: RiotApiError = {
            status: error.response.status,
            message: error.response.data?.status?.message || 'API request failed',
            details: error.response.data
          };
          return Promise.reject(riotError);
        }
        return Promise.reject(error);
      }
    );
  }

  async getSummonerByName(summonerName: string): Promise<Summoner> {
    if (!this.apiKey || this.apiKey.trim().length === 0) {
      throw {
        name: 'ConfigurationError',
        message: 'RIOT_API_KEY não configurada. Configure sua API Key no arquivo .env',
        statusCode: 503
      };
    }

    try {
      const encodedName = encodeURIComponent(summonerName);
      const response = await this.apiClient.get(`/lol/summoner/v4/summoners/by-name/${encodedName}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error, `Failed to fetch summoner: ${summonerName}`);
    }
  }

  async getSummonerById(summonerId: string): Promise<Summoner> {
    try {
      const response = await this.apiClient.get(`/lol/summoner/v4/summoners/${summonerId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error, `Failed to fetch summoner by ID: ${summonerId}`);
    }
  }

  async getMatchHistory(puuid: string, count: number = 10, start: number = 0): Promise<string[]> {
    try {
      // Match API v5 uses regional routing (Americas for BR)
      const matchApiUrl = 'https://americas.api.riotgames.com';
      const response = await axios.get(
        `${matchApiUrl}/lol/match/v5/matches/by-puuid/${puuid}/ids?start=${start}&count=${count}`,
        {
          headers: {
            'X-Riot-Token': this.apiKey,
            'Accept': 'application/json'
          },
          timeout: 10000
        }
      );
      return response.data;
    } catch (error: any) {
      // If we get 403 (API Key limitation), use mock data for development
      if (error.response?.status === 403) {
        console.log('⚠️  Using mock match data due to API Key limitations');
        return MockDataService.getMockMatchIds(count);
      }
      throw this.handleError(error, `Failed to fetch match history for PUUID: ${puuid}`);
    }
  }

  async getMatchDetails(matchId: string, playerPuuid?: string): Promise<Match> {
    try {
      // Match API v5 uses regional routing (Americas for BR)
      const matchApiUrl = 'https://americas.api.riotgames.com';
      const response = await axios.get(
        `${matchApiUrl}/lol/match/v5/matches/${matchId}`,
        {
          headers: {
            'X-Riot-Token': this.apiKey,
            'Accept': 'application/json'
          },
          timeout: 10000
        }
      );
      return response.data;
    } catch (error: any) {
      // If we get 403 (API Key limitation), use mock data for development
      if (error.response?.status === 403 && playerPuuid) {
        console.log('⚠️  Using mock match details due to API Key limitations');
        return MockDataService.getMockMatchDetails(matchId, playerPuuid);
      }
      throw this.handleError(error, `Failed to fetch match details: ${matchId}`);
    }
  }

  async getMultipleMatchDetails(matchIds: string[], playerPuuid?: string): Promise<Match[]> {
    try {
      const promises = matchIds.map(matchId => this.getMatchDetails(matchId, playerPuuid));
      return await Promise.all(promises);
    } catch (error) {
      throw this.handleError(error, 'Failed to fetch multiple match details');
    }
  }

  private handleError(error: any, context: string): Error {
    console.error(`${context}:`, error);

    if (error.status) {
      // Riot API specific error
      return {
        name: 'RiotApiError',
        message: error.message,
        statusCode: error.status
      } as any;
    }

    if (error.code === 'ENOTFOUND') {
      return {
        name: 'NetworkError',
        message: 'Network error: Unable to reach Riot API',
        statusCode: 503
      } as any;
    }

    if (error.code === 'ECONNABORTED') {
      return {
        name: 'TimeoutError',
        message: 'Request timeout: Riot API took too long to respond',
        statusCode: 504
      } as any;
    }

    return {
      name: 'UnknownError',
      message: error.message || 'An unexpected error occurred',
      statusCode: 500
    } as any;
  }
}

export default new RiotApiService();