
const cloudinary = require('cloudinary').v2;
const dotenv = require('dotenv');
const path = require('path');

// Explicitly load the server's .env file
dotenv.config({
    path: path.resolve(__dirname, '../.env')
});

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Check configuration without exposing credentials
console.log('Cloudinary configuration:', {
    cloudNameLoaded: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
    apiKeyLoaded: Boolean(process.env.CLOUDINARY_API_KEY),
    apiSecretLoaded: Boolean(process.env.CLOUDINARY_API_SECRET)
});

module.exports = cloudinary;
