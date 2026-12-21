import { readFileSync, writeFileSync } from 'node:fs';

if (process.env.AWS_APP_ID && process.env.AWS_BRANCH) {
  // Amplify supplies these variables at build time. Its Next.js server loads .env.production at runtime.
  const example = readFileSync('.env.example', 'utf8');
  const lines = [];
  for (const [, name] of example.matchAll(/^([A-Z][A-Z0-9_]*)=/gm)) {
    const value = process.env[name];
    if (value === undefined || name === 'ARLO_CLIENT_SECRET') {
      continue;
    }

    const escapedValue = value.replace(/\$/g, '\\$');
    const quote = ["'", '`', '"'].find((candidate) => !escapedValue.includes(candidate));
    if (!quote || /[\r\n]/.test(value)) {
      throw new Error(`Cannot serialize ${name} as a single-line dotenv value.`);
    }
    lines.push(`${name}=${quote}${escapedValue}${quote}`);
  }

  if (lines.length > 0) {
    writeFileSync('.env.production', `${lines.join('\n')}\n`, { mode: 0o600 });
  }
}
