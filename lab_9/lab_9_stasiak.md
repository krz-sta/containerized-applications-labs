### Sprawozdanie z laboratorium nr 9

**Przedmiot:** Aplikacje w środowisku kontenerowym  
**Temat:** Własny projekt Docker Compose  
**Data wykonania:** 08.11.2026  
**Autor:** Krzysztof Stasiak  
**Numer indeksu:** 25940  
**Grupa:** 235IC_AI

---

#### 1. Cel laboratorium

Celem było samodzielne zaprojektowanie i uruchomienie aplikacji wielokontenerowej w Docker Compose z wykorzystaniem technik z poprzednich laboratoriów: własnego Dockerfile, sieci z izolacją, wolumenów, healthchecków, profili i zmiennych środowiskowych. Jako projekt wybrano własny pomysł (Wariant D z instrukcji): prostą „Książkę kucharską” z przepisami, w układzie Nginx + API + baza danych + cache, uzupełnionym o Adminera, monitoring i workflow CI.

---

#### 2. Wstęp teoretyczny

Docker Compose opisuje cały stos w jednym pliku YAML: usługi, sieci, wolumeny, zależności (`depends_on` z `condition: service_healthy`) i profile uruchamiane tylko na żądanie (`--profile debug`, `--profile monitoring`). Sieć z `internal: true` nie ma wyjścia na zewnątrz ani opublikowanych portów, więc baza i cache są dostępne tylko dla usług w tej samej sieci. Nginx pełni rolę reverse proxy: serwuje statyczny frontend i przekazuje `/api/` do backendu. Redis przechowuje gotowe odpowiedzi z bazy przez określony czas (TTL), a zapis unieważnia cache. Prometheus cyklicznie pobiera metryki z endpointu `/metrics`, a Grafana je wizualizuje. GitHub Actions uruchamia zdefiniowane kroki (budowanie, testy) po każdym pushu do repozytorium.

Ćwiczenia wykonano na macOS (Apple Silicon) z Dockerem w Colima, w katalogu roboczym `~/docker-lab09/ksiazka-kucharska`. Pliki projektu znajdują się w [`pliki/ksiazka-kucharska/`](pliki/ksiazka-kucharska/), pełne logi terminala w sekcjach „Wynik działania” poszczególnych ćwiczeń.

---

#### 3. Przebieg ćwiczeń

##### Ćwiczenie 1.1 - Wybór projektu

**Opis:** Wybrano Wariant D (własny pomysł): „Książka kucharska” - przeglądanie przepisów, dodawanie nowych i (w zadaniu 1) wyszukiwanie po składniku. Projekt spełnia wymagania wariantu D (minimum 3 usługi, co najmniej jedna budowana z Dockerfile, baza danych z wolumenem, sieci z izolacją) i zawiera elementy z przykładu A: Nginx jako frontend i reverse proxy, API w Node.js/Express, PostgreSQL, Redis jako cache oraz Adminer w profilu `debug`. Kod aplikacji (API, frontend, schemat bazy) został napisany od zera na potrzeby projektu.

| Usługa | Obraz | Rola |
|--------|-------|------|
| `nginx` | `nginx:1.27-alpine` | statyczny frontend + reverse proxy do API, port hosta 8089 |
| `backend` | `ksiazka-kucharska-api:1.0` (własny Dockerfile) | API REST w Node.js 22 + Express |
| `db` | `postgres:16-alpine` | tabela `recipes`, wolumen `db-data`, dane startowe z `init.sql` |
| `cache` | `redis:7-alpine` | cache listy przepisów i wyników wyszukiwania (TTL 60 s) |
| `adminer` | `adminer:4.8.1` | panel bazy, profil `debug`, port 8080 |
| `prometheus`, `grafana` | `prom/prometheus:v3.1.0`, `grafana/grafana:11.4.0` | monitoring, profil `monitoring` (zadanie 2) |

---

##### Ćwiczenie 1.2 - Architektura

**Opis:** Diagram architektury przygotowano w Mermaid (sekcja „Architektura” w README projektu) i wyrenderowano w przeglądarce ze strony [`docs/architektura.html`](pliki/ksiazka-kucharska/docs/architektura.html). Odpowiedzi na pytania z instrukcji:

- **Usługi:** `nginx`, `backend`, `db`, `cache`, a dodatkowo `adminer` (profil `debug`) oraz `prometheus` i `grafana` (profil `monitoring`).
- **Sieci:** `frontend` (nginx, backend), `backend` z `internal: true` (backend, db, cache, adminer, prometheus), `admin` (adminer - żeby opublikować port, bo sieć internal nie publikuje portów), `monitoring` (prometheus, grafana).
- **Wolumeny:** `db-data` (dane PostgreSQL), `prometheus-data`, `grafana-data`. Konfiguracja Nginx, katalog `frontend` i `db-init` montowane jako bind mount tylko do odczytu.
- **Porty:** 8089 (aplikacja), 8080 (Adminer), 9090 (Prometheus), 3000 (Grafana). Backend, baza i Redis nie mają opublikowanych portów.
- **Zmienne środowiskowe:** `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `APP_PORT`, `ADMINER_PORT`, `PROMETHEUS_PORT`, `GRAFANA_PORT`, `GRAFANA_ADMIN_PASSWORD` w pliku `.env` (w repozytorium tylko `.env.example`); w kontenerze backendu dodatkowo `DB_HOST=db`, `REDIS_HOST=cache`, `CACHE_TTL=60`.

**Screenshot:**

![Diagram architektury projektu](images/screenshot-01.png)

---

##### Ćwiczenie 2.1-2.7 - Struktura projektu i pliki

**Opis:** Struktura katalogów odpowiada instrukcji (`backend`, `frontend`, `nginx`, `db-init`), rozszerzona o `monitoring`, `tests`, `docs` i `.github/workflows`. Najważniejsze pliki:

- `backend/server.js` - API: `GET /api/recipes` (z cache Redis, pole `source`), `GET /api/recipes/:id`, `POST /api/recipes` (walidacja, unieważnienie kluczy `recipes:*`), `DELETE /api/recipes/:id`, `GET /health` (sprawdza bazę i Redis), `GET /metrics` (metryki Prometheus pisane ręcznie, bez dodatkowej biblioteki), obsługa `SIGTERM`.
- `backend/validate.js` + `backend/test/validate.test.js` - walidacja przepisu (tytuł, składniki, opis) i testy jednostkowe `node --test`.
- `backend/Dockerfile` - `node:22-alpine`, najpierw `package*.json` i `npm ci --omit=dev` (cache warstw), potem kod, użytkownik bez uprawnień roota (uid 1000), `HEALTHCHECK` na `/health`.
- `frontend/index.html` - lista przepisów, formularz dodawania i wyszukiwarka po składniku (fetch do `/api/...`).
- `nginx/default.conf` - statyczne pliki i proxy `/api/` oraz `/health` do `backend:3000`; `resolver 127.0.0.11` ze zmienną w `proxy_pass`, żeby Nginx ponownie rozwiązał nazwę po restarcie backendu; `/metrics` z zewnątrz zwraca 404.
- `db-init/init.sql` - tabela `recipes` ze składnikami w kolumnie `TEXT[]`, indeks GIN i trzy przepisy startowe.
- `.env.example` + `docker-compose.yaml` - hasła tylko w `.env`, wymagane przez składnię `${DB_PASSWORD:?...}`.

Plik `.env` utworzono z `.env.example`, a hasła wygenerowano losowo (`openssl rand`) bez wypisywania ich na ekran.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab09/ksiazka-kucharska/{backend,frontend,nginx,db-init} && cd ~/docker-lab09/ksiazka-kucharska
find . -type f -not -path './backend/node_modules/*' | sort
cat backend/Dockerfile
cat nginx/default.conf
cat db-init/init.sql
cat .env.example
cat docker-compose.yaml
cp .env.example .env
sed -i '' "s/^DB_PASSWORD=.*/DB_PASSWORD=$(openssl rand -hex 16)/; s/^GRAFANA_ADMIN_PASSWORD=.*/GRAFANA_ADMIN_PASSWORD=$(openssl rand -hex 16)/" .env
diff <(cut -d= -f1 .env.example) <(cut -d= -f1 .env) && echo "klucze .env zgodne z .env.example"
docker compose config --quiet && echo "docker-compose.yaml poprawny"
```

**Wynik działania:**

```text
krzysztof@25940 ~ % mkdir -p ~/docker-lab09/ksiazka-kucharska/{backend,frontend,nginx,db-init} && cd ~/docker-lab09/ksiazka-kucharska
krzysztof@25940 ksiazka-kucharska % find . -type f -not -path './backend/node_modules/*' | sort
./.env.example
./.github/workflows/ci.yml
./.gitignore
./backend/.dockerignore
./backend/Dockerfile
./backend/package-lock.json
./backend/package.json
./backend/server.js
./backend/test/validate.test.js
./backend/validate.js
./db-init/init.sql
./docker-compose.yaml
./docs/architektura.html
./frontend/index.html
./monitoring/grafana/dashboards/przepisy.json
./monitoring/grafana/provisioning/dashboards/dashboards.yml
./monitoring/grafana/provisioning/datasources/prometheus.yml
./monitoring/prometheus.yml
./nginx/default.conf
./README.md
./tests/smoke-test.sh
krzysztof@25940 ksiazka-kucharska % cat backend/Dockerfile
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --chown=1000:1000 server.js validate.js ./
# użytkownik "node" z obrazu bazowego (uid/gid 1000), bez uprawnień roota
USER 1000:1000
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
    CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:3000/health"]
CMD ["node", "server.js"]
krzysztof@25940 ksiazka-kucharska % cat nginx/default.conf
# Resolver Dockera - nazwa "backend" jest rozwiązywana ponownie po restarcie kontenera API
resolver 127.0.0.11 valid=2s ipv6=off;

server {
    listen 80;
    server_name _;
    proxy_connect_timeout 3s;

    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        set $api_upstream http://backend:3000;
        proxy_pass $api_upstream;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location = /health {
        set $api_upstream http://backend:3000;
        proxy_pass $api_upstream;
    }

    # metryki tylko dla Prometheusa w sieci wewnętrznej, nie przez proxy
    location = /metrics {
        return 404;
    }
}
krzysztof@25940 ksiazka-kucharska % cat db-init/init.sql
CREATE TABLE IF NOT EXISTS recipes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    ingredients TEXT[] NOT NULL,
    instructions TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS recipes_ingredients_idx ON recipes USING GIN (ingredients);

INSERT INTO recipes (title, ingredients, instructions) VALUES
    ('Naleśniki', ARRAY['mąka', 'mleko', 'jajka', 'sól'],
     'Zmiksować składniki na gładkie ciasto, odstawić na 15 minut i smażyć cienkie placki na rozgrzanej patelni.'),
    ('Jajecznica ze szczypiorkiem', ARRAY['jajka', 'masło', 'szczypiorek', 'sól'],
     'Roztopić masło, wbić jajka, mieszać na małym ogniu do ścięcia i posypać szczypiorkiem.'),
    ('Zupa pomidorowa', ARRAY['bulion', 'przecier pomidorowy', 'śmietana', 'ryż'],
     'Zagotować bulion z przecierem, zahartować śmietanę i podawać z ugotowanym ryżem.');
krzysztof@25940 ksiazka-kucharska % cat .env.example
# Skopiuj do .env i ustaw własne hasła (plik .env nie trafia do repozytorium)
DB_NAME=przepisy
DB_USER=kucharz
DB_PASSWORD=zmien-to-haslo
APP_PORT=8089
ADMINER_PORT=8080
PROMETHEUS_PORT=9090
GRAFANA_PORT=3000
GRAFANA_ADMIN_PASSWORD=zmien-to-haslo-grafany
krzysztof@25940 ksiazka-kucharska % cat docker-compose.yaml
name: ksiazka-kucharska

services:
  nginx:
    image: nginx:1.27-alpine
    ports:
      - "${APP_PORT:-8089}:80"
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
      - ./frontend:/usr/share/nginx/html:ro
    depends_on:
      backend:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "-q", "-O", "/dev/null", "http://127.0.0.1/"]
      interval: 10s
      timeout: 3s
      retries: 3
    networks:
      - frontend
    restart: unless-stopped

  backend:
    build: ./backend
    image: ksiazka-kucharska-api:1.0
    init: true
    environment:
      DB_HOST: db
      DB_NAME: ${DB_NAME:-przepisy}
      DB_USER: ${DB_USER:-kucharz}
      DB_PASSWORD: ${DB_PASSWORD:?ustaw DB_PASSWORD w pliku .env}
      REDIS_HOST: cache
      CACHE_TTL: 60
    depends_on:
      db:
        condition: service_healthy
      cache:
        condition: service_healthy
    networks:
      - frontend
      - backend
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ${DB_NAME:-przepisy}
      POSTGRES_USER: ${DB_USER:-kucharz}
      POSTGRES_PASSWORD: ${DB_PASSWORD:?ustaw DB_PASSWORD w pliku .env}
    volumes:
      - db-data:/var/lib/postgresql/data
      - ./db-init:/docker-entrypoint-initdb.d:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - backend
    restart: unless-stopped

  cache:
    image: redis:7-alpine
    command: ["redis-server", "--save", "", "--appendonly", "no"]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 3
    networks:
      - backend
    restart: unless-stopped

  adminer:
    image: adminer:4.8.1
    ports:
      - "${ADMINER_PORT:-8080}:8080"
    environment:
      ADMINER_DEFAULT_SERVER: db
    depends_on:
      db:
        condition: service_healthy
    networks:
      - backend
      - admin
    profiles:
      - debug

  prometheus:
    image: prom/prometheus:v3.1.0
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - prometheus-data:/prometheus
    ports:
      - "${PROMETHEUS_PORT:-9090}:9090"
    depends_on:
      backend:
        condition: service_healthy
    networks:
      - backend
      - monitoring
    profiles:
      - monitoring

  grafana:
    image: grafana/grafana:11.4.0
    environment:
      GF_SECURITY_ADMIN_PASSWORD: ${GRAFANA_ADMIN_PASSWORD:?ustaw GRAFANA_ADMIN_PASSWORD w pliku .env}
      GF_AUTH_ANONYMOUS_ENABLED: "true"
      GF_AUTH_ANONYMOUS_ORG_ROLE: Viewer
      GF_DASHBOARDS_DEFAULT_HOME_DASHBOARD_PATH: /var/lib/grafana/dashboards/przepisy.json
    volumes:
      - ./monitoring/grafana/provisioning:/etc/grafana/provisioning:ro
      - ./monitoring/grafana/dashboards:/var/lib/grafana/dashboards:ro
      - grafana-data:/var/lib/grafana
    ports:
      - "${GRAFANA_PORT:-3000}:3000"
    depends_on:
      - prometheus
    networks:
      - monitoring
    profiles:
      - monitoring

volumes:
  db-data:
  prometheus-data:
  grafana-data:

networks:
  frontend:
  backend:
    internal: true
  admin:
  monitoring:
krzysztof@25940 ksiazka-kucharska % cp .env.example .env
krzysztof@25940 ksiazka-kucharska % sed -i '' "s/^DB_PASSWORD=.*/DB_PASSWORD=$(openssl rand -hex 16)/; s/^GRAFANA_ADMIN_PASSWORD=.*/GRAFANA_ADMIN_PASSWORD=$(openssl rand -hex 16)/" .env
krzysztof@25940 ksiazka-kucharska % diff <(cut -d= -f1 .env.example) <(cut -d= -f1 .env) && echo "klucze .env zgodne z .env.example"
klucze .env zgodne z .env.example
krzysztof@25940 ksiazka-kucharska % docker compose config --quiet && echo "docker-compose.yaml poprawny"
docker-compose.yaml poprawny
```

