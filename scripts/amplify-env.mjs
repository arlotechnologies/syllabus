import { readFileSync, writeFileSync } from 'node:fs';

if (process.env.AWS_APP_ID && process.env.AWS_BRANCH) {
  // Amplify supplies these variables at build time. Its Next.js server loads .env.production at runtime.
  const example = readFileSync('.env.example', 'utf8');
  const managedSecrets = Boolean(process.env.SYLLABUS_RUNTIME_SECRET_ARN);
  const runtimeConfig = new Set([
    'ARLO_API_URL', 'ARLO_CLIENT_ID', 'ADMIN_EMAILS', 'EMAIL_FROM', 'EMAIL_WEBHOOK_URL',
    'SARVAM_BASE_URL', 'SARVAM_ADVANCED_MODEL', 'SARVAM_CHAT_MODEL', 'SARVAM_MAX_OUTPUT_TOKENS',
    'STARTUP_SUBMISSIONS_ENABLED', 'STARTUP_PUBLIC_ORIGIN', 'SYLLABUS_RUNTIME_SECRET_ARN', 'SYLLABUS_CRON_SECRET_ARN',
  ]);
  const lines = [];
  for (const [, name] of example.matchAll(/^([A-Z][A-Z0-9_]*)=/gm)) {
    const value = process.env[name];
    if (value === undefined || name === 'ARLO_CLIENT_SECRET') {
      continue;
    }
    if (managedSecrets && !runtimeConfig.has(name) && !name.startsWith('NEXT_PUBLIC_') && !name.startsWith('AI_')) {
      continue;
    }

    const escapedValue = value.replace(/\$/g, '\\$');
    const quote = ["'", '`', '"'].find((candidate) => !escapedValue.includes(candidate));
    if (!quote || /[\r\n]/.test(value)) {
      throw new Error(`Cannot serialize ${name} as a single-line dotenv value.`);
    }
    lines.push(`${name}=${quote}${escapedValue}${quote}`);
  }

  if (managedSecrets || lines.length > 0) {
    writeFileSync('.env.production', `${lines.join('\n')}\n`, { mode: 0o600 });
  }
}
