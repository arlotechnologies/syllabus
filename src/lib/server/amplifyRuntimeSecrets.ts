import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

const secretKeys = [
  'DATABASE_URL', 'SESSION_SECRET', 'ENCRYPTION_KEY', 'RESEND_API_KEY', 'EMAIL_WEBHOOK_SECRET',
  'SARVAM_API_KEY', 'GOOGLE_CSE_API_KEY', 'GOOGLE_CSE_CX',
];

async function readSecret(arn: string) {
  const [, , service, region] = arn.split(':');
  if (service !== 'secretsmanager' || !region) {
    throw new Error('Expected a complete Secrets Manager ARN.');
  }
  const client = new SecretsManagerClient({ region });
  try {
    const { SecretString } = await client.send(new GetSecretValueCommand({ SecretId: arn }), {
      abortSignal: AbortSignal.timeout(10_000),
    });
    if (!SecretString) { throw new Error('Expected a non-empty text secret.'); }
    return SecretString;
  } finally {
    client.destroy();
  }
}

export async function loadAmplifyRuntimeSecrets() {
  const runtimeArn = process.env.SYLLABUS_RUNTIME_SECRET_ARN;
  const cronArn = process.env.SYLLABUS_CRON_SECRET_ARN;
  if (!runtimeArn && !cronArn) { return; }

  try {
    const [runtimeSecret, cronSecret] = await Promise.all([
      runtimeArn ? readSecret(runtimeArn) : undefined,
      cronArn ? readSecret(cronArn) : undefined,
    ]);
    if (runtimeSecret) {
      const values: unknown = JSON.parse(runtimeSecret);
      if (!values || typeof values !== 'object' || Array.isArray(values)) {
        throw new Error('Expected a JSON object.');
      }
      const config = values as Record<string, unknown>;
      if (typeof config.DATABASE_URL !== 'string' || !/^postgres(?:ql)?:\/\//.test(config.DATABASE_URL) ||
          typeof config.SESSION_SECRET !== 'string' || config.SESSION_SECRET.length < 32 ||
          typeof config.ENCRYPTION_KEY !== 'string' || config.ENCRYPTION_KEY.length < 32) {
        throw new Error('Missing database or session configuration.');
      }
      for (const key of secretKeys) {
        const value = config[key];
        if (typeof value === 'string') { process.env[key] = value; }
      }
    }
    if (cronSecret) { process.env.CRON_SECRET = cronSecret; }
  } catch {
    // Provider errors and JSON parsing failures can include configuration details.
    throw new Error('Could not load Syllabus runtime secrets. Check the secret format and the Amplify compute role.');
  }
}
