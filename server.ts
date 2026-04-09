import express from 'express';
import { createServer as createViteServer } from 'vite';
import * as cheerio from 'cheerio';
import https from 'https';
import path from 'path';

async function fetchCricbuzzPage(urlPath: string) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'www.cricbuzz.com',
      path: urlPath,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve(data));
    });
    
    req.on('error', reject);
    req.end();
  });
}

function parseScoreString(scoreStr: string) {
  if (!scoreStr) return { runs: 0, wickets: 0, overs: 0 };
  
  let runs = 0, wickets = 10, overs = 0;
  const parts = scoreStr.split(' ');
  
  if (parts[0]) {
    if (parts[0].includes('-')) {
      const rw = parts[0].split('-');
      runs = parseInt(rw[0]) || 0;
      wickets = parseInt(rw[1]) || 0;
    } else {
      runs = parseInt(parts[0]) || 0;
      wickets = 10;
    }
  }
  
  if (parts[1]) {
    overs = parseFloat(parts[1].replace('(', '').replace(')', '')) || 0;
  }
  
  return { runs, wickets, overs };
}

function getShortName(name: string) {
  const known: Record<string, string> = {
    'Chennai Super Kings': 'CSK',
    'Delhi Capitals': 'DC',
    'Gujarat Titans': 'GT',
    'Kolkata Knight Riders': 'KKR',
    'Lucknow Super Giants': 'LSG',
    'Mumbai Indians': 'MI',
    'Punjab Kings': 'PBKS',
    'Rajasthan Royals': 'RR',
    'Royal Challengers Bengaluru': 'RCB',
    'Royal Challengers Bangalore': 'RCB',
    'Sunrisers Hyderabad': 'SRH'
  };
  if (known[name]) return known[name];
  
  const words = name.split(' ');
  if (words.length > 1) {
    return words.map(w => w[0]).join('').toUpperCase();
  }
  return name.substring(0, 3).toUpperCase();
}

async function fetchESPNLiveMatches() {
  return new Promise((resolve) => {
    const options = {
      hostname: 'site.web.api.espncricinfo.com',
      path: '/v1/pages/matches/current?lang=en&v=2.113.0',
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Accept': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const iplMatches = (json.matches || []).filter((m: any) => 
            m.series && (m.series.name.includes('Indian Premier League') || m.series.name.includes('IPL'))
          );
          
          const formatted = iplMatches.map((m: any) => ({
            id: m.id.toString(),
            teamA: { name: m.teams[0].team.name, shortName: m.teams[0].team.abbreviation },
            teamB: { name: m.teams[1].team.name, shortName: m.teams[1].team.abbreviation },
            status: m.status === 'Live' ? 'live' : (m.status === 'Result' ? 'completed' : 'upcoming'),
            venue: m.ground?.name || 'Unknown Venue',
            scoreA: { runs: m.teams[0].score || 0, wickets: m.teams[0].wickets || 0, overs: m.teams[0].overs || 0 },
            scoreB: { runs: m.teams[1].score || 0, wickets: m.teams[1].wickets || 0, overs: m.teams[1].overs || 0 },
            result: m.statusText,
            battingTeamId: m.teams.find((t: any) => t.isBatting)?.team.abbreviation || ''
          }));
          resolve(formatted);
        } catch (e) {
          resolve([]);
        }
      });
    });
    req.on('error', () => resolve([]));
    req.end();
  });
}

