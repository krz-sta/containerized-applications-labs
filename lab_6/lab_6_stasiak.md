### Sprawozdanie z laboratorium nr 6

**Przedmiot:** Aplikacje w środowisku kontenerowym  
**Temat:** Docker Compose - zaawansowane scenariusze  
**Data wykonania:** 08.11.2026  
**Autor:** Krzysztof Stasiak  
**Numer indeksu:** 25940  
**Grupa:** 235IC_AI

---

#### 1. Cel laboratorium

Celem laboratorium było poznanie zaawansowanych funkcji Docker Compose: pliki override i środowiska multi-env, profiles, Nginx jako reverse proxy ze skalowaniem, stos monitoringu (Prometheus + Grafana + cAdvisor), secrets, konfiguracja logowania oraz uruchomienie pełnego stosu aplikacji. Dodatkowo wykonano zadania samodzielne: uproszczony ELK, Gitea (bez Drone) oraz własny projekt 3+ usług.

---

#### 2. Wstęp teoretyczny

`docker-compose.override.yaml` jest automatycznie łączony z bazowym `docker-compose.yaml` w trybie development; produkcję wskazuje się jawnie przez `-f`. Profiles pozwalają uruchamiać opcjonalne usługi (`--profile`). Nginx może pełnić rolę reverse proxy i load balancera wobec usług Compose; DNS `app` przy `upstream` jest często rozwiązywany raz przy starcie nginx, co wpływa na skalowanie. Secrets montują się w `/run/secrets`. Logging driver `json-file` z `max-size`/`max-file` ogranicza rotację logów. Ćwiczenia wykonano na macOS (Apple Silicon) z Dockerem w Colima (~2 GiB RAM / 2 CPU).

---

#### 3. Przebieg ćwiczeń

##### Ćwiczenie 1.1 - Override files i multi-environment

**Opis:** Aplikacja Flask z `ENV`/`DEBUG`. Development przez override (port 5000 jak w instrukcji), production przez `docker-compose.prod.yaml`. Na macOS port 5000 jest zajęty przez AirTunes/ControlCenter (HTTP 403), więc po weryfikacji zmieniono publikację na `5001:5000`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab06/multi-env && cd ~/docker-lab06/multi-env
# (utworzenie app.py, Dockerfile, docker-compose.yaml, override, prod)
docker compose up -d --build
curl -s -D- http://localhost:5000 -o /tmp/out.txt | head -15
docker compose down
sed -i '' 's/5000:5000/5001:5000/' docker-compose.yaml
docker compose up -d --build
curl -s http://localhost:5001
docker compose down
docker compose -f docker-compose.yaml -f docker-compose.prod.yaml up -d --build
curl -s http://localhost:5001
docker compose -f docker-compose.yaml -f docker-compose.prod.yaml down
```

**Wynik działania:**

Pierwszy `curl` na 5000 zwrócił `Server: AirTunes/1005.13.1` i HTTP 403. Po zmianie na 5001: development `Environment: development` / `Debug: true`, production `Environment: production` / `Debug: false`.


```text
krzysztof@25940 ~ % mkdir -p ~/docker-lab06/multi-env && cd ~/docker-lab06/multi-env
krzysztof@25940 multi-env % cat > app.py << 'EOF'
heredoc> from flask import Flask
heredoc> import os
heredoc> app = Flask(__name__)
heredoc> 
heredoc> @app.route('/')
heredoc> def hello():
heredoc>     env = os.getenv('ENVIRONMENT', 'unknown')
heredoc>     debug = os.getenv('DEBUG', 'false')
heredoc>     return f"<h1>Environment: {env}</h1><p>Debug: {debug}</p>"
heredoc> 
heredoc> if __name__ == '__main__':
heredoc>     app.run(host='0.0.0.0', port=5000, debug=os.getenv('DEBUG', 'false').lower() == 'true')
heredoc> EOF
krzysztof@25940 multi-env % echo "flask==3.0.0" > requirements.txt
krzysztof@25940 multi-env % cat > Dockerfile << 'EOF'
heredoc> FROM python:3.11-slim
heredoc> WORKDIR /app
heredoc> COPY requirements.txt .
heredoc> RUN pip install --no-cache-dir -r requirements.txt
heredoc> COPY . .
heredoc> CMD ["python", "app.py"]
heredoc> EOF
krzysztof@25940 multi-env % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     build: .
heredoc>     ports:
heredoc>       - "5001:5000"
heredoc>     environment:
heredoc>       - ENVIRONMENT=production
heredoc>       - DEBUG=false
heredoc>     restart: unless-stopped
heredoc> EOF
krzysztof@25940 multi-env % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     build: .
heredoc>     ports:
heredoc>       - "5000:5000"
heredoc>     environment:
heredoc>       - ENVIRONMENT=production
heredoc>       - DEBUG=false
heredoc>     restart: unless-stopped
heredoc> EOF
krzysztof@25940 multi-env % cat > docker-compose.override.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     volumes:
heredoc>       - ./app.py:/app/app.py
heredoc>     environment:
heredoc>       - ENVIRONMENT=development
heredoc>       - DEBUG=true
heredoc>     restart: "no"
heredoc> EOF
krzysztof@25940 multi-env % cat > docker-compose.prod.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     environment:
heredoc>       - ENVIRONMENT=production
heredoc>       - DEBUG=false
heredoc>     restart: always
heredoc>     deploy:
heredoc>       resources:
heredoc>         limits:
heredoc>           cpus: '1.0'
heredoc>           memory: 512M
heredoc> EOF
krzysztof@25940 multi-env % docker compose up -d --build
[+] Building 0.3s (12/12) FINISHED                                                                                                          
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 522B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 183B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 1.29kB                                                                                                    0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => CACHED [3/5] COPY requirements.txt .                                                                                               0.0s
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                    0.0s
 => [5/5] COPY . .                                                                                                                     0.0s
 => exporting to image                                                                                                                 0.1s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:45f9c601a41a1fbf252acec38356ee9d375df02d37ec346fa5ec0f3ac24163c0                                      0.0s
 => => exporting config sha256:4a4f4bb00026a50cfed4867ecc20c292a117c9195f0ba41095d784eee939c0ba                                        0.0s
 => => exporting attestation manifest sha256:9f693008bc089ee55c28055f9d41eae202c9a9f2a4312f71674f94fc72e6265a                          0.0s
 => => exporting manifest list sha256:4a43c6f6772c282b8a8de87078422669188d9497b07c2e3b4eff5de02ec52e95                                 0.0s
 => => naming to docker.io/library/multi-env-app:latest                                                                                0.0s
 => => unpacking to docker.io/library/multi-env-app:latest                                                                             0.0s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 3/3
 ✔ Image multi-env-app       Built                                                                                                      0.4s
 ✔ Network multi-env_default Created                                                                                                    0.0s
 ✔ Container multi-env-app-1 Started                                                                                                    0.1s
krzysztof@25940 multi-env % curl -s -D- http://localhost:5000 -o /tmp/out.txt | head -15; echo; cat /tmp/out.txt
HTTP/1.1 403 Forbidden
Content-Length: 0
Server: AirTunes/1005.13.1
X-Apple-ProcessingTime: 0
X-Apple-RequestReceivedTimestamp: 422768080


krzysztof@25940 multi-env % docker compose down
[+] down 2/2
 ✔ Container multi-env-app-1 Removed                                                                                                    0.1s
 ✔ Network multi-env_default Removed                                                                                                    0.1s
krzysztof@25940 multi-env % sed -i '' 's/5000:5000/5001:5000/' docker-compose.yaml
krzysztof@25940 multi-env % grep ports -A1 docker-compose.yaml
    ports:
      - "5001:5000"
krzysztof@25940 multi-env % docker compose up -d --build
[+] Building 0.2s (12/12) FINISHED                                                                                                          
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 522B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 183B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 392B                                                                                                      0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => CACHED [3/5] COPY requirements.txt .                                                                                               0.0s
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                    0.0s
 => [5/5] COPY . .                                                                                                                     0.0s
 => exporting to image                                                                                                                 0.1s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:d140f1e40e7ed73004a8b99a5c41296fb80b187a3776e2be3cc8ca9ac440b566                                      0.0s
 => => exporting config sha256:f74e52b3488aee729afce1f71f2936db99c286b908c1aed934027f34203dfb31                                        0.0s
 => => exporting attestation manifest sha256:1fbace7170408cca7c0c20d86914745f3ce9050ecb1e7ce40a7445f91ab77cba                          0.0s
 => => exporting manifest list sha256:2f73712bf10158d968ee29cd448ebdafa041c15b8dd39c316370782386352774                                 0.0s
 => => naming to docker.io/library/multi-env-app:latest                                                                                0.0s
 => => unpacking to docker.io/library/multi-env-app:latest                                                                             0.0s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 3/3
 ✔ Image multi-env-app       Built                                                                                                      0.3s
 ✔ Network multi-env_default Created                                                                                                    0.0s
 ✔ Container multi-env-app-1 Started                                                                                                    0.1s
