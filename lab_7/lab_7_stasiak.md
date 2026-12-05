### Sprawozdanie z laboratorium nr 7

**Przedmiot:** Aplikacje w środowisku kontenerowym  
**Temat:** Konteneryzacja różnych typów aplikacji  
**Data wykonania:** 08.11.2026  
**Autor:** Krzysztof Stasiak  
**Numer indeksu:** 25940  
**Grupa:** 235IC_AI

---

#### 1. Cel laboratorium

Celem było praktyczne konteneryzowanie aplikacji w różnych technologiach: Flask, Node.js/Express, Django, PHP+MySQL, Java Spring Boot oraz Go (multi-stage), z użyciem przykładów z repozytorium i własnych Dockerfile.

---

#### 2. Wstęp teoretyczny

Konteneryzacja aplikacji obejmuje Dockerfile (warstwy, USER nie-root, HEALTHCHECK, .dockerignore), Compose dla stosów wielousługowych oraz multi-stage build redukujący rozmiar obrazu runtime. Ćwiczenia wykonano na macOS (Apple Silicon) z Dockerem w Colima (~2 GiB RAM).

---

#### 3. Przebieg ćwiczeń

##### Ćwiczenie 1.1 - Flask Task API od zera

**Opis:** Task Manager API (GET/POST `/api/tasks`, `/health`), Dockerfile z nie-root i HEALTHCHECK. Instrukcja używa `-p 5000:5000`, ale na macOS port 5000 zajmuje AirTunes (HTTP 403); po sprawdzeniu aplikacji w kontenerze uruchomiono ją na `5001:5000`.

**Użyte polecenia:**

```bash
docker build -t task-api:v1 .
docker run -d --name task-api -p 5000:5000 task-api:v1
sleep 2; curl -s -D- http://localhost:5000 -o /tmp/t7.txt | head -20; echo; cat /tmp/t7.txt
docker exec task-api python -c 'import urllib.request; print(urllib.request.urlopen("http://127.0.0.1:5000/").read().decode())'
docker stop task-api && docker rm task-api
docker run -d --name task-api -p 5001:5000 task-api:v1
sleep 2; curl -s http://localhost:5001; echo; curl -s -X POST http://localhost:5001/api/tasks -H "Content-Type: application/json" -d '{"title":"Nauczyć się Dockera"}'; echo; curl -s http://localhost:5001/api/tasks; echo; curl -s http://localhost:5001/health; echo
docker stop task-api && docker rm task-api
```

**Wynik działania:**

Na 5000: `Server: AirTunes/1005.13.1`. W kontenerze API działa. Na 5001: HTML Task Manager, POST utworzył task, GET lista, health `status: ok`.


```text
krzysztof@25940 flask-app % docker build -t task-api:v1 .
[+] Building 0.1s (11/11) FINISHED                                                                                            docker:colima
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 409B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 73B                                                                                                       0.0s
 => [1/6] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 1.29kB                                                                                                    0.0s
 => CACHED [2/6] RUN groupadd -r app && useradd -r -g app app                                                                          0.0s
 => CACHED [3/6] WORKDIR /app                                                                                                          0.0s
 => CACHED [4/6] COPY requirements.txt .                                                                                               0.0s
 => CACHED [5/6] RUN pip install --no-cache-dir -r requirements.txt                                                                    0.0s
 => CACHED [6/6] COPY --chown=app:app . .                                                                                              0.0s
 => exporting to image                                                                                                                 0.0s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:5c9e317ae30a042d7714fe4d5eee643d8c010eced7cd7b59a8f14dd655906e64                                      0.0s
 => => exporting config sha256:5901d99e7965e2659937f733cb04857c2060b3fce099b350126327895649aabb                                        0.0s
 => => exporting attestation manifest sha256:d049856daba7c236fe812088f1c0e4bd8e9abc12a02132c8e0213554d9e60cbf                          0.0s
 => => exporting manifest list sha256:e357b2e1dedcb6b9f4b940da8a2ba8f8b1a08efddc602c620d716640d813d55e                                 0.0s
 => => naming to docker.io/library/task-api:v1                                                                                         0.0s
 => => unpacking to docker.io/library/task-api:v1                                                                                      0.0s
krzysztof@25940 flask-app % docker run -d --name task-api -p 5000:5000 task-api:v1
a5f2eb82f3eafbfcb9ee23416218298fb2a3d4c40205e3d61b4388b08e274aa8
krzysztof@25940 flask-app % sleep 2; curl -s -D- http://localhost:5000 -o /tmp/t7.txt | head -20; echo; cat /tmp/t7.txt
HTTP/1.1 403 Forbidden
Content-Length: 0
Server: AirTunes/1005.13.1
X-Apple-ProcessingTime: 0
X-Apple-RequestReceivedTimestamp: 1101367478


krzysztof@25940 flask-app % docker exec task-api python -c 'import urllib.request; print(urllib.request.urlopen("http://127.0.0.1:5000/").read().decode())'
<h1>Task Manager API</h1><p>Endpoints: /api/tasks (GET, POST)</p>
krzysztof@25940 flask-app % docker stop task-api && docker rm task-api
task-api
task-api
krzysztof@25940 flask-app % docker run -d --name task-api -p 5001:5000 task-api:v1
c668d3303fd2b67c2280a5a61538fed87612b0d43c58dac6ac09900e5a859e49
krzysztof@25940 flask-app % sleep 2; curl -s http://localhost:5001; echo; curl -s -X POST http://localhost:5001/api/tasks -H "Content-Type: application/json" -d '{"title":"Nauczyć się Dockera"}'; echo; curl -s http://localhost:5001/api/tasks; echo; curl -s http://localhost:5001/health; echo
<h1>Task Manager API</h1><p>Endpoints: /api/tasks (GET, POST)</p>
{"created":"2026-11-24 17:00:33.586230","id":1,"title":"Nauczy\u0107 si\u0119 Dockera"}

[{"created":"2026-11-24 17:00:33.586230","id":1,"title":"Nauczy\u0107 si\u0119 Dockera"}]

{"hostname":"c668d3303fd2","status":"ok"}

krzysztof@25940 flask-app % docker stop task-api && docker rm task-api
task-api
task-api
krzysztof@25940 flask-app % 
```


**Screenshot:**

![Flask Task API](images/screenshot-01.png)

---

##### Ćwiczenie 2.1 - Node.js z repozytorium

**Opis:** Przykładowa aplikacja Node.js z kursu: statyczny serwer `serve` na porcie 3000.

**Użyte polecenia:**

```bash
cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/01-nodejs'
cat Dockerfile
docker build -t node-app:v1 .
docker run -d --name node-app -p 3000:3000 node-app:v1
curl http://localhost:3000
docker stop node-app && docker rm node-app
```

**Wynik działania:**

Build OK, curl zwrócił zawartość `index.html`.


```text
krzysztof@25940 flask-app % cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/01-nodejs' && cat Dockerfile && cat index.html
# Simple Node.js-based static file server for index.html
# Build stage is not necessary, we can use a single-stage image
FROM node:18-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy static file(s)
COPY index.html ./

# Install a tiny static server
# Using "serve" for simplicity and low footprint
RUN npm install -g serve@14

# Expose port
EXPOSE 3000

# Start the static server serving current directory
CMD ["serve", ".", "-l", "3000", "-s"]
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hello</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; display: grid; place-items: center; min-height: 100vh; margin: 0; }
    h1 { font-size: 3rem; }
  </style>
</head>
<body>
  <h1>Hello world</h1>
</body>
</html>
krzysztof@25940 01-nodejs % docker build -t node-app:v1 .
[+] Building 7.6s (10/10) FINISHED                                                                                            docker:colima
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 496B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/node:18-alpine                                                                      1.4s
 => [auth] library/node:pull token for registry-1.docker.io                                                                            0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 63B                                                                                                       0.0s
 => [1/4] FROM docker.io/library/node:18-alpine@sha256:8d6421d663b4c28fd3ebc498332f249011d118945588d0a35cb9bc4b8ca09d9e                2.2s
 => => resolve docker.io/library/node:18-alpine@sha256:8d6421d663b4c28fd3ebc498332f249011d118945588d0a35cb9bc4b8ca09d9e                0.0s
 => => sha256:02bb84e9f3412827f177bc6c020812249b32a8425d2c1858e9d71bd4c015f031 443B / 443B                                             0.1s
 => => sha256:6e771e15690e2fabf2332d3a3b744495411d6e0b00b2aea64419b58b0066cf81 3.99MB / 3.99MB                                         0.5s
 => => sha256:d84c815451acbca96b6e6bdb479929222bec57121dfe10cc5b128c5c2dbaf10a 39.66MB / 39.66MB                                       1.6s
 => => sha256:8bfa36aa66ce614f6da68a16fb71f875da8d623310f0cb80ae1ecfa092f587f6 1.26MB / 1.26MB                                         0.3s
 => => extracting sha256:6e771e15690e2fabf2332d3a3b744495411d6e0b00b2aea64419b58b0066cf81                                              0.1s
 => => extracting sha256:d84c815451acbca96b6e6bdb479929222bec57121dfe10cc5b128c5c2dbaf10a                                              0.5s
 => => extracting sha256:8bfa36aa66ce614f6da68a16fb71f875da8d623310f0cb80ae1ecfa092f587f6                                              0.0s
 => => extracting sha256:02bb84e9f3412827f177bc6c020812249b32a8425d2c1858e9d71bd4c015f031                                              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 491B                                                                                                      0.0s
 => [2/4] WORKDIR /usr/src/app                                                                                                         0.1s
 => [3/4] COPY index.html ./                                                                                                           0.0s
 => [4/4] RUN npm install -g serve@14                                                                                                  3.4s
 => exporting to image                                                                                                                 0.4s
 => => exporting layers                                                                                                                0.2s
 => => exporting manifest sha256:c16ac43f71d4260b554f5147f0cf6cc28986541070e5a57d5142dd407d0b227b                                      0.0s
 => => exporting config sha256:07952734808c121853afdbab292f122789fae079a7badda7e15dd38ce6bd93db                                        0.0s
 => => exporting attestation manifest sha256:4f616fc10cf06fa4e0d3a734d66f136a17a19a37b0c7084679fb1578ab3d1598                          0.0s
 => => exporting manifest list sha256:0f0ce2bebcf76311a11f256ccd2024a8bbf3478032b491cc5a1aca538f7850d6                                 0.0s
 => => naming to docker.io/library/node-app:v1                                                                                         0.0s
 => => unpacking to docker.io/library/node-app:v1                                                                                      0.1s
krzysztof@25940 01-nodejs % docker run -d --name node-app -p 3000:3000 node-app:v1
8a639efdeadb924c4b76cc9ec0ec755578f93e88a9c25573b91c5a13e6c9fe46
krzysztof@25940 01-nodejs % sleep 2; curl -s http://localhost:3000 | head -20
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hello</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; display: grid; place-items: center; min-height: 100vh; margin: 0; }
    h1 { font-size: 3rem; }
  </style>
</head>
<body>
  <h1>Hello world</h1>
</body>
</html>
krzysztof@25940 01-nodejs % docker stop node-app && docker rm node-app
node-app
node-app
```


