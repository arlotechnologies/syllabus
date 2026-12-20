import { createHash } from 'node:crypto';

export function jobId(source: 'freejobalert' | 'himalayas', url: string) {
  return source + '-' + createHash('sha256').update(url).digest('hex').slice(0, 24);
}
