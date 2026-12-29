# Deploy Fieldbook

Fieldbook uses the same Vite build on Cloudflare Workers and the internal Node server. Each deployment has independent PostgreSQL data, authentication credentials and identity-provider clients. Use a separate database even when two deployments run on the same PostgreSQL host.

## Local and internal Podman

Use a rootless Podman account and the `podman-compose` provider. On Linux, check that the account has entries in `/etc/subuid` and `/etc/subgid`. On macOS start an approved Podman Machine, then check that the active Podman connection is the machine's rootless connection. Linux systemd and SELinux validation require a Linux host.

From the repository, copy `.env.example` to `.env`. Keep its loopback origin and development profile for local validation. For an internal deployment, set `FIELDBOOK_PROFILE=internal`, set `PUBLIC_ORIGIN` to the external HTTPS origin of the internal reverse proxy, and configure at least one approved identity provider before disabling guest access. The app listens on container port 8080. Compose publishes that port on host loopback, and PostgreSQL stays on the application network.

Use your secret manager to generate the database password and at least 32 random bytes of auth key material. For an isolated local trial, the following creates three secrets with names shared by Compose and Quadlet. The generated password uses hexadecimal characters and is safe to interpolate into the database URL.

```sh
fieldbook_local_db_password=$(openssl rand -hex 24)
printf '%s' "$fieldbook_local_db_password" | podman secret create fieldbook-postgres-password -
printf 'postgresql://fieldbook:%s@db:5432/fieldbook' "$fieldbook_local_db_password" |
  podman secret create fieldbook-database-url -
unset fieldbook_local_db_password
openssl rand -hex 32 | tr -d '\n' | podman secret create fieldbook-auth-secret -
```

Store each installed deployment's secrets and named volumes under its own rootless account, or assign unique secret and volume names. The app consumes secrets from mounted files. OAuth secrets can also use the corresponding `*_FILE` variable when the files are mounted. Keep secret files outside build contexts and restrict access to their host directory.

```sh
export PODMAN_COMPOSE_PROVIDER=podman-compose
podman compose up --build -d
podman compose ps
curl --fail http://127.0.0.1:8080/healthz
```

The app runs migration at startup. If the database is unavailable, inspect `podman compose logs db` and `podman compose logs app`. The readiness endpoint checks PostgreSQL. `/healthz?live=1` checks the process separately. Stop with `podman compose down` and leave the volume intact. Use `podman compose up -d` to start the services again.

Seed the optional library with `podman compose exec app node server/cli/seed-paths.ts`. The [five definitions](../data/learning-paths/README.md) can be edited in the curator workspace after seeding. Rerunning the seed command preserves those edits.

Provision a curator after their first successful sign-in. Run `podman compose exec app node server/cli/admin.ts grant --user-id ID --operator OPERATOR --confirm-user ID`. You can select the account with `--provider PROVIDER --subject SUBJECT` instead of `--user-id`. An initial command without `--confirm-user` reports the ID for confirmation. Use `revoke` with the same arguments to remove the role. The change revokes the user's existing sessions and records the operator action. `node server/cli/admin.ts` also works against the approved database when run directly with its connection configuration.

### Identity

Set `AUTH_PROVIDERS` to a comma-separated list of enabled providers. Register each callback exactly against the applicable origin.

| Provider | Configuration | Callback |
| --- | --- | --- |
| Google | `AUTH_GOOGLE_CLIENT_ID`, `AUTH_GOOGLE_CLIENT_SECRET`. For Workspace, also set `AUTH_GOOGLE_ALLOWED_HD` to the exact hosted domain | `/api/auth/callback/google` |
| GitHub | `AUTH_GITHUB_CLIENT_ID`, `AUTH_GITHUB_CLIENT_SECRET` | `/api/auth/callback/github` |
| Corporate OIDC | `AUTH_OIDC_ID`, `AUTH_OIDC_NAME`, `AUTH_OIDC_DISCOVERY_URL`, `AUTH_OIDC_CLIENT_ID`, `AUTH_OIDC_CLIENT_SECRET` | `/api/auth/callback/<AUTH_OIDC_ID>` |

