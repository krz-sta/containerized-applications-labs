# Książka kucharska - aplikacja wielokontenerowa (Docker Compose)

Prosta książka kucharska: przeglądanie przepisów, dodawanie nowych i wyszukiwanie po składniku. Frontend to statyczna strona serwowana przez Nginx, który jednocześnie jest reverse proxy dla API w Node.js/Express. Przepisy są zapisywane w PostgreSQL (wolumen), a lista i wyniki wyszukiwania są cache'owane w Redis przez 60 s.

## Architektura

```mermaid
flowchart LR
    U[Przeglądarka] -->|"localhost:8089"| N
    subgraph frontend [sieć frontend]
        N["nginx<br/>nginx:1.27-alpine<br/>strona + reverse proxy"]
    end
    subgraph backend [sieć backend - internal]
        B["backend<br/>Node.js 22 + Express<br/>(własny Dockerfile)"]
        D[("db<br/>postgres:16-alpine<br/>wolumen db-data")]
        C[("cache<br/>redis:7-alpine")]
    end
    N -->|"/api/, /health"| B
    B --> D
    B --> C
    A["adminer<br/>profil debug<br/>localhost:8080"] -.-> D
    P["prometheus<br/>profil monitoring<br/>localhost:9090"] -.->|"/metrics"| B
    G["grafana<br/>profil monitoring<br/>localhost:3000"] -.-> P
```

| Usługa | Obraz | Sieci | Port hosta | Profil |
|--------|-------|-------|------------|--------|
| `nginx` | `nginx:1.27-alpine` | frontend | 8089 | - |
| `backend` | `ksiazka-kucharska-api:1.0` (build `./backend`) | frontend, backend | - | - |
| `db` | `postgres:16-alpine` | backend | - | - |
| `cache` | `redis:7-alpine` | backend | - | - |
| `adminer` | `adminer:4.8.1` | backend, admin | 8080 | `debug` |
| `prometheus` | `prom/prometheus:v3.1.0` | backend, monitoring | 9090 | `monitoring` |
| `grafana` | `grafana/grafana:11.4.0` | monitoring | 3000 | `monitoring` |

Sieć `backend` jest `internal: true` - baza i Redis nie mają dostępu do internetu ani opublikowanych portów. Wolumeny: `db-data` (dane PostgreSQL), `prometheus-data`, `grafana-data`. Konfiguracja Nginx, strona i skrypt `init.sql` są montowane tylko do odczytu.

## Wymagania

- Docker Engine z wtyczką Docker Compose v2
- wolne porty 8089 (oraz 8080, 9090, 3000 dla profili `debug` i `monitoring`)

## Uruchomienie

```bash
cp .env.example .env          # ustaw własne hasła w .env
docker compose up -d --build
docker compose ps             # wszystkie usługi powinny mieć status (healthy)
```

Aplikacja: http://localhost:8089

Profile dodatkowe:

```bash
docker compose --profile debug up -d        # Adminer: http://localhost:8080 (serwer: db)
docker compose --profile monitoring up -d   # Prometheus: http://localhost:9090, Grafana: http://localhost:3000
```

Zatrzymanie z zachowaniem danych: `docker compose down`. Usunięcie także wolumenów: `docker compose down -v`.

Testy:

```bash
cd backend && npm ci && npm test            # testy jednostkowe walidacji
./tests/smoke-test.sh http://localhost:8089 # test działającego stosu
```

## Endpointy

| Metoda | Ścieżka | Opis |
|--------|---------|------|
| GET | `/` | strona aplikacji |
| GET | `/api/recipes` | lista przepisów, pole `source`: `database` albo `cache` |
| GET | `/api/recipes/search?ingredient=jajka` | wyszukiwanie po składniku (cache per składnik) |
| GET | `/api/recipes/:id` | jeden przepis |
| POST | `/api/recipes` | nowy przepis: `{"title": "...", "ingredients": ["..."], "instructions": "..."}` |
| DELETE | `/api/recipes/:id` | usunięcie przepisu |
| GET | `/health` | stan API, bazy i Redis |
| GET | `/metrics` | metryki Prometheus (tylko w sieci wewnętrznej, Nginx zwraca 404) |

Zapis i usunięcie unieważniają klucze `recipes:*` w Redis.

## Zmienne środowiskowe

| Zmienna | Domyślnie | Opis |
|---------|-----------|------|
| `DB_NAME` | `przepisy` | nazwa bazy |
| `DB_USER` | `kucharz` | użytkownik bazy |
| `DB_PASSWORD` | brak (wymagana) | hasło bazy |
| `APP_PORT` | `8089` | port aplikacji na hoście |
| `ADMINER_PORT` | `8080` | port Adminera (profil `debug`) |
| `PROMETHEUS_PORT` | `9090` | port Prometheusa (profil `monitoring`) |
| `GRAFANA_PORT` | `3000` | port Grafany (profil `monitoring`) |
| `GRAFANA_ADMIN_PASSWORD` | brak (wymagana w profilu `monitoring`) | hasło administratora Grafany |

Wewnątrz kontenera `backend`: `DB_HOST=db`, `REDIS_HOST=cache`, `CACHE_TTL=60`.

## CI

Workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) uruchamia testy jednostkowe (`npm test`), Hadolint dla Dockerfile, walidację compose, budowę i start stosu (`docker compose up --wait`) oraz test dymny.