krzysztof@25940 multi-env % curl -s http://localhost:5001
<h1>Environment: development</h1><p>Debug: true</p>%                                                                                        krzysztof@25940 multi-env % docker compose down
[+] down 2/2
 ✔ Container multi-env-app-1 Removed                                                                                                    0.1s
 ✔ Network multi-env_default Removed                                                                                                    0.1s
krzysztof@25940 multi-env % docker compose -f docker-compose.yaml -f docker-compose.prod.yaml up -d --build
[+] Building 0.2s (12/12) FINISHED                                                                                                          
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 522B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 183B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 224B                                                                                                      0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => CACHED [3/5] COPY requirements.txt .                                                                                               0.0s
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                    0.0s
 => CACHED [5/5] COPY . .                                                                                                              0.0s
 => exporting to image                                                                                                                 0.0s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:d140f1e40e7ed73004a8b99a5c41296fb80b187a3776e2be3cc8ca9ac440b566                                      0.0s
 => => exporting config sha256:f74e52b3488aee729afce1f71f2936db99c286b908c1aed934027f34203dfb31                                        0.0s
 => => exporting attestation manifest sha256:d04f347dec7dc05940f4fa809c961c05532e03f2c15ce002719f7880bbf9fbdd                          0.0s
 => => exporting manifest list sha256:be9da26042d80abde5517d31341c2b26a7c190c020316df6e7b0c3ca90459946                                 0.0s
 => => naming to docker.io/library/multi-env-app:latest                                                                                0.0s
 => => unpacking to docker.io/library/multi-env-app:latest                                                                             0.0s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 3/3
 ✔ Image multi-env-app       Built                                                                                                      0.3s
 ✔ Network multi-env_default Created                                                                                                    0.0s
 ✔ Container multi-env-app-1 Started                                                                                                    0.1s
krzysztof@25940 multi-env % curl -s http://localhost:5001
<h1>Environment: production</h1><p>Debug: false</p>%                                                                                        krzysztof@25940 multi-env % docker compose -f docker-compose.yaml -f docker-compose.prod.yaml down
[+] down 2/2
 ✔ Container multi-env-app-1 Removed                                                                                                   10.2s
 ✔ Network multi-env_default Removed                                                                                                    0.1s
```


**Screenshot:**

![Override / multi-env](images/screenshot-01.png)

---

##### Ćwiczenie 2.1 - Profiles

**Opis:** Usługi `app`+`db` zawsze; `adminer` w profilu `debug`; `prometheus`+`grafana` w profilu `monitoring`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab06/profiles && cd ~/docker-lab06/profiles
# (docker-compose.yaml z profiles)
docker compose up -d
docker compose ps
docker compose --profile debug up -d
docker compose ps
docker compose --profile monitoring up -d
docker compose ps
docker compose --profile debug --profile monitoring up -d
docker compose ps
docker compose --profile debug --profile monitoring down
```

**Wynik działania:**

Bez profili: app + db. Z `debug`: + adminer :8080. Z `monitoring`: + prometheus :9090 i grafana :3000. Oba profile razem: pięć usług.


```text
krzysztof@25940 multi-env % mkdir -p ~/docker-lab06/profiles && cd ~/docker-lab06/profiles
krzysztof@25940 profiles % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     image: nginx:alpine
heredoc>     ports:
heredoc>       - "80:80"
heredoc> 
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD: secret
heredoc> 
heredoc>   adminer:
heredoc>     image: adminer
heredoc>     ports:
heredoc>       - "8080:8080"
heredoc>     profiles:
heredoc>       - debug
heredoc> 
heredoc>   prometheus:
heredoc>     image: prom/prometheus:latest
heredoc>     ports:
heredoc>       - "9090:9090"
heredoc>     profiles:
heredoc>       - monitoring
heredoc> 
heredoc>   grafana:
heredoc>     image: grafana/grafana:latest
heredoc>     ports:
heredoc>       - "3000:3000"
heredoc>     profiles:
heredoc>       - monitoring
heredoc> EOF
krzysztof@25940 profiles % docker compose up -d
[+] up 3/3
 ✔ Network profiles_default Created                                                                                                     0.0s
 ✔ Container profiles-db-1  Started                                                                                                     0.1s
 ✔ Container profiles-app-1 Started                                                                                                     0.2s
krzysztof@25940 profiles % docker compose ps
NAME             IMAGE                COMMAND                  SERVICE   CREATED        STATUS        PORTS
profiles-app-1   nginx:alpine         "/docker-entrypoint.…"   app       1 second ago   Up 1 second   0.0.0.0:80->80/tcp, [::]:80->80/tcp
profiles-db-1    postgres:16-alpine   "docker-entrypoint.s…"   db        1 second ago   Up 1 second   5432/tcp
krzysztof@25940 profiles % docker compose --profile debug up -d
[+] up 3/3
 ✔ Container profiles-db-1      Running                                                                                                 0.0s
 ✔ Container profiles-app-1     Running                                                                                                 0.0s
 ✔ Container profiles-adminer-1 Started                                                                                                 0.1s
krzysztof@25940 profiles % docker compose ps
NAME                 IMAGE                COMMAND                  SERVICE   CREATED         STATUS         PORTS
profiles-adminer-1   adminer              "entrypoint.sh docke…"   adminer   2 seconds ago   Up 1 second    0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp
profiles-app-1       nginx:alpine         "/docker-entrypoint.…"   app       4 seconds ago   Up 3 seconds   0.0.0.0:80->80/tcp, [::]:80->80/tcp
profiles-db-1        postgres:16-alpine   "docker-entrypoint.s…"   db        4 seconds ago   Up 3 seconds   5432/tcp
krzysztof@25940 profiles % docker compose --profile monitoring up -d
[+] up 26/26
 ✔ Image grafana/grafana:latest    Pulled                                                                                              25.6s
 ✔ Image prom/prometheus:latest    Pulled                                                                                               6.0s
 ✔ Container profiles-db-1         Running                                                                                              0.0s
 ✔ Container profiles-app-1        Running                                                                                              0.0s
 ✔ Container profiles-grafana-1    Started                                                                                              0.3s
 ✔ Container profiles-prometheus-1 Started                                                                                              0.2s
krzysztof@25940 profiles % docker compose ps
NAME                    IMAGE                    COMMAND                  SERVICE      CREATED                  STATUS                  PORTS
profiles-adminer-1      adminer                  "entrypoint.sh docke…"   adminer      29 seconds ago           Up 28 seconds           0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp
profiles-app-1          nginx:alpine             "/docker-entrypoint.…"   app          31 seconds ago           Up 31 seconds           0.0.0.0:80->80/tcp, [::]:80->80/tcp
profiles-db-1           postgres:16-alpine       "docker-entrypoint.s…"   db           31 seconds ago           Up 31 seconds           5432/tcp
profiles-grafana-1      grafana/grafana:latest   "/run.sh"                grafana      Less than a second ago   Up Less than a second   0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp
profiles-prometheus-1   prom/prometheus:latest   "/bin/prometheus --c…"   prometheus   Less than a second ago   Up Less than a second   0.0.0.0:9090->9090/tcp, [::]:9090->9090/tcp
krzysztof@25940 profiles % docker compose --profile debug --profile monitoring up -d
[+] up 5/5
 ✔ Container profiles-prometheus-1 Running                                                                                              0.0s
 ✔ Container profiles-grafana-1    Running                                                                                              0.0s
 ✔ Container profiles-app-1        Running                                                                                              0.0s
 ✔ Container profiles-db-1         Running                                                                                              0.0s
 ✔ Container profiles-adminer-1    Running                                                                                              0.0s
krzysztof@25940 profiles % docker compose ps
NAME                    IMAGE                    COMMAND                  SERVICE      CREATED          STATUS          PORTS
profiles-adminer-1      adminer                  "entrypoint.sh docke…"   adminer      32 seconds ago   Up 31 seconds   0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp
profiles-app-1          nginx:alpine             "/docker-entrypoint.…"   app          34 seconds ago   Up 34 seconds   0.0.0.0:80->80/tcp, [::]:80->80/tcp
profiles-db-1           postgres:16-alpine       "docker-entrypoint.s…"   db           34 seconds ago   Up 34 seconds   5432/tcp
profiles-grafana-1      grafana/grafana:latest   "/run.sh"                grafana      3 seconds ago    Up 3 seconds    0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp
profiles-prometheus-1   prom/prometheus:latest   "/bin/prometheus --c…"   prometheus   3 seconds ago    Up 3 seconds    0.0.0.0:9090->9090/tcp, [::]:9090->9090/tcp
krzysztof@25940 profiles % docker compose --profile debug --profile monitoring down
[+] down 6/6
 ✔ Container profiles-db-1         Removed                                                                                              0.3s
 ✔ Container profiles-adminer-1    Removed                                                                                              0.3s
 ✔ Container profiles-app-1        Removed                                                                                              0.3s
 ✔ Container profiles-grafana-1    Removed                                                                                             10.2s
 ✔ Container profiles-prometheus-1 Removed                                                                                              0.3s
 ✔ Network profiles_default        Removed                                                                                              0.1s
```


