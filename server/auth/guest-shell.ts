export const guestScriptPath = '/sign-in.js';

export const guestShell = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sign in · Fieldbook</title>
<style>
:root { color-scheme: light dark; font: 1rem system-ui, sans-serif; }
body { max-width: 28rem; margin: 16vh auto; padding: 0 1.5rem; }
button { display: block; margin: .75rem 0; padding: .6rem 1rem; font: inherit; cursor: pointer; }
</style>
<script type="module" src="${guestScriptPath}"></script>
</head>
<body>
<main>
<h1>Fieldbook</h1>
<p>Sign in to access this deployment.</p>
<p id="status" role="status"></p>
<div id="providers"></div>
<noscript>Enable JavaScript to sign in.</noscript>
</main>
</body>
</html>`;

export const guestScript = `
const status = document.querySelector('#status');
const buttons = document.querySelector('#providers');
const failure = 'Sign-in could not be completed. Try again or contact your deployment administrator.';
if (new URL(location.href).searchParams.has('auth')) status.textContent = failure;
try {
  const config = await fetch('/api/config').then(response => {
    if (!response.ok) throw new Error();
    return response.json();
  });
  for (const provider of config.providers) {
    const button = document.createElement('button');
    button.textContent = 'Continue with ' + provider.name;
    button.addEventListener('click', async () => {
      for (const choice of buttons.children) choice.disabled = true;
      status.textContent = '';
      try {
        const response = await fetch('/api/auth/sign-in/social', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: provider.id, callbackURL: '/' + location.hash, disableRedirect: true }),
        });
        if (!response.ok) throw new Error();
        location.assign((await response.json()).url);
      } catch {
        status.textContent = failure;
        for (const choice of buttons.children) choice.disabled = false;
      }
    });
    buttons.append(button);
  }
} catch {
  status.textContent = failure;
}
`;
