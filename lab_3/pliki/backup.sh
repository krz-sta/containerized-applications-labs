#!/bin/bash
# Uzycie: ./backup.sh <nazwa_wolumenu> [katalog_docelowy]
set -euo pipefail

VOLUME="${1:-}"
DEST="${2:-$(pwd)/backups}"

if [ -z "$VOLUME" ]; then
  echo "Uzycie: $0 <nazwa_wolumenu> [katalog_docelowy]" >&2
  exit 1
fi

if ! docker volume inspect "$VOLUME" > /dev/null 2>&1; then
  echo "Blad: wolumen '$VOLUME' nie istnieje" >&2
  exit 2
fi

mkdir -p "$DEST"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
FILE="${VOLUME}-backup-${TIMESTAMP}.tar.gz"

docker run --rm \
  -v "$VOLUME":/source:ro \
  -v "$DEST":/backup \
  ubuntu tar czf "/backup/$FILE" -C /source .

echo "Backup utworzony: $DEST/$FILE"
ls -lh "$DEST/$FILE"
