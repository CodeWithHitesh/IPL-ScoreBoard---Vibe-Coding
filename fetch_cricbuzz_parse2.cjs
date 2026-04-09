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
      matches.push($(el).text().trim().substring(0, 100));
    });
    console.log("Matches found:", matches.length);
    if (matches.length === 0) {
      console.log("Let's try another selector");
      const text = $('body').text().substring(0, 500);
      console.log(text);
    }
  });
});
req.end();
