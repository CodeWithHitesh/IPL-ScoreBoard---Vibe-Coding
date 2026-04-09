const cheerio = require('cheerio');
const https = require('https');

const options = {
  hostname: 'www.cricbuzz.com',
  path: '/cricket-match/live-scores',
  method: 'GET',
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36'
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const $ = cheerio.load(data);
    const matches = [];
    $('a[href^="/live-cricket-scores/"]').each((i, el) => {
      const title = $(el).attr('title');
      const href = $(el).attr('href');
      if (title && title.includes('Indian Premier League')) {
        matches.push({ title, href });
      }
    });
    console.log(JSON.stringify(matches, null, 2));
  });
});
req.end();