Pełna zawartość plików konfiguracyjnych - sekcja 4.

---

##### Ćwiczenie 2.8 - Uruchomienie i testowanie

**Opis:** Zbudowanie obrazu backendu i uruchomienie stosu, sprawdzenie statusu (wszystkie usługi `healthy`), test strony i API. Pierwszy odczyt listy po dodaniu przepisu idzie z bazy (`"source":"database"`), drugi z Redis (`"source":"cache"`), klucz `recipes:all` ma TTL około 60 s. Logi backendu i bazy pokazują start API oraz wykonanie `init.sql` przy pierwszym starcie wolumenu.

**Użyte polecenia:**

```bash
docker compose up -d --build
docker compose ps
curl http://localhost:8089
curl http://localhost:8089/api/recipes; echo
curl -X POST http://localhost:8089/api/recipes -H "Content-Type: application/json" -d '{"title":"Placki ziemniaczane","ingredients":["ziemniaki","jajka","cebula","mąka"],"instructions":"Zetrzeć ziemniaki i cebulę, wymieszać z jajkiem i mąką, smażyć na rozgrzanym oleju."}'; echo
curl -s http://localhost:8089/api/recipes; echo
curl -s http://localhost:8089/api/recipes; echo
docker compose exec cache redis-cli keys '*'
docker compose exec cache redis-cli ttl recipes:all
docker compose logs backend
docker compose logs db
```

**Wynik działania:**