For corporate OIDC, use a confidential client with authorization code flow, PKCE S256, and `openid email profile`. Verify that the issuer, discovery document and JWKS are reachable from the app, and that browsers can reach the authorization URL at the same canonical issuer. Restrict the OAuth client at the identity provider if only a subset of directory users should sign in.

By default Fieldbook requires `email_verified=true`. A corporate OIDC deployment may set `AUTH_OIDC_TRUST_EMAIL_CLAIM=true` if the issuer omits that claim and the directory controls the email address. Confirm that users cannot choose their own email claim before enabling the option. It applies only to that deployment's generic OIDC issuer. Google and GitHub still require a verified email.

For LDAP or Active Directory, configure federation in your corporate identity provider or a separately operated Keycloak instance. Give Keycloak its own database and realm. Create a confidential OIDC client in that realm and use its `/.well-known/openid-configuration` URL. Keep its administration routes distinct from the Fieldbook reverse proxy. TLS can terminate at an approved internal proxy configured for the identity provider's canonical HTTPS hostname. Mount the approved CA bundle read-only and set `NODE_EXTRA_CA_CERTS` for private certificate authorities. [Keycloak container operations](https://www.keycloak.org/server/containers), [Keycloak LDAP and Active Directory federation](https://www.keycloak.org/docs/latest/server_admin/#_ldap).

Serve the application through a TLS-terminating reverse proxy. Preserve the configured origin and restrict direct access to the app's loopback port. Set `TRUST_PROXY_HEADER=x-real-ip` when the proxy overwrites that header with one client IP. For example, NGINX uses `proxy_set_header X-Real-IP $remote_addr;`. An appended forwarding chain is unsuitable here. Without the trusted header, the app uses the socket peer IP, which puts all clients behind a single proxy in the same sign-in rate-limit bucket.

### Quadlet, SELinux and disconnected installs

The [Quadlet units](../deploy/quadlet/) provide a user-managed systemd service and database volume. Put the units under `~/.config/containers/systemd/` and the environment file at `~/.config/fieldbook/fieldbook.env`. Create the three Podman secrets before starting the service. Build or import `localhost/fieldbook:local` first, or adjust the image reference to an approved registry and tag.

```sh
systemctl --user daemon-reload
systemctl --user start fieldbook-db.service
podman exec fieldbook-db pg_isready -h 127.0.0.1 -U fieldbook -d fieldbook
podman run --rm --network fieldbook \
  --secret fieldbook-database-url,target=database_url,uid=1001,mode=0400 \
  -e DATABASE_URL_FILE=/run/secrets/database_url \
  localhost/fieldbook:local node server/cli/migrate.ts
systemctl --user start fieldbook.service
systemctl --user status fieldbook.service
journalctl --user -u fieldbook.service
```

An authorized host operator can enable user lingering for startup at boot. Named database volumes work with Podman's normal labeling. For a dedicated bind mount such as an internal CA file use `:ro,Z`, and use `:ro,z` only when several containers intentionally share that mount. Check ownership from inside the rootless namespace with `podman unshare` when using a writable bind mount. [Podman Quadlet reference](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html), [Podman rootless setup](https://github.com/containers/podman/blob/main/docs/tutorials/rootless_tutorial.md).

For a production deployment, use a separate migration secret in the one-shot command and set the app database URL to the runtime role. Apply the initial migration using a schema-owning login. As the owner, grant the runtime role access to the application schema and grant access to future tables created by the same migration role. The example assumes login roles `fieldbook_owner` and `fieldbook_app` supplied by the database administrator.

