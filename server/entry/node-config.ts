import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { parseConfig, readConfig } from '../config.ts';

const databaseUrl = z.url().refine(url => URL.canParse(url) && ['postgres:', 'postgresql:'].includes(new URL(url).protocol));

export function readNodeEnv(input: NodeJS.ProcessEnv = process.env) {
  const env = { ...input };
  const secrets = ['DATABASE_URL', 'BETTER_AUTH_SECRET', 'AUTH_GOOGLE_CLIENT_SECRET',
    'AUTH_GITHUB_CLIENT_SECRET', 'AUTH_OIDC_CLIENT_SECRET', 'FEEDBACK_GITHUB_TOKEN'];
  for (const key of secrets) {
    const filename = input[`${key}_FILE`];
    if (!filename) continue;
    if (input[key] !== undefined) throw new Error(`Specify only one of ${key} and ${key}_FILE.`);
    try {
      env[key] = readFileSync(filename, 'utf8').trimEnd();
    } catch {
      throw new Error(`Could not read ${key}_FILE.`);
    }
  }
  return env;
}

export function readDatabaseUrl(env: NodeJS.ProcessEnv) {
  return parseConfig(z.object({ DATABASE_URL: databaseUrl }), env).DATABASE_URL;
}

export function readNodeConfig(env = readNodeEnv()) {
  return {
    app: readConfig(env),
    ...parseConfig(z.object({
      DATABASE_URL: databaseUrl,
      PORT: z.coerce.number().int().min(1).max(65535).default(8080),
      HOST: z.string().min(1).default('0.0.0.0'),
      MIGRATE_ON_START: z.enum(['true', 'false']).default('false'),
    }), env),
  };
}
