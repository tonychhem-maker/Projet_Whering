const fs = require('fs');
const path = require('path');

function readDotEnv() {
  const result = {};
  try {
    const raw = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const index = trimmed.indexOf('=');
      if (index === -1) continue;
      const key = trimmed.slice(0, index).trim();
      let value = trimmed.slice(index + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      result[key] = value;
    }
  } catch {
    // No local .env: the app can still run; AI calls will report a missing key.
  }
  return result;
}

const fileEnv = readDotEnv();

module.exports = ({ config }) => {
  const endpoint =
    process.env.AI_ENDPOINT ||
    fileEnv.AI_ENDPOINT ||
    process.env.API_ENDPOINT ||
    fileEnv.API_ENDPOINT ||
    'https://api.oriyaka.com/v1/chat/completions';
  // Never read the server-side API_KEY from process.env: Vercel exposes env vars
  // to the build, which would inline the secret into the public web bundle.
  // Only the local (gitignored) .env file or an explicit EXPO_PUBLIC_* key is
  // allowed on the client; production goes through the /api serverless proxy.
  const apiKey = fileEnv.API_KEY || process.env.EXPO_PUBLIC_AISTYLIST_API_KEY || '';
  const model = process.env.AI_MODEL || fileEnv.AI_MODEL || 'openai/gpt-4o-mini';
  return {
    ...config,
    extra: {
      ...(config.extra || {}),
      ai: {
        endpoint,
        apiKey,
        model,
      },
    },
  };
};