```sql
GRANT CONNECT ON DATABASE fieldbook TO fieldbook_app;
GRANT USAGE ON SCHEMA public TO fieldbook_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO fieldbook_app;
ALTER DEFAULT PRIVILEGES FOR ROLE fieldbook_owner IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO fieldbook_app;
```

Set `FIELDBOOK_MIGRATE_ON_START=false` for Compose after applying migrations. Quadlet uses the value of `MIGRATE_ON_START` in its environment file and defaults to false. The local Compose workflow runs migration after the database passes its TCP health check. The app containers run read-only with capabilities dropped and new privileges disabled.

Build images on approved connected machines, using the default image tags from the manifests or the equivalent approved mirrors. Publish the selected Node and PostgreSQL images by immutable tag or digest in production. Build on a native ARM64 and AMD64 builder, or use an approved Podman multi-platform build setup. Export each image with `podman save --format oci-archive -o image.oci IMAGE` and load it on the restricted host with `podman load -i image.oci`. Mirror PostgreSQL and the chosen identity provider as well. An isolated internal deployment needs only its private PostgreSQL, OIDC issuer and proxy.

### Back up, restore and upgrade

Store backups outside the container volume with permissions and retention appropriate for learner data. From the Compose environment, create a custom-format dump.

```sh
umask 077
podman compose exec -T db pg_dump -U fieldbook -Fc fieldbook > fieldbook.dump
podman compose exec -T db pg_restore -l < fieldbook.dump
```

Restore to a new PostgreSQL database before switching the app. The example creates a uniquely named staging database inside the selected instance. Confirm that the destination name is unused.

```sh
podman compose exec -T db createdb -U fieldbook fieldbook_restore
podman compose exec -T db pg_restore -U fieldbook --exit-on-error -d fieldbook_restore < fieldbook.dump
```

Validate the restored data against an isolated app instance and identity configuration. For a planned restore, stop writes, update the deployment's database URL secret to point at the verified restore, then recreate the app container and check readiness. Keep the previous database until rollback is no longer needed. For upgrades, back up first, preserve the prior image tag, and keep migrations compatible with the prior release until rollback is complete. Treat backups from the internal deployment as internal data throughout the restore.

## GitHub feedback

