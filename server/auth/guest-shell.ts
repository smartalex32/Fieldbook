export const guestScriptPath = '/sign-in.js';

export const guestShell = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sign in · Fieldbook</title>
<style>
:root { color-scheme: light dark; font: 1rem system-ui, sans-serif; --canvas: #f5f4ef; --surface: #fff; --ink: #151d28; --quiet: #566274; --line: #cfd6e0; --accent: #244cbe; }
@media (prefers-color-scheme: dark) {
  :root { --canvas: #0d1116; --surface: #151b23; --ink: #f0f3f8; --quiet: #aeb9c9; --line: #455265; --accent: #ffab76; }
}
body { display: grid; align-items: center; justify-items: center; min-block-size: 100dvh; margin: 0; background: var(--canvas); color: var(--ink); }
main { box-sizing: border-box; width: min(28rem, calc(100% - 2rem)); padding: clamp(1.1rem, 4vw, 2rem); border: 1px solid var(--line); border-radius: 1rem; background: var(--surface); }
h1 { margin-block: 0 .5rem; font-size: clamp(1.5rem, 4vw, 2rem); line-height: 1.15; letter-spacing: -.035em; }
p { color: var(--quiet); line-height: 1.55; }
#status:empty { display: none; }
#providers { display: grid; gap: .55rem; }
button { min-block-size: 3rem; padding: .65rem 1rem; border: 1px solid var(--line); border-radius: .5rem; background: var(--surface); color: var(--ink); font: inherit; font-weight: 650; text-align: start; cursor: pointer; }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
button:disabled { cursor: wait; }
small { display: block; margin-top: 1.2rem; color: var(--quiet); line-height: 1.5; }
</style>
<script type="module" src="${guestScriptPath}"></script>
</head>
<body>
<main>
<h1>Sign in to Fieldbook</h1>
<p>Sign in to access this deployment and save your learning progress across devices.</p>
<p id="status" role="status"></p>
<div id="providers"></div>
<small>Fieldbook stores your account details and learning activity. Administrators curate learning paths and have no access to your learning records in the app.</small>
<noscript>Enable JavaScript to sign in.</noscript>
</main>
</body>
</html>`;

export const guestScript = `
const status = document.querySelector('#status');
const buttons = document.querySelector('#providers');
const failure = 'Sign-in could not be completed. Try again or contact your deployment administrator.';
if (location.hash.startsWith('#sign-in?error=')) status.textContent = failure;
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
      button.setAttribute('aria-busy', 'true');
      button.textContent = 'Opening ' + provider.name + '…';
      status.textContent = '';
      try {
        const response = await fetch('/api/auth/sign-in/social', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: provider.id, callbackURL: '/?fieldbookAuth=1' + location.hash, disableRedirect: true }),
        });
        if (!response.ok) throw new Error();
        location.assign((await response.json()).url);
      } catch {
        status.textContent = failure;
        button.removeAttribute('aria-busy');
        button.textContent = 'Continue with ' + provider.name;
        for (const choice of buttons.children) choice.disabled = false;
      }
    });
    buttons.append(button);
  }
} catch {
  status.textContent = failure;
}
`;