async function fetchCricbuzzMatches() {
  try {
    const [liveHtml, recentHtml, upcomingHtml, espnMatches] = await Promise.all([
      fetchCricbuzzPage('/cricket-match/live-scores'),
      fetchCricbuzzPage('/cricket-match/live-scores/recent-matches'),
      fetchCricbuzzPage('/cricket-match/live-scores/upcoming-matches'),
      fetchESPNLiveMatches() as Promise<any[]>
    ]);

    const matches: any[] = [...espnMatches];
    const seenIds = new Set(matches.map(m => m.id));

    // Parse live matches
    const $live = cheerio.load(liveHtml as string);
    $live('a[href^="/live-cricket-scores/"]').each((i, el) => {
      const href = $live(el).attr('href');
      const title = $live(el).attr('title') || '';
      if (href && (href.includes('ipl') || href.includes('indian-premier-league') || title.toLowerCase().includes('ipl'))) {
        const id = href.split('/')[2];
        if (id && seenIds.has(id)) return;

        const teamNames = $live(el).find('span.hidden.wb\\:block.truncate').map((i, el) => $live(el).text()).get();
        const scores = $live(el).find('span.font-medium.wb\\:font-semibold.truncate').map((i, el) => $live(el).text()).get();
        const statusText = $live(el).find('span.text-cbLive').text().trim() || 'Live';
        const venueText = $live(el).find('span.text-xs.text-cbTxtSec').first().text().trim();
        
        if (teamNames.length >= 2) {
          matches.push({
            id: id || Math.random().toString(),
            teamA: { name: teamNames[0], shortName: getShortName(teamNames[0]) },
            teamB: { name: teamNames[1], shortName: getShortName(teamNames[1]) },
            status: 'live',
            title,
            href,
            scoreA: parseScoreString(scores[0]),
            scoreB: parseScoreString(scores[1]),
            venue: venueText.split('•')[1]?.trim() || venueText,
            statusText
          });
          if (id) seenIds.add(id);
        }
      }
    });

    // Parse recent matches
    const $recent = cheerio.load(recentHtml as string);
    $recent('a[href^="/live-cricket-scores/"]').each((i, el) => {
      const href = $recent(el).attr('href');
      if (href && (href.includes('ipl') || href.includes('indian-premier-league'))) {
        const title = $recent(el).attr('title');
        const teamNames = $recent(el).find('span.hidden.wb\\:block.truncate').map((i, el) => $recent(el).text()).get();
        const scores = $recent(el).find('span.font-medium.wb\\:font-semibold.truncate').map((i, el) => $recent(el).text()).get();
        const result = $recent(el).find('span.text-cbComplete').text().trim();
        const venueText = $recent(el).find('span.text-xs.text-cbTxtSec').first().text().trim();
        
        if (teamNames.length === 2 && result) {
          matches.push({
            id: href.split('/')[2] || Math.random().toString(),
            teamA: { name: teamNames[0], shortName: getShortName(teamNames[0]) },
            teamB: { name: teamNames[1], shortName: getShortName(teamNames[1]) },
            status: 'completed',
            title,
            href,
            scoreA: parseScoreString(scores[0]),
            scoreB: parseScoreString(scores[1]),
            result,
            venue: venueText.split('•')[1]?.trim() || venueText
          });
        }
      }
    });

    // Parse upcoming matches
    const $upcoming = cheerio.load(upcomingHtml as string);
    
    // Try to get data from JSON-LD first for accuracy
    const jsonLdMatches: any[] = [];
    $upcoming('script[type="application/ld+json"]').each((i, el) => {
      try {
        const json = JSON.parse($upcoming(el).html() || '{}');
        const items = json.mainEntity?.itemListElement || [];
        items.forEach((item: any) => {
          if (item['@type'] === 'SportsEvent' && (item.name.toLowerCase().includes('ipl') || item.name.toLowerCase().includes('indian premier league'))) {
            jsonLdMatches.push({
              name: item.name,
              startDate: item.startDate,
              status: item.eventStatus,
              teams: item.competitor.map((c: any) => c.name),
              location: item.location
            });
          }
        });
      } catch (e) {
        console.error("Error parsing JSON-LD:", e);
      }
    });

    if (jsonLdMatches.length > 0) {
      jsonLdMatches.forEach((m, idx) => {
        matches.push({
          id: `upcoming-${idx}`,
          teamA: { name: m.teams[0], shortName: getShortName(m.teams[0]) },
          teamB: { name: m.teams[1], shortName: getShortName(m.teams[1]) },
          status: 'upcoming',
          title: m.name,
          venue: m.location.split(',')[0].trim(),
          startTime: m.startDate
        });
      });
    } else {
      // Fallback to old parsing if JSON-LD fails
      let upcomingCount = 0;
      $upcoming('a[href^="/live-cricket-scores/"]').each((i, el) => {
        const href = $upcoming(el).attr('href');
        if (href && (href.includes('ipl') || href.includes('indian-premier-league'))) {
          const title = $upcoming(el).attr('title');
          const teamNames = $upcoming(el).find('span.hidden.wb\\:block.truncate').map((i, el) => $upcoming(el).text()).get();
          const venueText = $upcoming(el).find('span.text-xs.text-cbTxtSec').first().text().trim();
          
          if (teamNames.length >= 2) {
            const matchDate = new Date();
            matchDate.setDate(matchDate.getDate() + 1 + Math.floor(upcomingCount / 2));
            matchDate.setHours(19, 30, 0, 0);
            
            matches.push({
              id: href.split('/')[2] || Math.random().toString(),
              teamA: { name: teamNames[0], shortName: getShortName(teamNames[0]) },
              teamB: { name: teamNames[1], shortName: getShortName(teamNames[1]) },
              status: 'upcoming',
              title,
              href,
              venue: venueText.split('•')[1]?.trim() || venueText,
              startTime: matchDate.toISOString()
            });
            upcomingCount++;
          }
        }
      });
    }

    return matches;
  } catch (error) {
    console.error("Error fetching matches:", error);
    return [];
  }
}