**Screenshot:**

![Node.js](images/screenshot-02.png)

---

##### Ćwiczenie 2.2 - Express API od zera

**Opis:** Express z JSON `/` i `/health`, obraz `node:20-alpine`, USER app.

**Użyte polecenia:**

```bash
docker build -t express-app:v1 .
docker run -d --name express -p 3000:3000 express-app:v1
sleep 2; curl -s http://localhost:3000; echo; curl -s http://localhost:3000/health; echo
docker stop express && docker rm express
```

**Wynik działania:**

`Hello from Express in Docker!`, health `status: ok`.


```text
krzysztof@25940 express-app % docker build -t express-app:v1 .
[+] Building 0.1s (11/11) FINISHED                                                                                            docker:colima
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 238B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/node:20-alpine                                                                      0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/6] FROM docker.io/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293                0.0s
 => => resolve docker.io/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293                0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 908B                                                                                                      0.0s
 => CACHED [2/6] RUN addgroup -S app && adduser -S -G app app                                                                          0.0s
 => CACHED [3/6] WORKDIR /app                                                                                                          0.0s
 => CACHED [4/6] COPY package*.json ./                                                                                                 0.0s
 => CACHED [5/6] RUN npm install --omit=dev                                                                                            0.0s
 => CACHED [6/6] COPY --chown=app:app . .                                                                                              0.0s
 => exporting to image                                                                                                                 0.0s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:6031774b39a2ef23d3471a9330801568eef02b57f9664285a7d95c02e90703f5                                      0.0s
 => => exporting config sha256:93d898f5a3d9ac43ac3a56df7bd8c70955222ba1aade77618e9898b2416a8be7                                        0.0s
 => => exporting attestation manifest sha256:985ec0156b4457e62d0940f12b3e3023dbc5692419b586a3d726ab4f528b865f                          0.0s
 => => exporting manifest list sha256:f0c76018ad8c4e93e4cd9207dc967f40780c32a97e0ba252c5deafeb6441cee7                                 0.0s
 => => naming to docker.io/library/express-app:v1                                                                                      0.0s
 => => unpacking to docker.io/library/express-app:v1                                                                                   0.0s
krzysztof@25940 express-app % docker run -d --name express -p 3000:3000 express-app:v1
fc80176845c27214ff7ab7ac47c3b31aa956656dd142c0e7d8d62d22c7ee3275
krzysztof@25940 express-app % sleep 2; curl -s http://localhost:3000; echo; curl -s http://localhost:3000/health; echo
{"message":"Hello from Express in Docker!","hostname":"fc80176845c2","platform":"linux","uptime":3.184710192}
{"status":"ok"}
krzysztof@25940 express-app % docker stop express && docker rm express
express
express
krzysztof@25940 express-app % 
```


---

##### Ćwiczenie 3.1 - Django z repozytorium

**Opis:** Przykładowa aplikacja Django (meteo) z kursu, uruchomiona przez `docker compose up -d --build`.

**Użyte polecenia:**

```bash
cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/04-django'
docker compose up -d --build
docker compose ps
curl http://localhost:8000/
docker compose down
```

**Wynik działania:**

Kontener Up, HTTP 200 na `:8000`.


```text
krzysztof@25940 express-app % cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/04-django' && cat Dockerfile && cat docker-compose.yaml && cat requirements.txt
# Simple Django app to query Open-Meteo using httpx
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# System deps
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    bash \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

COPY . /app/

EXPOSE 8000

# Default command is set in docker-compose.yml to run migrations and dev server
version: "3.9"

services:
  web:
    build:
      context: .
    container_name: django-open-meteo
    command: bash -lc "python manage.py migrate --noinput && python manage.py runserver 0.0.0.0:8000"
    ports:
      - "8000:8000"
    environment:
      - DJANGO_DEBUG=1
      - DJANGO_SECRET_KEY=change-me-in-prod
      - DJANGO_ALLOWED_HOSTS=*
      - TZ=Europe/Warsaw
    volumes:
      - ./:/app
    working_dir: /app

# Usage:
#   docker compose up --build
#   Open http://localhost:8000
Django>=5.0,<6.0
httpx>=0.27,<1.0
pytz>=2024.1
krzysztof@25940 04-django % docker compose up -d --build
WARN[0000] /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/04-django/docker-compose.yaml: the attribute `version` is obsolete, it will be ignored, please remove it to avoid potential confusion 
[+] Building 10.2s (13/13) FINISHED                                                                                                         
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 688B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 532B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.12-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => CACHED [1/6] FROM docker.io/library/python:3.12-slim@sha256:5e2bdb1b0d542d5039cffb8181c65930093949194a65c365dfb1b0fe13a4fa5b       0.0s
 => => resolve docker.io/library/python:3.12-slim@sha256:5e2bdb1b0d542d5039cffb8181c65930093949194a65c365dfb1b0fe13a4fa5b              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 149.57kB                                                                                                  0.0s
 => [2/6] RUN apt-get update && apt-get install -y --no-install-recommends     curl     ca-certificates     bash     && rm -rf /var/l  4.0s
 => [3/6] WORKDIR /app                                                                                                                 0.0s
 => [4/6] COPY requirements.txt /app/                                                                                                  0.0s
 => [5/6] RUN pip install --no-cache-dir -r requirements.txt                                                                           4.1s
 => [6/6] COPY . /app/                                                                                                                 0.1s 
 => exporting to image                                                                                                                 1.6s 
 => => exporting layers                                                                                                                1.0s 
 => => exporting manifest sha256:a77c208863e2092d44f5a51bafa69f47e10e048065607045070ad748d98cfd0b                                      0.0s 
 => => exporting config sha256:b4968df95576c6054f28c9da1e3c54760cd19a264fc0dfb7d7e2477fa376ef02                                        0.0s 
 => => exporting attestation manifest sha256:29a8a31443ccb623939ba84c90f13123947025740ec271e9228db5639c071b50                          0.0s 
 => => exporting manifest list sha256:a2ca749a85d12aed3386ac3809683761f2b5c85f7266e1f738fab3c7cacb75c9                                 0.0s
 => => naming to docker.io/library/04-django-web:latest                                                                                0.0s
 => => unpacking to docker.io/library/04-django-web:latest                                                                             0.6s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 3/3
 ✔ Image 04-django-web         Built                                                                                                   10.2s
 ✔ Network 04-django_default   Created                                                                                                  0.0s
 ✔ Container django-open-meteo Started                                                                                                  0.2s
krzysztof@25940 04-django % docker compose ps
WARN[0000] /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/04-django/docker-compose.yaml: the attribute `version` is obsolete, it will be ignored, please remove it to avoid potential confusion 
NAME                IMAGE           COMMAND                  SERVICE   CREATED         STATUS        PORTS
django-open-meteo   04-django-web   "bash -lc 'python ma…"   web       2 seconds ago   Up 1 second   0.0.0.0:8000->8000/tcp, [::]:8000->8000/tcp
krzysztof@25940 04-django % sleep 3; curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/; curl -s http://localhost:8000/ | head -c 300; echo
200
<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Open‑Meteo - Zapytania</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; margin: 2rem; }
 
krzysztof@25940 04-django % docker compose down
WARN[0000] /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/04-django/docker-compose.yaml: the attribute `version` is obsolete, it will be ignored, please remove it to avoid potential confusion 
[+] down 2/2
 ✔ Container django-open-meteo Removed                                                                                                  0.2s
 ✔ Network 04-django_default   Removed                                                                                                  0.1s
```


**Screenshot:**

![Django](images/screenshot-03.png)

---

##### Ćwiczenie 3.2 - Django + PostgreSQL Compose

**Opis:** Skopiowano przykład i podmieniono compose według instrukcji (web + postgres healthcheck). Aplikacja w settings nadal używa sqlite3 - `DATABASE_URL` z instrukcji nie jest podpięte w `settings.py` przykładu; stos Compose i tak startuje (PG healthy, Django migrate/runserver, HTTP 200).

**Użyte polecenia:**

```bash
cp '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/lab_7/pliki/django-project/docker-compose.yaml' ~/docker-lab07/django-project/docker-compose.yaml && cat docker-compose.yaml
docker compose up -d --build
sleep 8
docker compose ps
docker compose logs --tail 30 web
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/ || true
docker compose down -v
```

**Wynik działania:**

db healthy, web Up, HTTP 200. Ostrzeżenie staticfiles.W004.


