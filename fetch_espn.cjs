const https = require('https');

const options = {
  hostname: 'www.espncricinfo.com',
  path: '/live-cricket-score',
  method: 'GET',
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36'
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log("Status:", res.statusCode);
    console.log("Data length:", data.length);
    if (data.includes('IPL')) {
      console.log("Found IPL!");
    }
  });
});
req.end();