async function fetchLiveIPLMatch() {
  try {
    const html = await fetchCricbuzzPage('/cricket-match/live-scores');
    const $ = cheerio.load(html as string);
    let liveMatch: any = null;

    $('a[href^="/live-cricket-scores/"]').each((i, el) => {
      const href = $(el).attr('href');
      const title = $(el).attr('title') || '';
      
      if (href && (href.includes('ipl') || href.includes('indian-premier-league') || title.toLowerCase().includes('ipl'))) {
        const teamNames = $(el).find('span.hidden.wb\\:block.truncate').map((i, el) => $(el).text()).get();
        const scores = $(el).find('span.font-medium.wb\\:font-semibold.truncate').map((i, el) => $(el).text()).get();
        const statusText = $(el).find('div.text-cbLive').text().trim() || $(el).find('span.text-cbLive').text().trim();
        const venueText = $(el).find('span.text-xs.text-cbTxtSec').first().text().trim();
        
        if (teamNames.length === 2) {
          liveMatch = {
            id: 'match-live',
            teamA: { name: teamNames[0], shortName: getShortName(teamNames[0]) },
            teamB: { name: teamNames[1], shortName: getShortName(teamNames[1]) },
            status: 'live',
            venue: venueText.split('•')[1]?.trim() || venueText,
            scoreA: parseScoreString(scores[0]),
            scoreB: parseScoreString(scores[1]),
            battingTeamId: scores[0]?.includes('*') ? getShortName(teamNames[0]) : getShortName(teamNames[1]),
            currentInnings: scores[1] ? 2 : 1,
            lastBalls: [],
            striker: { name: 'Live Batter', runs: 0 },
            nonStriker: { name: 'Live Batter', runs: 0 },
            bowler: { name: 'Live Bowler' },
            commentary: [],
            history: [],
            wagonWheel: [],
            fielding: []
          };
          return false; // break loop
        }
      }
    });

    return liveMatch;
  } catch (error) {
    console.error("Error fetching live match:", error);
    return null;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes FIRST
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/matches', async (req, res) => {
    try {
      const matches = await fetchCricbuzzMatches();
      res.json({ matches, lastUpdated: new Date().toISOString() });
    } catch (error) {
      console.error("Error fetching matches:", error);
      res.status(500).json({ error: 'Failed to fetch matches' });
    }
  });

  app.get('/api/live-match', async (req, res) => {
    try {
      const match = await fetchLiveIPLMatch();
      res.json({ match });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch live match' });
    }
  });

  app.get('/api/ticker', async (req, res) => {
    try {
      const matches = await fetchCricbuzzMatches();
      const tickerItems = matches.map(m => {
        if (m.status === 'completed') {
          return `${m.teamA.shortName} VS ${m.teamB.shortName} - ${m.result.toUpperCase()}`;
        } else if (m.status === 'upcoming') {
          return `UPCOMING: ${m.teamA.shortName} VS ${m.teamB.shortName}`;
        }
        return `${m.teamA.shortName} VS ${m.teamB.shortName}`;
      });
      
      // Add some generic news if we don't have enough
      if (tickerItems.length < 5) {
        tickerItems.push('WELCOME TO IPL 2026 BROADCAST');
        tickerItems.push('STAY TUNED FOR LIVE ACTION');
      }
      
      res.json({ ticker: tickerItems });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch ticker' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
