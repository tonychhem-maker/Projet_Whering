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

module.exports = ({ config }) => {
  const env = { ...readDotEnv(), ...process.env };
  const endpoint = env.AI_ENDPOINT || env.API_ENDPOINT || 'https://api.oriyaka.com/v1/chat/completions';
  const apiKey = env.API_KEY || '';
  const model = env.AI_MODEL || 'openai/gpt-4o-mini';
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
