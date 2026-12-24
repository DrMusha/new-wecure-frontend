# Deploying the WeCure frontend to the VPS

This runbook deploys the `main` branch of this repository to the existing VPS.
It deliberately uses a manual, verified release process: changes are tested on a
developer machine, pushed to GitHub, then pulled, built, and restarted on the
server.

## Current architecture

```text
Browser
  |
  +-- https://staging.wecurepharmacy.com
  |       |
  |       +-- Caddy (ports 80 and 443)
  |              |
  |              +-- /              -> Next.js frontend, 127.0.0.1:3011
  |              +-- /backend/*     -> Go backend, 127.0.0.1:8080
  |
  +-- https://www.wecurepharmacy.com
          |
          +-- currently serves the old frontend on 127.0.0.1:3010
```

The new frontend is intentionally not public on port `3011`. Caddy is the only
public entry point. Keep ports `3011` and `8080` bound to `127.0.0.1`.

## Important locations

| Purpose | Location |
| --- | --- |
| Local repository | `C:\Mwambu\wecure\wecure-frontend` |
| GitHub repository | `git@github.com:DrMusha/new-wecure-frontend.git` |
| VPS checkout | `/srv/wecure-frontend/app` |
| VPS service account | `wecure-frontend` |
| Frontend systemd service | `wecure-frontend.service` |
| Frontend private address | `http://127.0.0.1:3011` |
| Backend private address | `http://127.0.0.1:8080` |
| Caddy configuration | `/etc/caddy/Caddyfile` |

## One-time server prerequisites

These steps have already been completed on the current VPS. They are included
so the deployment can be reproduced on another server.

1. Install Node.js 22, Git, and Caddy. Allow only SSH, HTTP, and HTTPS through
   the firewall. Caddy owns public ports 80 and 443.
2. Create the restricted service account and application directory:

   ```bash
   sudo useradd --system --create-home --home-dir /srv/wecure-frontend --shell /usr/sbin/nologin wecure-frontend
   sudo install -d -o wecure-frontend -g wecure-frontend -m 750 /srv/wecure-frontend/app
   ```

3. Create an SSH deploy key as `wecure-frontend`, add its public key to the
   GitHub repository as a read-only deploy key, then clone `main` into
   `/srv/wecure-frontend/app`.