In-app feedback requires the account platform (PostgreSQL, at least one configured sign-in provider, and `/api/config` reporting `feedbackEnabled: true`). Set the server-only `FEEDBACK_GITHUB_TOKEN` secret to a fine-grained personal access token restricted to the target repository with **Issues: Read and write**. For Workers, install it as a Worker secret. For Node, supply it in the environment or use `FEEDBACK_GITHUB_TOKEN_FILE` with a mounted secret. Fieldbook defaults to `smartalex32/Fieldbook`. Set `FEEDBACK_GITHUB_REPOSITORY` to use a different `owner/repo`, such as a separate repository for staging. The deployment needs outbound HTTPS access to `api.github.com`. [GitHub Issues permissions](https://docs.github.com/en/rest/issues/issues#create-an-issue).

When `FEEDBACK_GITHUB_TOKEN` is unset, the feedback launcher and submission controls stay hidden. Once configured, a shared feedback launcher appears across learner-facing routes (a circular `?` button at the lower right on desktop, and a sticky right-edge `Feedback` tab on mobile). Signed-in learners can choose **Request a course**, **Suggest a lesson or topic**, or **Report an error** from any learner route; course and lesson selectors default to the current route when applicable and remain selectable on generic pages. Guests on configured deployments with sign-in providers see a **Sign in** entry in the launcher menu instead of submission forms. Readers with access to the repository can see the submitted text and the course or lesson link when applicable. Fieldbook account names, email addresses, and IDs stay in Fieldbook.

Fieldbook matches open issues by feedback type, normalized title, and the course or lesson when applicable. To make an existing issue match, use `Course request: <proposed title>`, `Course topic: <proposed lesson or topic>` with a link to the course overview in the issue body, or `Lesson error: <summary>` with a link to the lesson in the issue body. Matching submissions add new details as a comment. Exact repeat comments are skipped, and Fieldbook's hidden markers preserve matching when a generated issue is renamed. The database migration adds short-lived submission receipts to cover the delay before GitHub lists reflect a write. Differently worded reports and closed issues can be triaged by maintainers in GitHub.

## Public Cloudflare and Neon

The repository's `wrangler.jsonc` holds the public Worker template, including a placeholder Hyperdrive ID. Before deploying, set the approved deployment's `PUBLIC_ORIGIN`, real cache-disabled Hyperdrive ID and Workers route or custom domain in a deployment-specific config. Static assets are served without invoking the Worker on ordinary asset requests. Only the API and health requests require compute. [Static Assets billing and limits](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).

The public template requires guest access. Use the internal Node profile for a private deployment. A private Worker variation must route every asset request through the Worker with `run_worker_first: true` and use a non-public profile, otherwise the asset service can answer without an authentication check.

1. Create an authorized Neon PostgreSQL 17 project and use its **direct** connection string for migrations and Hyperdrive. Create the Hyperdrive binding with query caching disabled to preserve read-after-write behavior. The local Wrangler override is `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`. [Hyperdrive cache settings](https://developers.cloudflare.com/hyperdrive/concepts/query-caching/), [local connection override](https://developers.cloudflare.com/hyperdrive/configuration/local-development/).
2. Configure Google OAuth for the deployed origin, including its exact callback. Store `BETTER_AUTH_SECRET`, OAuth credentials and any optional provider credentials as Worker secrets. Keep the deployment database connection string in the migration runner's secrets and Hyperdrive's configuration.
3. Build with `npm ci` and `npm run build`. Run the migrations using `node server/cli/migrate.ts` with the approved direct database URL. Inspect the Wrangler dry run before deploying the approved configuration.
4. Check readiness, Google sign-in, cross-device progress and path publication. Measure Worker CPU, Hyperdrive query use, Neon compute and storage under representative traffic. Preserve a rollback point for both the Worker release and the database.
5. Use Wrangler rollback to select the prior code release if necessary. Apply schema contractions only after the prior code no longer needs its tables or columns.

The initial hosting target is $0 plus optional domain registration. Workers Free accounts allow 100,000 Worker requests per day and 10 ms CPU per HTTP request. Static asset requests bypass that daily request limit when the Worker is not invoked. Hyperdrive Free and Neon Free have their own query, compute, transfer and storage quotas. The current capacity assumptions and conditions for paid infrastructure are in [ADR 0002](adr/0002-account-backed-platform.md#public). [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [Hyperdrive limits](https://developers.cloudflare.com/hyperdrive/platform/limits/), [Neon Free limits](https://neon.com/faqs/free-plan-limits-and-quotas).

### GitHub Actions

Pull requests must pass `static`, `postgres` and `evidence` before merging to `main`. The [evidence workflow](../.github/workflows/pr-evidence.yml) checks the PR review sections. Editing the PR description reruns that check on its own. The [validation workflow](../.github/workflows/validate.yml) runs workflow lint, a redacted secret scan of the commit history, an npm audit that blocks high and critical advisories, type checks, the Node suite and the frontend build. CodeQL analyzes JavaScript, TypeScript and Actions workflows. The `postgres` check covers database-backed APIs, both Worker asset policies and account flows. Review any new CodeQL findings under **Security → Code scanning**.

The [scope job](../scripts/ci-scope.mjs) uses the changed paths to select validation.

| Changes | Chromium coverage |
| --- | --- |
| Developer documentation and server-only or database-only changes | Chromium is skipped. The Node checks still run. |
| Existing browser spec files on their own | Run the changed specs in one job with four workers. |
| Course files only | Run the full suite and a separate preview for the changed courses and shared learner flows. |
| Shared UI, browser fixtures, test configuration, removed specs, published course documents or unknown paths | Run the full suite. |

The full Chromium suite uses twelve parallel shards with four workers each. The `static` check requires every selected browser shard and CodeQL job to succeed. Course previews use spec names and course IDs from Playwright test titles and tags. Use an `@course:<id>` tag when a shared spec covers a course without naming its ID in the test title. When a course cannot be matched, the preview reports that decision and the full suite still covers the PR. Compare preview outcomes and duration with the required suite over several course PRs before changing merge coverage. For a local preview, run `node scripts/ci-browser.mjs preview '["engineering-economics"]'` from the repository root.

Group related fixes in a push and run the affected tests locally first. Synchronize with `main` before starting final validation. The branch must be current before merge, and pushing a new PR head cancels its previous validation. Use the course preview for early feedback while the full suite is running. When comparing CI runs, track the time to the first result, the slowest shard including queue time and total runner minutes.

[Dependabot](../.github/dependabot.yml) opens weekly npm and Actions update PRs. It groups CodeQL action updates because `init` and `analyze` must run the same version. Automated Dependabot PRs skip the PR evidence check and still run automated validation.

Configure the `fieldbook-public` environment with the variables `PUBLIC_ORIGIN`, `HYPERDRIVE_ID` and `WORKER_NAME`, and the secrets `NEON_MIGRATION_URL`, `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Use the direct Neon connection string for migrations and set provider and session secrets on the Worker. The workflow supports the account's `workers.dev` hostname and a custom domain. A custom domain also requires Workers Routes write access on its zone.

Each push to `main` runs [the public deployment workflow](../.github/workflows/deploy-public.yml). It reruns validation and CodeQL on the merged revision. Because the ruleset requires branches to be up to date, a merged revision normally has the same tree as the PR head that passed `static`. In that case validation reuses the Chromium result for the exact tree and its validated scope. It then waits for validation to complete, downloads the frontend and catalog artifacts from the platform test job in the same run, and dry-runs the Worker bundle. If the revision is still current, it applies migrations, deploys the Worker, confirms that the new version serves all traffic, and checks database readiness and the public HTML entry point. Cloudflare's Bot Fight Mode can refuse the GitHub machine with a 403 and allows no exceptions. The run then shows a warning, so open the site and `/healthz` from another network. Check the failed step and follow the rollback and recovery steps if the release is unhealthy. To retry the current `main` revision, run **Deploy public Fieldbook** manually with `deploy` enabled. A manual run always reruns the full Chromium suite.

### Public database backup and recovery

Confirm the configured instant-restore history for the Neon project. For recovery beyond that window, keep encrypted logical backups outside the database and test restores on a separate branch. Create libpq service entries `fieldbook-backup` and `fieldbook-restore` for the direct source and isolated destination endpoints. Require TLS verification and supply credentials from the approved secret store or a mode-0600 password file. Use a PostgreSQL client compatible with the source server.

```sh
umask 077
PGSERVICE=fieldbook-backup pg_dump --format=custom --no-owner --no-acl --file=fieldbook-public.dump
pg_restore --list fieldbook-public.dump
PGSERVICE=fieldbook-restore pg_restore --no-owner --no-acl --exit-on-error --dbname=fieldbook_restore fieldbook-public.dump
```

Restore into an empty database as its migration owner, reapply runtime grants, and check migrations, sample path definitions and account isolation from a separately configured Worker. Before production cutover, stop writes and take a final recovery point. Provision a separate cache-disabled Hyperdrive binding to the restored Neon endpoint and update the migration secret and Worker config together. Verify readiness and the sign-in and learning flows before resuming writes. Retain the previous Worker configuration and database through the rollback window. [Neon instant restore](https://neon.com/docs/postgres/backup-restore/branch-restore), [Neon migration methods](https://neon.com/tools), [Hyperdrive cache settings](https://developers.cloudflare.com/hyperdrive/concepts/query-caching/).
