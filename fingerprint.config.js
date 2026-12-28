// Expo leaves the app's version out of the fingerprint, so an update made for 1.1 would also reach the phones still on
// 1.0 (decision 0049). The build number stays out: EAS changes it at each build.
const { expo } = require('./app.json');

/** @type {import('expo/fingerprint').Config} */
module.exports = {
  extraSources: [{ type: 'contents', id: 'appVersion', contents: expo.version, reasons: ['appVersion'] }],
};
