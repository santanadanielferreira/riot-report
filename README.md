# League of Legends Match Analyzer Backend

Backend API para análise de partidas do League of Legends usando a API oficial da Riot Games.

## 🚀 Funcionalidades

- **Busca por Riot ID**: Encontre dados de um jogador usando gameName + tagLine (ex: PlayerName#BR1)
- **Histórico de Partidas**: Obtenha as últimas partidas jogadas usando Riot ID
- **Detalhes de Partida**: Informações completas de partidas específicas
- **Análise Inteligente**: Resumo detalhado com pontuação, pontos fortes e melhorias
- **Rate Limiting**: Proteção contra spam e abuse
- **CORS e Segurança**: Configurado para produção

## 🎮 Formato do Riot ID

O Riot ID é composto por:
- **gameName**: Nome do jogador (ex: "PlayerName")
- **tagLine**: Tag da região/servidor (ex: "BR1", "NA1", "EUW1")

Exemplos:
- `PlayerName#BR1` → gameName=PlayerName, tagLine=BR1
- `TestUser#NA1` → gameName=TestUser, tagLine=NA1

## 🛠️ Tecnologias

- **Node.js** 18+
- **TypeScript** 5.2+
- **Express.js** 4.18+
- **Axios** para requisições HTTP
- **Helmet** para segurança
- **ESLint** para qualidade de código

## 📦 Instalação

1. **Clone o repositório**
```bash
git clone <seu-repo>
cd lol-match-analyzer-backend
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.example .env
```

Edite o arquivo `.env` e adicione sua chave da API da Riot:
```env
RIOT_API_KEY=RGAPI-sua-chave-aqui
```

4. **Execute em desenvolvimento**
```bash
npm run dev
```

5. **Build para produção**
```bash
npm run build
npm start
```

## 🔧 Como obter a API Key da Riot

1. Acesse [Riot Developer Portal](https://developer.riotgames.com/)
2. Faça login com sua conta da Riot
3. Gere uma Development API Key (válida por 24h)
4. Para produção, aplique para uma Production API Key

## 📚 API Endpoints

### GET /health
Verifica se a API está funcionando
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.45,
  "riotApiConfigured": true
}
```

### GET /api/riot/account/:gameName/:tagLine
Busca dados de uma conta pelo Riot ID (gameName + tagLine)
```bash
curl "http://localhost:3000/api/riot/account/PlayerName/BR1"
```

### GET /api/riot/matches/:gameName/:tagLine?count=10&start=0
Lista histórico de partidas de um jogador usando Riot ID
```bash
curl "http://localhost:3000/api/riot/matches/PlayerName/BR1?count=5"
```

### GET /api/riot/match/:matchId
Detalhes completos de uma partida específica
```bash
curl "http://localhost:3000/api/riot/match/BR1_123456789"
```

### GET /api/riot/match/:matchId/summary/:gameName/:tagLine
Análise inteligente de uma partida para um jogador específico usando Riot ID
```bash
curl "http://localhost:3000/api/riot/match/BR1_123456789/summary/PlayerName/BR1"
```

## 📊 Exemplo de Resposta - Análise de Partida

```json
{
  "success": true,
  "data": {
    "account": {
      "puuid": "abc123...",
      "gameName": "PlayerName",
      "tagLine": "BR1"
    },
    "match": { "..." },
    "summary": {
      "matchId": "BR1_123456789",
      "gameMode": "CLASSIC",
      "gameDuration": 1845,
      "victory": true,
      "champion": "Jinx",
      "kda": {
        "kills": 12,
        "deaths": 3,
        "assists": 8,
        "ratio": 6.67
      },
      "performance": {
        "damage": 25430,
        "gold": 15200,
        "cs": 185,
        "visionScore": 22
      },
      "analysis": {
        "grade": "S",
        "strengths": [
          "Excelente KDA - poucas mortes e boa participação",
          "Ótimo farm - CS acima da média"
        ],
        "improvements": [
          "Use mais wards - visão ganha jogos"
        ],
        "summary": "Vitória com Jinx. Performance excelente (S) com KDA de 12/3/8."
      }
    }
  }
}
```

## 🏗️ Estrutura do Projeto

```
src/
├── controllers/          # Controladores da API
│   └── riotApiController.ts
├── middleware/           # Middleware customizado
│   ├── errorHandler.ts
│   └── logger.ts
├── models/              # Tipos TypeScript
│   └── RiotApiTypes.ts
├── routes/              # Definição de rotas
│   └── riotApiRoutes.ts
├── services/            # Lógica de negócio
│   ├── RiotApiService.ts
│   └── MatchAnalyzer.ts
└── app.ts               # Configuração do Express
```

## 🧪 Scripts Disponíveis

```bash
npm run dev        # Executar em modo desenvolvimento
npm run build      # Compilar TypeScript
npm start          # Executar versão compilada
npm run lint       # Verificar qualidade do código
npm run lint:fix   # Corrigir problemas automaticamente
npm test           # Executar testes (quando implementados)
```

## ⚡ Recursos Técnicos

- **TypeScript**: Tipagem estática para maior segurança
- **Rate Limiting**: 100 requests por 15 minutos por IP
- **Error Handling**: Tratamento centralizado de erros
- **CORS**: Configurado para múltiplas origens
- **Compression**: Compressão gzip automática
- **Security**: Headers de segurança com Helmet
- **Logging**: Log de todas as requisições

## 📝 Licença

MIT License - veja o arquivo LICENSE para detalhes.

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📞 Suporte

Se você encontrar algum problema ou tiver dúvidas, abra uma issue no GitHub.

---

## 🎯 Exemplos Práticos

### Testando a API com Riot ID

1. **Buscar informações de uma conta:**
```bash
# Exemplo: Jogador "TestPlayer" com tag "BR1"
curl "http://localhost:3000/api/riot/account/TestPlayer/BR1"
```

2. **Ver histórico de partidas:**
```bash
# Últimas 5 partidas do jogador
curl "http://localhost:3000/api/riot/matches/TestPlayer/BR1?count=5"
```

3. **Análise detalhada de uma partida:**
```bash
# Substitua MATCH_ID pelo ID real da partida
curl "http://localhost:3000/api/riot/match/BR1_2847592847/summary/TestPlayer/BR1"
```

### Formato do Riot ID
- **gameName**: Nome do jogador (ex: "Faker", "TestPlayer")
- **tagLine**: Tag da região (ex: "BR1", "KR1", "NA1", "EUW1")
- **Formato completo**: `gameName#tagLine` → `TestPlayer#BR1`

Feito com ❤️ para a comunidade de League of Legends