```text
krzysztof@25940 ~ % cd ~/docker-lab09/ksiazka-kucharska
krzysztof@25940 ksiazka-kucharska % docker compose up -d --build
[+] Building 0.7s (12/12) FINISHED
 => [internal] load local bake definitions                                                                                                                                     0.0s
 => => reading from stdin 586B                                                                                                                                                 0.0s
 => [internal] load build definition from Dockerfile                                                                                                                           0.0s
 => => transferring dockerfile: 508B                                                                                                                                           0.0s
 => [internal] load metadata for docker.io/library/node:22-alpine                                                                                                              0.5s
 => [internal] load .dockerignore                                                                                                                                              0.0s
 => => transferring context: 102B                                                                                                                                              0.0s
 => [1/5] FROM docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a                                                        0.0s
 => => resolve docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a                                                        0.0s
 => [internal] load build context                                                                                                                                              0.0s
 => => transferring context: 132B                                                                                                                                              0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                                                                  0.0s
 => CACHED [3/5] COPY package.json package-lock.json ./                                                                                                                        0.0s
 => CACHED [4/5] RUN npm ci --omit=dev && npm cache clean --force                                                                                                              0.0s
 => CACHED [5/5] COPY --chown=1000:1000 server.js validate.js ./                                                                                                               0.0s
 => exporting to image                                                                                                                                                         0.1s
 => => exporting layers                                                                                                                                                        0.0s
 => => exporting manifest sha256:acc547129558343695589f8c90c4c5db10d8165561b6810c5e5e470eedc75e58                                                                              0.0s
 => => exporting config sha256:d30cea4bc34e1d53217ae5c50af981ada65c995c87e58a6084f4a65d2cbb3ed7                                                                                0.0s
 => => exporting attestation manifest sha256:f7d179866daad6b030ce115ded7e586d5c6c6d967bfafd02a2396e7b54f6c0c9                                                                  0.0s
 => => exporting manifest list sha256:7c23aca19e6ab37edeff91af6a65e8d3d4f899c8a34ebc2e0aecb69c424ee9bb                                                                         0.0s
 => => naming to docker.io/library/ksiazka-kucharska-api:1.0                                                                                                                   0.0s
 => => unpacking to docker.io/library/ksiazka-kucharska-api:1.0                                                                                                                0.1s
 => resolving provenance for metadata file                                                                                                                                     0.0s
[+] up 8/8
 ✔ Image ksiazka-kucharska-api:1.0       Built                                                                                                                                  0.8s
 ✔ Network ksiazka-kucharska_frontend    Created                                                                                                                                0.0s
 ✔ Network ksiazka-kucharska_backend     Created                                                                                                                                0.0s
 ✔ Volume ksiazka-kucharska_db-data      Created                                                                                                                                0.0s
 ✔ Container ksiazka-kucharska-db-1      Healthy                                                                                                                                5.7s
 ✔ Container ksiazka-kucharska-cache-1   Healthy                                                                                                                                5.6s
 ✔ Container ksiazka-kucharska-backend-1 Healthy                                                                                                                               11.2s
 ✔ Container ksiazka-kucharska-nginx-1   Started                                                                                                                               11.3s
krzysztof@25940 ksiazka-kucharska % sleep 15
krzysztof@25940 ksiazka-kucharska % docker compose ps
NAME                          IMAGE                       COMMAND                  SERVICE   CREATED          STATUS                    PORTS
ksiazka-kucharska-backend-1   ksiazka-kucharska-api:1.0   "docker-entrypoint.s…"   backend   28 seconds ago   Up 22 seconds (healthy)   3000/tcp
ksiazka-kucharska-cache-1     redis:7-alpine              "docker-entrypoint.s…"   cache     28 seconds ago   Up 28 seconds (healthy)   6379/tcp
ksiazka-kucharska-db-1        postgres:16-alpine          "docker-entrypoint.s…"   db        28 seconds ago   Up 28 seconds (healthy)   5432/tcp
ksiazka-kucharska-nginx-1     nginx:1.27-alpine           "/docker-entrypoint.…"   nginx     28 seconds ago   Up 17 seconds (healthy)   0.0.0.0:8089->80/tcp, [::]:8089->80/tcp
krzysztof@25940 ksiazka-kucharska % curl http://localhost:8089
<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Książka kucharska</title>
  <style>
    body { font-family: -apple-system, Arial, sans-serif; max-width: 860px; margin: 0 auto; padding: 20px; background: #fbf8f3; color: #2b2b2b; }
    h1 { color: #8a4b1f; margin-bottom: 4px; }
    .sub { color: #777; margin-top: 0; }
    .card { background: #fff; border: 1px solid #e6dccf; border-radius: 8px; padding: 14px 18px; margin: 12px 0; }
    form { display: grid; gap: 8px; }
    input, textarea { padding: 8px; border: 1px solid #ccc; border-radius: 4px; font: inherit; }
    button { background: #8a4b1f; color: #fff; border: 0; border-radius: 4px; padding: 9px 16px; cursor: pointer; font: inherit; }
    .row { display: flex; gap: 8px; }
    .row input { flex: 1; }
    .tag { display: inline-block; background: #f1e4d3; border-radius: 10px; padding: 2px 9px; margin: 2px; font-size: 0.85em; }
    .meta { color: #888; font-size: 0.85em; }
  </style>
</head>
<body>
  <h1>Książka kucharska</h1>
  <p class="sub">Przepisy zapisywane w PostgreSQL, lista podawana z cache Redis.</p>

  <div class="card">
    <h3>Szukaj po składniku</h3>
    <div class="row">
      <input id="ingredient" placeholder="np. jajka">
      <button id="searchBtn">Szukaj</button>
      <button id="allBtn">Wszystkie</button>
    </div>
  </div>

  <div class="card">
    <h3>Nowy przepis</h3>
    <form id="recipeForm">
      <input id="title" placeholder="Nazwa przepisu" required>
      <input id="ingredients" placeholder="Składniki, oddzielone przecinkami" required>
      <textarea id="instructions" rows="3" placeholder="Sposób przygotowania" required></textarea>
      <button type="submit">Dodaj przepis</button>
    </form>
  </div>

  <p class="meta" id="info"></p>
  <div id="recipes"></div>

  <p class="meta">Laboratorium 9 - Krzysztof Stasiak (25940)</p>

  <script>
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    function render(data, label) {
      document.getElementById('info').textContent = `${label}: ${data.count} | źródło: ${data.source}`;
      document.getElementById('recipes').innerHTML = data.recipes.map((r) => `
        <div class="card">
          <h3>${esc(r.title)}</h3>
          <div>${r.ingredients.map((i) => `<span class="tag">${esc(i)}</span>`).join('')}</div>
          <p>${esc(r.instructions)}</p>
          <div class="meta">#${r.id} | dodano ${esc(r.created_at.slice(0, 16))}</div>
        </div>`).join('');
    }

    async function loadAll() {
      const res = await fetch('/api/recipes');
      render(await res.json(), 'Przepisy');
    }

    async function search() {
      const q = document.getElementById('ingredient').value.trim();
      if (!q) return loadAll();
      const res = await fetch('/api/recipes/search?ingredient=' + encodeURIComponent(q));
      render(await res.json(), `Wyniki dla "${q}"`);
    }

    document.getElementById('searchBtn').onclick = search;
    document.getElementById('allBtn').onclick = () => { document.getElementById('ingredient').value = ''; loadAll(); };
    document.getElementById('recipeForm').onsubmit = async (e) => {
      e.preventDefault();
      const body = {
        title: document.getElementById('title').value,
        ingredients: document.getElementById('ingredients').value,
        instructions: document.getElementById('instructions').value,
      };
      const res = await fetch('/api/recipes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!res.ok) { alert((await res.json()).errors.join('\n')); return; }
      e.target.reset();
      loadAll();
    };
    loadAll();
  </script>
</body>
</html>
krzysztof@25940 ksiazka-kucharska % curl http://localhost:8089/api/recipes; echo
{"source":"database","count":3,"recipes":[{"id":3,"title":"Zupa pomidorowa","ingredients":["bulion","przecier pomidorowy","śmietana","ryż"],"instructions":"Zagotować bulion z przecierem, zahartować śmietanę i podawać z ugotowanym ryżem.","created_at":"2026-12-04 19:23:47.79916"},{"id":2,"title":"Jajecznica ze szczypiorkiem","ingredients":["jajka","masło","szczypiorek","sól"],"instructions":"Roztopić masło, wbić jajka, mieszać na małym ogniu do ścięcia i posypać szczypiorkiem.","created_at":"2026-12-04 19:23:47.79916"},{"id":1,"title":"Naleśniki","ingredients":["mąka","mleko","jajka","sól"],"instructions":"Zmiksować składniki na gładkie ciasto, odstawić na 15 minut i smażyć cienkie placki na rozgrzanej patelni.","created_at":"2026-12-04 19:23:47.79916"}]}
krzysztof@25940 ksiazka-kucharska % curl -X POST http://localhost:8089/api/recipes -H "Content-Type: application/json" -d '{"title":"Placki ziemniaczane","ingredients":["ziemniaki","jajka","cebula","mąka"],"instructions":"Zetrzeć ziemniaki i cebulę, wymieszać z jajkiem i mąką, smażyć na rozgrzanym oleju."}'; echo
{"id":4,"message":"Przepis dodany"}
krzysztof@25940 ksiazka-kucharska % curl -s http://localhost:8089/api/recipes; echo
{"source":"database","count":4,"recipes":[{"id":4,"title":"Placki ziemniaczane","ingredients":["ziemniaki","jajka","cebula","mąka"],"instructions":"Zetrzeć ziemniaki i cebulę, wymieszać z jajkiem i mąką, smażyć na rozgrzanym oleju.","created_at":"2026-12-04 19:24:33.973729"},{"id":3,"title":"Zupa pomidorowa","ingredients":["bulion","przecier pomidorowy","śmietana","ryż"],"instructions":"Zagotować bulion z przecierem, zahartować śmietanę i podawać z ugotowanym ryżem.","created_at":"2026-12-04 19:23:47.79916"},{"id":2,"title":"Jajecznica ze szczypiorkiem","ingredients":["jajka","masło","szczypiorek","sól"],"instructions":"Roztopić masło, wbić jajka, mieszać na małym ogniu do ścięcia i posypać szczypiorkiem.","created_at":"2026-12-04 19:23:47.79916"},{"id":1,"title":"Naleśniki","ingredients":["mąka","mleko","jajka","sól"],"instructions":"Zmiksować składniki na gładkie ciasto, odstawić na 15 minut i smażyć cienkie placki na rozgrzanej patelni.","created_at":"2026-12-04 19:23:47.79916"}]}
krzysztof@25940 ksiazka-kucharska % curl -s http://localhost:8089/api/recipes; echo
{"source":"cache","count":4,"recipes":[{"id":4,"title":"Placki ziemniaczane","ingredients":["ziemniaki","jajka","cebula","mąka"],"instructions":"Zetrzeć ziemniaki i cebulę, wymieszać z jajkiem i mąką, smażyć na rozgrzanym oleju.","created_at":"2026-12-04 19:24:33.973729"},{"id":3,"title":"Zupa pomidorowa","ingredients":["bulion","przecier pomidorowy","śmietana","ryż"],"instructions":"Zagotować bulion z przecierem, zahartować śmietanę i podawać z ugotowanym ryżem.","created_at":"2026-12-04 19:23:47.79916"},{"id":2,"title":"Jajecznica ze szczypiorkiem","ingredients":["jajka","masło","szczypiorek","sól"],"instructions":"Roztopić masło, wbić jajka, mieszać na małym ogniu do ścięcia i posypać szczypiorkiem.","created_at":"2026-12-04 19:23:47.79916"},{"id":1,"title":"Naleśniki","ingredients":["mąka","mleko","jajka","sól"],"instructions":"Zmiksować składniki na gładkie ciasto, odstawić na 15 minut i smażyć cienkie placki na rozgrzanej patelni.","created_at":"2026-12-04 19:23:47.79916"}]}
krzysztof@25940 ksiazka-kucharska % docker compose exec cache redis-cli keys '*'
1) "recipes:all"
krzysztof@25940 ksiazka-kucharska % docker compose exec cache redis-cli ttl recipes:all
(integer) 55
krzysztof@25940 ksiazka-kucharska % docker compose logs backend
backend-1  | API książki kucharskiej nasłuchuje na porcie 3000
krzysztof@25940 ksiazka-kucharska % docker compose logs db
db-1  | The files belonging to this database system will be owned by user "postgres".
db-1  | This user must also own the server process.
db-1  |
db-1  | The database cluster will be initialized with locale "en_US.utf8".
db-1  | The default database encoding has accordingly been set to "UTF8".
db-1  | The default text search configuration will be set to "english".
db-1  |
db-1  | Data page checksums are disabled.
db-1  |
db-1  | fixing permissions on existing directory /var/lib/postgresql/data ... ok
db-1  | creating subdirectories ... ok
db-1  | selecting dynamic shared memory implementation ... posix
db-1  | selecting default max_connections ... 100
db-1  | selecting default shared_buffers ... 128MB
db-1  | selecting default time zone ... UTC
db-1  | creating configuration files ... ok
db-1  | running bootstrap script ... ok
db-1  | sh: locale: not found
db-1  | 2026-12-04 19:23:47.511 UTC [34] WARNING:  no usable system locales were found
db-1  | performing post-bootstrap initialization ... ok
db-1  | syncing data to disk ... ok
db-1  |
db-1  |
db-1  | Success. You can now start the database server using:
db-1  |
db-1  |     pg_ctl -D /var/lib/postgresql/data -l logfile start
db-1  |
db-1  | initdb: warning: enabling "trust" authentication for local connections
db-1  | initdb: hint: You can change this by editing pg_hba.conf or using the option -A, or --auth-local and --auth-host, the next time you run initdb.
db-1  | waiting for server to start....2026-12-04 19:23:47.667 UTC [40] LOG:  starting PostgreSQL 16.16 on aarch64-unknown-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit
db-1  | 2026-12-04 19:23:47.667 UTC [40] LOG:  listening on Unix socket "/run/postgresql/.s.PGSQL.5432"
db-1  | 2026-12-04 19:23:47.668 UTC [43] LOG:  database system was shut down at 2026-12-04 19:23:47 UTC
db-1  | 2026-12-04 19:23:47.670 UTC [40] LOG:  database system is ready to accept connections
db-1  |  done
db-1  | server started
db-1  | CREATE DATABASE
db-1  |
db-1  |
db-1  | /usr/local/bin/docker-entrypoint.sh: running /docker-entrypoint-initdb.d/init.sql
db-1  | CREATE TABLE
db-1  | CREATE INDEX
db-1  | INSERT 0 3
db-1  |
db-1  |
db-1  | waiting for server to shut down....2026-12-04 19:23:47.799 UTC [40] LOG:  received fast shutdown request
db-1  | 2026-12-04 19:23:47.800 UTC [40] LOG:  aborting any active transactions
db-1  | 2026-12-04 19:23:47.801 UTC [40] LOG:  background worker "logical replication launcher" (PID 46) exited with exit code 1
db-1  | 2026-12-04 19:23:47.801 UTC [41] LOG:  shutting down
db-1  | 2026-12-04 19:23:47.801 UTC [41] LOG:  checkpoint starting: shutdown immediate
db-1  | 2026-12-04 19:23:47.813 UTC [41] LOG:  checkpoint complete: wrote 948 buffers (5.8%); 0 WAL file(s) added, 0 removed, 0 recycled; write=0.005 s, sync=0.008 s, total=0.013 s; sync files=307, longest=0.003 s, average=0.001 s; distance=4381 kB, estimate=4381 kB; lsn=0/19502F0, redo lsn=0/19502F0
db-1  | 2026-12-04 19:23:47.815 UTC [40] LOG:  database system is shut down
db-1  |  done
db-1  | server stopped
db-1  |
db-1  | PostgreSQL init process complete; ready for start up.
db-1  |
db-1  | 2026-12-04 19:23:47.912 UTC [1] LOG:  starting PostgreSQL 16.16 on aarch64-unknown-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit
db-1  | 2026-12-04 19:23:47.912 UTC [1] LOG:  listening on IPv4 address "0.0.0.0", port 5432
db-1  | 2026-12-04 19:23:47.912 UTC [1] LOG:  listening on IPv6 address "::", port 5432
db-1  | 2026-12-04 19:23:47.914 UTC [1] LOG:  listening on Unix socket "/run/postgresql/.s.PGSQL.5432"
db-1  | 2026-12-04 19:23:47.915 UTC [58] LOG:  database system was shut down at 2026-12-04 19:23:47 UTC
db-1  | 2026-12-04 19:23:47.917 UTC [1] LOG:  database system is ready to accept connections
```

**Screenshot 2 - aplikacja w przeglądarce:**

![Aplikacja działająca w przeglądarce](images/screenshot-02.png)

**Screenshot 3 - `docker compose ps`, wszystkie usługi healthy:**

![docker compose ps - wszystkie usługi healthy](images/screenshot-03.png)

**Screenshot 4 - API zwracające dane z cache:**

![API zwracające dane z cache](images/screenshot-04.png)

---

##### Ćwiczenie 3.1 - Restart usługi

**Opis:** Po zatrzymaniu backendu Nginx zwraca `502 Bad Gateway`. Po `docker compose start backend` i 5 s API znowu odpowiada (tu z cache, bo klucz jeszcze nie wygasł). Dzięki `resolver` i zmiennej w `proxy_pass` Nginx nie musiał być restartowany.

**Użyte polecenia:**

```bash
docker compose stop backend
curl http://localhost:8089/api/recipes
docker compose start backend
sleep 5
curl http://localhost:8089/api/recipes; echo
```

**Wynik działania:**

```
krzysztof@25940 ksiazka-kucharska % docker compose stop backend
[+] stop 1/1
 ✔ Container ksiazka-kucharska-backend-1 Stopped                                                                                                                                0.1s
krzysztof@25940 ksiazka-kucharska % curl http://localhost:8089/api/recipes
<html>
<head><title>502 Bad Gateway</title></head>
<body>
<center><h1>502 Bad Gateway</h1></center>
<hr><center>nginx/1.27.5</center>
</body>
</html>
krzysztof@25940 ksiazka-kucharska % docker compose start backend
[+] start 3/3
 ✔ Container ksiazka-kucharska-cache-1   Healthy                                                                                                                                0.0s
 ✔ Container ksiazka-kucharska-db-1      Healthy                                                                                                                                0.0s
 ✔ Container ksiazka-kucharska-backend-1 Started                                                                                                                                0.1s
krzysztof@25940 ksiazka-kucharska % sleep 5
krzysztof@25940 ksiazka-kucharska % curl http://localhost:8089/api/recipes; echo
{"source":"cache","count":4,"recipes":[{"id":4,"title":"Placki ziemniaczane","ingredients":["ziemniaki","jajka","cebula","mąka"],"instructions":"Zetrzeć ziemniaki i cebulę, wymieszać z jajkiem i mąką, smażyć na rozgrzanym oleju.","created_at":"2026-12-04 19:24:33.973729"},{"id":3,"title":"Zupa pomidorowa","ingredients":["bulion","przecier pomidorowy","śmietana","ryż"],"instructions":"Zagotować bulion z przecierem, zahartować śmietanę i podawać z ugotowanym ryżem.","created_at":"2026-12-04 19:23:47.79916"},{"id":2,"title":"Jajecznica ze szczypiorkiem","ingredients":["jajka","masło","szczypiorek","sól"],"instructions":"Roztopić masło, wbić jajka, mieszać na małym ogniu do ścięcia i posypać szczypiorkiem.","created_at":"2026-12-04 19:23:47.79916"},{"id":1,"title":"Naleśniki","ingredients":["mąka","mleko","jajka","sól"],"instructions":"Zmiksować składniki na gładkie ciasto, odstawić na 15 minut i smażyć cienkie placki na rozgrzanej patelni.","created_at":"2026-12-04 19:23:47.79916"}]}
```

---

##### Ćwiczenie 3.2 - Trwałość danych

**Opis:** Dodano przepis „Test trwałości”, usunięto kontenery i sieci poleceniem `docker compose down` **bez** `-v`, a następnie uruchomiono stos ponownie. Wolumen `ksiazka-kucharska_db-data` został, a lista zawiera 5 przepisów, w tym dodany przed restartem (odczyt z bazy, bo Redis startuje pusty). Dodatkowo sprawdzono zawartość tabeli bezpośrednio w `psql`. Wyszukiwanie z polskimi znakami w surowym adresie zwróciło pustą odpowiedź (HTTP 400) - opis w zadaniu 1 i sekcji 5.

