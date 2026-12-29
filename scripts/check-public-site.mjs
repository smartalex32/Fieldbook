import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

/**
 * Checks readiness and the home page of the public site.
 * Cloudflare's Bot Fight Mode can refuse a CI machine with 403. The app never answers these
 * two addresses with 403, so that result says nothing about the app and is reported as blocked.
 */
export async function checkPublicSite(origin, { fetchPage = fetch, attempts = 6, pause = 2_000 } = {}) {
  const checks = [
    ['/healthz', body => { const { status, db } = JSON.parse(body); return status === 'ok' && db === 'ok'; }],
    ['/', body => body.includes('id="root"')],
  ];
  const blocked = [];
  for (const [path, isHealthy] of checks) {
    let problem;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        const response = await fetchPage(origin + path, { signal: AbortSignal.timeout(15_000) });
        const body = await response.text();
        if (response.status === 403) problem = 'blocked';
        else if (response.ok && isHealthy(body)) problem = undefined;
        else problem = `${path} answered ${response.status} without the expected content`;
      } catch (error) {
        problem = `${path} could not be read: ${error.message}`;
      }
      if (!problem || problem === 'blocked') break;
      if (attempt < attempts) await wait(pause * attempt);
    }
    if (problem === 'blocked') blocked.push(path);
    else if (problem) throw new Error(problem);
  }
  return blocked;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const blocked = await checkPublicSite(process.env.PUBLIC_ORIGIN);
  console.log(blocked.length
    ? `::warning title=Public site not checked::Cloudflare refused this machine at ${blocked.join(' and ')}. The new version is deployed. Open the site from another network to check it.`
    : 'The public site is ready.');
}