```text
krzysztof@25940 django-project % docker compose up -d --build
[+] Building 0.2s (13/13) FINISHED                                                                                                          
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 542B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 532B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.12-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/6] FROM docker.io/library/python:3.12-slim@sha256:5e2bdb1b0d542d5039cffb8181c65930093949194a65c365dfb1b0fe13a4fa5b              0.0s
 => => resolve docker.io/library/python:3.12-slim@sha256:5e2bdb1b0d542d5039cffb8181c65930093949194a65c365dfb1b0fe13a4fa5b              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 149.72kB                                                                                                  0.0s
 => CACHED [2/6] RUN apt-get update && apt-get install -y --no-install-recommends     curl     ca-certificates     bash     && rm -rf  0.0s
 => CACHED [3/6] WORKDIR /app                                                                                                          0.0s
 => CACHED [4/6] COPY requirements.txt /app/                                                                                           0.0s
 => CACHED [5/6] RUN pip install --no-cache-dir -r requirements.txt                                                                    0.0s
 => CACHED [6/6] COPY . /app/                                                                                                          0.0s
 => exporting to image                                                                                                                 0.0s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:310b669e939f9eeadd3be0de523d2a8191bded3519f717b5175b4d99e6f39512                                      0.0s
 => => exporting config sha256:7d9759290ed18bbf92a0b7ebffcb5cd2df4b9646e80ec276eb2d9e51eab1c7fa                                        0.0s
 => => exporting attestation manifest sha256:cffb9d704be81c6730deb49dc0556772a20f5920f7e4bf8337dcbf55813f7fbd                          0.0s
 => => exporting manifest list sha256:764309f0fc22a0067f0e5dff693a66458c44475db1c4ef59c454f00ef47860bc                                 0.0s
 => => naming to docker.io/library/django-project-web:latest                                                                           0.0s
 => => unpacking to docker.io/library/django-project-web:latest                                                                        0.0s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 5/5
 ✔ Image django-project-web       Built                                                                                                 0.3s
 ✔ Network django-project_default Created                                                                                               0.0s
 ✔ Volume django-project_pgdata   Created                                                                                               0.0s
 ✔ Container django-project-db-1  Healthy                                                                                               5.6s
 ✔ Container django-project-web-1 Started                                                                                               5.7s
krzysztof@25940 django-project % sleep 8
krzysztof@25940 django-project % docker compose ps
NAME                   IMAGE                COMMAND                  SERVICE   CREATED          STATUS                    PORTS
django-project-db-1    postgres:16-alpine   "docker-entrypoint.s…"   db        15 seconds ago   Up 15 seconds (healthy)   5432/tcp
django-project-web-1   django-project-web   "sh -c 'python manag…"   web       15 seconds ago   Up 9 seconds              0.0.0.0:8000->8000/tcp, [::]:8000->8000/tcp
krzysztof@25940 django-project % docker compose logs --tail 30 web
web-1  | System check identified some issues:
web-1  | 
web-1  | WARNINGS:
web-1  | ?: (staticfiles.W004) The directory '/app/static' in the STATICFILES_DIRS setting does not exist.
web-1  | Operations to perform:
web-1  |   Apply all migrations: admin, auth, contenttypes, sessions
web-1  | Running migrations:
web-1  |   No migrations to apply.
web-1  | Performing system checks...
web-1  | 
web-1  | System check identified some issues:
web-1  | 
web-1  | WARNINGS:
web-1  | ?: (staticfiles.W004) The directory '/app/static' in the STATICFILES_DIRS setting does not exist.
web-1  | 
web-1  | System check identified 1 issue (0 silenced).
web-1  | November 24, 2026 - 18:01:40
web-1  | Django version 5.2.19, using settings 'weatherproj.settings'
web-1  | Starting development server at http://0.0.0.0:8000/
web-1  | Quit the server with CONTROL-C.
web-1  | 
web-1  | WARNING: This is a development server. Do not use it in a production setting. Use a production WSGI or ASGI server instead.
web-1  | For more information on production servers see: https://docs.djangoproject.com/en/5.2/howto/deployment/
krzysztof@25940 django-project % curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/ || true
200
krzysztof@25940 django-project % docker compose down -v
[+] down 4/4
 ✔ Container django-project-web-1 Removed                                                                                              10.1s
 ✔ Container django-project-db-1  Removed                                                                                               0.1s
 ✔ Volume django-project_pgdata   Removed                                                                                               0.0s
 ✔ Network django-project_default Removed                                                                                               0.1s
krzysztof@25940 django-project % 
```


---

##### Ćwiczenie 4.1 - PHP + MySQL z repozytorium

**Opis:** Przykład PHP + MySQL z kursu: `php:8.2-apache` i `mysql:8.0`.

**Użyte polecenia:**

```bash
cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/02-php-mysql'
docker compose up -d
docker compose ps
curl http://localhost:8080/
docker compose down
```

**Wynik działania:**

Po instalacji mysqli (start command) HTTP 200, strona PHP widoczna.


```text
krzysztof@25940 django-project % cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/02-php-mysql' && cat docker-compose.yaml && cat src/index.php
version: "3.9"

services:
  app:
    image: php:8.2-apache
    container_name: php-app
    ports:
      - "8080:80"
    volumes:
      - ./src:/var/www/html
    environment:
      - APP_ENV=local
      - DB_HOST=db
      - DB_NAME=appdb
      - DB_USER=appuser
      - DB_PASSWORD=apppass
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost"]
      interval: 10s
      timeout: 3s
      retries: 5
    # Install mysqli extension at container start (simple demo approach)
    command: bash -lc "docker-php-ext-install mysqli && apache2-foreground"

  db:
    image: mysql:8.0
    container_name: mysql-db
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: rootpass
      MYSQL_DATABASE: appdb
      MYSQL_USER: appuser
      MYSQL_PASSWORD: apppass
    volumes:
      - db_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "root", "-prootpass"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  db_data:

# Usage:
#   docker compose up -d
#   Open http://localhost:8080
<?php
$host = getenv('DB_HOST') ?: 'db';
$db   = getenv('DB_NAME') ?: 'appdb';
$user = getenv('DB_USER') ?: 'appuser';
$pass = getenv('DB_PASSWORD') ?: 'apppass';

$mysqli = @new mysqli($host, $user, $pass, $db);

header('Content-Type: text/html; charset=UTF-8');

echo '<!doctype html><html><head><meta charset="utf-8"><title>PHP + MySQL Demo</title>';
echo '<style>body{font-family:Arial,sans-serif;margin:2rem;}code,pre{background:#f4f4f4;padding:.25rem .5rem;border-radius:4px;}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:.4rem .6rem}</style>';
echo '</head><body>';
echo '<h1>PHP + MySQL (docker-compose) - simple demo</h1>';

echo '<p><strong>DB connection status:</strong> ';
if ($mysqli->connect_errno) {
    echo '<span style="color:#b00">Failed: (' . $mysqli->connect_errno . ') ' . htmlspecialchars($mysqli->connect_error) . '</span></p>';
    echo '<p>Check that the database container is healthy and credentials match.</p>';
    echo '</body></html>';
    exit;
}

echo '<span style="color:#070">OK</span></p>';

$mysqli->query("CREATE TABLE IF NOT EXISTS notes (id INT AUTO_INCREMENT PRIMARY KEY, message VARCHAR(255) NOT NULL) ENGINE=InnoDB;");

if (isset($_POST['message']) && $_POST['message'] !== '') {
    $stmt = $mysqli->prepare('INSERT INTO notes (message) VALUES (?)');
    $stmt->bind_param('s', $_POST['message']);
    $stmt->execute();
    $stmt->close();
}

$result = $mysqli->query('SELECT id, message FROM notes ORDER BY id DESC');

echo '<h2>Add a note</h2>';
echo '<form method="post"><input name="message" placeholder="Type a message" required> <button type="submit">Save</button></form>';

echo '<h2>Notes</h2>';
echo '<table><tr><th>ID</th><th>Message</th></tr>';
while ($row = $result->fetch_assoc()) {
    echo '<tr><td>' . (int)$row['id'] . '</td><td>' . htmlspecialchars($row['message']) . '</td></tr>';
}
echo '</table>';

$result->free();
$mysqli->close();

echo '<p style="margin-top:2rem;color:#555">Open this app at <code>http://localhost:8080</code>. DB host: <code>' . htmlspecialchars($host) . "</code></p>";
echo '</body></html>';
krzysztof@25940 02-php-mysql % docker compose up -d
WARN[0000] /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/02-php-mysql/docker-compose.yaml: the attribute `version` is obsolete, it will be ignored, please remove it to avoid potential confusion 
[+] up 3/3
 ✔ Network 02-php-mysql_default Created                                                                                                 0.0s
 ✔ Container mysql-db           Healthy                                                                                                10.6s
 ✔ Container php-app            Started                                                                                                10.7s
krzysztof@25940 02-php-mysql % docker compose ps
WARN[0000] /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/02-php-mysql/docker-compose.yaml: the attribute `version` is obsolete, it will be ignored, please remove it to avoid potential confusion 
NAME       IMAGE            COMMAND                  SERVICE   CREATED          STATUS                           PORTS
mysql-db   mysql:8.0        "docker-entrypoint.s…"   db        12 seconds ago   Up 11 seconds (healthy)          3306/tcp, 33060/tcp
php-app    php:8.2-apache   "docker-php-entrypoi…"   app       12 seconds ago   Up 1 second (health: starting)   0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
krzysztof@25940 02-php-mysql % curl -s http://localhost:8080/ | head -c 500; echo
<!doctype html><html><head><meta charset="utf-8"><title>PHP + MySQL Demo</title><style>body{font-family:Arial,sans-serif;margin:2rem;}code,pre{background:#f4f4f4;padding:.25rem .5rem;border-radius:4px;}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:.4rem .6rem}</style></head><body><h1>PHP + MySQL (docker-compose) - simple demo</h1><p><strong>DB connection status:</strong> <span style="color:#070">OK</span></p><h2>Add a note</h2><form method="post"><input name="message" plac
krzysztof@25940 02-php-mysql % docker compose down
WARN[0000] /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/02-php-mysql/docker-compose.yaml: the attribute `version` is obsolete, it will be ignored, please remove it to avoid potential confusion 
[+] down 3/3
 ✔ Container php-app            Removed                                                                                                 1.2s
 ✔ Container mysql-db           Removed                                                                                                 1.0s
 ✔ Network 02-php-mysql_default Removed                                                                                                 0.1s
```