**Użyte polecenia:**

```bash
curl -X POST http://localhost:8089/api/recipes -H "Content-Type: application/json" -d '{"title":"Test trwałości","ingredients":["cierpliwość"],"instructions":"Ten przepis powinien przetrwać restart."}'; echo
docker compose down
docker volume ls --filter name=ksiazka-kucharska
docker compose up -d --build
sleep 5
curl http://localhost:8089/api/recipes; echo
curl -s "http://localhost:8089/api/recipes/search?ingredient=cierpliwość"; echo
docker compose exec db psql -U kucharz -d przepisy -c "SELECT id, title, created_at FROM recipes ORDER BY id;"
```

**Wynik działania:**

```text
krzysztof@25940 ksiazka-kucharska % curl -X POST http://localhost:8089/api/recipes -H "Content-Type: application/json" -d '{"title":"Test trwałości","ingredients":["cierpliwość"],"instructions":"Ten przepis powinien przetrwać restart."}'; echo
{"id":5,"message":"Przepis dodany"}
krzysztof@25940 ksiazka-kucharska % docker compose down
[+] down 6/6
 ✔ Container ksiazka-kucharska-nginx-1   Removed                                                                                                                                0.1s
 ✔ Container ksiazka-kucharska-backend-1 Removed                                                                                                                                0.1s
 ✔ Container ksiazka-kucharska-db-1      Removed                                                                                                                                0.1s
 ✔ Container ksiazka-kucharska-cache-1   Removed                                                                                                                                0.1s
 ✔ Network ksiazka-kucharska_frontend    Removed                                                                                                                                0.1s
 ✔ Network ksiazka-kucharska_backend     Removed                                                                                                                                0.1s
krzysztof@25940 ksiazka-kucharska % docker volume ls --filter name=ksiazka-kucharska
DRIVER    VOLUME NAME
local     ksiazka-kucharska_db-data
krzysztof@25940 ksiazka-kucharska % docker compose up -d --build
[+] Building 0.7s (12/12) FINISHED
 => [internal] load local bake definitions                                                                                                                                     0.0s
 => => reading from stdin 586B                                                                                                                                                 0.0s
 => [internal] load build definition from Dockerfile                                                                                                                           0.0s
 => => transferring dockerfile: 508B                                                                                                                                           0.0s
 => [internal] load metadata for docker.io/library/node:22-alpine                                                                                                              0.5s
 => [internal] load .dockerignore                                                                                                                                              0.0s
 => => transferring context: 102B                                                                                                                                              0.0s
 => [1/5] FROM docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a                                                        0.0s
 => => resolve docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a                                                        0.0s
 => [internal] load build context                                                                                                                                              0.0s
 => => transferring context: 132B                                                                                                                                              0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                                                                  0.0s
 => CACHED [3/5] COPY package.json package-lock.json ./                                                                                                                        0.0s
 => CACHED [4/5] RUN npm ci --omit=dev && npm cache clean --force                                                                                                              0.0s
 => CACHED [5/5] COPY --chown=1000:1000 server.js validate.js ./                                                                                                               0.0s
 => exporting to image                                                                                                                                                         0.0s
 => => exporting layers                                                                                                                                                        0.0s
 => => exporting manifest sha256:acc547129558343695589f8c90c4c5db10d8165561b6810c5e5e470eedc75e58                                                                              0.0s
 => => exporting config sha256:d30cea4bc34e1d53217ae5c50af981ada65c995c87e58a6084f4a65d2cbb3ed7                                                                                0.0s
 => => exporting attestation manifest sha256:122583443294d107fba8c36d02b81171e571d52b08dd3e389132e8ee5d7a3a48                                                                  0.0s
 => => exporting manifest list sha256:210a9b719a4e8fe3f158dbb9cfc0f91a2e8dbbd99d2f09dafee9a60a164e47cd                                                                         0.0s
 => => naming to docker.io/library/ksiazka-kucharska-api:1.0                                                                                                                   0.0s
 => => unpacking to docker.io/library/ksiazka-kucharska-api:1.0                                                                                                                0.0s
 => resolving provenance for metadata file                                                                                                                                     0.0s
[+] up 7/7
 ✔ Image ksiazka-kucharska-api:1.0       Built                                                                                                                                  0.7s
 ✔ Network ksiazka-kucharska_backend     Created                                                                                                                                0.0s
 ✔ Network ksiazka-kucharska_frontend    Created                                                                                                                                0.0s
 ✔ Container ksiazka-kucharska-cache-1   Healthy                                                                                                                                5.6s
 ✔ Container ksiazka-kucharska-db-1      Healthy                                                                                                                                5.6s
 ✔ Container ksiazka-kucharska-backend-1 Healthy                                                                                                                               11.2s
 ✔ Container ksiazka-kucharska-nginx-1   Started                                                                                                                               11.3s
krzysztof@25940 ksiazka-kucharska % sleep 5
krzysztof@25940 ksiazka-kucharska % curl http://localhost:8089/api/recipes; echo
{"source":"database","count":5,"recipes":[{"id":5,"title":"Test trwałości","ingredients":["cierpliwość"],"instructions":"Ten przepis powinien przetrwać restart.","created_at":"2026-12-04 19:25:29.855629"},{"id":4,"title":"Placki ziemniaczane","ingredients":["ziemniaki","jajka","cebula","mąka"],"instructions":"Zetrzeć ziemniaki i cebulę, wymieszać z jajkiem i mąką, smażyć na rozgrzanym oleju.","created_at":"2026-12-04 19:24:33.973729"},{"id":3,"title":"Zupa pomidorowa","ingredients":["bulion","przecier pomidorowy","śmietana","ryż"],"instructions":"Zagotować bulion z przecierem, zahartować śmietanę i podawać z ugotowanym ryżem.","created_at":"2026-12-04 19:23:47.79916"},{"id":2,"title":"Jajecznica ze szczypiorkiem","ingredients":["jajka","masło","szczypiorek","sól"],"instructions":"Roztopić masło, wbić jajka, mieszać na małym ogniu do ścięcia i posypać szczypiorkiem.","created_at":"2026-12-04 19:23:47.79916"},{"id":1,"title":"Naleśniki","ingredients":["mąka","mleko","jajka","sól"],"instructions":"Zmiksować składniki na gładkie ciasto, odstawić na 15 minut i smażyć cienkie placki na rozgrzanej patelni.","created_at":"2026-12-04 19:23:47.79916"}]}
krzysztof@25940 ksiazka-kucharska % curl -s "http://localhost:8089/api/recipes/search?ingredient=cierpliwość"; echo

krzysztof@25940 ksiazka-kucharska % docker compose exec db psql -U kucharz -d przepisy -c "SELECT id, title, created_at FROM recipes ORDER BY id;"
 id |            title            |         created_at
----+-----------------------------+----------------------------
  1 | Naleśniki                   | 2026-12-04 19:23:47.79916
  2 | Jajecznica ze szczypiorkiem | 2026-12-04 19:23:47.79916
  3 | Zupa pomidorowa             | 2026-12-04 19:23:47.79916
  4 | Placki ziemniaczane         | 2026-12-04 19:24:33.973729
  5 | Test trwałości              | 2026-12-04 19:25:29.855629
(5 rows)
```

**Screenshot:**

![Dane zachowane po restarcie](images/screenshot-05.png)

---

##### Ćwiczenie 3.3 - Tryb debug z Adminer

**Opis:** Uruchomienie profilu `debug` dołącza Adminera (pozostałe usługi działają dalej). Adminer jest w sieci `backend` (dostęp do bazy) i w zwykłej sieci `admin`, przez którą publikowany jest port 8080. Logowanie: system PostgreSQL, serwer `db`, użytkownik `kucharz`, hasło z `.env`, baza `przepisy`. Na zrzucie tabela `recipes` z pięcioma przepisami.

**Użyte polecenia:**

```bash
docker compose --profile debug up -d
docker compose --profile debug ps
```

**Wynik działania:**

```
krzysztof@25940 ksiazka-kucharska % docker compose --profile debug up -d
[+] up 6/6
 ✔ Container ksiazka-kucharska-cache-1   Healthy                                                                                                                                0.0s
 ✔ Container ksiazka-kucharska-nginx-1   Running                                                                                                                                0.0s
 ✔ Container ksiazka-kucharska-backend-1 Healthy                                                                                                                                0.0s
 ✔ Container ksiazka-kucharska-db-1      Healthy                                                                                                                                0.0s
 ✔ Network ksiazka-kucharska_admin       Created                                                                                                                                0.0s
 ✔ Container ksiazka-kucharska-adminer-1 Started                                                                                                                                0.1s
krzysztof@25940 ksiazka-kucharska % docker compose --profile debug ps
NAME                          IMAGE                       COMMAND                  SERVICE   CREATED              STATUS                        PORTS
ksiazka-kucharska-adminer-1   adminer:4.8.1               "entrypoint.sh php -…"   adminer   2 seconds ago        Up 1 second                   0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp
ksiazka-kucharska-backend-1   ksiazka-kucharska-api:1.0   "docker-entrypoint.s…"   backend   About a minute ago   Up About a minute (healthy)   3000/tcp
ksiazka-kucharska-cache-1     redis:7-alpine              "docker-entrypoint.s…"   cache     About a minute ago   Up About a minute (healthy)   6379/tcp
ksiazka-kucharska-db-1        postgres:16-alpine          "docker-entrypoint.s…"   db        About a minute ago   Up About a minute (healthy)   5432/tcp
ksiazka-kucharska-nginx-1     nginx:1.27-alpine           "/docker-entrypoint.…"   nginx     About a minute ago   Up About a minute (healthy)   0.0.0.0:8089->80/tcp, [::]:8089->80/tcp
```


**Screenshot:**

![Adminer z danymi z bazy](images/screenshot-06.png)

---

##### Ćwiczenie 4.1 - README projektu

**Opis:** [README projektu](pliki/ksiazka-kucharska/README.md) zawiera wszystkie wymagane punkty: opis projektu, diagram architektury w Mermaid (z tabelą usług, sieci i portów), wymagania, instrukcję uruchomienia (w tym profile i testy), tabelę endpointów i tabelę zmiennych środowiskowych.

**Użyte polecenia:**

```bash
cat README.md
head -n 46 README.md
```

**Wynik działania:**

````text
krzysztof@25940 ksiazka-kucharska % cat README.md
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
krzysztof@25940 ksiazka-kucharska % head -n 46 README.md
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
````

**Screenshot:**

![README projektu](images/screenshot-07.png)

---

#### Zadania do samodzielnego wykonania

##### Zadanie 1 - Rozbudowa projektu: wyszukiwanie po składniku

**Opis:** Nowa funkcja to endpoint `GET /api/recipes/search?ingredient=...` i wyszukiwarka na stronie. Zapytanie SQL szuka składnika w tablicy `ingredients` (`unnest` + `ILIKE`, więc „jajka” znajduje też dłuższe nazwy), a wynik jest cache'owany osobno dla każdego składnika (`recipes:search:<składnik>`). Dodanie lub usunięcie przepisu kasuje wszystkie klucze `recipes:*`. Brak parametru daje HTTP 400 z komunikatem. Składnik z polskimi znakami trzeba przesłać zakodowany (`--data-urlencode`, w przeglądarce `encodeURIComponent`) - surowe znaki w adresie są odrzucane z kodem 400.

**Użyte polecenia:**

```bash
grep -n "search" backend/server.js
curl -s "http://localhost:8089/api/recipes/search?ingredient=jajka"; echo
curl -s "http://localhost:8089/api/recipes/search?ingredient=jajka" | jq -c '{source, ingredient, count, tytuly: [.recipes[].title]}'
curl -s -G http://localhost:8089/api/recipes/search --data-urlencode "ingredient=mąka" | jq -c '{source, ingredient, count, tytuly: [.recipes[].title]}'
curl -s -G http://localhost:8089/api/recipes/search --data-urlencode "ingredient=czekolada" | jq -c '{source, ingredient, count}'
curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8089/api/recipes/search?ingredient=mąka"
curl -s http://localhost:8089/api/recipes/search; echo
docker compose exec cache redis-cli keys '*'
```

**Wynik działania:**

