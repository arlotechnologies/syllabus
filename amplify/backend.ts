import { defineBackend, defineFunction } from '@aws-amplify/backend';
import { Secret } from 'aws-cdk-lib/aws-secretsmanager';

const isStaging = process.env.AWS_BRANCH === 'staging';
const schedulesEnabled = isStaging && process.env.SYLLABUS_ENABLE_SCHEDULES === 'true';
const stagingOrigin = process.env.SYLLABUS_STAGING_ORIGIN;
const cronSecretArn = process.env.SYLLABUS_CRON_SECRET_ARN;

if (stagingOrigin) {
  const url = new URL(stagingOrigin);
  if (url.protocol !== 'https:' || url.origin !== stagingOrigin ||
      ['syllabus.edu', 'www.syllabus.edu', 'syllabus.amplify.app'].includes(url.hostname)) {
    throw new Error('SYLLABUS_STAGING_ORIGIN must be the dedicated staging HTTPS origin without a trailing slash.');
  }
}
if (schedulesEnabled && (!stagingOrigin || !cronSecretArn)) {
  throw new Error('Staging schedules require SYLLABUS_STAGING_ORIGIN and SYLLABUS_CRON_SECRET_ARN.');
}

const environment = {
  SYLLABUS_STAGING_ORIGIN: stagingOrigin ?? '',
  SYLLABUS_CRON_SECRET_ARN: cronSecretArn ?? '',
};

const refreshJobs = defineFunction({
  name: 'syllabus-refresh-jobs',
  entry: './scheduledJob.ts',
  runtime: 22,
  timeoutSeconds: 110,
  ...(schedulesEnabled ? { schedule: '0 */6 * * ? *' } : {}),
  environment: { ...environment, SYLLABUS_JOB: 'refresh-jobs' },
});

const sendStartupDigest = defineFunction({
  name: 'syllabus-startup-digest',
  entry: './scheduledJob.ts',
  runtime: 22,
  timeoutSeconds: 110,
  ...(schedulesEnabled ? { schedule: 'every 15m' } : {}),
  environment: { ...environment, SYLLABUS_JOB: 'startup-digest' },
});

const backend = defineBackend({ refreshJobs, sendStartupDigest });

if (cronSecretArn) {
  const refreshFunction = backend.refreshJobs.resources.lambda;
  const digestFunction = backend.sendStartupDigest.resources.lambda;
  Secret.fromSecretCompleteArn(refreshFunction, 'StagingCronSecret', cronSecretArn).grantRead(refreshFunction);
  Secret.fromSecretCompleteArn(digestFunction, 'StagingCronSecret', cronSecretArn).grantRead(digestFunction);
}