**Screenshot:**

![PHP + MySQL](images/screenshot-04.png)

---

##### Ćwiczenie 5.1 - Spring Boot z repozytorium

**Opis:** Przykładowa aplikacja Spring Boot z kursu: build multi-stage (Maven, potem JRE 21), baza H2. Build na Colima (~2 GiB RAM) zakończył się sukcesem.

**Użyte polecenia:**

```bash
cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/12-java-spring-boot'
docker compose up -d --build
docker compose ps
docker compose logs
curl http://localhost:8080/
docker compose down
```

**Wynik działania:**

Spring Boot 3.3.4 wystartował (Tomcat :8080, H2). `GET /` zwraca 404 (brak mapowania root - API jest pod `/api/todos`). Kontener Up - aplikacja działa.


```text
krzysztof@25940 02-php-mysql % cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/12-java-spring-boot' && cat Dockerfile && cat docker-compose.yml
# Build stage
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Copy Maven project files
COPY pom.xml .
# Pre-fetch dependencies (layer caching)
RUN mvn -q -e -DskipTests dependency:go-offline || true

# Copy sources and build
COPY src ./src
RUN mvn -q -DskipTests package

# Runtime stage
FROM eclipse-temurin:21-jre
WORKDIR /app

# Create directory for H2 file-based DB
VOLUME ["/data"]

# Copy jar
COPY --from=build /app/target/todo-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java","-jar","/app/app.jar"]
services:
  app:
    build: .
    image: example/todo-spring-boot:latest
    ports:
      - "8080:8080"
    environment:
      - SPRING_PROFILES_ACTIVE=default
    volumes:
      - todo-data:/data
    restart: unless-stopped

volumes:
  todo-data: {}
krzysztof@25940 12-java-spring-boot % docker compose up -d --build
[+] Building 49.0s (19/19) FINISHED                                                                                                         
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 736B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 567B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/eclipse-temurin:21-jre                                                              1.4s
 => [internal] load metadata for docker.io/library/maven:3.9-eclipse-temurin-21                                                        1.4s
 => [auth] library/eclipse-temurin:pull token for registry-1.docker.io                                                                 0.0s
 => [auth] library/maven:pull token for registry-1.docker.io                                                                           0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 115B                                                                                                      0.0s
 => [build 1/6] FROM docker.io/library/maven:3.9-eclipse-temurin-21@sha256:99e61abcff91a9b1333463bd8451fb18495d6eba9250ac66a338b518f  11.4s
 => => resolve docker.io/library/maven:3.9-eclipse-temurin-21@sha256:99e61abcff91a9b1333463bd8451fb18495d6eba9250ac66a338b518f8278320  0.0s
 => => sha256:540e7b237472643407cee3c577ce2973446235ad6fe28c358a4268067d649c21 154B / 154B                                             0.1s
 => => sha256:96cd51eaaf9aa219c943da6b482f612cd215cfa5124b23e4bb657cef8e9c475f 848B / 848B                                             0.1s
 => => sha256:b40f053b9dceeb30143f4175a0fa55e28ea8b614682c741498f9353504651427 9.36MB / 9.36MB                                         1.3s
 => => sha256:f029f71136490380f66e159a259edc8d9da989ce455f5f410c1a3e95981b1d0e 25.00MB / 25.00MB                                       2.6s
 => => sha256:9a94325f190ee99d3bf1b6b4854a549f64e07ca224495a92a1f75302ee33b194 2.46kB / 2.46kB                                         0.2s
 => => sha256:c7690fc445600d3a3145a823fa119377a8999bc2e3224af729c6d14d84a6a322 160B / 160B                                             0.2s
 => => sha256:470ed8566c78f4cc209ea0e7e534cfed2b1a537a57f4e3d2fda403c521b5d373 24.15MB / 24.15MB                                       1.1s
 => => sha256:328631f65d6699dfa69c6271a83beec75204e621b8e4f7aa6db285127dab330f 156.41MB / 156.41MB                                     5.9s
 => => sha256:8a38824eedc553ba80cf1eb7df278a003340f7409fd4b9002bce07db8840a9a2 28.94MB / 28.94MB                                       5.5s
 => => extracting sha256:8a38824eedc553ba80cf1eb7df278a003340f7409fd4b9002bce07db8840a9a2                                              0.7s
 => => extracting sha256:470ed8566c78f4cc209ea0e7e534cfed2b1a537a57f4e3d2fda403c521b5d373                                              0.5s
 => => extracting sha256:328631f65d6699dfa69c6271a83beec75204e621b8e4f7aa6db285127dab330f                                              1.3s
 => => extracting sha256:c7690fc445600d3a3145a823fa119377a8999bc2e3224af729c6d14d84a6a322                                              0.0s
 => => extracting sha256:9a94325f190ee99d3bf1b6b4854a549f64e07ca224495a92a1f75302ee33b194                                              0.0s
 => => extracting sha256:f029f71136490380f66e159a259edc8d9da989ce455f5f410c1a3e95981b1d0e                                              0.5s
 => => extracting sha256:b40f053b9dceeb30143f4175a0fa55e28ea8b614682c741498f9353504651427                                              0.1s
 => => extracting sha256:96cd51eaaf9aa219c943da6b482f612cd215cfa5124b23e4bb657cef8e9c475f                                              0.0s
 => => extracting sha256:540e7b237472643407cee3c577ce2973446235ad6fe28c358a4268067d649c21                                              0.0s
 => [stage-1 1/3] FROM docker.io/library/eclipse-temurin:21-jre@sha256:0b99b3376fbb50dbf9c0af8535fdd5b8eb0d3fdfc8b1e4967f383b6919f690  9.6s
 => => resolve docker.io/library/eclipse-temurin:21-jre@sha256:0b99b3376fbb50dbf9c0af8535fdd5b8eb0d3fdfc8b1e4967f383b6919f6901a        0.0s
 => => sha256:e339e820d3c78cac804ced84ef6a991118bc362fb05d593a16ef82d33c2c9562 2.46kB / 2.46kB                                         0.1s
 => => sha256:f4ca69fd286fac953431c4f49fb9ef88db0a9cefa2639320bb13ac15b3ffd61b 158B / 158B                                             0.3s
 => => sha256:82a2ce41b411e7f36a6537f25636ec079a5e6647180fd0c988d9e82e724dc8f6 52.39MB / 52.39MB                                       8.6s
 => => sha256:e68f7f4a6be28b9e6a7ee7ffb00eda69dc4772655fa8b13c2973af2128dffff3 19.95MB / 19.95MB                                       1.5s
 => => extracting sha256:e68f7f4a6be28b9e6a7ee7ffb00eda69dc4772655fa8b13c2973af2128dffff3                                              0.3s
 => => extracting sha256:82a2ce41b411e7f36a6537f25636ec079a5e6647180fd0c988d9e82e724dc8f6                                              0.9s
 => => extracting sha256:f4ca69fd286fac953431c4f49fb9ef88db0a9cefa2639320bb13ac15b3ffd61b                                              0.0s
 => => extracting sha256:e339e820d3c78cac804ced84ef6a991118bc362fb05d593a16ef82d33c2c9562                                              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 8.01kB                                                                                                    0.0s
 => [stage-1 2/3] WORKDIR /app                                                                                                         0.1s
 => [build 2/6] WORKDIR /app                                                                                                           0.1s
 => [build 3/6] COPY pom.xml .                                                                                                         0.0s
 => [build 4/6] RUN mvn -q -e -DskipTests dependency:go-offline || true                                                               30.5s
 => [build 5/6] COPY src ./src                                                                                                         0.0s
 => [build 6/6] RUN mvn -q -DskipTests package                                                                                         3.9s
 => [stage-1 3/3] COPY --from=build /app/target/todo-0.0.1-SNAPSHOT.jar app.jar                                                        0.1s
 => exporting to image                                                                                                                 1.2s
 => => exporting layers                                                                                                                1.0s
 => => exporting manifest sha256:d47655d28a07e20f584af8e92baa35a8c006a9d67cdd7578388d41e570628bb1                                      0.0s
 => => exporting config sha256:1b000813799ce0ddf852bc4028ea52783627e228059456df05d2b0efada992fa                                        0.0s
 => => exporting attestation manifest sha256:77c1f5f762138cadf76d65613c9e9e7eb340bbbf779520240e891e7d22ac2005                          0.0s
 => => exporting manifest list sha256:7c7a6fe12574084b72ab3a15e3835da83d91f5a5cee07d3795955b33e6b2706a                                 0.0s
 => => naming to docker.io/example/todo-spring-boot:latest                                                                             0.0s
 => => unpacking to docker.io/example/todo-spring-boot:latest                                                                          0.2s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 4/4
 ✔ Image example/todo-spring-boot:latest Built                                                                                         49.1s
 ✔ Volume 12-java-spring-boot_todo-data  Created                                                                                        0.0s
 ✔ Network 12-java-spring-boot_default   Created                                                                                        0.0s
 ✔ Container 12-java-spring-boot-app-1   Started                                                                                        0.1s
krzysztof@25940 12-java-spring-boot % docker compose ps
NAME                        IMAGE                             COMMAND                  SERVICE   CREATED        STATUS        PORTS
12-java-spring-boot-app-1   example/todo-spring-boot:latest   "java -jar /app/app.…"   app       1 second ago   Up 1 second   0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp
krzysztof@25940 12-java-spring-boot % docker compose logs --tail 40
app-1  | 
app-1  |   .   ____          _            __ _ _
app-1  |  /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
app-1  | ( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
app-1  |  \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
app-1  |   '  |____| .__|_| |_|_| |_\__, | / / / /
app-1  |  =========|_|==============|___/=/_/_/_/
app-1  | 
app-1  |  :: Spring Boot ::                (v3.3.4)
app-1  | 
app-1  | 2026-11-09T09:42:07.204Z  INFO 1 --- [           main] com.example.todo.TodoApplication         : Starting TodoApplication using Java 21.0.13 with PID 1 (/app/app.jar started by root in /app)
app-1  | 2026-11-09T09:42:07.208Z  INFO 1 --- [           main] com.example.todo.TodoApplication         : The following 1 profile is active: "default"
app-1  | 2026-11-09T09:42:07.946Z  INFO 1 --- [           main] .s.d.r.c.RepositoryConfigurationDelegate : Bootstrapping Spring Data JPA repositories in DEFAULT mode.
app-1  | 2026-11-09T09:42:07.985Z  INFO 1 --- [           main] .s.d.r.c.RepositoryConfigurationDelegate : Finished Spring Data repository scanning in 35 ms. Found 1 JPA repository interface.
app-1  | 2026-11-09T09:42:08.303Z  INFO 1 --- [           main] o.s.b.w.embedded.tomcat.TomcatWebServer  : Tomcat initialized with port 8080 (http)
app-1  | 2026-11-09T09:42:08.313Z  INFO 1 --- [           main] o.apache.catalina.core.StandardService   : Starting service [Tomcat]
app-1  | 2026-11-09T09:42:08.313Z  INFO 1 --- [           main] o.apache.catalina.core.StandardEngine    : Starting Servlet engine: [Apache Tomcat/10.1.30]
app-1  | 2026-11-09T09:42:08.329Z  INFO 1 --- [           main] o.a.c.c.C.[Tomcat].[localhost].[/]       : Initializing Spring embedded WebApplicationContext
app-1  | 2026-11-09T09:42:08.330Z  INFO 1 --- [           main] w.s.c.ServletWebServerApplicationContext : Root WebApplicationContext: initialization completed in 1082 ms
app-1  | 2026-11-09T09:42:08.349Z  INFO 1 --- [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Starting...
app-1  | 2026-11-09T09:42:08.477Z  INFO 1 --- [           main] com.zaxxer.hikari.pool.HikariPool        : HikariPool-1 - Added connection conn0: url=jdbc:h2:file:/data/todo-db user=SA
app-1  | 2026-11-09T09:42:08.478Z  INFO 1 --- [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Start completed.
app-1  | 2026-11-09T09:42:08.486Z  INFO 1 --- [           main] o.s.b.a.h2.H2ConsoleAutoConfiguration    : H2 console available at '/h2-console'. Database available at 'jdbc:h2:file:/data/todo-db'
app-1  | 2026-11-09T09:42:08.580Z  INFO 1 --- [           main] o.hibernate.jpa.internal.util.LogHelper  : HHH000204: Processing PersistenceUnitInfo [name: default]
app-1  | 2026-11-09T09:42:08.615Z  INFO 1 --- [           main] org.hibernate.Version                    : HHH000412: Hibernate ORM core version 6.5.3.Final
app-1  | 2026-11-09T09:42:08.632Z  INFO 1 --- [           main] o.h.c.internal.RegionFactoryInitiator    : HHH000026: Second-level cache disabled
app-1  | 2026-11-09T09:42:08.825Z  INFO 1 --- [           main] o.s.o.j.p.SpringPersistenceUnitInfo      : No LoadTimeWeaver setup: ignoring JPA class transformer
krzysztof@25940 12-java-spring-boot % curl -s http://localhost:8080/ | head -c 400; echo
{"timestamp":"2026-11-09T09:42:11.509+00:00","status":404,"error":"Not Found","path":"/"}
krzysztof@25940 12-java-spring-boot % docker compose down
[+] down 2/2
 ✔ Container 12-java-spring-boot-app-1 Removed                                                                                          0.1s
 ✔ Network 12-java-spring-boot_default Removed                                                                                          0.1s
```


