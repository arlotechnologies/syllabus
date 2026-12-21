import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import type { ScheduledHandler } from 'aws-lambda';

const jobs = {
  'refresh-jobs': { path: '/api/jobs/refresh', method: 'POST' },
  'startup-digest': { path: '/api/startup-map/alerts/digest', method: 'GET' },
} as const;

export const handler: ScheduledHandler = async () => {
  const jobName = process.env.SYLLABUS_JOB;
  const origin = process.env.SYLLABUS_STAGING_ORIGIN;
  const cronArn = process.env.SYLLABUS_CRON_SECRET_ARN;
  if ((jobName !== 'refresh-jobs' && jobName !== 'startup-digest') || !origin || !cronArn) {
    throw new Error('The staging schedule is missing its job, origin, or secret configuration.');
  }

  const client = new SecretsManagerClient({ region: cronArn.split(':')[3] });
  const { SecretString } = await client.send(new GetSecretValueCommand({ SecretId: cronArn }), {
    abortSignal: AbortSignal.timeout(10_000),
  }).finally(() => client.destroy());
  if (!SecretString) { throw new Error('The staging cron secret is empty.'); }

  const job = jobs[jobName];
  const response = await fetch(new URL(job.path, origin), {
    method: job.method,
    headers: { authorization: `Bearer ${SecretString}` },
    redirect: 'error',
    signal: AbortSignal.timeout(95_000),
  });
  await response.body?.cancel();
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(`Staging job ${jobName} returned HTTP ${response.status} or a non-JSON response.`);
  }
};