**Screenshot:**

![Profiles](images/screenshot-02.png)

---

##### Ćwiczenie 3.1 - Nginx reverse proxy i scale

**Opis:** Nginx jako reverse proxy do Flask (`upstream app_servers { server app:5000; }`), potem `--scale app=3` i pętla curl z instrukcji. Po skalowaniu wszystkie 6 zapytań zwracały ten sam host `016e8e6db6f8` (nginx rozwiązał `app` w `upstream` raz przy starcie). Po `docker compose restart nginx` ta sama pętla zwróciła trzy różne hosty (`f073e46a64a1`, `016e8e6db6f8`, `617990a0a04c`).

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab06/reverse-proxy/app && cd ~/docker-lab06/reverse-proxy
# (app.py, Dockerfile, nginx.conf, docker-compose.yaml)
docker compose up -d --build
curl -s http://localhost
curl -s http://localhost/api/data
docker compose up -d --scale app=3
for i in $(seq 1 6); do curl -s http://localhost/api/data | python3 -m json.tool; done
docker compose restart nginx
for i in $(seq 1 6); do curl -s http://localhost/api/data | python3 -m json.tool; done
docker compose down
```

**Wynik działania:**

Po `up --build` pojedyncza replika odpowiadała hostem `016e8e6db6f8`. Po `--scale app=3` trzy kontenery app działały, ale pętla z instrukcji zwracała wciąż tylko `016e8e6db6f8`. Po restarcie nginx sześć zapytań rozeszło się na trzy hosty.


```text
krzysztof@25940 reverse-proxy % docker compose up -d --build
[+] Building 0.2s (12/12) FINISHED                                                                                                          
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 546B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 183B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 592B                                                                                                      0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => CACHED [3/5] COPY requirements.txt .                                                                                               0.0s
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                    0.0s
 => CACHED [5/5] COPY . .                                                                                                              0.0s
 => exporting to image                                                                                                                 0.0s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:01a4dae370e671e337475bed00ce4b43e21e7a538d68d4239a565958ed2bd6b2                                      0.0s
 => => exporting config sha256:42e33f5451a201a38b678a173902ed510db5fc64b0840101e78049b850480c51                                        0.0s
 => => exporting attestation manifest sha256:d5dece983a3cfec678b83ad26673b30e1078aefdd848e930fdd68bbbe005fa43                          0.0s
 => => exporting manifest list sha256:4414b2e15c59c89019360e36de053783c183a2d74df69a24d17e2f80f03b4849                                 0.0s
 => => naming to docker.io/library/reverse-proxy-app:latest                                                                            0.0s
 => => unpacking to docker.io/library/reverse-proxy-app:latest                                                                         0.0s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 4/4
 ✔ Image reverse-proxy-app         Built                                                                                                0.3s
 ✔ Network reverse-proxy_default   Created                                                                                              0.0s
 ✔ Container reverse-proxy-app-1   Started                                                                                              0.1s
 ✔ Container reverse-proxy-nginx-1 Started                                                                                              0.2s
krzysztof@25940 reverse-proxy % curl -s http://localhost; echo; curl -s http://localhost/api/data; echo
<h1>Hello from 016e8e6db6f8</h1>
{"host":"016e8e6db6f8","message":"API response"}

krzysztof@25940 reverse-proxy % docker compose up -d --scale app=3
[+] up 4/4
 ✔ Container reverse-proxy-app-1   Running                                                                                              0.0s
 ✔ Container reverse-proxy-nginx-1 Running                                                                                              0.0s
 ✔ Container reverse-proxy-app-3   Started                                                                                              0.2s
 ✔ Container reverse-proxy-app-2   Started                                                                                              0.1s
krzysztof@25940 reverse-proxy % for i in $(seq 1 6); do curl -s http://localhost/api/data | python3 -m json.tool; done
{
    "host": "016e8e6db6f8",
    "message": "API response"
}
{
    "host": "016e8e6db6f8",
    "message": "API response"
}
{
    "host": "016e8e6db6f8",
    "message": "API response"
}
{
    "host": "016e8e6db6f8",
    "message": "API response"
}
{
    "host": "016e8e6db6f8",
    "message": "API response"
}
{
    "host": "016e8e6db6f8",
    "message": "API response"
}
krzysztof@25940 reverse-proxy % docker compose restart nginx
[+] restart 0/1
 ⠙ Container reverse-proxy-nginx-1 Restarting                                                                                           0.2s
krzysztof@25940 reverse-proxy % docker compose ps
NAME                    IMAGE               COMMAND                  SERVICE   CREATED          STATUS          PORTS
reverse-proxy-app-1     reverse-proxy-app   "python app.py"          app       30 seconds ago   Up 30 seconds   5000/tcp
reverse-proxy-app-2     reverse-proxy-app   "python app.py"          app       17 seconds ago   Up 17 seconds   5000/tcp
reverse-proxy-app-3     reverse-proxy-app   "python app.py"          app       17 seconds ago   Up 17 seconds   5000/tcp
reverse-proxy-nginx-1   nginx:alpine        "/docker-entrypoint.…"   nginx     30 seconds ago   Up 4 seconds    0.0.0.0:80->80/tcp, [::]:80->80/tcp
krzysztof@25940 reverse-proxy % for i in $(seq 1 6); do curl -s http://localhost/api/data | python3 -m json.tool; done
{
    "host": "f073e46a64a1",
    "message": "API response"
}
{
    "host": "f073e46a64a1",
    "message": "API response"
}
{
    "host": "016e8e6db6f8",
    "message": "API response"
}
{
    "host": "617990a0a04c",
    "message": "API response"
}
{
    "host": "f073e46a64a1",
    "message": "API response"
}
{
    "host": "016e8e6db6f8",
    "message": "API response"
}
krzysztof@25940 reverse-proxy % docker compose down
[+] down 5/5
 ✔ Container reverse-proxy-nginx-1 Removed                                                                                              0.1s
 ✔ Container reverse-proxy-app-1   Removed                                                                                             10.2s
 ✔ Container reverse-proxy-app-2   Removed                                                                                             10.2s
 ✔ Container reverse-proxy-app-3   Removed                                                                                             10.2s
 ✔ Network reverse-proxy_default   Removed                                                                                              0.1s
krzysztof@25940 reverse-proxy %
```


**Screenshot:**

![Load balancing - różne hosty po restarcie nginx](images/screenshot-03.png)

---

##### Ćwiczenie 4.1 - Monitoring Prometheus + Grafana + cAdvisor

**Opis:** Stos web + prometheus + grafana (admin/admin) + cadvisor. Datasource Prometheus dodany przez API. W Grafana Explore zapytanie `up` pokazuje cele prometheus i cadvisor. Dodatkowo utworzono dashboard Metryki kontenerów (cAdvisor) z panelami `rate(container_cpu_usage_seconds_total)` i `container_memory_usage_bytes`; na wykresach widać cztery kontenery stosu. Potem `docker compose down -v` (usuwa wolumeny projektu).

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab06/monitoring && cd ~/docker-lab06/monitoring
# (prometheus.yml, docker-compose.yaml)
docker compose up -d
docker compose ps
# oczekiwanie aż HTTP 200 na 9090/3000/8080/80
curl -s -u admin:admin -X POST http://localhost:3000/api/datasources \
  -H "Content-Type: application/json" \
  -d '{"name":"Prometheus","type":"prometheus","url":"http://prometheus:9090","access":"proxy","isDefault":true}'
curl -s -u admin:admin http://localhost:3000/api/datasources | python3 -m json.tool | head -40
curl -s -u admin:admin -X POST http://localhost:3000/api/dashboards/db \
  -H "Content-Type: application/json" \
  -d @grafana-dashboard-cadvisor.json
docker compose down -v
```

**Wynik działania:**

Po starcie usługi osiągnęły HTTP 200. Datasource Prometheus dodany (`message":"Datasource added"`). W Grafana Explore widoczne `up{job="prometheus"}` i `up{job="cadvisor"}` = 1. cAdvisor na Colima odpowiadał (m.in. przekierowania 307), cele w Prometheus były `up`. Dashboard `cadvisor-kontenery` utworzono przez API (`"status":"success"`) z panelami CPU i pamięci; na wykresach widać `monitoring-cadvisor-1`, `monitoring-grafana-1`, `monitoring-prometheus-1` i `monitoring-web-1`.