```
krzysztof@25940 ksiazka-kucharska % grep -n "search" backend/server.js
63:app.get('/api/recipes/search', async (req, res, next) => {
67:    const { source, data } = await cached(`recipes:search:${ingredient}`, async () =>
krzysztof@25940 ksiazka-kucharska % curl -s "http://localhost:8089/api/recipes/search?ingredient=jajka"; echo
{"source":"database","ingredient":"jajka","count":3,"recipes":[{"id":2,"title":"Jajecznica ze szczypiorkiem","ingredients":["jajka","masło","szczypiorek","sól"],"instructions":"Roztopić masło, wbić jajka, mieszać na małym ogniu do ścięcia i posypać szczypiorkiem.","created_at":"2026-12-04 19:23:47.79916"},{"id":1,"title":"Naleśniki","ingredients":["mąka","mleko","jajka","sól"],"instructions":"Zmiksować składniki na gładkie ciasto, odstawić na 15 minut i smażyć cienkie placki na rozgrzanej patelni.","created_at":"2026-12-04 19:23:47.79916"},{"id":4,"title":"Placki ziemniaczane","ingredients":["ziemniaki","jajka","cebula","mąka"],"instructions":"Zetrzeć ziemniaki i cebulę, wymieszać z jajkiem i mąką, smażyć na rozgrzanym oleju.","created_at":"2026-12-04 19:24:33.973729"}]}
krzysztof@25940 ksiazka-kucharska % curl -s "http://localhost:8089/api/recipes/search?ingredient=jajka" | jq -c '{source, ingredient, count, tytuly: [.recipes[].title]}'
{"source":"cache","ingredient":"jajka","count":3,"tytuly":["Jajecznica ze szczypiorkiem","Naleśniki","Placki ziemniaczane"]}
krzysztof@25940 ksiazka-kucharska % curl -s -G http://localhost:8089/api/recipes/search --data-urlencode "ingredient=mąka" | jq -c '{source, ingredient, count, tytuly: [.recipes[].title]}'
{"source":"database","ingredient":"mąka","count":2,"tytuly":["Naleśniki","Placki ziemniaczane"]}
krzysztof@25940 ksiazka-kucharska % curl -s -G http://localhost:8089/api/recipes/search --data-urlencode "ingredient=czekolada" | jq -c '{source, ingredient, count}'
{"source":"database","ingredient":"czekolada","count":0}
krzysztof@25940 ksiazka-kucharska % curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8089/api/recipes/search?ingredient=mąka"
400
krzysztof@25940 ksiazka-kucharska % curl -s http://localhost:8089/api/recipes/search; echo
{"error":"podaj parametr ?ingredient="}
krzysztof@25940 ksiazka-kucharska % docker compose exec cache redis-cli keys '*'
1) "recipes:search:m\xc4\x85ka"
2) "recipes:search:jajka"
3) "recipes:search:czekolada"
```


**Screenshot:**

![Wyszukiwanie przepisów po składniku](images/zadanie-1.png)

---

##### Zadanie 2 - Monitoring (profil `monitoring`)

**Opis:** Prometheus i Grafana zostały dodane jako profil `monitoring`. Backend udostępnia metryki w formacie Prometheus: liczbę żądań wg metody, trasy i statusu, trafienia i chybienia cache oraz liczbę przepisów w bazie. Prometheus (sieci `backend` i `monitoring`) pobiera je co 5 s z `backend:3000/metrics`, a Nginx z zewnątrz zwraca dla `/metrics` 404. Grafana ma źródło danych i dashboard dodane przez provisioning (pliki w `monitoring/grafana/`), więc nic nie trzeba klikać; hasło administratora pochodzi z `.env`, a dashboard jest dostępny w trybie tylko do odczytu bez logowania. Ruch testowy wygenerowano pętlą `curl` (drugi przebieg, 90 iteracji, dodatkowo dodawał co 15 iterację przepis testowy).

**Użyte polecenia:**

```bash
cat monitoring/prometheus.yml
docker compose --profile monitoring up -d
docker compose --profile monitoring ps
for i in $(seq 1 30); do curl -s -o /dev/null http://localhost:8089/api/recipes; curl -s -o /dev/null -G http://localhost:8089/api/recipes/search --data-urlencode "ingredient=jajka"; sleep 1; done
docker compose exec backend wget -qO- http://127.0.0.1:3000/metrics
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8089/metrics
curl -s http://localhost:9090/api/v1/targets | jq -c '.data.activeTargets[] | {job: .labels.job, scrapeUrl, health}'
curl -s "http://localhost:9090/api/v1/query?query=przepisy_cache_hits_total" | jq -c '.data.result[] | {metric: .metric.__name__, value: .value[1]}'
curl -s http://localhost:3000/api/health | jq -c .
for i in $(seq 1 90); do curl -s -o /dev/null http://localhost:8089/api/recipes; curl -s -o /dev/null -G http://localhost:8089/api/recipes/search --data-urlencode "ingredient=jajka"; [ $((i % 15)) -eq 0 ] && curl -s -o /dev/null -X POST http://localhost:8089/api/recipes -H "Content-Type: application/json" -d "{\"title\":\"Przepis testowy $i\",\"ingredients\":[\"jajka\",\"sól\"],\"instructions\":\"Ruch testowy dla Grafany.\"}"; sleep 1; done; echo "koniec ruchu testowego"
```

**Wynik działania:**

```
krzysztof@25940 ksiazka-kucharska % cat monitoring/prometheus.yml
global:
  scrape_interval: 5s

scrape_configs:
  - job_name: ksiazka-kucharska-api
    metrics_path: /metrics
    static_configs:
      - targets: ["backend:3000"]
krzysztof@25940 ksiazka-kucharska % docker compose --profile monitoring up -d
[+] up 9/9
 ✔ Container ksiazka-kucharska-db-1         Healthy                                                                                                                             0.0s
 ✔ Container ksiazka-kucharska-cache-1      Healthy                                                                                                                             0.0s
 ✔ Container ksiazka-kucharska-nginx-1      Running                                                                                                                             0.0s
 ✔ Container ksiazka-kucharska-backend-1    Healthy                                                                                                                             0.0s
 ✔ Network ksiazka-kucharska_monitoring     Created                                                                                                                             0.0s
 ✔ Volume ksiazka-kucharska_prometheus-data Created                                                                                                                             0.0s
 ✔ Volume ksiazka-kucharska_grafana-data    Created                                                                                                                             0.0s
 ✔ Container ksiazka-kucharska-prometheus-1 Started                                                                                                                             0.1s
 ✔ Container ksiazka-kucharska-grafana-1    Started                                                                                                                             0.1s
krzysztof@25940 ksiazka-kucharska % docker compose --profile monitoring ps
NAME                             IMAGE                       COMMAND                  SERVICE      CREATED              STATUS                   PORTS
ksiazka-kucharska-adminer-1      adminer:4.8.1               "entrypoint.sh php -…"   adminer      About a minute ago   Up About a minute        0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp
ksiazka-kucharska-backend-1      ksiazka-kucharska-api:1.0   "docker-entrypoint.s…"   backend      3 minutes ago        Up 3 minutes (healthy)   3000/tcp
ksiazka-kucharska-cache-1        redis:7-alpine              "docker-entrypoint.s…"   cache        3 minutes ago        Up 3 minutes (healthy)   6379/tcp
ksiazka-kucharska-db-1           postgres:16-alpine          "docker-entrypoint.s…"   db           3 minutes ago        Up 3 minutes (healthy)   5432/tcp
ksiazka-kucharska-grafana-1      grafana/grafana:11.4.0      "/run.sh"                grafana      1 second ago         Up 1 second              0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp
ksiazka-kucharska-nginx-1        nginx:1.27-alpine           "/docker-entrypoint.…"   nginx        3 minutes ago        Up 2 minutes (healthy)   0.0.0.0:8089->80/tcp, [::]:8089->80/tcp
ksiazka-kucharska-prometheus-1   prom/prometheus:v3.1.0      "/bin/prometheus --c…"   prometheus   1 second ago         Up 1 second              0.0.0.0:9090->9090/tcp, [::]:9090->9090/tcp
krzysztof@25940 ksiazka-kucharska % for i in $(seq 1 30); do curl -s -o /dev/null http://localhost:8089/api/recipes; curl -s -o /dev/null -G http://localhost:8089/api/recipes/search --data-urlencode "ingredient=jajka"; sleep 1; done
krzysztof@25940 ksiazka-kucharska % docker compose exec backend wget -qO- http://127.0.0.1:3000/metrics
# HELP przepisy_http_requests_total Liczba obsłużonych żądań HTTP
# TYPE przepisy_http_requests_total counter
przepisy_http_requests_total{method="GET",route="/health",status="200"} 21
przepisy_http_requests_total{method="GET",route="/api/recipes",status="200"} 31
przepisy_http_requests_total{method="GET",route="/api/recipes/search",status="200"} 35
przepisy_http_requests_total{method="GET",route="/api/recipes/search",status="400"} 1
przepisy_http_requests_total{method="GET",route="/metrics",status="200"} 6
# HELP przepisy_cache_hits_total Odpowiedzi z cache Redis
# TYPE przepisy_cache_hits_total counter
przepisy_cache_hits_total 59
# HELP przepisy_cache_misses_total Odpowiedzi z bazy (brak w cache)
# TYPE przepisy_cache_misses_total counter
przepisy_cache_misses_total 7
# HELP przepisy_recipes Liczba przepisów w bazie
# TYPE przepisy_recipes gauge
przepisy_recipes 5
krzysztof@25940 ksiazka-kucharska % curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8089/metrics
404
krzysztof@25940 ksiazka-kucharska % curl -s http://localhost:9090/api/v1/targets | jq -c '.data.activeTargets[] | {job: .labels.job, scrapeUrl, health}'
{"job":"ksiazka-kucharska-api","scrapeUrl":"http://backend:3000/metrics","health":"up"}
krzysztof@25940 ksiazka-kucharska % curl -s "http://localhost:9090/api/v1/query?query=przepisy_cache_hits_total" | jq -c '.data.result[] | {metric: .metric.__name__, value: .value[1]}'
{"metric":"przepisy_cache_hits_total","value":"59"}
krzysztof@25940 ksiazka-kucharska % curl -s http://localhost:3000/api/health | jq -c .
{"database":"ok","version":"11.4.0","commit":"b58701869e1a11b696010a6f28bd96b68a2cf0d0"}
krzysztof@25940 ksiazka-kucharska % for i in $(seq 1 90); do curl -s -o /dev/null http://localhost:8089/api/recipes; curl -s -o /dev/null -G http://localhost:8089/api/recipes/search --data-urlencode "ingredient=jajka"; [ $((i % 15)) -eq 0 ] && curl -s -o /dev/null -X POST http://localhost:8089/api/recipes -H "Content-Type: application/json" -d "{\"title\":\"Przepis testowy $i\",\"ingredients\":[\"jajka\",\"sól\"],\"instructions\":\"Ruch testowy dla Grafany.\"}"; sleep 1; done; echo "koniec ruchu testowego"
koniec ruchu testowego
```


**Screenshot - dashboard Grafany:**

![Dashboard Grafany z metrykami API](images/zadanie-2.png)

**Screenshot - metryki i target w Prometheusie:**

![Metryki backendu i target Prometheusa](images/zadanie-2-metryki.png)

---

##### Zadanie 3 - CI/CD (GitHub Actions)

