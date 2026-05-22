// Google Calendar API Configuration
const { google } = require('googleapis');

const initializeCalendarAPI = () => {
  const calendar = google.calendar({
    version: 'v3',
    auth: new google.auth.GoogleAuth({
      keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
      scopes: ['https://www.googleapis.com/auth/calendar'],
    }),
  });

  console.log('Google Calendar API initialized');
  return calendar;
};

// OAuth2 Configuration for Calendar
const getOAuth2Client = () => {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL
  );

  return oauth2Client;
};

module.exports = {
  initializeCalendarAPI,
  getOAuth2Client,
};