```text
krzysztof@25940 reverse-proxy % mkdir -p ~/docker-lab06/monitoring && cd ~/docker-lab06/monitoring
krzysztof@25940 monitoring % cat > prometheus.yml << 'EOF'
heredoc> global:
heredoc>   scrape_interval: 15s
heredoc> 
heredoc> scrape_configs:
heredoc>   - job_name: 'prometheus'
heredoc>     static_configs:
heredoc>       - targets: ['localhost:9090']
heredoc> 
heredoc>   - job_name: 'cadvisor'
heredoc>     static_configs:
heredoc>       - targets: ['cadvisor:8080']
heredoc> EOF
krzysztof@25940 monitoring % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   prometheus:
heredoc>     image: prom/prometheus:latest
heredoc>     ports:
heredoc>       - "9090:9090"
heredoc>     volumes:
heredoc>       - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
heredoc>       - prometheus-data:/prometheus
heredoc> 
heredoc>   grafana:
heredoc>     image: grafana/grafana:latest
heredoc>     ports:
heredoc>       - "3000:3000"
heredoc>     environment:
heredoc>       - GF_SECURITY_ADMIN_PASSWORD=admin
heredoc>     volumes:
heredoc>       - grafana-data:/var/lib/grafana
heredoc>     depends_on:
heredoc>       - prometheus
heredoc> 
heredoc>   cadvisor:
heredoc>     image: gcr.io/cadvisor/cadvisor:latest
heredoc>     ports:
heredoc>       - "8080:8080"
heredoc>     volumes:
heredoc>       - /:/rootfs:ro
heredoc>       - /var/run:/var/run:ro
heredoc>       - /sys:/sys:ro
heredoc>       - /var/lib/docker/:/var/lib/docker:ro
heredoc>     privileged: true
heredoc> 
heredoc>   web:
heredoc>     image: nginx:alpine
heredoc>     ports:
heredoc>       - "80:80"
heredoc> 
heredoc> volumes:
heredoc>   prometheus-data:
heredoc>   grafana-data:
heredoc> EOF
krzysztof@25940 monitoring % docker compose up -d
[+] up 13/13
 ✔ Image gcr.io/cadvisor/cadvisor:latest Pulled                                                                                         5.4s
 ✔ Volume monitoring_prometheus-data     Created                                                                                        0.0s
 ✔ Network monitoring_default            Created                                                                                        0.0s
 ✔ Volume monitoring_grafana-data        Created                                                                                        0.0s
 ✔ Container monitoring-web-1            Started                                                                                        0.2s
 ✔ Container monitoring-prometheus-1     Started                                                                                        0.3s
 ✔ Container monitoring-cadvisor-1       Started                                                                                        0.4s
 ✔ Container monitoring-grafana-1        Started                                                                                        0.4s
krzysztof@25940 monitoring % sleep 15
krzysztof@25940 monitoring % docker compose ps
NAME                      IMAGE                             COMMAND                  SERVICE      CREATED          STATUS                             PORTS
monitoring-cadvisor-1     gcr.io/cadvisor/cadvisor:latest   "/usr/bin/cadvisor -…"   cadvisor     18 seconds ago   Up 17 seconds (health: starting)   0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp
monitoring-grafana-1      grafana/grafana:latest            "/run.sh"                grafana      17 seconds ago   Up 17 seconds                      0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp
monitoring-prometheus-1   prom/prometheus:latest            "/bin/prometheus --c…"   prometheus   18 seconds ago   Up 17 seconds                      0.0.0.0:9090->9090/tcp, [::]:9090->9090/tcp
monitoring-web-1          nginx:alpine                      "/docker-entrypoint.…"   web          18 seconds ago   Up 17 seconds                      0.0.0.0:80->80/tcp, [::]:80->80/tcp
krzysztof@25940 monitoring % curl -s -o /dev/null -w "prom:%{http_code} grafana:%{http_code} cadvisor:%{http_code} web:%{http_code}\n" http://localhost:9090 http://localhost:3000 http://localhost:8080 http://localhost:80
prom:302 grafana:302 cadvisor:302 web:302
<a href="/login">Found</a>.

prom:302 grafana:302 cadvisor:302 web:302
<a href="/containers/">Temporary Redirect</a>.

prom:307 grafana:307 cadvisor:307 web:307
<!DOCTYPE html>
<html>
<head>
<title>Welcome to nginx!</title>
<style>
html { color-scheme: light dark; }
body { width: 35em; margin: 0 auto;
font-family: Tahoma, Verdana, Arial, sans-serif; }
</style>
</head>
<body>
<h1>Welcome to nginx!</h1>
<p>If you see this page, nginx is successfully installed and working.
Further configuration is required for the web server, reverse proxy, 
API gateway, load balancer, content cache, or other features.</p>

<p>For online documentation and support please refer to
<a href="https://nginx.org/">nginx.org</a>.<br/>
To engage with the community please visit
<a href="https://community.nginx.org/">community.nginx.org</a>.<br/>
For enterprise grade support, professional services, additional 
security features and capabilities please refer to
<a href="https://f5.com/nginx">f5.com/nginx</a>.</p>

<p><em>Thank you for using nginx.</em></p>
</body>
</html>
prom:200 grafana:200 cadvisor:200 web:200
krzysztof@25940 monitoring % curl -s -o /dev/null -w "prom:%{http_code}\n" http://localhost:9090/
prom:302
krzysztof@25940 monitoring % curl -s -o /dev/null -w "grafana:%{http_code}\n" http://localhost:3000/login
grafana:200
krzysztof@25940 monitoring % curl -s -o /dev/null -w "cadvisor:%{http_code}\n" http://localhost:8080/
cadvisor:307
krzysztof@25940 monitoring % curl -s -o /dev/null -w "web:%{http_code}\n" http://localhost/
web:200
krzysztof@25940 monitoring % curl -s -u admin:admin -X POST http://localhost:3000/api/datasources -H "Content-Type: application/json" -d '{"name":"Prometheus","type":"prometheus","url":"http://prometheus:9090","access":"proxy","isDefault":true}'
{"datasource":{"id":1,"uid":"eg3rn8fu1hf5sc","orgId":1,"name":"Prometheus","type":"prometheus","typeLogoUrl":"public/plugins/prometheus/img/prometheus_logo.svg","access":"proxy","url":"http://prometheus:9090","user":"","database":"","basicAuth":false,"basicAuthUser":"","withCredentials":false,"isDefault":true,"jsonData":{},"secureJsonFields":{},"version":1,"readOnly":false,"apiVersion":""},"id":1,"message":"Datasource added","name":"Prometheus"}%                                                                                                              krzysztof@25940 monitoring % curl -s -u admin:admin http://localhost:3000/api/datasources | python3 -m json.tool | head -40
[
    {
        "id": 1,
        "uid": "eg3rn8fu1hf5sc",
        "orgId": 1,
        "name": "Prometheus",
        "type": "prometheus",
        "typeName": "Prometheus",
        "typeLogoUrl": "public/plugins/prometheus/img/prometheus_logo.svg",
        "access": "proxy",
        "url": "http://prometheus:9090",
        "user": "",
        "database": "",
        "basicAuth": false,
        "isDefault": true,
        "jsonData": {},
        "readOnly": false
    }
]
krzysztof@25940 monitoring % docker compose down -v
[+] down 7/7
 ✔ Container monitoring-web-1        Removed                                                                                            0.3s
 ✔ Container monitoring-cadvisor-1   Removed                                                                                            0.3s
 ✔ Container monitoring-grafana-1    Removed                                                                                            0.3s
 ✔ Container monitoring-prometheus-1 Removed                                                                                            0.1s
 ✔ Volume monitoring_grafana-data    Removed                                                                                            0.1s
 ✔ Volume monitoring_prometheus-data Removed                                                                                            0.1s
 ✔ Network monitoring_default        Removed                                                                                            0.0s
```

Utworzenie dashboardu i sprzątanie (ponowne uruchomienie tego samego stosu):

