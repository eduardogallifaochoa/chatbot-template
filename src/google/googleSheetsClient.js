const { google } = require('googleapis');
const config = require('../config');

let sheetsClient;

function getGoogleSheetsClient() {
  if (sheetsClient) {
    return sheetsClient;
  }

  const privateKey = String(config.google.privateKey || '').replace(/\\n/g, '\n');
  const auth = new google.auth.JWT({
    email: config.google.serviceAccountEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly']
  });

  sheetsClient = google.sheets({
    version: 'v4',
    auth
  });

  return sheetsClient;
}

async function getSheetValues(range) {
  const client = getGoogleSheetsClient();
  const response = await client.spreadsheets.values.get({
    spreadsheetId: config.google.spreadsheetId,
    range
  });
  return response.data.values || [];
}

module.exports = {
  getGoogleSheetsClient,
  getSheetValues
};
