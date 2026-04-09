const https = require('https');

const options = {
  hostname: 'html.duckduckgo.com',
  path: '/html/?q=IPL+2026+schedule+April+10+match+teams',
  method: 'GET',
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const matches = data.match(/<a class="result__snippet[^>]*>(.*?)<\/a>/g);
    if (matches) {
      console.log("April 10 teams:");
      matches.slice(0, 5).forEach(m => console.log(m.replace(/<[^>]+>/g, '')));
    }
  });
});
req.end();