**Screenshot:**

![Spring Boot](images/screenshot-05.png)

---

##### Ćwiczenie 6.1 - Go multi-stage

**Opis:** Przykładowa aplikacja Go z kursu: porównanie `Dockerfile.single` i `Dockerfile.multi`.

**Użyte polecenia:**

```bash
cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/06-msb'
docker build -t go-single -f Dockerfile.single .
docker build -t go-multi -f Dockerfile.multi .
docker images | grep go-
```

**Wynik działania:**

`go-single` ~440MB, `go-multi` ~6.87MB - wyraźna redukcja rozmiaru multi-stage.


```text
krzysztof@25940 12-java-spring-boot % cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/06-msb' && cat Dockerfile.single && echo '====' && cat Dockerfile.multi && echo '====' && cat main.go
# Jednostopniowy build: kompilacja i runtime w jednym obrazie
FROM golang:1.22-alpine

# Instalujemy narzędzia i budujemy aplikację wewnątrz finalnego obrazu
WORKDIR /app

# Najpierw zależności modułów (dla lepszego cache) - w tym przykładzie brak innych plików
COPY go.mod ./
RUN go mod download

# Kopiujemy źródła i budujemy binarkę
COPY main.go ./
RUN go build -o server .

# Konfiguracja uruchomieniowa
ENV PORT=8080
EXPOSE 8080

# Uruchamiamy skompilowaną binarkę - ale w obrazie nadal zostaje pełny toolchain Go
CMD ["./server"]
====
# Multi-stage build: lekkie finalne środowisko bez toolchaina
# 1) Etap buildera: kompilacja binarki
FROM golang:1.22-alpine AS builder

WORKDIR /src

# Pobieramy zależności modułów (cache warstw)
COPY go.mod ./
RUN go mod download

# Kopiujemy źródła i budujemy statyczną binarkę
COPY main.go ./
# Kompilujemy bez CGO, dzięki czemu możemy uruchamiać na obrazie "scratch"
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags "-s -w" -o /app/server .

# 2) Finalny etap: ultra-lekki obraz runtime
FROM scratch

# Zmienna środowiskowa i port
ENV PORT=8080
EXPOSE 8080

# Kopiujemy binarkę z etapu buildera do finalnego obrazu
COPY --from=builder /app/server /server

# Proces startowy
ENTRYPOINT ["/server"]
====
package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		fmt.Fprintf(w, "Hello from 06-msb example! Multi-stage build demo.\n")
	})

	log.Printf("Server listening on :%s", port)
	if err := http.ListenAndServe(":"+port, nil); err != nil {
		log.Fatal(err)
	}
}
krzysztof@25940 06-msb % docker build -t go-single -f Dockerfile.single .
[+] Building 12.0s (12/12) FINISHED                                                                                           docker:colima
 => [internal] load build definition from Dockerfile.single                                                                            0.0s
 => => transferring dockerfile: 602B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/golang:1.22-alpine                                                                  1.4s
 => [auth] library/golang:pull token for registry-1.docker.io                                                                          0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 205B                                                                                                      0.0s
 => [1/6] FROM docker.io/library/golang:1.22-alpine@sha256:1699c10032ca2582ec89a24a1312d986a3f094aed3d5c1147b19880afe40e052            2.0s
 => => resolve docker.io/library/golang:1.22-alpine@sha256:1699c10032ca2582ec89a24a1312d986a3f094aed3d5c1147b19880afe40e052            0.0s
 => => sha256:4861bab1ea04dbb3dd5482b1705d41beefe250163e513588e8a7529ed76d351c 127B / 127B                                             0.1s
 => => sha256:fa1868c9f11e67c6a569d83fd91d32a555c8f736e46d134152ae38157607d910 297.86kB / 297.86kB                                     0.3s
 => => sha256:52f827f723504aa3325bb5a54247f0dc4b92bb72569525bc951532c4ef679bd4 3.99MB / 3.99MB                                         0.5s
 => => extracting sha256:52f827f723504aa3325bb5a54247f0dc4b92bb72569525bc951532c4ef679bd4                                              0.1s
 => => extracting sha256:fa1868c9f11e67c6a569d83fd91d32a555c8f736e46d134152ae38157607d910                                              0.0s
 => => extracting sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4                                              1.4s
 => => extracting sha256:4861bab1ea04dbb3dd5482b1705d41beefe250163e513588e8a7529ed76d351c                                              0.0s
 => => extracting sha256:4f4fb700ef54461cfa02571ae0db9a0dc1e0cdb5577484a6d75e68dc38e8acc1                                              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 577B                                                                                                      0.0s
 => [2/6] WORKDIR /app                                                                                                                 0.1s
 => [3/6] COPY go.mod ./                                                                                                               0.1s
 => [4/6] RUN go mod download                                                                                                          0.1s
 => [5/6] COPY main.go ./                                                                                                              0.0s
 => [6/6] RUN go build -o server .                                                                                                     6.3s
 => exporting to image                                                                                                                 1.9s
 => => exporting layers                                                                                                                1.6s
 => => exporting manifest sha256:6d036a62bc19c23b557fe8d994a7246988fd9b36593697bc9dfdc6ee8fadd790                                      0.0s
 => => exporting config sha256:d4e88b3a1e060704b11bfe4623c21a860b5bffa0d2897718abd3f1340f3c3b99                                        0.0s
 => => exporting attestation manifest sha256:f5580c83dd4fdb2ab137e5870003260cdb7a474052c850660173014d99bcfe74                          0.0s
 => => exporting manifest list sha256:83938e85cc0b663f388146728324b6deb883a965539494478951bbc5476b5a21                                 0.0s
 => => naming to docker.io/library/go-single:latest                                                                                    0.0s
 => => unpacking to docker.io/library/go-single:latest                                                                                 0.3s
krzysztof@25940 06-msb % docker build -t go-multi -f Dockerfile.multi .
[+] Building 7.1s (12/12) FINISHED                                                                                            docker:colima
 => [internal] load build definition from Dockerfile.multi                                                                             0.0s
 => => transferring dockerfile: 773B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/golang:1.22-alpine                                                                  0.2s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 205B                                                                                                      0.0s
 => CACHED [builder 1/6] FROM docker.io/library/golang:1.22-alpine@sha256:1699c10032ca2582ec89a24a1312d986a3f094aed3d5c1147b19880afe4  0.0s
 => => resolve docker.io/library/golang:1.22-alpine@sha256:1699c10032ca2582ec89a24a1312d986a3f094aed3d5c1147b19880afe40e052            0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 54B                                                                                                       0.0s
 => [builder 2/6] WORKDIR /src                                                                                                         0.1s
 => [builder 3/6] COPY go.mod ./                                                                                                       0.0s
 => [builder 4/6] RUN go mod download                                                                                                  0.1s
 => [builder 5/6] COPY main.go ./                                                                                                      0.0s
 => [builder 6/6] RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags "-s -w" -o /app/server .                                 6.4s
 => [stage-1 1/1] COPY --from=builder /app/server /server                                                                              0.0s
 => exporting to image                                                                                                                 0.2s
 => => exporting layers                                                                                                                0.2s
 => => exporting manifest sha256:dfb077ec2b26c53fccb5ea1115a10bf6c4696d5c4ea0f80882288e95bc0e48cd                                      0.0s
 => => exporting config sha256:0c89390cd152144f1f5b4ec709afc51db0144a49c27b19384c7d9e75dad541b8                                        0.0s
 => => exporting attestation manifest sha256:ff3fb4699754cc49a99e5a1265c983431a96eaca4f598a23eda1d4f070a9f1a1                          0.0s
 => => exporting manifest list sha256:9c51fd408f08a58d9de034cee9c7c977d015b72b760322feb9dbb70581edab38                                 0.0s
 => => naming to docker.io/library/go-multi:latest                                                                                     0.0s
 => => unpacking to docker.io/library/go-multi:latest                                                                                  0.0s
krzysztof@25940 06-msb % docker images | grep go-
04-django-web:latest                                   a2ca749a85d1        293MB         58.5MB        
django-app:v1                                          d4d1d8b59ab2        273MB         53.5MB        
django-project-web:latest                              5cee23dfd903        293MB         58.5MB        
go-app:multi                                           0c64e8077e89       10.5MB         3.79MB        
go-app:single                                          f73b5f12fe44        1.3GB          308MB        
go-multi:latest                                        9c51fd408f08       6.87MB         2.09MB        
go-single:latest                                       83938e85cc0b        440MB         89.7MB        
mongo-express:1.0.2-20                                 30fc63337793        295MB           62MB        
```


