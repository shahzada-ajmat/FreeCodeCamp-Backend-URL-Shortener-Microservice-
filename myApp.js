require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dns = require('dns');
const app = express();

app.use(cors({optionsSuccessStatus: 200}));

// Middleware to read POST form data
app.use(express.urlencoded({ extended: true })); 

// Serve static files and the new HTML page
app.use("/public", express.static(__dirname + "/public"));
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

// -------------------------------------------------
// PROJECT 3: URL SHORTENER MICROSERVICE
// -------------------------------------------------

// Temporary database array
const urlDatabase = [];

// Route 1: Handle POST requests
app.post('/api/shorturl', (req, res) => {
  const originalUrl = req.body.url;

  // Validate formatting
  let parsedUrl;
  try {
    parsedUrl = new URL(originalUrl);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  // Validate protocol
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }

  // Validate domain existence
  dns.lookup(parsedUrl.hostname, (err, address) => {
    if (err || !address) {
      return res.json({ error: 'invalid url' });
    }

    // Save to database
    let shortUrlIndex = urlDatabase.indexOf(originalUrl);
    if (shortUrlIndex === -1) {
      urlDatabase.push(originalUrl);
      shortUrlIndex = urlDatabase.length - 1;
    }

    res.json({
      original_url: originalUrl,
      short_url: shortUrlIndex + 1 
    });
  });
});

// Route 2: Handle GET redirects
app.get('/api/shorturl/:short_url', (req, res) => {
  const shortUrlId = parseInt(req.params.short_url);

  if (isNaN(shortUrlId) || shortUrlId <= 0 || shortUrlId > urlDatabase.length) {
    return res.json({ error: 'No short URL found for the given input' });
  }

  const originalUrl = urlDatabase[shortUrlId - 1];
  res.redirect(originalUrl);
});

// CRITICAL: Export app for server.js
module.exports = app;