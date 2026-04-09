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
    $('div.cb-col.cb-col-100.cb-lv-main').each((i, el) => {
      const matchName = $(el).find('h3').text().trim();
      const status = $(el).find('.cb-text-live, .cb-text-complete, .cb-text-preview').text().trim();
      const score = $(el).find('.cb-hmscg-bat-txt').text().trim();
      if (matchName) matches.push({ matchName, status, score });
    });
    console.log(JSON.stringify(matches, null, 2));
  });
});
req.end();