4. Create `/srv/wecure-frontend/app/.env`, owned by `wecure-frontend` and mode
   `600`. Do not commit this file.

   Staging values are:

   ```dotenv
   NEXT_PUBLIC_API_BASE_URL=/backend
   NEXT_PUBLIC_API_URL=/backend
   BACKEND_PROXY_TARGET=http://127.0.0.1:8080
   NEXT_PUBLIC_SITE_URL=https://staging.wecurepharmacy.com
   NEXT_PUBLIC_CARD_PAYMENTS_ENABLED=false
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=<browser key restricted to WeCure domains>
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=<OAuth web client ID, same as the backend's GOOGLE_CLIENT_ID>
   ```

   Set `NEXT_PUBLIC_CARD_PAYMENTS_ENABLED=true` only when the backend has card payments
   switched on (see the backend's `docs/card-payments.md`). Without a Maps key the bag still works,
   but Lusaka customers can only type an address or use "Use my current location", without the map.
   Google sign-in shows only with a client ID, and the site's address must be an authorised
   JavaScript origin on that client in Google Cloud.
   Every `NEXT_PUBLIC_*` value is visible to visitors and is fixed at build time, so a change
   needs `npm run verify` (or `npm run build`) and a service restart.

   `BACKEND_PROXY_TARGET` is used while building the Next.js rewrite. If it
   changes, a new build is required. Keep browser-visible API URLs relative
   (`/backend`) so the browser talks to Caddy over HTTPS.
5. Create and enable `/etc/systemd/system/wecure-frontend.service`:

   ```ini
   [Unit]
   Description=WeCure replacement frontend
   After=network.target

   [Service]
   Type=simple
   User=wecure-frontend
   Group=wecure-frontend
   WorkingDirectory=/srv/wecure-frontend/app
   Environment=NODE_ENV=production
   ExecStart=/usr/bin/node /srv/wecure-frontend/app/node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3011
   Restart=on-failure
   RestartSec=5
   NoNewPrivileges=true
   PrivateTmp=true

   [Install]
   WantedBy=multi-user.target
   ```

   Then run:

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now wecure-frontend
   ```

6. Configure the staging Caddy site and validate it before reloading Caddy:

   ```caddyfile
   staging.wecurepharmacy.com {
       handle /backend/* {
           uri strip_prefix /backend
           reverse_proxy 127.0.0.1:8080
       }

       handle {
           reverse_proxy 127.0.0.1:3011
       }
   }
   ```

   ```bash
   sudo caddy fmt --overwrite /etc/caddy/Caddyfile
   sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
   sudo systemctl reload caddy
   ```

## Routine deployment: laptop to staging

### 1. On the development machine: test and push a committed change

Open PowerShell in the repository:

```powershell
Set-Location C:\Mwambu\wecure\wecure-frontend
git status
npm ci
npm run verify
git diff --check
git add <the-files-you-intend-to-release>
git commit -m "Describe the frontend change"
git push origin main
```

What these commands do:

- `npm ci` installs exactly the versions in `package-lock.json`.
- `npm run verify` runs the TypeScript check, tests, and production build.
- `git diff --check` catches whitespace errors before committing.
- `git push origin main` makes the tested commit available to the VPS.

Do not commit `.env.local`, `.env`, credentials, or VPS private keys. Do not
run `npm audit fix` as part of a deployment: dependency upgrades should be made,
reviewed, and tested in their own change.

### 2. On the VPS: pull, build, and restart

Connect to the server:

```bash
ssh root@144.91.114.173
```

First confirm the checkout is clean. A clean checkout prevents a server-only
edit from being overwritten or from blocking the deployment:

```bash
sudo -u wecure-frontend git -C /srv/wecure-frontend/app status --short
```

It should print nothing. If it shows a change, stop and inspect it before
continuing.

Pull the exact fast-forward history from GitHub:

```bash
sudo -u wecure-frontend git -C /srv/wecure-frontend/app pull --ff-only
```

Install the lockfile dependencies and create the production build:

```bash
cd /srv/wecure-frontend/app
sudo -u wecure-frontend npm ci
sudo -u wecure-frontend npm run verify
```

Restart the service so it starts the newly built application:

```bash
sudo systemctl restart wecure-frontend
sudo systemctl status wecure-frontend --no-pager
```

### 3. Verify staging

Check the process locally, then the public HTTPS route and backend proxy:

```bash
curl -I http://127.0.0.1:3011
curl -I https://staging.wecurepharmacy.com
curl --fail https://staging.wecurepharmacy.com/backend/ready
curl -sS -o /dev/null -w "%{http_code}\n" https://staging.wecurepharmacy.com/backend/api/v1/products
```

Expected results are HTTP `200` for the frontend and products endpoint, and a
successful `{"status":"ready"}` response from the ready endpoint. Finally,
open the staging site in a browser and test the feature that changed.

If the service does not start, inspect its latest logs:

```bash
sudo journalctl -u wecure-frontend -n 100 --no-pager
```

## Roll back a bad frontend release

Use a known-good commit from the repository history. This only changes the
frontend checkout and does not touch the backend or Caddy.

```bash
sudo -u wecure-frontend git -C /srv/wecure-frontend/app log --oneline -10
sudo -u wecure-frontend git -C /srv/wecure-frontend/app checkout <known-good-commit>
cd /srv/wecure-frontend/app
sudo -u wecure-frontend npm ci
sudo -u wecure-frontend npm run build
sudo systemctl restart wecure-frontend
curl -I https://staging.wecurepharmacy.com
```

After the incident, return to `main` before the next normal deployment:

```bash
sudo -u wecure-frontend git -C /srv/wecure-frontend/app checkout main
sudo -u wecure-frontend git -C /srv/wecure-frontend/app pull --ff-only
```

## Production cutover: www to the new shop, old site to staging

Get approval first, and verify the required user flows on staging. The order matters: pages built
on the server call the backend through `NEXT_PUBLIC_SITE_URL`, so `www` must serve `/backend`
before the shop is built with the `www` address.

1. **Release the code** (backend first, then the shop). The backend must include bcrypt password
   support, or customers of the old site can't sign in with their passwords.

2. **Give `www` a backend route.** Back up the Caddyfile, then add the `/backend/*` block to the
   existing `www.wecurepharmacy.com` site and leave its proxy to `3010` in place. Visitors see no change.

   ```bash
   sudo cp -a /etc/caddy/Caddyfile /etc/caddy/Caddyfile.before-frontend-cutover
   sudo nano /etc/caddy/Caddyfile
   sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
   sudo systemctl reload caddy
   curl --fail https://www.wecurepharmacy.com/backend/ready
   ```

3. **Build the shop for `www`.** In `/srv/wecure-frontend/app/.env` set
   `NEXT_PUBLIC_SITE_URL=https://www.wecurepharmacy.com`, allow `www.wecurepharmacy.com` on the
   Google Maps key and as an authorised JavaScript origin of the Google sign-in client, then run `npm run verify`, restart the service and check it on staging.

4. **Swap the two sites** in the Caddyfile, then validate and reload as in step 2:

   ```caddyfile
   www.wecurepharmacy.com {
       handle /backend/* {
           uri strip_prefix /backend
           reverse_proxy 127.0.0.1:8080
       }

       handle {
           reverse_proxy 127.0.0.1:3011
       }
   }

   wecurepharmacy.com {
       redir https://www.wecurepharmacy.com{uri} permanent
   }

   staging.wecurepharmacy.com {
       # Lipila may still call this address for payments started before the swap.
       handle /backend/* {
           uri strip_prefix /backend
           reverse_proxy 127.0.0.1:8080
       }

       # Card payments started before the swap return here.
       handle /checkout/* {
           redir https://www.wecurepharmacy.com{uri} temporary
       }

       handle {
           header X-Robots-Tag "noindex, nofollow"
           reverse_proxy 127.0.0.1:3010
       }
   }
   ```

5. **Move the backend's links to `www`.** In `/root/wecure-backend/.env` change the host in
   `APP_BASE_URL`, `ALLOWED_ORIGIN`, `LIPILA_CALLBACK_URL` and `LIPILA_CARD_RETURN_URL`, then run
   `sudo deploy-wecure-backend`. Update the webhook address in the Lipila portal too.

6. **Old site on staging.** If its `.env` sets `AUTH_URL` or `NEXTAUTH_URL`, change it to the staging
   address and restart it. Google and GitHub sign-in there also need the staging callback address.
   If the old site uses the live database, orders placed on it are real, and prices must be
   changed only in the new admin.

To go back, restore the saved Caddyfile, validate it, and reload Caddy. The new shop's `/backend`
route on `staging` keeps working either way:

```bash
sudo cp -a /etc/caddy/Caddyfile.before-frontend-cutover /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
sudo systemctl reload caddy
```

That file has no `/backend` route on `www`, so also set `NEXT_PUBLIC_SITE_URL` and the backend
addresses from step 5 back to staging, then rebuild the shop and redeploy the backend.

Keep the old frontend service on port `3010` until the new production frontend
has been stable for an agreed period. Decommissioning it is a separate, planned
change.
