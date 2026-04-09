const cheerio = require('cheerio');
const https = require('https');

https.get('https://www.cricbuzz.com/cricket-match/live-scores/upcoming-matches', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const $ = cheerio.load(data);
    
    console.log('--- JSON-LD EXTRACTION ---');
    $('script[type="application/ld+json"]').each((i, el) => {
        try {
            const json = JSON.parse($(el).html());
            if (json['@type'] === 'WebPage' && json.mainEntity && json.mainEntity.itemListElement) {
                json.mainEntity.itemListElement.forEach((item, idx) => {
                    if (item['@type'] === 'SportsEvent') {
                        console.log(`MATCH ${idx}: ${item.name}`);
                        console.log(`  START: ${item.startDate}`);
                        console.log(`  STATUS: ${item.eventStatus}`);
                        console.log(`  TEAMS: ${item.competitor.map(c => c.name).join(' vs ')}`);
                    }
                });
            }
        } catch (e) {
            // Ignore parse errors
        }
    });
  });
});
