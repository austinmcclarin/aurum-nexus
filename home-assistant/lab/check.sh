#!/bin/sh
set -eu
cd "$(dirname "$0")"
network=$(docker network create --internal "aurum-check-$$")
trap 'docker network rm "$network" >/dev/null' EXIT
docker run --rm --network "$network" --pull never \
  -v "$PWD/example.yaml:/fixtures/configuration.yaml:ro" \
  -v "$PWD/custom_components:/fixtures/custom_components:ro" \
  -v "$PWD/../dashboards:/fixtures/dashboards:ro" \
  -v "$PWD/../www:/fixtures/www:ro" \
  -v "$PWD/check.py:/check.py:ro" \
  --entrypoint python3 ghcr.io/home-assistant/home-assistant:2026.12.2 -B /check.py
