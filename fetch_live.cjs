const https = require('https');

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
      const matches = json.matches.filter(m => m.series && (m.series.name.includes('Indian Premier League') || m.series.name.includes('IPL')));
      console.log(JSON.stringify(matches, null, 2));
    } catch (e) {
      console.log("Error parsing JSON:", e.message);
    }
  });
});

req.on('error', (e) => {
  console.error(e);
});
req.end();