**Opis:** Workflow trafił do istniejącego repozytorium laboratoriów `krz-sta/containerized-applications-labs` jako [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) w korzeniu repozytorium. Identyczna kopia jest w [`pliki/ksiazka-kucharska/.github/workflows/ci.yml`](pliki/ksiazka-kucharska/.github/workflows/ci.yml). Uruchamia się przy pushu do `main` i przy pull requestach tylko wtedy, gdy zmieni się `lab_9/pliki/ksiazka-kucharska/**` albo sam plik workflow. Ma dwa zadania: `test-api` (katalog roboczy `lab_9/pliki/ksiazka-kucharska/backend`, Node.js 22, `npm ci`, testy jednostkowe `npm test`) oraz `build-and-test` (katalog roboczy `lab_9/pliki/ksiazka-kucharska`, Hadolint, `.env` z przykładu, walidacja compose, `docker compose up -d --build --wait`, test dymny [`tests/smoke-test.sh`](pliki/ksiazka-kucharska/tests/smoke-test.sh), logi przy błędzie i `docker compose down -v` na końcu). Przed commitem te same kroki powtórzono lokalnie na dostosowanych ścieżkach, a składnię sprawdzono narzędziem `actionlint` (bez uwag). Do indeksu dodano wyłącznie workflow w korzeniu i katalog `lab_9/pliki/ksiazka-kucharska/` (bez `.env` i `node_modules`; pozostałe laboratoria, sprawozdanie, zrzuty i logi pozostały poza commitem). Pierwszy commit `76e246c` („Książka kucharska - stos Docker Compose i workflow CI”) wypchnięto na gałąź `main`. Uruchomienie GitHub Actions zakończyło się sukcesem (oba zadania zielone, łącznie 56 s, 05.12.2026 19:43-19:44 CET): [run #1](https://github.com/krz-sta/containerized-applications-labs/actions/runs/47555372480).

**Użyte polecenia:**

```bash
cat .github/workflows/ci.yml
cd backend && npm ci && npm test && cd ..
docker run --rm -i hadolint/hadolint < backend/Dockerfile && echo "hadolint: brak uwag"
docker compose config --quiet && echo "docker-compose.yaml poprawny"
./tests/smoke-test.sh http://localhost:8089
git init -b main
git add .
git status --short
git check-ignore -v .env backend/node_modules
docker run --rm -v "$PWD:/repo" -w /repo rhysd/actionlint:latest && echo "actionlint: brak uwag"
git fetch origin && echo '--- ls-remote ---' && git ls-remote origin
git add -- .github/workflows/ci.yml lab_9/pliki/ksiazka-kucharska/ && git add -f lab_9/pliki/ksiazka-kucharska/.gitignore
git status
git diff --cached --stat && echo '--- names ---' && git diff --cached --name-only && echo '--- secrets check ---' && git diff --cached --name-only | grep -E '(^|/)\.env$|node_modules' || echo 'brak .env i node_modules w indeksie'
git commit -m "Książka kucharska - stos Docker Compose i workflow CI"
git log -1 --oneline && git status -sb
git push -u origin main
curl -sS https://api.github.com/repos/krz-sta/containerized-applications-labs/actions/runs/47555372480 | python3 -c 'import sys,json; d=json.load(sys.stdin); print("url:", d["html_url"]); print("status:", d["status"]); print("conclusion:", d["conclusion"]); print("sha:", d["head_sha"]); print("run:", d["run_number"])'
```

**Wynik działania:**

```text
krzysztof@25940 ksiazka-kucharska % cat .github/workflows/ci.yml
name: CI - książka kucharska

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test-api:
    name: Testy jednostkowe API
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: backend/package-lock.json
      - run: npm ci
      - run: npm test

  build-and-test:
    name: Budowa obrazu i test stosu Compose
    runs-on: ubuntu-latest
    needs: test-api
    steps:
      - uses: actions/checkout@v4

      - name: Hadolint (Dockerfile)
        uses: hadolint/hadolint-action@v3.1.0
        with:
          dockerfile: backend/Dockerfile

      - name: Przygotowanie .env z przykładu
        run: cp .env.example .env

      - name: Walidacja docker-compose.yaml
        run: docker compose config --quiet

      - name: Budowa i uruchomienie stosu
        run: docker compose up -d --build --wait --wait-timeout 120

      - name: Test dymny
        run: ./tests/smoke-test.sh http://localhost:8089

      - name: Logi usług (przy błędzie)
        if: failure()
        run: docker compose logs

      - name: Sprzątanie
        if: always()
        run: docker compose down -v
krzysztof@25940 ksiazka-kucharska % cd backend && npm ci && npm test && cd ..

added 92 packages, and audited 93 packages in 629ms

16 packages are looking for funding
  run `npm fund` for details

4 vulnerabilities (1 moderate, 3 high)

To address all issues, run:
  npm audit fix --force

Run `npm audit` for details.

> ksiazka-kucharska-api@1.0.0 test
> node --test

✔ normalizeIngredient usuwa spacje i zmienia na małe litery (0.298375ms)
✔ parseIngredients przyjmuje tekst rozdzielony przecinkami i usuwa duplikaty (0.516208ms)
✔ parseIngredients przyjmuje tablicę (0.050417ms)
✔ validateRecipe zgłasza brakujące pola (0.049584ms)
✔ validateRecipe akceptuje poprawny przepis (0.037833ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 83.706584
krzysztof@25940 ksiazka-kucharska % docker run --rm -i hadolint/hadolint < backend/Dockerfile && echo "hadolint: brak uwag"
hadolint: brak uwag
krzysztof@25940 ksiazka-kucharska % docker compose config --quiet && echo "docker-compose.yaml poprawny"
docker-compose.yaml poprawny
krzysztof@25940 ksiazka-kucharska % ./tests/smoke-test.sh http://localhost:8089
OK   strona główna
OK   health
OK   lista przepisów
OK   dodanie przepisu
OK   drugi odczyt z cache
OK   wyszukiwanie po składniku
OK   walidacja (HTTP 400)
Wszystkie testy przeszły.
krzysztof@25940 ksiazka-kucharska % git init -b main
Initialized empty Git repository in /Users/krzysztof/docker-lab09/ksiazka-kucharska/.git/
krzysztof@25940 ksiazka-kucharska % git add .
krzysztof@25940 ksiazka-kucharska % git status --short
A  .env.example
A  .github/workflows/ci.yml
A  .gitignore
A  README.md
A  backend/.dockerignore
A  backend/Dockerfile
A  backend/package-lock.json
A  backend/package.json
A  backend/server.js
A  backend/test/validate.test.js
A  backend/validate.js
A  db-init/init.sql
A  docker-compose.yaml
A  docs/architektura.html
A  frontend/index.html
A  monitoring/grafana/dashboards/przepisy.json
A  monitoring/grafana/provisioning/dashboards/dashboards.yml
A  monitoring/grafana/provisioning/datasources/prometheus.yml
A  monitoring/prometheus.yml
A  nginx/default.conf
A  tests/smoke-test.sh
krzysztof@25940 ksiazka-kucharska % git check-ignore -v .env backend/node_modules
.gitignore:1:.env	.env
.gitignore:2:node_modules/	backend/node_modules
krzysztof@25940 ksiazka-kucharska % docker run --rm -v "$PWD:/repo" -w /repo rhysd/actionlint:latest && echo "actionlint: brak uwag"
actionlint: brak uwag
```

**Screenshot (lokalne kroki CI):**

![Lokalne wykonanie kroków CI i actionlint](images/zadanie-3.png)

**Commit, push i wynik na GitHubie**:

```
krzysztof@25940 containerized-applications-labs % git add -- .github/workflows/ci.yml lab_9/pliki/ksiazka-kucharska/ && git add -f lab_9/pliki/ksiazka-kucharska/.gitignore
krzysztof@25940 containerized-applications-labs % git status
On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
	new file:   .github/workflows/ci.yml
	new file:   lab_9/pliki/ksiazka-kucharska/.env.example
	new file:   lab_9/pliki/ksiazka-kucharska/.github/workflows/ci.yml
	new file:   lab_9/pliki/ksiazka-kucharska/.gitignore
...
Untracked files:
  (use "git add <file>..." to include in what will be committed)
	lab_1/
	lab_10/
	lab_2/
...
	lab_9/README.md
	lab_9/images/
	lab_9/pliki/logi/
```

```text
krzysztof@25940 ~ % cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs
krzysztof@25940 containerized-applications-labs % git fetch origin && echo '--- ls-remote ---' && git ls-remote origin
--- ls-remote ---
krzysztof@25940 containerized-applications-labs % git add -- .github/workflows/ci.yml lab_9/pliki/ksiazka-kucharska/ && git add -f lab_9/pliki/ksiazka-kucharska/.gitignore
krzysztof@25940 containerized-applications-labs % git status
On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
	new file:   .github/workflows/ci.yml
	new file:   lab_9/pliki/ksiazka-kucharska/.env.example
	new file:   lab_9/pliki/ksiazka-kucharska/.github/workflows/ci.yml
	new file:   lab_9/pliki/ksiazka-kucharska/.gitignore
	new file:   lab_9/pliki/ksiazka-kucharska/README.md
	new file:   lab_9/pliki/ksiazka-kucharska/backend/.dockerignore
	new file:   lab_9/pliki/ksiazka-kucharska/backend/Dockerfile
	new file:   lab_9/pliki/ksiazka-kucharska/backend/package-lock.json
	new file:   lab_9/pliki/ksiazka-kucharska/backend/package.json
	new file:   lab_9/pliki/ksiazka-kucharska/backend/server.js
	new file:   lab_9/pliki/ksiazka-kucharska/backend/test/validate.test.js
	new file:   lab_9/pliki/ksiazka-kucharska/backend/validate.js
	new file:   lab_9/pliki/ksiazka-kucharska/db-init/init.sql
	new file:   lab_9/pliki/ksiazka-kucharska/docker-compose.yaml
	new file:   lab_9/pliki/ksiazka-kucharska/docs/architektura.html
	new file:   lab_9/pliki/ksiazka-kucharska/frontend/index.html
	new file:   lab_9/pliki/ksiazka-kucharska/monitoring/grafana/dashboards/przepisy.json
	new file:   lab_9/pliki/ksiazka-kucharska/monitoring/grafana/provisioning/dashboards/dashboards.yml
	new file:   lab_9/pliki/ksiazka-kucharska/monitoring/grafana/provisioning/datasources/prometheus.yml
	new file:   lab_9/pliki/ksiazka-kucharska/monitoring/prometheus.yml
	new file:   lab_9/pliki/ksiazka-kucharska/nginx/default.conf
	new file:   lab_9/pliki/ksiazka-kucharska/tests/smoke-test.sh

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	lab_1/
	lab_10/
	lab_2/
	lab_3/
	lab_4/
	lab_5/
	lab_6/
	lab_7/
	lab_8/
	lab_9/README.md
	lab_9/images/
	lab_9/pliki/logi/

krzysztof@25940 containerized-applications-labs % git diff --cached --stat && echo '--- names ---' && git diff --cached --name-only && echo '--- secrets check ---' && git diff --cached --name-only | grep -E '(^|/)\.env$|node_modules' || echo 'brak .env i node_modules w indeksie'
 .github/workflows/ci.yml                                                                 |   64 +++++
 lab_9/pliki/ksiazka-kucharska/.env.example                                               |    9 +
 lab_9/pliki/ksiazka-kucharska/.github/workflows/ci.yml                                   |   64 +++++
 lab_9/pliki/ksiazka-kucharska/.gitignore                                                 |    3 +
 lab_9/pliki/ksiazka-kucharska/README.md                                                  |  101 ++++++++
 lab_9/pliki/ksiazka-kucharska/backend/.dockerignore                                      |    6 +
 lab_9/pliki/ksiazka-kucharska/backend/Dockerfile                                         |   12 +
 lab_9/pliki/ksiazka-kucharska/backend/package-lock.json                                  | 1076 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 lab_9/pliki/ksiazka-kucharska/backend/package.json                                       |   16 ++
 lab_9/pliki/ksiazka-kucharska/backend/server.js                                          |  155 ++++++++++++
 lab_9/pliki/ksiazka-kucharska/backend/test/validate.test.js                              |   26 ++
 lab_9/pliki/ksiazka-kucharska/backend/validate.js                                        |   29 +++
 lab_9/pliki/ksiazka-kucharska/db-init/init.sql                                           |   17 ++
 lab_9/pliki/ksiazka-kucharska/docker-compose.yaml                                        |  138 +++++++++++
 lab_9/pliki/ksiazka-kucharska/docs/architektura.html                                     |   39 +++
 lab_9/pliki/ksiazka-kucharska/frontend/index.html                                        |   92 +++++++
 lab_9/pliki/ksiazka-kucharska/monitoring/grafana/dashboards/przepisy.json                |  249 +++++++++++++++++++
 lab_9/pliki/ksiazka-kucharska/monitoring/grafana/provisioning/dashboards/dashboards.yml  |    7 +
 lab_9/pliki/ksiazka-kucharska/monitoring/grafana/provisioning/datasources/prometheus.yml |    8 +
 lab_9/pliki/ksiazka-kucharska/monitoring/prometheus.yml                                  |    8 +
 lab_9/pliki/ksiazka-kucharska/nginx/default.conf                                         |   32 +++
 lab_9/pliki/ksiazka-kucharska/tests/smoke-test.sh                                        |   24 ++
 22 files changed, 2175 insertions(+)
--- names ---
.github/workflows/ci.yml
lab_9/pliki/ksiazka-kucharska/.env.example
lab_9/pliki/ksiazka-kucharska/.github/workflows/ci.yml
lab_9/pliki/ksiazka-kucharska/.gitignore
lab_9/pliki/ksiazka-kucharska/README.md
lab_9/pliki/ksiazka-kucharska/backend/.dockerignore
lab_9/pliki/ksiazka-kucharska/backend/Dockerfile
lab_9/pliki/ksiazka-kucharska/backend/package-lock.json
lab_9/pliki/ksiazka-kucharska/backend/package.json
lab_9/pliki/ksiazka-kucharska/backend/server.js
lab_9/pliki/ksiazka-kucharska/backend/test/validate.test.js
lab_9/pliki/ksiazka-kucharska/backend/validate.js
lab_9/pliki/ksiazka-kucharska/db-init/init.sql
lab_9/pliki/ksiazka-kucharska/docker-compose.yaml
lab_9/pliki/ksiazka-kucharska/docs/architektura.html
lab_9/pliki/ksiazka-kucharska/frontend/index.html
lab_9/pliki/ksiazka-kucharska/monitoring/grafana/dashboards/przepisy.json
lab_9/pliki/ksiazka-kucharska/monitoring/grafana/provisioning/dashboards/dashboards.yml
lab_9/pliki/ksiazka-kucharska/monitoring/grafana/provisioning/datasources/prometheus.yml
lab_9/pliki/ksiazka-kucharska/monitoring/prometheus.yml
lab_9/pliki/ksiazka-kucharska/nginx/default.conf
lab_9/pliki/ksiazka-kucharska/tests/smoke-test.sh
--- secrets check ---
brak .env i node_modules w indeksie
krzysztof@25940 containerized-applications-labs % git commit -m "Książka kucharska - stos Docker Compose i workflow CI"
[main (root-commit) 76e246c] Książka kucharska - stos Docker Compose i workflow CI
 22 files changed, 2175 insertions(+)
 create mode 100644 .github/workflows/ci.yml
 create mode 100644 lab_9/pliki/ksiazka-kucharska/.env.example
 create mode 100644 lab_9/pliki/ksiazka-kucharska/.github/workflows/ci.yml
 create mode 100644 lab_9/pliki/ksiazka-kucharska/.gitignore
 create mode 100644 lab_9/pliki/ksiazka-kucharska/README.md
 create mode 100644 lab_9/pliki/ksiazka-kucharska/backend/.dockerignore
 create mode 100644 lab_9/pliki/ksiazka-kucharska/backend/Dockerfile
 create mode 100644 lab_9/pliki/ksiazka-kucharska/backend/package-lock.json
 create mode 100644 lab_9/pliki/ksiazka-kucharska/backend/package.json
 create mode 100644 lab_9/pliki/ksiazka-kucharska/backend/server.js
 create mode 100644 lab_9/pliki/ksiazka-kucharska/backend/test/validate.test.js
 create mode 100644 lab_9/pliki/ksiazka-kucharska/backend/validate.js
 create mode 100644 lab_9/pliki/ksiazka-kucharska/db-init/init.sql
 create mode 100644 lab_9/pliki/ksiazka-kucharska/docker-compose.yaml
 create mode 100644 lab_9/pliki/ksiazka-kucharska/docs/architektura.html
 create mode 100644 lab_9/pliki/ksiazka-kucharska/frontend/index.html
 create mode 100644 lab_9/pliki/ksiazka-kucharska/monitoring/grafana/dashboards/przepisy.json
 create mode 100644 lab_9/pliki/ksiazka-kucharska/monitoring/grafana/provisioning/dashboards/dashboards.yml
 create mode 100644 lab_9/pliki/ksiazka-kucharska/monitoring/grafana/provisioning/datasources/prometheus.yml
 create mode 100644 lab_9/pliki/ksiazka-kucharska/monitoring/prometheus.yml
 create mode 100644 lab_9/pliki/ksiazka-kucharska/nginx/default.conf
 create mode 100755 lab_9/pliki/ksiazka-kucharska/tests/smoke-test.sh
krzysztof@25940 containerized-applications-labs % git log -1 --oneline && git status -sb
76e246c (HEAD -> main) Książka kucharska - stos Docker Compose i workflow CI
## main...origin/main [gone]
?? lab_1/
?? lab_10/
?? lab_2/
?? lab_3/
?? lab_4/
?? lab_5/
?? lab_6/
?? lab_7/
?? lab_8/
?? lab_9/README.md
?? lab_9/images/
?? lab_9/pliki/logi/
krzysztof@25940 containerized-applications-labs % git push -u origin main
Enumerating objects: 41, done.
Counting objects: 100% (41/41), done.
Delta compression using up to 10 threads
Compressing objects: 100% (27/27), done.
Writing objects: 100% (41/41), 24.65 KiB | 4.93 MiB/s, done.
Total 41 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
To github.com:krz-sta/containerized-applications-labs.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
krzysztof@25940 containerized-applications-labs % curl -sS https://api.github.com/repos/krz-sta/containerized-applications-labs/actions/runs/47555372480 | python3 -c 'import sys,json; d=json.load(sys.stdin); print("url:", d["html_url"]); print("status:", d["status"]); print("conclusion:", d["conclusion"]); print("sha:", d["head_sha"]); print("run:", d["run_number"])'
url: https://github.com/krz-sta/containerized-applications-labs/actions/runs/47555372480
status: completed
conclusion: success
sha: 76e246c1311d222e824e6f30a35dbfb7d1753874
run: 1
```

**Screenshot (uruchomienie GitHub Actions):**

![Pierwsze uruchomienie workflow CI na GitHubie - sukces](images/zadanie-3-github-actions.png)

---

##### Zatrzymanie stosu i poprawka Redis

**Opis:** Na koniec stos zatrzymano bez usuwania wolumenów. Przy przeglądzie wolumenów okazało się, że po każdym `down` zostawał anonimowy wolumen, bo obraz `redis:7-alpine` deklaruje `VOLUME /data`. Cache nie musi przetrwać restartu, więc do usługi `cache` dodano `tmpfs: - /data` (plik w `pliki/` zawiera już tę zmianę; `cat docker-compose.yaml` w ćwiczeniu 2.1-2.7 pokazuje wersję sprzed poprawki). Po ponownym uruchomieniu `/data` jest tmpfs, a dwa pozostałe anonimowe wolumeny z tego laboratorium usunięto.

**Użyte polecenia:**

```bash
docker compose --profile debug --profile monitoring down
docker volume ls --filter name=ksiazka-kucharska
docker volume ls --filter label=com.docker.volume.anonymous
docker inspect redis:7-alpine --format '{{json .Config.Volumes}}'
grep -n -A6 "  cache:" docker-compose.yaml
docker compose up -d
docker compose exec cache sh -c "mount | grep ' /data '"
docker compose down
docker volume rm 1d494fedced5a562865756f05f43f1a2eee4116834f03391d2055f429f4fef44 246e54ac77667b35d94644a200dcb5a1b7c110a22e11777f50409b18202d8906
docker volume ls
git add docker-compose.yaml && git status --short docker-compose.yaml
```

**Wynik działania:**

```text
krzysztof@25940 ksiazka-kucharska % docker compose --profile debug --profile monitoring down
[+] down 11/11
 ✔ Container ksiazka-kucharska-grafana-1    Removed                                                                                                                             0.1s
 ✔ Container ksiazka-kucharska-adminer-1    Removed                                                                                                                             0.2s
 ✔ Container ksiazka-kucharska-nginx-1      Removed                                                                                                                             0.2s
 ✔ Container ksiazka-kucharska-prometheus-1 Removed                                                                                                                             0.1s
 ✔ Container ksiazka-kucharska-backend-1    Removed                                                                                                                             0.1s
 ✔ Container ksiazka-kucharska-cache-1      Removed                                                                                                                             0.1s
 ✔ Container ksiazka-kucharska-db-1         Removed                                                                                                                             0.1s
 ✔ Network ksiazka-kucharska_frontend       Removed                                                                                                                             0.1s
 ✔ Network ksiazka-kucharska_admin          Removed                                                                                                                             0.3s
 ✔ Network ksiazka-kucharska_monitoring     Removed                                                                                                                             0.1s
 ✔ Network ksiazka-kucharska_backend        Removed                                                                                                                             0.2s
krzysztof@25940 ksiazka-kucharska % docker volume ls --filter name=ksiazka-kucharska
DRIVER    VOLUME NAME
local     ksiazka-kucharska_db-data
local     ksiazka-kucharska_grafana-data
local     ksiazka-kucharska_prometheus-data
krzysztof@25940 ksiazka-kucharska % docker volume ls --filter label=com.docker.volume.anonymous
DRIVER    VOLUME NAME
local     1d494fedced5a562865756f05f43f1a2eee4116834f03391d2055f429f4fef44
local     246e54ac77667b35d94644a200dcb5a1b7c110a22e11777f50409b18202d8906
krzysztof@25940 ksiazka-kucharska % docker inspect redis:7-alpine --format '{{json .Config.Volumes}}'
{"/data":{}}
krzysztof@25940 ksiazka-kucharska % grep -n -A6 "  cache:" docker-compose.yaml
37:      cache:
38-        condition: service_healthy
39-    networks:
40-      - frontend
41-      - backend
42-    restart: unless-stopped
43-
--
62:  cache:
63-    image: redis:7-alpine
64-    command: ["redis-server", "--save", "", "--appendonly", "no"]
65-    # cache nie musi przetrwać restartu - tmpfs zamiast anonimowego wolumenu z VOLUME /data w obrazie
66-    tmpfs:
67-      - /data
68-    healthcheck:
krzysztof@25940 ksiazka-kucharska % docker compose up -d
[+] up 6/6
 ✔ Network ksiazka-kucharska_backend     Created                                                                                                                                0.0s
 ✔ Network ksiazka-kucharska_frontend    Created                                                                                                                                0.0s
 ✔ Container ksiazka-kucharska-cache-1   Healthy                                                                                                                                5.6s
 ✔ Container ksiazka-kucharska-db-1      Healthy                                                                                                                                5.6s
 ✔ Container ksiazka-kucharska-backend-1 Healthy                                                                                                                               11.2s
 ✔ Container ksiazka-kucharska-nginx-1   Started                                                                                                                               11.3s
krzysztof@25940 ksiazka-kucharska % docker compose exec cache sh -c "mount | grep ' /data '"
tmpfs on /data type tmpfs (rw,nosuid,nodev,noexec,relatime,mode=755,inode64)
krzysztof@25940 ksiazka-kucharska % docker compose down
[+] down 6/6
 ✔ Container ksiazka-kucharska-nginx-1   Removed                                                                                                                                0.1s
 ✔ Container ksiazka-kucharska-backend-1 Removed                                                                                                                                0.1s
 ✔ Container ksiazka-kucharska-db-1      Removed                                                                                                                                0.1s
 ✔ Container ksiazka-kucharska-cache-1   Removed                                                                                                                                0.1s
 ✔ Network ksiazka-kucharska_frontend    Removed                                                                                                                                0.1s
 ✔ Network ksiazka-kucharska_backend     Removed                                                                                                                                0.1s
krzysztof@25940 ksiazka-kucharska % docker volume rm 1d494fedced5a562865756f05f43f1a2eee4116834f03391d2055f429f4fef44 246e54ac77667b35d94644a200dcb5a1b7c110a22e11777f50409b18202d8906
1d494fedced5a562865756f05f43f1a2eee4116834f03391d2055f429f4fef44
246e54ac77667b35d94644a200dcb5a1b7c110a22e11777f50409b18202d8906
krzysztof@25940 ksiazka-kucharska % docker volume ls
DRIVER    VOLUME NAME
local     ksiazka-kucharska_db-data
local     ksiazka-kucharska_grafana-data
local     ksiazka-kucharska_prometheus-data
krzysztof@25940 ksiazka-kucharska % git add docker-compose.yaml && git status --short docker-compose.yaml
A  docker-compose.yaml
```

---

#### 4. Pliki konfiguracyjne

Wszystkie pliki projektu: [`pliki/ksiazka-kucharska/`](pliki/ksiazka-kucharska/) (kod API [`backend/server.js`](pliki/ksiazka-kucharska/backend/server.js), walidacja i testy, frontend [`frontend/index.html`](pliki/ksiazka-kucharska/frontend/index.html), konfiguracja monitoringu w [`monitoring/`](pliki/ksiazka-kucharska/monitoring/)).

##### Dockerfile (`backend/Dockerfile`)

```dockerfile
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --chown=1000:1000 server.js validate.js ./
# użytkownik "node" z obrazu bazowego (uid/gid 1000), bez uprawnień roota
USER 1000:1000
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
    CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:3000/health"]
CMD ["node", "server.js"]
```

##### docker-compose.yaml

<details>
<summary>docker-compose.yaml (138 linii)</summary>

```yaml
name: ksiazka-kucharska

services:
  nginx:
    image: nginx:1.27-alpine
    ports:
      - "${APP_PORT:-8089}:80"
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
      - ./frontend:/usr/share/nginx/html:ro
    depends_on:
      backend:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "-q", "-O", "/dev/null", "http://127.0.0.1/"]
      interval: 10s
      timeout: 3s
      retries: 3
    networks:
      - frontend
    restart: unless-stopped

  backend:
    build: ./backend
    image: ksiazka-kucharska-api:1.0
    init: true
    environment:
      DB_HOST: db
      DB_NAME: ${DB_NAME:-przepisy}
      DB_USER: ${DB_USER:-kucharz}
      DB_PASSWORD: ${DB_PASSWORD:?ustaw DB_PASSWORD w pliku .env}
      REDIS_HOST: cache
      CACHE_TTL: 60
    depends_on:
      db:
        condition: service_healthy
      cache:
        condition: service_healthy
    networks:
      - frontend
      - backend
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ${DB_NAME:-przepisy}
      POSTGRES_USER: ${DB_USER:-kucharz}
      POSTGRES_PASSWORD: ${DB_PASSWORD:?ustaw DB_PASSWORD w pliku .env}
    volumes:
      - db-data:/var/lib/postgresql/data
      - ./db-init:/docker-entrypoint-initdb.d:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - backend
    restart: unless-stopped

  cache:
    image: redis:7-alpine
    command: ["redis-server", "--save", "", "--appendonly", "no"]
    # cache nie musi przetrwać restartu - tmpfs zamiast anonimowego wolumenu z VOLUME /data w obrazie
    tmpfs:
      - /data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 3
    networks:
      - backend
    restart: unless-stopped

  adminer:
    image: adminer:4.8.1
    ports:
      - "${ADMINER_PORT:-8080}:8080"
    environment:
      ADMINER_DEFAULT_SERVER: db
    depends_on:
      db:
        condition: service_healthy
    networks:
      - backend
      - admin
    profiles:
      - debug

  prometheus:
    image: prom/prometheus:v3.1.0
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - prometheus-data:/prometheus
    ports:
      - "${PROMETHEUS_PORT:-9090}:9090"
    depends_on:
      backend:
        condition: service_healthy
    networks:
      - backend
      - monitoring
    profiles:
      - monitoring

  grafana:
    image: grafana/grafana:11.4.0
    environment:
      GF_SECURITY_ADMIN_PASSWORD: ${GRAFANA_ADMIN_PASSWORD:?ustaw GRAFANA_ADMIN_PASSWORD w pliku .env}
      GF_AUTH_ANONYMOUS_ENABLED: "true"
      GF_AUTH_ANONYMOUS_ORG_ROLE: Viewer
      GF_DASHBOARDS_DEFAULT_HOME_DASHBOARD_PATH: /var/lib/grafana/dashboards/przepisy.json
    volumes:
      - ./monitoring/grafana/provisioning:/etc/grafana/provisioning:ro
      - ./monitoring/grafana/dashboards:/var/lib/grafana/dashboards:ro
      - grafana-data:/var/lib/grafana
    ports:
      - "${GRAFANA_PORT:-3000}:3000"
    depends_on:
      - prometheus
    networks:
      - monitoring
    profiles:
      - monitoring

volumes:
  db-data:
  prometheus-data:
  grafana-data:

networks:
  frontend:
  backend:
    internal: true
  admin:
  monitoring:
```

</details>

##### Inne pliki

`nginx/default.conf`:

```nginx
# Resolver Dockera - nazwa "backend" jest rozwiązywana ponownie po restarcie kontenera API
resolver 127.0.0.11 valid=2s ipv6=off;

server {
    listen 80;
    server_name _;
    proxy_connect_timeout 3s;

    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        set $api_upstream http://backend:3000;
        proxy_pass $api_upstream;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location = /health {
        set $api_upstream http://backend:3000;
        proxy_pass $api_upstream;
    }

    # metryki tylko dla Prometheusa w sieci wewnętrznej, nie przez proxy
    location = /metrics {
        return 404;
    }
}
```

`db-init/init.sql`:

```sql
CREATE TABLE IF NOT EXISTS recipes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    ingredients TEXT[] NOT NULL,
    instructions TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS recipes_ingredients_idx ON recipes USING GIN (ingredients);

INSERT INTO recipes (title, ingredients, instructions) VALUES
    ('Naleśniki', ARRAY['mąka', 'mleko', 'jajka', 'sól'],
     'Zmiksować składniki na gładkie ciasto, odstawić na 15 minut i smażyć cienkie placki na rozgrzanej patelni.'),
    ('Jajecznica ze szczypiorkiem', ARRAY['jajka', 'masło', 'szczypiorek', 'sól'],
     'Roztopić masło, wbić jajka, mieszać na małym ogniu do ścięcia i posypać szczypiorkiem.'),
    ('Zupa pomidorowa', ARRAY['bulion', 'przecier pomidorowy', 'śmietana', 'ryż'],
     'Zagotować bulion z przecierem, zahartować śmietanę i podawać z ugotowanym ryżem.');
```

`.env.example`:

```
# Skopiuj do .env i ustaw własne hasła (plik .env nie trafia do repozytorium)
DB_NAME=przepisy
DB_USER=kucharz
DB_PASSWORD=zmien-to-haslo
APP_PORT=8089
ADMINER_PORT=8080
PROMETHEUS_PORT=9090
GRAFANA_PORT=3000
GRAFANA_ADMIN_PASSWORD=zmien-to-haslo-grafany
```

`.github/workflows/ci.yml` (w korzeniu repozytorium laboratoriów; ta sama treść w `pliki/ksiazka-kucharska/.github/workflows/ci.yml`):

<details>
<summary>ci.yml (64 linie)</summary>

```yaml
name: CI - książka kucharska

on:
  push:
    branches: [main]
    paths:
      - "lab_9/pliki/ksiazka-kucharska/**"
      - ".github/workflows/ci.yml"
  pull_request:
    paths:
      - "lab_9/pliki/ksiazka-kucharska/**"
      - ".github/workflows/ci.yml"

jobs:
  test-api:
    name: Testy jednostkowe API
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: lab_9/pliki/ksiazka-kucharska/backend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: lab_9/pliki/ksiazka-kucharska/backend/package-lock.json
      - run: npm ci
      - run: npm test

  build-and-test:
    name: Budowa obrazu i test stosu Compose
    runs-on: ubuntu-latest
    needs: test-api
    defaults:
      run:
        working-directory: lab_9/pliki/ksiazka-kucharska
    steps:
      - uses: actions/checkout@v4

      - name: Hadolint (Dockerfile)
        uses: hadolint/hadolint-action@v3.1.0
        with:
          dockerfile: lab_9/pliki/ksiazka-kucharska/backend/Dockerfile

      - name: Przygotowanie .env z przykładu
        run: cp .env.example .env

      - name: Walidacja docker-compose.yaml
        run: docker compose config --quiet

      - name: Budowa i uruchomienie stosu
        run: docker compose up -d --build --wait --wait-timeout 120

      - name: Test dymny
        run: ./tests/smoke-test.sh http://localhost:8089

      - name: Logi usług (przy błędzie)
        if: failure()
        run: docker compose logs

      - name: Sprzątanie
        if: always()
        run: docker compose down -v
```

</details>

---

#### 5. Napotkane problemy i ich rozwiązania

| Problem | Rozwiązanie |
|---------|-------------|
| We wstępnym teście Nginx po zatrzymaniu backendu przez około 60 s zwracał `504 Gateway Timeout` zamiast 502, bo trzymał w pamięci stary adres IP kontenera. | Krótszy czas ważności wpisu DNS (`resolver 127.0.0.11 valid=2s`) i `proxy_connect_timeout 3s`. W ćwiczeniu 3.1 odpowiedź `502` przyszła od razu, a po starcie backendu API działało bez restartu Nginx. |
| Edycja `nginx/default.conf` poleceniem `sed -i` przy działającym kontenerze: `nginx -s reload` zgłosił brak pliku, bo bind mount pojedynczego pliku wskazywał na stary i-węzeł (sed tworzy nowy plik). | Ponowne utworzenie kontenera Nginx (`up -d --force-recreate`); przy montowaniu pojedynczych plików zmiany wymagają recreate albo montowania katalogu. |
| W przykładzie z instrukcji Adminer jest tylko w sieci `backend` z `internal: true`, a w takiej sieci Docker nie publikuje portów na hosta. | Przy projektowaniu Adminer dostał dodatkowo zwykłą sieć `admin`; port 8080 działa, a baza nadal nie ma opublikowanego portu. |
| Hadolint zgłosił DL3025 (HEALTHCHECK w formie shell) i DL3066 (nienumeryczny użytkownik). | `HEALTHCHECK ... CMD ["wget", ...]` w formie JSON i `USER 1000:1000` (użytkownik `node` z obrazu); w ćwiczeniach Hadolint nie zgłasza już uwag. |
| Wyszukiwanie z polskimi znakami w surowym adresie (`?ingredient=mąka`, `cierpliwość`) kończyło się kodem 400 i pustą odpowiedzią - serwer HTTP Node.js odrzuca niezakodowane znaki spoza ASCII w adresie. | Kodowanie parametru: `curl -G --data-urlencode`, a we frontendzie `encodeURIComponent`. |
| Po każdym `docker compose down` zostawał anonimowy wolumen, bo obraz `redis:7-alpine` deklaruje `VOLUME /data`. | `tmpfs: - /data` w usłudze `cache` (cache nie wymaga trwałości); pozostałe anonimowe wolumeny z tego laboratorium usunięte. |
| `npm ci` zgłosił 4 podatności w zależnościach (1 moderate, 3 high) przy przypiętym `express` 4.21.2. | Pozostawione świadomie w tym laboratorium (ten sam stan zależności co w laboratoriach 7-8); kolejnym krokiem jest aktualizacja Express i ponowny `npm audit`. |
| W korzeniu repozytorium laboratoriów plik `.gitignore` ma wzorzec `.gitignore`, który ignoruje także `.gitignore` w podkatalogach, więc plik ignorujący `.env` i `node_modules` w projekcie nie wchodził do indeksu zwykłym `git add`. | Dodano go wymuszonym `git add -f lab_9/pliki/ksiazka-kucharska/.gitignore`, bez zmiany wzorca w korzeniu. |
| Po udanym uruchomieniu Actions pojawiły się dwa ostrzeżenia, że środowisko uruchomieniowe akcji opiera się na przestarzałym Node.js 20 (nie dotyczy wersji Node w projekcie - tam jest 22). | Run i tak zakończył się sukcesem; wersji akcji nie zmieniano, bo testy i budowa przeszły. |

---

#### 6. Wnioski

Własny projekt pokazał, że Docker Compose dobrze sprawdza się do złożenia kilku niezależnych usług w jedną aplikację uruchamianą jednym poleceniem. Najwięcej dały healthchecki połączone z `depends_on: condition: service_healthy` - stos startuje w poprawnej kolejności (baza i Redis, potem API, na końcu Nginx), a `docker compose ps` od razu pokazuje stan każdej usługi. Sieć `internal` skutecznie odcina bazę i cache od świata, ale trzeba pamiętać, że przez taką sieć nie da się publikować portów (stąd osobna sieć dla Adminera).

Testy odporności wykazały dwie praktyczne rzeczy: Nginx z domyślnym `proxy_pass` do nazwy usługi może trzymać stary adres IP, więc warto używać resolvera Dockera, a trwałość danych zależy wyłącznie od wolumenu - po `docker compose down` bez `-v` przepisy zostały, natomiast cache Redis startował pusty, co widać w polu `source`. Cache dla listy i wyszukiwania jest prosty w implementacji, ale wymaga przemyślanego unieważniania przy zapisie.

Profile pozwalają trzymać narzędzia pomocnicze (Adminer, Prometheus, Grafana) w tym samym pliku bez uruchamiania ich na co dzień, a provisioning Grafany sprawia, że dashboard jest gotowy od razu po starcie. Workflow CI powtarza te same kroki, które wykonano ręcznie (testy, lint, build, start z `--wait`, test dymny); po dostosowaniu ścieżek do repozytorium laboratoriów pierwsze uruchomienie na GitHubie (commit `76e246c`, run #1) zakończyło się sukcesem w 56 s.

---

#### 7. Bibliografia / źródła

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose - dokumentacja pliku compose](https://docs.docker.com/reference/compose-file/)
- [Docker Compose - profile](https://docs.docker.com/compose/how-tos/profiles/)
- [Nginx - moduł proxy i resolver](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)
- [Express](https://expressjs.com/)
- [node-postgres (pg)](https://node-postgres.com/)
- [node-redis](https://github.com/redis/node-redis)
- [Prometheus - format ekspozycji metryk](https://prometheus.io/docs/instrumenting/exposition_formats/)
- [Grafana - provisioning](https://grafana.com/docs/grafana/latest/administration/provisioning/)
- [GitHub Actions - dokumentacja](https://docs.github.com/actions)
- [Hadolint](https://github.com/hadolint/hadolint), [actionlint](https://github.com/rhysd/actionlint)
