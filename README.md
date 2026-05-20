# FreeCodeCamp Backend (URL Shortener Microservice)

This is the third project for the freeCodeCamp Back End Development and APIs Certification. It is a fully functional URL shortener (similar to Bitly) built with Node.js, Express, and MongoDB.

## Features
* **URL Validation:** Verifies that submitted URLs follow a valid `http(s)://www.example.com` format using Node's core `dns` module to check if the hostname exists.
* **Database Integration:** Utilizes MongoDB and Mongoose to store the original URLs and assign them a unique, auto-incrementing short integer ID.
* **Redirection:** When a user visits `/api/shorturl/<short_id>`, the API queries the database and performs an HTTP redirect to the original stored URL.

## Technologies Used
* Node.js
* Express.js
* MongoDB & Mongoose
* JavaScript