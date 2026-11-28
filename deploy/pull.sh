#!/usr/bin/env bash
# On the server: pull the newest GHCR image and restart.
set -euo pipefail
cd /opt/dideban
docker compose pull
docker compose up -d --remove-orphans
docker image prune -f
docker compose ps
curl -sI http://127.0.0.1:3000 | head -5