**Screenshot:**

![Go multi-stage sizes](images/screenshot-06.png)

---

#### Zadania do samodzielnego wykonania

##### Zadanie 1 - Własny projekt: Lista zakupów (Node.js + Express)

**Opis:** Własna, prosta aplikacja „Lista zakupów” napisana na potrzeby zadania: API REST w Node.js/Express (`GET /api/items`, `POST /api/items`, `DELETE /api/items/:id`, `GET /health`), dane trzymane w pamięci. Źródła i konfiguracja w [`pliki/lista-zakupow/`](pliki/lista-zakupow/): `server.js`, `package.json` z przypiętą wersją `express` 4.21.2 i `package-lock.json`, `.dockerignore` (bez `node_modules`, `.env`), `Dockerfile` (`node:22-slim`, `npm ci --omit=dev`, użytkownik `node`, HEALTHCHECK na `/health`) oraz `docker-compose.yaml` (port 8090). Test: dodanie dwóch pozycji, lista, usunięcie pozycji (HTTP 204), sprawdzenie użytkownika w kontenerze.

**Użyte polecenia:**

```bash
cd lab_7/pliki/lista-zakupow
ls -la
cat Dockerfile .dockerignore docker-compose.yaml
docker compose up -d --build
sleep 5
docker compose ps
curl -s http://localhost:8090/health; echo
curl -s -X POST http://localhost:8090/api/items -H "Content-Type: application/json" -d '{"name":"mleko","qty":2}'; echo
curl -s -X POST http://localhost:8090/api/items -H "Content-Type: application/json" -d '{"name":"chleb"}'; echo
curl -s http://localhost:8090/api/items; echo
curl -s -X DELETE -o /dev/null -w "%{http_code}\n" http://localhost:8090/api/items/1
curl -s http://localhost:8090/api/items; echo
docker compose exec api whoami
docker compose down
```

**Wynik działania:**

Obraz `lista-zakupow:v1` zbudowany, kontener `(healthy)`, API dodaje, listuje i usuwa pozycje, proces działa jako `node`.

```text
krzysztof@25940 containerized-applications-labs % cd lab_7/pliki/lista-zakupow
krzysztof@25940 lista-zakupow % ls -la
total 128
drwxr-xr-x@ 12 krzysztof  staff    384  4 gru 18:04 .
drwx------  10 krzysztof  staff    320  4 gru 18:04 ..
-rw-r--r--@  1 krzysztof  staff     85  4 gru 18:04 .dockerignore
-rw-r--r--@  1 krzysztof  staff     35  4 gru 18:04 .env.example
-rw-r--r--@  1 krzysztof  staff    981  4 gru 18:04 docker-compose.good.yaml
-rw-r--r--@  1 krzysztof  staff     89  4 gru 18:04 docker-compose.yaml
-rw-r--r--@  1 krzysztof  staff    348  4 gru 18:13 Dockerfile
-rw-r--r--@  1 krzysztof  staff    633  4 gru 18:13 Dockerfile.opt
drwxr-xr-x@  3 krzysztof  staff     96  4 gru 18:04 nginx
-rw-r--r--@  1 krzysztof  staff  29755  4 gru 18:04 package-lock.json
-rw-r--r--@  1 krzysztof  staff    239  4 gru 18:04 package.json
-rw-r--r--@  1 krzysztof  staff   1277  4 gru 18:04 server.js
krzysztof@25940 lista-zakupow % cat Dockerfile .dockerignore docker-compose.yaml
FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --start-interval=2s CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
node_modules
npm-debug.log
.env
Dockerfile*
docker-compose*.yaml
nginx
.dockerignore
services:
  api:
    build: .
    image: lista-zakupow:v1
    ports:
      - "8090:3000"
krzysztof@25940 lista-zakupow % docker compose up -d --build
[+] Building 4.9s (12/12) FINISHED                                                                                                          
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 647B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 387B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/node:22-slim                                                                        1.4s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 125B                                                                                                      0.0s
 => [1/5] FROM docker.io/library/node:22-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb                  2.4s
 => => resolve docker.io/library/node:22-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb                  0.0s
 => => sha256:9fe1c356e323ea430bdf1f8946cf3a3bb4ce90445f22aefeb16b63f931d0f007 446B / 446B                                             0.1s
 => => sha256:554452bf9594dae031b6e20e06e2df5ca7da3a17616a5ffb88c74d50d7acffa8 1.71MB / 1.71MB                                         0.3s
 => => sha256:8bb20b278fc7393990169b04560e84cec5828651fc1a4a2d22be8db47adac174 50.04MB / 50.04MB                                       1.7s
 => => sha256:ffa9850d80ac251f798759e70d13f5b23247104cdbc29529ac33da67803dc709 3.30kB / 3.30kB                                         0.5s
 => => sha256:7f1aa0b5c351d0542b2066749ed47608e5873bcdd1fd14f4df6f0a05cac02f8e 28.14MB / 28.14MB                                       1.4s
 => => extracting sha256:7f1aa0b5c351d0542b2066749ed47608e5873bcdd1fd14f4df6f0a05cac02f8e                                              0.3s
 => => extracting sha256:ffa9850d80ac251f798759e70d13f5b23247104cdbc29529ac33da67803dc709                                              0.0s
 => => extracting sha256:8bb20b278fc7393990169b04560e84cec5828651fc1a4a2d22be8db47adac174                                              0.4s
 => => extracting sha256:554452bf9594dae031b6e20e06e2df5ca7da3a17616a5ffb88c74d50d7acffa8                                              0.0s
 => => extracting sha256:9fe1c356e323ea430bdf1f8946cf3a3bb4ce90445f22aefeb16b63f931d0f007                                              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 31.40kB                                                                                                   0.0s
 => [2/5] WORKDIR /app                                                                                                                 0.1s
 => [3/5] COPY package.json package-lock.json ./                                                                                       0.0s
 => [4/5] RUN npm ci --omit=dev                                                                                                        0.6s
 => [5/5] COPY server.js ./                                                                                                            0.0s
 => exporting to image                                                                                                                 0.2s
 => => exporting layers                                                                                                                0.1s
 => => exporting manifest sha256:46f4ebbe7f7d72e756049cdfbb36317df34158f70e6362c2fe2b6d8f8214e11d                                      0.0s
 => => exporting config sha256:b68b0aac4dd098a76f69174981e1bb4abad0b6d7af0c49544c3c530dce592233                                        0.0s
 => => exporting attestation manifest sha256:be8b486e42ee93d0ed10fc091e0d51541e091844e90edbd9579dfc0536b59f87                          0.0s
 => => exporting manifest list sha256:55d11a323b74ec43a4f96911a48a7f26cb6256f59534e510d28d65e30629cbc3                                 0.0s
 => => naming to docker.io/library/lista-zakupow:v1                                                                                    0.0s
 => => unpacking to docker.io/library/lista-zakupow:v1                                                                                 0.1s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 3/3
 ✔ Image lista-zakupow:v1        Built                                                                                                  4.9s
 ✔ Network lista-zakupow_default Created                                                                                                0.0s
 ✔ Container lista-zakupow-api-1 Started                                                                                                0.1s
krzysztof@25940 lista-zakupow % sleep 5
krzysztof@25940 lista-zakupow % docker compose ps
NAME                  IMAGE              COMMAND                  SERVICE   CREATED          STATUS                    PORTS
lista-zakupow-api-1   lista-zakupow:v1   "docker-entrypoint.s…"   api       18 seconds ago   Up 17 seconds (healthy)   0.0.0.0:8090->3000/tcp, [::]:8090->3000/tcp
krzysztof@25940 lista-zakupow % curl -s http://localhost:8090/health; echo
{"status":"ok","host":"d10b8b25cb54","items":0}
krzysztof@25940 lista-zakupow % curl -s -X POST http://localhost:8090/api/items -H "Content-Type: application/json" -d '{"name":"mleko","qty":2}'; echo
{"id":1,"name":"mleko","qty":2}
krzysztof@25940 lista-zakupow % curl -s -X POST http://localhost:8090/api/items -H "Content-Type: application/json" -d '{"name":"chleb"}'; echo
{"id":2,"name":"chleb","qty":1}
krzysztof@25940 lista-zakupow % curl -s http://localhost:8090/api/items; echo
[{"id":1,"name":"mleko","qty":2},{"id":2,"name":"chleb","qty":1}]
krzysztof@25940 lista-zakupow % curl -s -X DELETE -o /dev/null -w "%{http_code}\n" http://localhost:8090/api/items/1
204
krzysztof@25940 lista-zakupow % curl -s http://localhost:8090/api/items; echo
[{"id":2,"name":"chleb","qty":1}]
krzysztof@25940 lista-zakupow % docker compose exec api whoami
node
krzysztof@25940 lista-zakupow % docker compose down
[+] down 2/2
 ✔ Container lista-zakupow-api-1 Removed                                                                                               10.1s
 ✔ Network lista-zakupow_default Removed                                                                                                0.1s
```


