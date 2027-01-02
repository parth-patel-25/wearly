// Extends the static app.json. Expo loads .env before evaluating this file, so
// the PostHog keys are read at build time and exposed through expo-constants.
module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    posthogProjectToken: process.env.POSTHOG_PROJECT_TOKEN,
    posthogHost: process.env.POSTHOG_HOST || "https://us.i.posthog.com",
  },
});
