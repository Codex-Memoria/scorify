// Expo leaves the app's version out of the fingerprint, so an update made for 1.1 would also reach the phones still on
// 1.0 (decision 0049). The patch number stays out, as an update is how a patch ships when the native code did not change
// (decision 0050), and so does the build number, which EAS changes at each build.
const { expo } = require('./app.json');

const [major, minor] = expo.version.split('.');

/** @type {import('expo/fingerprint').Config} */
module.exports = {
  extraSources: [{ type: 'contents', id: 'appVersion', contents: `${major}.${minor}`, reasons: ['appVersion'] }],
};
