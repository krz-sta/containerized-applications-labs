#!/bin/sh
# Test dymny działającego stosu: ./tests/smoke-test.sh [adres]
set -eu
BASE="${1:-http://localhost:8089}"

check() {
  name="$1"; expected="$2"; actual="$3"
  if echo "$actual" | grep -q "$expected"; then
    echo "OK   $name"
  else
    echo "FAIL $name: oczekiwano '$expected', otrzymano: $actual"
    exit 1
  fi
}

check "strona główna" "Książka kucharska" "$(curl -fsS "$BASE/")"
check "health" '"status":"ok"' "$(curl -fsS "$BASE/health")"
check "lista przepisów" '"recipes"' "$(curl -fsS "$BASE/api/recipes")"
check "dodanie przepisu" '"id"' "$(curl -fsS -X POST "$BASE/api/recipes" -H 'Content-Type: application/json' \
  -d '{"title":"Test CI","ingredients":["testowy składnik"],"instructions":"Sprawdzić."}')"
check "drugi odczyt z cache" '"source":"cache"' "$(curl -fsS "$BASE/api/recipes" >/dev/null; curl -fsS "$BASE/api/recipes")"
check "wyszukiwanie po składniku" 'Test CI' "$(curl -fsS "$BASE/api/recipes/search?ingredient=testowy")"
check "walidacja (HTTP 400)" '400' "$(curl -s -o /dev/null -w '%{http_code}' -X POST "$BASE/api/recipes" -H 'Content-Type: application/json' -d '{}')"
echo "Wszystkie testy przeszły."
