require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dns = require('dns');
const url = require('url');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

// This line is the "body parsing middleware" mentioned in the hint
// It allows Express to read the data submitted in the POST form
app.use(express.urlencoded({ extended: true })); 

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// -------------------------------------------------
// PROJECT 3: URL SHORTENER MICROSERVICE
// -------------------------------------------------

// Our temporary "database" to hold the URLs
const urlDatabase = [];

// Route 1: Handle the POST request to create a short URL
app.post('/api/shorturl', (req, res) => {
  const originalUrl = req.body.url;

  // 1. Check if the URL is formatted correctly (e.g., http://www...)
  let parsedUrl;
  try {
    parsedUrl = new URL(originalUrl);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  // 2. Ensure it uses http or https
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }

  // 3. DNS Lookup: Check if the website actually exists on the internet
  dns.lookup(parsedUrl.hostname, (err, address) => {
    if (err || !address) {
      return res.json({ error: 'invalid url' });
    }

    // If valid, save it to our database array
    let shortUrlIndex = urlDatabase.indexOf(originalUrl);
    
    // If it's not already in the array, add it
    if (shortUrlIndex === -1) {
      urlDatabase.push(originalUrl);
      shortUrlIndex = urlDatabase.length - 1;
    }

    // Send back the required JSON format (+1 so our IDs start at 1, not 0)
    res.json({
      original_url: originalUrl,
      short_url: shortUrlIndex + 1 
    });
  });
});

// Route 2: Handle the GET request to redirect the user
app.get('/api/shorturl/:short_url', (req, res) => {
  const shortUrlId = parseInt(req.params.short_url);

  // Validate that the ID is a number and exists in our database
  if (isNaN(shortUrlId) || shortUrlId <= 0 || shortUrlId > urlDatabase.length) {
    return res.json({ error: 'No short URL found for the given input' });
  }

  // Find the original URL (-1 to convert back to zero-based array index)
  const originalUrl = urlDatabase[shortUrlId - 1];
  
  // Perform the redirect!
  res.redirect(originalUrl);
});

// Start the server
app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});