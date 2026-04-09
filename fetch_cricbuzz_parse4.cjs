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
    $('.cb-mtch-lst, .cb-lv-scrs-well, .cb-lv-main').each((i, el) => {
      matches.push($(el).attr('class'));
    });
    console.log("Classes found:", matches);
    
    // Let's just look for any div containing "KKR vs LSG"
    const kkr = $('div:contains("KKR vs LSG")').last().html();
    console.log("KKR HTML:", kkr ? kkr.substring(0, 500) : "Not found");
  });
});
req.end();