```text
curl -s -u admin:admin -X POST http://localhost:3000/api/datasources -H "Content-Type: application/json" -d '{"name":"Prometheus","type":"prometheus","url":"http://prometheus:9090","access":"proxy","isDefault":true}'
{"datasource":{"id":1,"uid":"eg5ah7yf0t62oa","orgId":1,"name":"Prometheus","type":"prometheus","typeLogoUrl":"public/plugins/prometheus/img/prometheus_logo.svg","access":"proxy","url":"http://prometheus:9090","user":"","database":"","basicAuth":false,"basicAuthUser":"","withCredentials":false,"isDefault":true,"jsonData":{},"secureJsonFields":{},"version":1,"readOnly":false,"apiVersion":""},"id":1,"message":"Datasource added","name":"Prometheus"}

curl -s -u admin:admin -X POST http://localhost:3000/api/dashboards/db -H "Content-Type: application/json" -d @grafana-dashboard-cadvisor.json
{"folderUid":"","id":4097019010576384,"slug":"metryki-kontenerow-cadvisor","status":"success","uid":"cadvisor-kontenery","url":"/d/cadvisor-kontenery/metryki-kontenerow-cadvisor","version":1}

docker compose ps
NAME                      IMAGE                             COMMAND                  SERVICE      CREATED         STATUS                   PORTS
monitoring-cadvisor-1     gcr.io/cadvisor/cadvisor:latest   "/usr/bin/cadvisor -…"   cadvisor     5 minutes ago   Up 5 minutes (healthy)   0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp
monitoring-grafana-1      grafana/grafana:latest            "/run.sh"                grafana      5 minutes ago   Up 5 minutes             0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp
monitoring-prometheus-1   prom/prometheus:latest            "/bin/prometheus --c…"   prometheus   5 minutes ago   Up 5 minutes             0.0.0.0:9090->9090/tcp, [::]:9090->9090/tcp
monitoring-web-1          nginx:alpine                      "/docker-entrypoint.…"   web          5 minutes ago   Up 5 minutes             0.0.0.0:80->80/tcp, [::]:80->80/tcp

curl -s -u admin:admin http://localhost:3000/api/dashboards/uid/cadvisor-kontenery | python3 -c "import sys,json; d=json.load(sys.stdin); print(json.dumps({\"title\": d.get(\"dashboard\",{}).get(\"title\"), \"uid\": d.get(\"dashboard\",{}).get(\"uid\"), \"url\": d.get(\"meta\",{}).get(\"url\"), \"panels\": [p.get(\"title\") for p in d.get(\"dashboard\",{}).get(\"panels\",[])], \"status_ok\": True}, ensure_ascii=False))"
{"title": "Metryki kontenerów (cAdvisor)", "uid": "cadvisor-kontenery", "url": "/d/cadvisor-kontenery/metryki-kontenerow-cadvisor", "panels": ["CPU (rate of container_cpu_usage_seconds_total)", "Pamięć (container_memory_usage_bytes)"], "status_ok": true}

docker compose down -v
[+] down 7/7



 ✔ Container monitoring-prometheus-1 Removed                                0.1s
 ✔ Volume monitoring_prometheus-data Removed                                0.0s
 ✔ Volume monitoring_grafana-data    Removed                                0.1s
 ✔ Network monitoring_default        Removed                                0.1s

```

**Screenshot:**

![Grafana Explore](images/screenshot-04.png)

![Dashboard Grafana z metrykami kontenerów (cAdvisor)](images/screenshot-04b.png)

---

##### Ćwiczenie 5.1 - Secrets

**Opis:** Sekrety z plików lokalnych montowane w `/run/secrets` dla postgres (`POSTGRES_PASSWORD_FILE`) i alpine app (wypis logów).

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab06/secrets/secrets-dir && cd ~/docker-lab06/secrets
echo "super_secret_password_123" > secrets-dir/db_password.txt
echo "my_secret_api_key_456" > secrets-dir/api_key.txt
# (docker-compose.yaml z secrets)
docker compose up -d
docker compose logs app
docker compose exec app ls -la /run/secrets/
docker compose down -v
```

**Wynik działania:**

Logi app: `DB Password: super_secret_password_123`, `API Key: my_secret_api_key_456`. W `/run/secrets/` pliki `api_key` i `db_password`.


```text
krzysztof@25940 monitoring % mkdir -p ~/docker-lab06/secrets/secrets-dir && cd ~/docker-lab06/secrets
krzysztof@25940 secrets % echo "super_secret_password_123" > secrets-dir/db_password.txt
krzysztof@25940 secrets % echo "my_secret_api_key_456" > secrets-dir/api_key.txt
krzysztof@25940 secrets % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     secrets:
heredoc>       - db_password
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD_FILE: /run/secrets/db_password
heredoc>     volumes:
heredoc>       - db-data:/var/lib/postgresql/data
heredoc> 
heredoc>   app:
heredoc>     image: alpine
heredoc>     secrets:
heredoc>       - db_password
heredoc>       - api_key
heredoc>     command: sh -c "echo 'DB Password:' && cat /run/secrets/db_password && echo 'API Key:' && cat /run/secrets/api_key && sleep 3600"
heredoc> 
heredoc> secrets:
heredoc>   db_password:
heredoc>     file: ./secrets-dir/db_password.txt
heredoc>   api_key:
heredoc>     file: ./secrets-dir/api_key.txt
heredoc> 
heredoc> volumes:
heredoc>   db-data:
heredoc> EOF
krzysztof@25940 secrets % docker compose up -d
[+] up 4/4
 ✔ Network secrets_default Created                                                                                                      0.0s
 ✔ Volume secrets_db-data  Created                                                                                                      0.0s
 ✔ Container secrets-db-1  Started                                                                                                      0.1s
 ✔ Container secrets-app-1 Started                                                                                                      0.2s
krzysztof@25940 secrets % docker compose logs app
app-1  | DB Password:
app-1  | super_secret_password_123
app-1  | API Key:
app-1  | my_secret_api_key_456
krzysztof@25940 secrets % docker compose exec app ls -la /run/secrets/
total 16
drwxr-xr-x    2 root     root          4096 Nov  9 09:27 .
drwxr-xr-x    1 root     root          4096 Nov  9 09:27 ..
-rw-r--r--    1 root     root            22 Nov  9 09:27 api_key
-rw-r--r--    1 root     root            26 Nov  9 09:27 db_password
krzysztof@25940 secrets % docker compose down -v
[+] down 4/4
 ✔ Container secrets-db-1  Removed                                                                                                      0.1s
 ✔ Container secrets-app-1 Removed                                                                                                     10.1s
 ✔ Volume secrets_db-data  Removed                                                                                                      0.0s
 ✔ Network secrets_default Removed                                                                                                      0.1s
```


**Screenshot:**

![Secrets](images/screenshot-05.png)

---

##### Ćwiczenie 6.1 - Logging

**Opis:** Driver `json-file` z limitami `max-size`/`max-file` dla nginx i postgres; generacja ruchu curl; `logs --tail`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab06/logging && cd ~/docker-lab06/logging
# (docker-compose.yaml z logging)
docker compose up -d
for i in $(seq 1 20); do curl -s http://localhost > /dev/null; done
docker compose logs --tail 10 app
docker compose down
```

**Wynik działania:**

Nginx zalogował żądania GET 200 z curl. Konfiguracja rotacji przyjęta przez Compose.


```text
krzysztof@25940 secrets % mkdir -p ~/docker-lab06/logging && cd ~/docker-lab06/logging
krzysztof@25940 logging % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     image: nginx:alpine
heredoc>     ports:
heredoc>       - "80:80"
heredoc>     logging:
heredoc>       driver: json-file
heredoc>       options:
heredoc>         max-size: "10m"
heredoc>         max-file: "3"
heredoc>         tag: "{{.Name}}"
heredoc> 
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD: secret
heredoc>     logging:
heredoc>       driver: json-file
heredoc>       options:
heredoc>         max-size: "5m"
heredoc>         max-file: "2"
heredoc> EOF
krzysztof@25940 logging % docker compose up -d
[+] up 3/3
 ✔ Network logging_default Created                                                                                                      0.0s
 ✔ Container logging-db-1  Started                                                                                                      0.2s
 ✔ Container logging-app-1 Started                                                                                                      0.1s
krzysztof@25940 logging % for i in $(seq 1 20); do curl -s http://localhost > /dev/null; done
krzysztof@25940 logging % docker compose logs --tail 10 app
app-1  | 172.20.0.1 - - [09/Nov/2026:09:27:54 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
app-1  | 172.20.0.1 - - [09/Nov/2026:09:27:54 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
app-1  | 172.20.0.1 - - [09/Nov/2026:09:27:54 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
app-1  | 172.20.0.1 - - [09/Nov/2026:09:27:54 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
app-1  | 172.20.0.1 - - [09/Nov/2026:09:27:54 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
app-1  | 172.20.0.1 - - [09/Nov/2026:09:27:54 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
app-1  | 172.20.0.1 - - [09/Nov/2026:09:27:54 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
app-1  | 172.20.0.1 - - [09/Nov/2026:09:27:54 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
app-1  | 172.20.0.1 - - [09/Nov/2026:09:27:54 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
app-1  | 172.20.0.1 - - [09/Nov/2026:09:27:54 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
krzysztof@25940 logging % docker compose down
[+] down 3/3
 ✔ Container logging-db-1  Removed                                                                                                      0.1s
 ✔ Container logging-app-1 Removed                                                                                                      0.1s
 ✔ Network logging_default Removed                                                                                                      0.1s
```


---

##### Ćwiczenie 7.1 - Pełny stos (własny stos - wariant dopuszczony w instrukcji)

**Opis:** Zamiast ciężkiego `11-django-react` (npm + Django na Colima ~2 GiB) uruchomiono drugi wariant z instrukcji (własny stos): Nginx + App (Flask) + Postgres + Redis + Adminer (profil `debug`), sieci `frontend`/`backend` (backend internal), healthchecki.

**Użyte polecenia:**

```bash
docker compose --profile debug up -d --build
sleep 8
docker compose --profile debug ps
curl -s http://localhost/; echo; curl -s http://localhost/health; echo
curl -s http://localhost/db; echo; curl -s http://localhost/cache; echo
docker compose --profile debug down -v
```

