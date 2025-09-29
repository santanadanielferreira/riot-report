import { Match, Participant, MatchSummary } from '../models/RiotApiTypes';

class MatchAnalyzer {
  /**
   * Analyzes a match and provides detailed performance summary
   */
  analyzeMatch(match: Match, targetPuuid: string): MatchSummary {
    const participant = this.findParticipant(match, targetPuuid);
    if (!participant) {
      throw new Error('Participant not found in match');
    }

    const kda = this.calculateKDA(participant);
    const performance = this.calculatePerformance(participant);
    const analysis = this.performAnalysis(participant, match);

    return {
      matchId: match.metadata.matchId,
      gameMode: match.info.gameMode,
      gameDuration: match.info.gameDuration,
      victory: participant.win,
      champion: participant.championName,
      kda,
      performance,
      items: [
        participant.item0,
        participant.item1,
        participant.item2,
        participant.item3,
        participant.item4,
        participant.item5,
        participant.item6
      ].filter(item => item !== 0),
      gameCreation: new Date(match.info.gameCreation).toISOString(),
      analysis
    };
  }

  /**
   * Analyzes multiple matches and provides overall performance insights
   */
  analyzeMatchHistory(matches: Match[], targetPuuid: string): {
    summaries: MatchSummary[];
    overall: {
      winRate: number;
      averageKDA: number;
      mostPlayedChampion: string;
      recentTrend: 'improving' | 'declining' | 'stable';
      recommendations: string[];
    };
  } {
    const summaries = matches.map(match => this.analyzeMatch(match, targetPuuid));
    
    const wins = summaries.filter(s => s.victory).length;
    const winRate = (wins / summaries.length) * 100;
    
    const averageKDA = summaries.reduce((sum, s) => sum + s.kda.ratio, 0) / summaries.length;
    
    const championCounts = summaries.reduce((counts, s) => {
      counts[s.champion] = (counts[s.champion] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);
    
    const mostPlayedChampion = Object.entries(championCounts)
      .sort(([, a], [, b]) => b - a)[0][0];

    const recentTrend = this.calculateTrend(summaries);
    const recommendations = this.generateRecommendations(summaries);

    return {
      summaries,
      overall: {
        winRate,
        averageKDA,
        mostPlayedChampion,
        recentTrend,
        recommendations
      }
    };
  }

  private findParticipant(match: Match, targetPuuid: string): Participant | null {
    return match.info.participants.find(p => p.puuid === targetPuuid) || null;
  }

  private calculateKDA(participant: Participant): { kills: number; deaths: number; assists: number; ratio: number } {
    const { kills, deaths, assists } = participant;
    const ratio = deaths === 0 ? kills + assists : (kills + assists) / deaths;
    
    return {
      kills,
      deaths,
      assists,
      ratio: Math.round(ratio * 100) / 100
    };
  }

  private calculatePerformance(participant: Participant): {
    damage: number;
    gold: number;
    cs: number;
    visionScore: number;
  } {
    return {
      damage: participant.totalDamageDealtToChampions,
      gold: participant.goldEarned,
      cs: participant.totalMinionsKilled,
      visionScore: participant.visionScore
    };
  }

  private performAnalysis(participant: Participant, match: Match): {
    grade: 'S+' | 'S' | 'S-' | 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D';
    strengths: string[];
    improvements: string[];
    summary: string;
  } {
    const kda = this.calculateKDA(participant);
    const gameDurationInMinutes = match.info.gameDuration / 60;
    const csPerMinute = participant.totalMinionsKilled / gameDurationInMinutes;
    const damagePerMinute = participant.totalDamageDealtToChampions / gameDurationInMinutes;

    // Calculate grade based on multiple factors
    let score = 0;
    
    // KDA scoring
    if (kda.ratio >= 3) score += 25;
    else if (kda.ratio >= 2) score += 20;
    else if (kda.ratio >= 1.5) score += 15;
    else if (kda.ratio >= 1) score += 10;
    
    // Win bonus
    if (participant.win) score += 20;
    
    // CS scoring (assuming 6+ cs/min is good)
    if (csPerMinute >= 8) score += 15;
    else if (csPerMinute >= 6) score += 10;
    else if (csPerMinute >= 4) score += 5;
    
    // Vision score
    if (participant.visionScore >= 30) score += 10;
    else if (participant.visionScore >= 20) score += 5;
    
    // Damage participation (rough estimate)
    if (damagePerMinute >= 500) score += 10;
    else if (damagePerMinute >= 300) score += 5;

    const grade = this.getGradeFromScore(score);
    const strengths = this.identifyStrengths(participant, kda, csPerMinute, damagePerMinute);
    const improvements = this.identifyImprovements(participant, kda, csPerMinute, damagePerMinute);
    const summary = this.generateSummary(participant, kda, grade);

    return {
      grade,
      strengths,
      improvements,
      summary
    };
  }

  private getGradeFromScore(score: number): 'S+' | 'S' | 'S-' | 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D' {
    if (score >= 80) return 'S+';
    if (score >= 75) return 'S';
    if (score >= 70) return 'S-';
    if (score >= 65) return 'A+';
    if (score >= 60) return 'A';
    if (score >= 55) return 'A-';
    if (score >= 50) return 'B+';
    if (score >= 45) return 'B';
    if (score >= 40) return 'B-';
    if (score >= 35) return 'C+';
    if (score >= 30) return 'C';
    if (score >= 25) return 'C-';
    return 'D';
  }

  private identifyStrengths(participant: Participant, kda: any, csPerMinute: number, damagePerMinute: number): string[] {
    const strengths: string[] = [];
    
    if (kda.ratio >= 2.5) strengths.push('Excelente KDA - poucas mortes e boa participação');
    if (csPerMinute >= 7) strengths.push('Ótimo farm - CS acima da média');
    if (participant.visionScore >= 25) strengths.push('Boa visão de jogo - ward score alto');
    if (damagePerMinute >= 400) strengths.push('Alto dano causado aos inimigos');
    if (participant.kills >= 10) strengths.push('Muitas eliminações - good carry potential');
    if (participant.assists >= 15) strengths.push('Excelente suporte ao time');
    
    return strengths.length > 0 ? strengths : ['Participação consistente no jogo'];
  }

  private identifyImprovements(participant: Participant, kda: any, csPerMinute: number, damagePerMinute: number): string[] {
    const improvements: string[] = [];
    
    if (kda.ratio < 1) improvements.push('Foque em morrer menos - posicionamento é chave');
    if (csPerMinute < 5) improvements.push('Melhore o farm - tente não perder minions');
    if (participant.visionScore < 15) improvements.push('Use mais wards - visão ganha jogos');
    if (damagePerMinute < 250) improvements.push('Tente causar mais dano em team fights');
    if (participant.deaths > 8) improvements.push('Muito deaths - trabalhe no posicionamento');
    if (participant.assists < 5) improvements.push('Participe mais das lutas em equipe');
    
    return improvements.length > 0 ? improvements : ['Continue o bom trabalho!'];
  }

  private generateSummary(participant: Participant, kda: any, grade: string): string {
    const result = participant.win ? 'Vitória' : 'Derrota';
    const performance = grade >= 'A-' ? 'excelente' : grade >= 'B-' ? 'boa' : 'regular';
    
    return `${result} com ${participant.championName}. Performance ${performance} (${grade}) com KDA de ${kda.kills}/${kda.deaths}/${kda.assists}.`;
  }

  private calculateTrend(summaries: MatchSummary[]): 'improving' | 'declining' | 'stable' {
    if (summaries.length < 5) return 'stable';
    
    const recent = summaries.slice(0, 3);
    const older = summaries.slice(-3);
    
    const recentAvgKDA = recent.reduce((sum, s) => sum + s.kda.ratio, 0) / recent.length;
    const olderAvgKDA = older.reduce((sum, s) => sum + s.kda.ratio, 0) / older.length;
    
    const recentWinRate = recent.filter(s => s.victory).length / recent.length;
    const olderWinRate = older.filter(s => s.victory).length / older.length;
    
    const kdaImprovement = (recentAvgKDA - olderAvgKDA) / olderAvgKDA;
    const winRateImprovement = recentWinRate - olderWinRate;
    
    if (kdaImprovement > 0.1 && winRateImprovement > 0.1) return 'improving';
    if (kdaImprovement < -0.1 && winRateImprovement < -0.1) return 'declining';
    return 'stable';
  }

  private generateRecommendations(summaries: MatchSummary[]): string[] {
    const recommendations: string[] = [];
    const avgKDA = summaries.reduce((sum, s) => sum + s.kda.ratio, 0) / summaries.length;
    const winRate = summaries.filter(s => s.victory).length / summaries.length;
    
    if (avgKDA < 1.5) {
      recommendations.push('Foque em morrer menos - pratique posicionamento em team fights');
    }
    
    if (winRate < 0.5) {
      recommendations.push('Tente jogar mais conservador e ajude o time com objectives');
    }
    
    const avgCS = summaries.reduce((sum, s) => sum + s.performance.cs, 0) / summaries.length;
    if (avgCS < 120) {
      recommendations.push('Melhore seu farm - pratique last-hit em jogos de treinamento');
    }
    
    const avgVision = summaries.reduce((sum, s) => sum + s.performance.visionScore, 0) / summaries.length;
    if (avgVision < 20) {
      recommendations.push('Use mais wards - compre mais Control Wards e use Trinkets');
    }
    
    return recommendations.length > 0 ? recommendations : ['Continue jogando bem!'];
  }
}

export default new MatchAnalyzer();