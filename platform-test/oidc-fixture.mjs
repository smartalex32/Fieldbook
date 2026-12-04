import { createHash, generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import { createServer } from 'node:http';
import { once } from 'node:events';

export function signingKeys() {
  const key = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const kid = randomUUID();
  return {
    jwk: { ...key.publicKey.export({ format: 'jwk' }), kid, alg: 'RS256', use: 'sig' },
    token(claims) {
      const header = Buffer.from(JSON.stringify({ kid, alg: 'RS256' })).toString('base64url');
      const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
      const body = `${header}.${payload}`;
      return `${body}.${sign('sha256', Buffer.from(body), key.privateKey).toString('base64url')}`;
    },
  };
}

export async function oidcFixture() {
  const keys = signingKeys();
  const unknown = signingKeys();
  const codes = new Map();
  let claims = {};
  let missingJwks = false;
  let missingToken = false;
  let issuer;
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, issuer);
    function json(body, status = 200) {
      response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
    }
    if (url.pathname === '/.well-known/openid-configuration') {
      return json({
        issuer,
        authorization_endpoint: `${issuer}/authorize`,
        token_endpoint: `${issuer}/token`,
        userinfo_endpoint: `${issuer}/userinfo`,
        jwks_uri: missingJwks ? undefined : `${issuer}/jwks`,
        id_token_signing_alg_values_supported: ['RS256'],
      });
    }
    if (url.pathname === '/jwks') return json({ keys: [keys.jwk] });
    if (url.pathname === '/userinfo') return json({ iss: issuer, sub: 'uid', email: 'user@example.test', email_verified: true });
    if (url.pathname === '/authorize') {
      const { searchParams } = url;
      const challenge = searchParams.get('code_challenge');
      const nonce = searchParams.get('nonce');
      if (!nonce || !challenge || searchParams.get('code_challenge_method') !== 'S256') {
        return json({ error: 'invalid_request' }, 400);
      }
      const code = randomUUID();
      const redirect = searchParams.get('redirect_uri');
      const client = searchParams.get('client_id');
      codes.set(code, { challenge, nonce, redirect, client });
      const destination = new URL(redirect);
      destination.searchParams.set('state', searchParams.get('state'));
      destination.searchParams.set('code', code);
      response.writeHead(302, { Location: destination.toString() }).end();
      return;
    }
    if (url.pathname === '/token') {
      let body = '';
      for await (const chunk of request) body += chunk;
      const params = new URLSearchParams(body);
      const code = params.get('code');
      const grant = codes.get(code);
      codes.delete(code);
      const valid = grant && grant.redirect === params.get('redirect_uri') &&
        grant.client === params.get('client_id') && params.get('client_secret') === 'fixture-client-credential' &&
        grant.challenge === createHash('sha256').update(params.get('code_verifier') ?? '').digest('base64url');
      if (!valid) return json({ error: 'invalid_grant' }, 400);

      const { signedByUnknownKey, ...override } = claims;
      const now = Math.floor(Date.now() / 1000);
      const idToken = (signedByUnknownKey ? unknown : keys).token({
        iss: issuer, aud: grant.client, sub: 'uid', nonce: grant.nonce, iat: now, exp: now + 600,
        email: 'user@example.test', email_verified: true, name: 'Fixture Learner',
        ...override,
      });
      return json({
        access_token: 'fixture-access-token',
        refresh_token: 'fixture-refresh-token',
        token_type: 'Bearer',
        expires_in: 600,
        id_token: missingToken ? undefined : idToken,
      });
    }
    return json({ error: 'not_found' }, 404);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  issuer = `http://127.0.0.1:${server.address().port}`;
  return {
    issuer,
    setClaims(override) { claims = override; },
    setMissingJwks(value) { missingJwks = value; },
    setMissingToken(value) { missingToken = value; },
    close: () => new Promise(resolve => server.close(resolve)),
  };
}