**Wynik działania:**

Pięć usług Up; curl: `Full stack OK: nginx -> app`, `ok`, `db connected`, `cache ok`.


```text
krzysztof@25940 full-stack % docker compose --profile debug up -d --build
[+] Building 0.2s (12/12) FINISHED                                                                                                          
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 534B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 200B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.12-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/python:3.12-slim@sha256:5e2bdb1b0d542d5039cffb8181c65930093949194a65c365dfb1b0fe13a4fa5b              0.0s
 => => resolve docker.io/library/python:3.12-slim@sha256:5e2bdb1b0d542d5039cffb8181c65930093949194a65c365dfb1b0fe13a4fa5b              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 886B                                                                                                      0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => CACHED [3/5] COPY requirements.txt .                                                                                               0.0s
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                    0.0s
 => CACHED [5/5] COPY app.py .                                                                                                         0.0s
 => exporting to image                                                                                                                 0.0s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:650186b09d96761081cb327c2b4ef0901c2a97722f0f835410e805a0abd33b5d                                      0.0s
 => => exporting config sha256:99771ebb0c92fdffc22b7cedaf1e6f03f6490eab2a0ea6e026253c76b1b0f0f2                                        0.0s
 => => exporting attestation manifest sha256:322f320ad24946a37cc71c9ff8739f64dedff706262305d3fe1f6beeaa8b3657                          0.0s
 => => exporting manifest list sha256:eb1f8500d137dee94a6b3e8c67b4e961324513a9ebf0a63c191164de5b342206                                 0.0s
 => => naming to docker.io/library/full-stack-app:latest                                                                               0.0s
 => => unpacking to docker.io/library/full-stack-app:latest                                                                            0.0s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 9/9
 ✔ Image full-stack-app           Built                                                                                                 0.3s
 ✔ Volume full-stack_db-data      Created                                                                                               0.0s
 ✔ Network full-stack_frontend    Created                                                                                               0.0s
 ✔ Network full-stack_backend     Created                                                                                               0.0s
 ✔ Container full-stack-db-1      Healthy                                                                                               5.4s
 ✔ Container full-stack-cache-1   Healthy                                                                                               5.9s
 ✔ Container full-stack-adminer-1 Started                                                                                               0.3s
 ✔ Container full-stack-app-1     Started                                                                                               5.9s
 ✔ Container full-stack-nginx-1   Started                                                                                               6.0s
krzysztof@25940 full-stack % sleep 8
krzysztof@25940 full-stack % docker compose --profile debug ps
NAME                   IMAGE                COMMAND                  SERVICE   CREATED          STATUS                    PORTS
full-stack-adminer-1   adminer              "entrypoint.sh docke…"   adminer   15 seconds ago   Up 15 seconds             8080/tcp
full-stack-app-1       full-stack-app       "python app.py"          app       15 seconds ago   Up 9 seconds              5000/tcp
full-stack-cache-1     redis:7-alpine       "docker-entrypoint.s…"   cache     15 seconds ago   Up 15 seconds (healthy)   6379/tcp
full-stack-db-1        postgres:16-alpine   "docker-entrypoint.s…"   db        15 seconds ago   Up 15 seconds (healthy)   5432/tcp
full-stack-nginx-1     nginx:alpine         "/docker-entrypoint.…"   nginx     15 seconds ago   Up 9 seconds              0.0.0.0:80->80/tcp, [::]:80->80/tcp
krzysztof@25940 full-stack % curl -s http://localhost/; echo; curl -s http://localhost/health; echo
Full stack OK: nginx -> app
ok
krzysztof@25940 full-stack % curl -s http://localhost/db; echo; curl -s http://localhost/cache; echo
db connected
cache ok
krzysztof@25940 full-stack % docker compose --profile debug down -v
[+] down 8/8
 ✔ Container full-stack-adminer-1 Removed                                                                                               0.1s
 ✔ Container full-stack-nginx-1   Removed                                                                                               0.1s
 ✔ Container full-stack-app-1     Removed                                                                                              10.1s
 ✔ Container full-stack-cache-1   Removed                                                                                               0.1s
 ✔ Container full-stack-db-1      Removed                                                                                               0.1s
 ✔ Volume full-stack_db-data      Removed                                                                                               0.0s
 ✔ Network full-stack_backend     Removed                                                                                               0.0s
 ✔ Network full-stack_frontend    Removed                                                                                               0.1s
krzysztof@25940 full-stack % 
```


**Screenshot:**

![Pełny stos](images/screenshot-06.png)

---

#### Zadania do samodzielnego wykonania

##### Zadanie 1 - ELK-lite (Elasticsearch + Kibana)

**Opis:** Pełny ELK (ES+Logstash+Kibana) jest zbyt ciężki na Colima ~2 GiB. Uruchomiono wariant lite: Elasticsearch 8.15.3 single-node (512m heap, security off) + Kibana 8.15.3, bez Logstash.

**Użyte polecenia:**

```bash
docker compose up -d
docker compose ps
curl -s http://localhost:9200; echo
sleep 20
docker compose ps
curl -s -o /tmp/kibana-status.json -w "%{http_code}\n" http://localhost:5601/api/status
python3 -c "import json; d=json.load(open('/tmp/kibana-status.json')); print(d.get('status',{}).get('overall', d.get('status')))"
docker compose down -v
```

**Wynik działania:**

ES healthy, JSON z tagline "You Know, for Search", wersja 8.15.3. Kibana po starcie: HTTP 200, `overall.level=available`. Przy ograniczonym RAM po chwili w `ps` widoczna była głównie Kibana (ES pod presją pamięci) - typowe na ~2 GiB; przed `down -v` status API Kibany potwierdzał dostępność ES.


```text
krzysztof@25940 elk-lite % docker compose up -d
[+] up 4/4
 ✔ Network elk-lite_default           Created                                                                                           0.0s
 ✔ Volume elk-lite_es-data            Created                                                                                           0.0s
 ✔ Container elk-lite-elasticsearch-1 Healthy                                                                                          10.6s
 ✔ Container elk-lite-kibana-1        Started                                                                                          10.7s
krzysztof@25940 elk-lite % docker compose ps
NAME                       IMAGE                                                  COMMAND                  SERVICE         CREATED          STATUS                    PORTS
elk-lite-elasticsearch-1   docker.elastic.co/elasticsearch/elasticsearch:8.15.3   "/bin/tini -- /usr/l…"   elasticsearch   11 seconds ago   Up 11 seconds (healthy)   0.0.0.0:9200->9200/tcp, [::]:9200->9200/tcp, 9300/tcp
elk-lite-kibana-1          docker.elastic.co/kibana/kibana:8.15.3                 "/bin/tini -- /usr/l…"   kibana          11 seconds ago   Up 1 second               0.0.0.0:5601->5601/tcp, [::]:5601->5601/tcp
krzysztof@25940 elk-lite % curl -s http://localhost:9200; echo
{
  "name" : "22ff0418582f",
  "cluster_name" : "docker-cluster",
  "cluster_uuid" : "YgmWIB3NSXKDN7vTvicmug",
  "version" : {
    "number" : "8.15.3",
    "build_flavor" : "default",
    "build_type" : "docker",
    "build_hash" : "f97532e680b555c3a05e73a74c28afb666923018",
    "build_date" : "2024-10-09T22:08:00.328917561Z",
    "build_snapshot" : false,
    "lucene_version" : "9.11.1",
    "minimum_wire_compatibility_version" : "7.17.0",
    "minimum_index_compatibility_version" : "7.0.0"
  },
  "tagline" : "You Know, for Search"
}

krzysztof@25940 elk-lite % sleep 20
krzysztof@25940 elk-lite % docker compose ps
NAME                IMAGE                                    COMMAND                  SERVICE   CREATED          STATUS          PORTS
elk-lite-kibana-1   docker.elastic.co/kibana/kibana:8.15.3   "/bin/tini -- /usr/l…"   kibana    35 seconds ago   Up 24 seconds   0.0.0.0:5601->5601/tcp, [::]:5601->5601/tcp
krzysztof@25940 elk-lite % curl -s -o /tmp/kibana-status.json -w "%{http_code}\n" http://localhost:5601/api/status
200
krzysztof@25940 elk-lite % python3 -c "import json; d=json.load(open('/tmp/kibana-status.json')); print(d.get('status',{}).get('overall', d.get('status')))"
{'level': 'available'}
krzysztof@25940 elk-lite % docker compose down -v
[+] down 4/4
 ✔ Container elk-lite-kibana-1        Removed                                                                                          10.2s
 ✔ Container elk-lite-elasticsearch-1 Removed                                                                                           0.0s
 ✔ Volume elk-lite_es-data            Removed                                                                                           0.0s
 ✔ Network elk-lite_default           Removed                                                                                           0.1s
krzysztof@25940 elk-lite % 
```


**Screenshot:**

![ELK-lite](images/zadanie-1.png)