**Screenshot:**

![Z1 Lista zakupów](images/zadanie-1.png)

---

##### Zadanie 2 - Optymalizacja Dockerfile

**Opis:** Optymalizacja `Dockerfile` z Z1 w `Dockerfile.opt`: multi-stage (etap `deps` instaluje tylko zależności produkcyjne i czyści cache npm, etap końcowy kopiuje gotowe `node_modules`), mniejszy obraz bazowy `node:22-alpine` zamiast `node:22-slim`, pliki z `--chown=node:node`, `USER node`, `NODE_ENV=production` i HEALTHCHECK z `--start-period`/`--retries`.

| Obraz | Baza | Rozmiar |
|-------|------|---------|
| `lista-zakupow:v1` | `node:22-slim`, jeden etap | 359MB |
| `lista-zakupow:opt` | `node:22-alpine`, multi-stage | 240MB |

Redukcja o 119MB (ok. 33%). Obraz `opt` uruchomiony testowo: status `(healthy)`, `/health` odpowiada, użytkownik `node`.

**Użyte polecenia:**

```bash
cat Dockerfile.opt
docker build -f Dockerfile.opt -t lista-zakupow:opt .
docker images lista-zakupow --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}\t{{.ID}}"
docker run -d --name lz-opt -p 8090:3000 lista-zakupow:opt
sleep 5
docker ps --filter name=lz-opt --format "table {{.Names}}\t{{.Image}}\t{{.Status}}"
curl -s http://localhost:8090/health; echo
docker exec lz-opt whoami
docker rm -f lz-opt
```

**Wynik działania:**

```text
krzysztof@25940 lista-zakupow % cat Dockerfile.opt
# Etap 1: instalacja zależności produkcyjnych
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Etap 2: obraz uruchomieniowy
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json server.js ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --start-interval=2s --retries=3 CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
krzysztof@25940 lista-zakupow % docker build -f Dockerfile.opt -t lista-zakupow:opt .
[+] Building 5.0s (11/11) FINISHED                                                                                            docker:colima
 => [internal] load build definition from Dockerfile.opt                                                                               0.0s
 => => transferring dockerfile: 676B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/node:22-alpine                                                                      1.3s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 125B                                                                                                      0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 101B                                                                                                      0.0s
 => [deps 1/4] FROM docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a           2.6s
 => => resolve docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a                0.0s
 => => sha256:d7c36ecc3656baea124618f97c50a789bc3876090882a45ef8fb1d053deb7c38 443B / 443B                                             0.1s
 => => sha256:bec7aaabd7f9f12cfce96e50f7ed6cca9da43db1dcce21d8b302e2d16db7cd6e 1.26MB / 1.26MB                                         0.5s
 => => sha256:1d0a7305242947ff5acc28f1d1658e557b48f99d0f8173d83cdb90950dd8a154 55.70MB / 55.70MB                                       2.1s
 => => sha256:b90627b8f4292fd3cb63f0f27f0b11c37f04ba88ef3b78d4948ea0ace18c85e9 4.19MB / 4.19MB                                         0.8s
 => => extracting sha256:b90627b8f4292fd3cb63f0f27f0b11c37f04ba88ef3b78d4948ea0ace18c85e9                                              0.1s
 => => extracting sha256:1d0a7305242947ff5acc28f1d1658e557b48f99d0f8173d83cdb90950dd8a154                                              0.4s
 => => extracting sha256:bec7aaabd7f9f12cfce96e50f7ed6cca9da43db1dcce21d8b302e2d16db7cd6e                                              0.0s
 => => extracting sha256:d7c36ecc3656baea124618f97c50a789bc3876090882a45ef8fb1d053deb7c38                                              0.0s
 => [deps 2/4] WORKDIR /app                                                                                                            0.1s
 => [deps 3/4] COPY package.json package-lock.json ./                                                                                  0.0s
 => [deps 4/4] RUN npm ci --omit=dev && npm cache clean --force                                                                        0.8s
 => [stage-1 3/4] COPY --from=deps --chown=node:node /app/node_modules ./node_modules                                                  0.0s 
 => [stage-1 4/4] COPY --chown=node:node package.json server.js ./                                                                     0.0s 
 => exporting to image                                                                                                                 0.1s 
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:e0ddbb393298169b555cb626e1413f293049521b70836bbe311aadeeeb4e4902                                      0.0s
 => => exporting config sha256:fff87da650f72ae1f2f43afbf7681b57fb6a9de829386d18f4da76646ad4f53a                                        0.0s
 => => exporting attestation manifest sha256:d64e011f6de92849618c0f62b2b480a7da30e663212c8d9559df67cf379cfaae                          0.0s
 => => exporting manifest list sha256:37f6e85b934bbaa3aeb0446f52a3710505bf757f9d1bd38ec2716d895ea2a605                                 0.0s
 => => naming to docker.io/library/lista-zakupow:opt                                                                                   0.0s
 => => unpacking to docker.io/library/lista-zakupow:opt                                                                                0.0s
krzysztof@25940 lista-zakupow % docker images lista-zakupow --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}\t{{.ID}}"
REPOSITORY:TAG      SIZE      IMAGE ID
lista-zakupow:opt   240MB     37f6e85b934b
lista-zakupow:v1    359MB     55d11a323b74
krzysztof@25940 lista-zakupow % docker run -d --name lz-opt -p 8090:3000 lista-zakupow:opt
d64012cbdda74a5f4d921cb30af51bb57b2f0551bd23e0959712467ae1f87a9c
krzysztof@25940 lista-zakupow % sleep 5
krzysztof@25940 lista-zakupow % docker ps --filter name=lz-opt --format "table {{.Names}}\t{{.Image}}\t{{.Status}}"
NAMES     IMAGE               STATUS
lz-opt    lista-zakupow:opt   Up 8 seconds (healthy)
krzysztof@25940 lista-zakupow % curl -s http://localhost:8090/health; echo
{"status":"ok","host":"d64012cbdda7","items":0}
krzysztof@25940 lista-zakupow % docker exec lz-opt whoami
node
krzysztof@25940 lista-zakupow % docker rm -f lz-opt
lz-opt
```


**Screenshot:**

![Optymalizacja](images/zadanie-2.png)

---

##### Zadanie 3 - Best practices zastosowane we własnym projekcie

**Opis:** Na podstawie przykładów `08-best-practices-dockerfile` (python-bad vs python-good) i `09-best-practices-docker-compose` (bad vs good) przygotowano `docker-compose.good.yaml` dla Listy zakupów. Zastosowane praktyki:

- obraz API z Z2 (multi-stage, Alpine, nie-root, HEALTHCHECK) i przypięty tag `nginx:1.27-alpine` zamiast `latest`;
- reverse proxy nginx (`nginx/default.conf`) jako jedyna usługa z opublikowanym portem (8091);
- osobne sieci: `frontend` (proxy) i `backend` z `internal: true` (API bez wyjścia na zewnątrz i bez portu na hoście);
- `healthcheck` API i `depends_on` z `condition: service_healthy`;
- `restart: unless-stopped`, wspólny blok logowania `json-file` z `max-size: 10m` i `max-file: 3`;
- konfiguracja z `.env` (`env_file` i port `${HOST_PORT:-8091}`), w repozytorium tylko `.env.example`, a `.env` jest w `.dockerignore` i usunięty po teście;
- `init: true` - proces init przekazuje sygnały do Node.js, więc zatrzymanie trwa 0.1s zamiast 10.1s jak w Z1.

**Użyte polecenia:**

```bash
cat docker-compose.good.yaml
cat nginx/default.conf .env.example
cp .env.example .env
docker compose -f docker-compose.good.yaml config --quiet && echo "config OK"
docker compose -f docker-compose.good.yaml up -d --build
docker compose -f docker-compose.good.yaml ps
curl -s -X POST http://localhost:8091/api/items -H "Content-Type: application/json" -d '{"name":"jabłka","qty":6}'; echo
curl -s http://localhost:8091/api/items; echo
curl -s http://localhost:8091/health; echo
docker network ls --filter name=lista-zakupow-good
docker network inspect lista-zakupow-good_backend --format "backend internal={{.Internal}}"
docker inspect lista-zakupow-good-api-1 --format "restart={{.HostConfig.RestartPolicy.Name}} init={{.HostConfig.Init}} log={{.HostConfig.LogConfig.Type}} {{.HostConfig.LogConfig.Config}} user={{.Config.User}}"
docker compose -f docker-compose.good.yaml exec api wget -q -O- -T 3 http://example.com || echo "brak wyjscia do internetu z sieci backend"
docker compose -f docker-compose.good.yaml down
rm .env
ls -a
```

