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
    $('.cb-mtch-lst').each((i, el) => {
      const title = $(el).find('.cb-lv-scrs-well-live').text() || $(el).find('.cb-lv-scrs-well-cmplt').text();
      const matchName = $(el).find('.cb-lv-scr-mtch-hdr a').text();
      const score = $(el).find('.cb-hmscg-bat-txt').text();
      const status = $(el).find('.cb-text-live').text() || $(el).find('.cb-text-complete').text();
      matches.push({ matchName, score, status, title });
    });
    console.log(JSON.stringify(matches, null, 2));
  });
});
req.end();