---

##### Zadanie 2 - Gitea (bez Drone)

**Opis:** Uruchomiono sam Gitea (sqlite) na portach 3000 i 2222, bez Drone CI (wymaga kont i tokenów OAuth).

**Użyte polecenia:**

```bash
docker compose up -d
docker compose ps
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
docker compose down -v
```

**Wynik działania:**

Kontener Up (w `ps`: Up 16 seconds), HTTP 200 na `localhost:3000`.


```text
krzysztof@25940 gitea % docker compose up -d
[+] up 3/3
 ✔ Network gitea_default   Created                                                                                                      0.0s
 ✔ Volume gitea_gitea-data Created                                                                                                      0.0s
 ✔ Container gitea-gitea-1 Started                                                                                                      0.1s
krzysztof@25940 gitea % docker compose ps
NAME            IMAGE                COMMAND                  SERVICE   CREATED          STATUS          PORTS
gitea-gitea-1   gitea/gitea:1.22.3   "/usr/bin/entrypoint…"   gitea     16 seconds ago   Up 16 seconds   0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp, 0.0.0.0:2222->22/tcp, [::]:2222->22/tcp
krzysztof@25940 gitea % curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
200
krzysztof@25940 gitea % docker compose down -v
[+] down 3/3
 ✔ Container gitea-gitea-1 Removed                                                                                                      1.1s
 ✔ Volume gitea_gitea-data Removed                                                                                                      0.0s
 ✔ Network gitea_default   Removed                                                                                                      0.1s
krzysztof@25940 gitea %
```



**Screenshot:**

![Gitea](images/zadanie-2.png)

---

##### Zadanie 3 - Własny projekt 3+ usług: Lista zakupów z bazą danych

**Opis:** Własna aplikacja „Lista zakupów” w wersji wielokontenerowej, w [`pliki/lista-zakupow-stack/`](pliki/lista-zakupow-stack/). Trzy usługi:

- `web` - `nginx:1.27-alpine`, serwuje prostą stronę `web/index.html` (formularz i lista) oraz przekazuje `/api/` i `/health` do API (`nginx.conf`), jedyny opublikowany port 8087;
- `api` - własny obraz `lista-zakupow-api:lab6` (`api/Dockerfile`: Node.js + Express + `pg`, multi-stage na `node:22-alpine`, użytkownik `node`), przy starcie tworzy tabelę `items`;
- `db` - `postgres:16-alpine` z nazwanym wolumenem `db-data`.

Sieci: `front` (web) i `back` z `internal: true` (web, api, db - baza i API nie są dostępne z hosta ani z internetu). Healthchecki we wszystkich usługach (`pg_isready`, zapytanie `SELECT 1` przez `/health`, `wget` w nginx) i `depends_on` z `condition: service_healthy` (db -> api -> web). Hasło do bazy jest tylko w `.env` (`DB_PASSWORD`, wymagane przez `${DB_PASSWORD:?...}`); w repozytorium jest `.env.example`, a `.env` usunięto po teście. Po `docker compose down` i ponownym `up -d` dane w tabeli zostały - wolumen działa; na końcu `down -v`.

**Użyte polecenia:**

```bash
cd lab_6/pliki/lista-zakupow-stack
ls -la . api web
cat docker-compose.yaml
cp .env.example .env
docker compose up -d --build
docker compose ps
curl -s http://localhost:8087/ | head -5
curl -s -X POST http://localhost:8087/api/items -H "Content-Type: application/json" -d '{"name":"mleko","qty":2}'; echo
curl -s -X POST http://localhost:8087/api/items -H "Content-Type: application/json" -d '{"name":"jajka","qty":10}'; echo
curl -s http://localhost:8087/api/items; echo
curl -s http://localhost:8087/health; echo
docker compose exec db psql -U zakupy -d zakupy -c "SELECT id, name, qty FROM items;"
docker network inspect lista-zakupow-stack_back --format "back internal={{.Internal}}"
docker volume ls --filter name=lista-zakupow-stack
sleep 10
docker compose ps --format "table {{.Service}}\t{{.Status}}\t{{.Ports}}"
docker compose down
docker compose up -d
curl -s http://localhost:8087/api/items; echo
docker compose down -v
rm .env
```

**Wynik działania:**

Wszystkie trzy usługi `(healthy)`, front zwraca stronę Listy zakupów, API zapisuje pozycje w PostgreSQL (potwierdzone `psql`), sieć `back` jest wewnętrzna, a po restarcie stosu dane są nadal w bazie.