**Wynik działania:**

API dostępne tylko przez nginx na porcie 8091, sieć `backend` ma `internal=true` (z API nie da się połączyć z internetem), restart, init, limity logów i użytkownik `node` potwierdzone przez `docker inspect`.

```text
krzysztof@25940 lista-zakupow % cat docker-compose.good.yaml
name: lista-zakupow-good

x-logging: &default-logging
  driver: json-file
  options:
    max-size: "10m"
    max-file: "3"

services:
  api:
    build:
      context: .
      dockerfile: Dockerfile.opt
    image: lista-zakupow:opt
    init: true
    env_file: .env
    environment:
      PORT: "3000"
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 5s
    networks:
      - backend
    restart: unless-stopped
    logging: *default-logging

  proxy:
    image: nginx:1.27-alpine
    ports:
      - "${HOST_PORT:-8091}:80"
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      api:
        condition: service_healthy
    networks:
      - frontend
      - backend
    restart: unless-stopped
    logging: *default-logging

networks:
  frontend:
  backend:
    internal: true
krzysztof@25940 lista-zakupow % cat nginx/default.conf .env.example
server {
    listen 80;
    location / {
        proxy_pass http://api:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
HOST_PORT=8091
NODE_ENV=production
krzysztof@25940 lista-zakupow % cp .env.example .env
krzysztof@25940 lista-zakupow % docker compose -f docker-compose.good.yaml config --quiet && echo "config OK"
config OK
krzysztof@25940 lista-zakupow % docker compose -f docker-compose.good.yaml up -d --build
[+] up 11/11
 ✔ Image nginx:1.27-alpine Pulled                                                                                                       3.4s
[+] Building 0.7s (13/13) FINISHED                                                                                                          
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 657B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile.opt                                                                               0.0s
 => => transferring dockerfile: 676B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/node:22-alpine                                                                      0.5s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 125B                                                                                                      0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 101B                                                                                                      0.0s
 => [deps 1/4] FROM docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a           0.0s
 => => resolve docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a                0.0s
 => CACHED [deps 2/4] WORKDIR /app                                                                                                     0.0s
 => CACHED [deps 3/4] COPY package.json package-lock.json ./                                                                           0.0s
 => CACHED [deps 4/4] RUN npm ci --omit=dev && npm cache clean --force                                                                 0.0s
 => CACHED [stage-1 3/4] COPY --from=deps --chown=node:node /app/node_modules ./node_modules                                           0.0s
 => CACHED [stage-1 4/4] COPY --chown=node:node package.json server.js ./                                                              0.0s
 => exporting to image                                                                                                                 0.0s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:0e5c59db0ad5a9045bd3d3e7877b9efd627d42a9051b576390085abcd51fc81f                                      0.0s
 => => exporting config sha256:0864a2a80b32281fdf85f2c8af1d9b289fd1d8603cfeb7d607af997d6db7e655                                        0.0s
 => => exporting attestation manifest sha256:1c6a893625900ee8d7d48ffb7f77030bf7512841d7cdccfc2b2838e55517d5b4                          0.0s
 => => exporting manifest list sha256:c74294cd81b6afc3743e0e7f97cc7d7f9f1dcf642e1d5f80f95e6255554f06cb                                 0.0s
 => => naming to docker.io/library/lista-zakupow:opt                                                                                   0.0s
 => => unpacking to docker.io/library/lista-zakupow:opt                                                                                0.0s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 16/16
 ✔ Image nginx:1.27-alpine              Pulled                                                                                          3.4s
 ✔ Image lista-zakupow:opt              Built                                                                                           0.7s
 ✔ Network lista-zakupow-good_backend   Created                                                                                         0.0s
 ✔ Network lista-zakupow-good_frontend  Created                                                                                         0.0s
 ✔ Container lista-zakupow-good-api-1   Healthy                                                                                         2.6s
 ✔ Container lista-zakupow-good-proxy-1 Started                                                                                         2.7s
krzysztof@25940 lista-zakupow % docker compose -f docker-compose.good.yaml ps
NAME                         IMAGE               COMMAND                  SERVICE   CREATED         STATUS                   PORTS
lista-zakupow-good-api-1     lista-zakupow:opt   "docker-entrypoint.s…"   api       4 seconds ago   Up 4 seconds (healthy)   3000/tcp
lista-zakupow-good-proxy-1   nginx:1.27-alpine   "/docker-entrypoint.…"   proxy     4 seconds ago   Up 1 second              0.0.0.0:8091->80/tcp, [::]:8091->80/tcp
krzysztof@25940 lista-zakupow % curl -s -X POST http://localhost:8091/api/items -H "Content-Type: application/json" -d '{"name":"jabłka","qty":6}'; echo
{"id":1,"name":"jabłka","qty":6}
krzysztof@25940 lista-zakupow % curl -s http://localhost:8091/api/items; echo
[{"id":1,"name":"jabłka","qty":6}]
krzysztof@25940 lista-zakupow % curl -s http://localhost:8091/health; echo
{"status":"ok","host":"88f7bf64ef0b","items":1}
krzysztof@25940 lista-zakupow % docker network ls --filter name=lista-zakupow-good
NETWORK ID     NAME                          DRIVER    SCOPE
b4bab249797a   lista-zakupow-good_backend    bridge    local
4f642c73cfe4   lista-zakupow-good_frontend   bridge    local
krzysztof@25940 lista-zakupow % docker network inspect lista-zakupow-good_backend --format "backend internal={{.Internal}}"
backend internal=true
krzysztof@25940 lista-zakupow % docker inspect lista-zakupow-good-api-1 --format "restart={{.HostConfig.RestartPolicy.Name}} init={{.HostConfig.Init}} log={{.HostConfig.LogConfig.Type}} {{.HostConfig.LogConfig.Config}} user={{.Config.User}}"
restart=unless-stopped init=true log=json-file map[max-file:3 max-size:10m] user=node
krzysztof@25940 lista-zakupow % docker compose -f docker-compose.good.yaml exec api wget -q -O- -T 3 http://example.com || echo "brak wyjscia do internetu z sieci backend"
wget: bad address 'example.com'
brak wyjscia do internetu z sieci backend
krzysztof@25940 lista-zakupow % docker compose -f docker-compose.good.yaml down
[+] down 4/4
 ✔ Container lista-zakupow-good-proxy-1 Removed                                                                                         0.1s
 ✔ Container lista-zakupow-good-api-1   Removed                                                                                         0.1s
 ✔ Network lista-zakupow-good_frontend  Removed                                                                                         0.1s
 ✔ Network lista-zakupow-good_backend   Removed                                                                                         0.1s
krzysztof@25940 lista-zakupow % rm .env
krzysztof@25940 lista-zakupow % ls -a
.				.env.example			Dockerfile			package-lock.json
..				docker-compose.good.yaml	Dockerfile.opt			package.json
.dockerignore			docker-compose.yaml		nginx				server.js
krzysztof@25940 lista-zakupow % 
```


**Screenshot:**

![Best practices w Liście zakupów](images/zadanie-3.png)

---

#### 4. Pliki konfiguracyjne

Wybrane pliki w `pliki/` (flask-app, express-app, django-project) oraz własny projekt w `pliki/lista-zakupow/` (`server.js`, `package.json`, `package-lock.json`, `.dockerignore`, `Dockerfile`, `Dockerfile.opt`, `docker-compose.yaml`, `docker-compose.good.yaml`, `nginx/default.conf`, `.env.example`). Pełne logi terminala znajdują się w sekcji 3, w „Wyniku działania” pod poszczególnymi ćwiczeniami.

---

#### 5. Napotkane problemy i ich rozwiązania

| Problem | Rozwiązanie |
|---------|-------------|
| Port 5000 / AirTunes HTTP 403 | Po `docker exec` potwierdzono API; publikacja `5001:5000`. |
| Spring Boot `GET /` = 404 | Oczekiwane - endpointy pod `/api/todos`; Tomcat i logi startu OK. |
| Django 3.2: `DATABASE_URL` w compose, settings używa sqlite | Pozostawiono przykład bez zmian: PostgreSQL działa jako usługa, ale Django nadal migruje bazę SQLite. |
| Colima ~2 GiB przy Maven Spring | Build zakończony OK przy samotnym uruchomieniu. |
| Z1: `docker compose down` czekał 10.1s na zatrzymanie API | Node.js jako PID 1 nie obsługuje SIGTERM, Docker po 10s wysyła SIGKILL; w Z3 dodano `init: true` - zatrzymanie 0.1s. |

---

#### 6. Wnioski

Konteneryzacja Flask/Node/Django/PHP/Java/Go sprowadza się do powtarzalnego wzorca: Dockerfile + (opcjonalnie) Compose + healthcheck + nie-root. Multi-stage w Go daje rząd wielkości mniejszy obraz. Na macOS port 5000 wymaga omijania AirTunes. Przykłady dobrych praktyk z repozytorium kursu dobrze ilustrują różnicę bad/good, a zastosowane we własnej Liście zakupów dały mniejszy obraz (359MB -> 240MB po przejściu na Alpine i multi-stage), API ukryte w wewnętrznej sieci za nginx oraz szybkie i czyste zatrzymywanie dzięki `init: true`.

---

#### 7. Bibliografia / źródła

- [Dockerfile best practices](https://docs.docker.com/build/building/best-practices/)
