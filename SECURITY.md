# Security Policy

## Reporting a vulnerability

Please do not open a public issue for vulnerabilities or exposed credentials.
Contact the repository owner privately and include reproduction steps, impact,
and the affected version.

## Deployment notes

- Set `ADMIN_PASSWORD` before the first launch.
- The default bind address is `127.0.0.1`. Use `BIND_HOST=0.0.0.0` only on a
  trusted network and protect the service with a firewall or reverse proxy.
- Runtime data is stored under `data/` and is intentionally excluded from Git.
- Back up `data/` before upgrades. Never commit user uploads or production data.