```text
krzysztof@25940 containerized-applications-labs % cd lab_6/pliki/lista-zakupow-stack
krzysztof@25940 lista-zakupow-stack % ls -la . api web
.:
total 24
drwxr-xr-x@  7 krzysztof  staff   224  4 gru 18:27 .
drwx------  14 krzysztof  staff   448  4 gru 18:27 ..
-rw-r--r--@  1 krzysztof  staff    27  4 gru 18:27 .env.example
drwxr-xr-x@  7 krzysztof  staff   224  4 gru 18:27 api
-rw-r--r--@  1 krzysztof  staff  1564  4 gru 18:27 docker-compose.yaml
-rw-r--r--@  1 krzysztof  staff   286  4 gru 18:27 nginx.conf
drwxr-xr-x@  3 krzysztof  staff    96  4 gru 18:27 web

api:
total 104
drwxr-xr-x@ 7 krzysztof  staff    224  4 gru 18:27 .
drwxr-xr-x@ 7 krzysztof  staff    224  4 gru 18:27 ..
-rw-r--r--@ 1 krzysztof  staff     57  4 gru 18:27 .dockerignore
-rw-r--r--@ 1 krzysztof  staff    352  4 gru 18:27 Dockerfile
-rw-r--r--@ 1 krzysztof  staff  34782  4 gru 18:27 package-lock.json
-rw-r--r--@ 1 krzysztof  staff    275  4 gru 18:27 package.json
-rw-r--r--@ 1 krzysztof  staff   2011  4 gru 18:27 server.js

web:
total 8
drwxr-xr-x@ 3 krzysztof  staff    96  4 gru 18:27 .
drwxr-xr-x@ 7 krzysztof  staff   224  4 gru 18:27 ..
-rw-r--r--@ 1 krzysztof  staff  1347  4 gru 18:27 index.html
krzysztof@25940 lista-zakupow-stack % cat docker-compose.yaml
name: lista-zakupow-stack

services:
  web:
    image: nginx:1.27-alpine
    ports:
      - "8087:80"
    volumes:
      - ./web:/usr/share/nginx/html:ro
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      api:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "-q", "-O", "/dev/null", "http://127.0.0.1/"]
      interval: 10s
      timeout: 3s
      retries: 3
    networks:
      - front
      - back
    restart: unless-stopped

  api:
    build: ./api
    image: lista-zakupow-api:lab6
    init: true
    environment:
      DB_HOST: db
      DB_NAME: zakupy
      DB_USER: zakupy
      DB_PASSWORD: ${DB_PASSWORD:?ustaw DB_PASSWORD w pliku .env}
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 5s
      start_interval: 2s
    networks:
      - back
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: zakupy
      POSTGRES_USER: zakupy
      POSTGRES_PASSWORD: ${DB_PASSWORD:?ustaw DB_PASSWORD w pliku .env}
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U zakupy -d zakupy"]
      interval: 5s
      timeout: 3s
      retries: 10
    networks:
      - back
    restart: unless-stopped

networks:
  front:
  back:
    internal: true

volumes:
  db-data:
krzysztof@25940 lista-zakupow-stack % cp .env.example .env
krzysztof@25940 lista-zakupow-stack % docker compose up -d --build
[+] up 12/12
 ✔ Image postgres:16-alpine Pulled                                                                                                      6.3s
[+] Building 1.8s (13/13) FINISHED                                                                                                          
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 679B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 391B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/node:22-alpine                                                                      0.6s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 97B                                                                                                       0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 37.20kB                                                                                                   0.0s
 => [deps 1/4] FROM docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a           0.0s
 => => resolve docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a                0.0s
 => CACHED [deps 2/4] WORKDIR /app                                                                                                     0.0s
 => [deps 3/4] COPY package.json package-lock.json ./                                                                                  0.1s
 => [deps 4/4] RUN npm ci --omit=dev && npm cache clean --force                                                                        0.8s
 => [stage-1 3/4] COPY --from=deps --chown=node:node /app/node_modules ./node_modules                                                  0.0s 
 => [stage-1 4/4] COPY --chown=node:node package.json server.js ./                                                                     0.0s 
 => exporting to image                                                                                                                 0.1s 
 => => exporting layers                                                                                                                0.1s
 => => exporting manifest sha256:9d432d4e90efb740a1ff2929c35b33503b06fceede8cef2dd945916a652d76bf                                      0.0s
 => => exporting config sha256:a071e0b658ce2fa9e79631056235ae134e242abebb9903aeb33d5f1d20bb4640                                        0.0s
 => => exporting attestation manifest sha256:37c7abdff66518435ee6ae194c93bc9ae4c279bd5a524fcfa992771342316aac                          0.0s
 => => exporting manifest list sha256:b207861c1e311bb179d9bea0a9ddb8c46bbbf2b5b7f5d2efd33251fd46bb856b                                 0.0s
 => => naming to docker.io/library/lista-zakupow-api:lab6                                                                              0.0s
 => => unpacking to docker.io/library/lista-zakupow-api:lab6                                                                           0.0s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 19/19
 ✔ Image postgres:16-alpine            Pulled                                                                                           6.3s
 ✔ Image lista-zakupow-api:lab6        Built                                                                                            1.9s
 ✔ Network lista-zakupow-stack_back    Created                                                                                          0.0s
 ✔ Volume lista-zakupow-stack_db-data  Created                                                                                          0.0s
 ✔ Network lista-zakupow-stack_front   Created                                                                                          0.0s
 ✔ Container lista-zakupow-stack-db-1  Healthy                                                                                          5.6s
 ✔ Container lista-zakupow-stack-api-1 Healthy                                                                                          8.2s
 ✔ Container lista-zakupow-stack-web-1 Started                                                                                          8.3s
krzysztof@25940 lista-zakupow-stack % docker compose ps
NAME                        IMAGE                    COMMAND                  SERVICE   CREATED         STATUS                           PORTS
lista-zakupow-stack-api-1   lista-zakupow-api:lab6   "docker-entrypoint.s…"   api       9 seconds ago   Up 3 seconds (healthy)           3000/tcp
lista-zakupow-stack-db-1    postgres:16-alpine       "docker-entrypoint.s…"   db        9 seconds ago   Up 9 seconds (healthy)           5432/tcp
lista-zakupow-stack-web-1   nginx:1.27-alpine        "/docker-entrypoint.…"   web       9 seconds ago   Up 1 second (health: starting)   0.0.0.0:8087->80/tcp, [::]:8087->80/tcp
krzysztof@25940 lista-zakupow-stack % curl -s http://localhost:8087/ | head -5
<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <title>Lista zakupów</title>
krzysztof@25940 lista-zakupow-stack % curl -s -X POST http://localhost:8087/api/items -H "Content-Type: application/json" -d '{"name":"mleko","qty":2}'; echo
{"id":1,"name":"mleko","qty":2}
krzysztof@25940 lista-zakupow-stack % curl -s -X POST http://localhost:8087/api/items -H "Content-Type: application/json" -d '{"name":"jajka","qty":10}'; echo
{"id":2,"name":"jajka","qty":10}
krzysztof@25940 lista-zakupow-stack % curl -s http://localhost:8087/api/items; echo
[{"id":1,"name":"mleko","qty":2},{"id":2,"name":"jajka","qty":10}]
krzysztof@25940 lista-zakupow-stack % curl -s http://localhost:8087/health; echo
{"status":"ok","db":"ok","host":"6ee20e53b9f2"}
krzysztof@25940 lista-zakupow-stack % docker compose exec db psql -U zakupy -d zakupy -c "SELECT id, name, qty FROM items;"
 id | name  | qty 
----+-------+-----
  1 | mleko |   2
  2 | jajka |  10
(2 rows)

krzysztof@25940 lista-zakupow-stack % docker network inspect lista-zakupow-stack_back --format "back internal={{.Internal}}"
back internal=true
krzysztof@25940 lista-zakupow-stack % docker volume ls --filter name=lista-zakupow-stack
DRIVER    VOLUME NAME
local     lista-zakupow-stack_db-data
krzysztof@25940 lista-zakupow-stack % sleep 10
krzysztof@25940 lista-zakupow-stack % docker compose ps --format "table {{.Service}}\t{{.Status}}\t{{.Ports}}"
SERVICE   STATUS                    PORTS
api       Up 39 seconds (healthy)   3000/tcp
db        Up 44 seconds (healthy)   5432/tcp
web       Up 36 seconds (healthy)   0.0.0.0:8087->80/tcp, [::]:8087->80/tcp
krzysztof@25940 lista-zakupow-stack % docker compose down
[+] down 5/5
 ✔ Container lista-zakupow-stack-web-1 Removed                                                                                          0.2s
 ✔ Container lista-zakupow-stack-api-1 Removed                                                                                          0.1s
 ✔ Container lista-zakupow-stack-db-1  Removed                                                                                          0.1s
 ✔ Network lista-zakupow-stack_back    Removed                                                                                          0.1s
 ✔ Network lista-zakupow-stack_front   Removed                                                                                          0.1s
krzysztof@25940 lista-zakupow-stack % docker compose up -d
[+] up 5/5
 ✔ Network lista-zakupow-stack_back    Created                                                                                          0.0s
 ✔ Network lista-zakupow-stack_front   Created                                                                                          0.0s
 ✔ Container lista-zakupow-stack-db-1  Healthy                                                                                          5.6s
 ✔ Container lista-zakupow-stack-api-1 Healthy                                                                                          8.2s
 ✔ Container lista-zakupow-stack-web-1 Started                                                                                          8.2s
krzysztof@25940 lista-zakupow-stack % curl -s http://localhost:8087/api/items; echo
[{"id":1,"name":"mleko","qty":2},{"id":2,"name":"jajka","qty":10}]
krzysztof@25940 lista-zakupow-stack % docker compose down -v
[+] down 6/6
 ✔ Container lista-zakupow-stack-web-1 Removed                                                                                          0.2s
 ✔ Container lista-zakupow-stack-api-1 Removed                                                                                          0.1s
 ✔ Container lista-zakupow-stack-db-1  Removed                                                                                          0.1s
 ✔ Volume lista-zakupow-stack_db-data  Removed                                                                                          0.0s
 ✔ Network lista-zakupow-stack_back    Removed                                                                                          0.2s
 ✔ Network lista-zakupow-stack_front   Removed                                                                                          0.1s
krzysztof@25940 lista-zakupow-stack % rm .env
krzysztof@25940 lista-zakupow-stack % 
```


**Screenshot:**

![Własny projekt - Lista zakupów z PostgreSQL](images/zadanie-3.png)

---

#### 4. Pliki konfiguracyjne

Wybrane pliki także w `pliki/` (multi-env, profiles, reverse-proxy, monitoring, secrets, logging, full-stack, elk-lite, gitea, lista-zakupow-stack). Definicja dashboardu cAdvisor: [`pliki/monitoring/grafana-dashboard-cadvisor.json`](pliki/monitoring/grafana-dashboard-cadvisor.json). Stos `full-stack` interpoluje `${DB_PASS}` z pliku `.env` (niezałączony, poza repozytorium); wzorzec: [`pliki/full-stack/.env.example`](pliki/full-stack/.env.example).

---

#### 5. Napotkane problemy i ich rozwiązania

| Problem | Rozwiązanie |
|---------|-------------|
| Port 5000 na macOS: ControlCenter/AirTunes - `curl` zwracał HTTP 403 (`Server: AirTunes`). | Po weryfikacji zmieniono publikację na `5001:5000` (multi-env). |
| `--scale app=3` + nginx `upstream { server app:5000; }` - pętla curl z instrukcji zwracała jeden hostname. | `docker compose restart nginx` po skalowaniu, żeby ponownie rozwiązać DNS wszystkich replik; druga pętla zwróciła trzy różne hosty. |
| Colima ~2 GiB: pełny ELK / Django-React zbyt ciężkie. | 7.1: własny stos (wariant dopuszczony w instrukcji); Z1: ELK-lite (ES+Kibana, heap 512m, bez Logstash). |
| ELK-lite: po ok. 20-30 s Elasticsearch znikał z `docker compose ps` (Colima ~2 GiB). | Zaraz po `up` `curl` :9200 zwracał JSON klastra 8.15.3; Kibana `/api/status` - HTTP 200, `available`. |

---

#### 6. Wnioski

Override i `-f` rozdzielają dev/prod bez duplikacji całego pliku. Profiles wygodnie włączają tooling (Adminer, monitoring). Reverse proxy w Compose przy `upstream { server app:5000; }` po `--scale` wymaga `docker compose restart nginx`, żeby rozwiązać wszystkie repliki. Secrets i logging options są proste w Compose file. Monitoring (Prometheus/Grafana) działa na Colima, ale RAM wymusza szybkie `down -v` i lekkie warianty zadań (ELK-lite, Gitea bez Drone). Port 5000 na macOS pozostaje pułapką AirTunes. Na własnym stosie Listy zakupów widać, że healthchecki z `depends_on: condition: service_healthy` same ustalają kolejność startu (db -> api -> web), wewnętrzna sieć `back` chowa bazę i API, a nazwany wolumen zachowuje dane po `docker compose down`.

---

#### 7. Bibliografia / źródła

- [Docker Compose](https://docs.docker.com/compose/)
- [Compose profiles](https://docs.docker.com/compose/how-tos/profiles/)
