### Sprawozdanie z laboratorium nr 5

**Przedmiot:** Aplikacje w środowisku kontenerowym  
**Temat:** Docker Compose - podstawy  
**Data wykonania:** 08.11.2026  
**Autor:** Krzysztof Stasiak  
**Numer indeksu:** 25940  
**Grupa:** 235IC_AI

---

#### 1. Cel laboratorium

Celem laboratorium było praktyczne poznanie Docker Compose: definiowanie usług, sieci i wolumenów w YAML, zmienne `.env`, depends_on z healthcheckami, skalowanie oraz uruchamianie przykładów z repozytorium.

---

#### 2. Wstęp teoretyczny

Docker Compose opisuje wielokontenerowy stos w pliku `docker-compose.yaml`. Usługi łączą się w domyślnej sieci projektu i rozwiązują się po nazwie usługi. `depends_on` z `condition: service_healthy` czeka na healthcheck. Plik `.env` jest interpolowany przy `compose config`/`up`. Ćwiczenia wykonano na macOS (Apple Silicon) z Docker Compose w Colima.

---

#### 3. Przebieg ćwiczeń

##### Ćwiczenie 1.1 - Prosty serwer Nginx

**Opis:** Katalog `ex1`, compose z nginx na 8080.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab05/ex1 && cd ~/docker-lab05/ex1
cat > docker-compose.yaml << 'EOF'
services:
  web:
    image: nginx:alpine
    ports:
      - "8080:80"
EOF
docker compose up -d
docker compose ps
docker compose logs
curl http://localhost:8080
docker compose down
```

**Wynik działania:**

```text
krzysztof@25940 ~ % mkdir -p ~/docker-lab05/ex1 && cd ~/docker-lab05/ex1
krzysztof@25940 ex1 % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   web:
heredoc>     image: nginx:alpine
heredoc>     ports:
heredoc>       - "8080:80"
heredoc> EOF
krzysztof@25940 ex1 % docker compose up -d
[+] up 2/2
 ✔ Network ex1_default Created                                                                                                          0.0s
 ✔ Container ex1-web-1 Started                                                                                                          0.1s
krzysztof@25940 ex1 % docker compose ps
NAME        IMAGE          COMMAND                  SERVICE   CREATED        STATUS        PORTS
ex1-web-1   nginx:alpine   "/docker-entrypoint.…"   web       1 second ago   Up 1 second   0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
krzysztof@25940 ex1 % docker compose logs
web-1  | /docker-entrypoint.sh: /docker-entrypoint.d/ is not empty, will attempt to perform configuration
web-1  | /docker-entrypoint.sh: Looking for shell scripts in /docker-entrypoint.d/
web-1  | /docker-entrypoint.sh: Launching /docker-entrypoint.d/10-listen-on-ipv6-by-default.sh
web-1  | 10-listen-on-ipv6-by-default.sh: info: Getting the checksum of /etc/nginx/conf.d/default.conf
web-1  | 10-listen-on-ipv6-by-default.sh: info: Enabled listen on IPv6 in /etc/nginx/conf.d/default.conf
web-1  | /docker-entrypoint.sh: Sourcing /docker-entrypoint.d/15-local-resolvers.envsh
web-1  | /docker-entrypoint.sh: Launching /docker-entrypoint.d/20-envsubst-on-templates.sh
web-1  | /docker-entrypoint.sh: Launching /docker-entrypoint.d/30-tune-worker-processes.sh
web-1  | /docker-entrypoint.sh: Configuration complete; ready for start up
web-1  | 2026/11/09 09:12:04 [notice] 1#1: using the "epoll" event method
web-1  | 2026/11/09 09:12:04 [notice] 1#1: nginx/1.31.8
web-1  | 2026/11/09 09:12:04 [notice] 1#1: built by gcc 15.2.0 (Alpine 15.2.0)
web-1  | 2026/11/09 09:12:04 [notice] 1#1: OS: Linux 6.8.0-117-generic
web-1  | 2026/11/09 09:12:04 [notice] 1#1: getrlimit(RLIMIT_NOFILE): 1024:524288
web-1  | 2026/11/09 09:12:04 [notice] 1#1: start worker processes
web-1  | 2026/11/09 09:12:04 [notice] 1#1: start worker process 30
web-1  | 2026/11/09 09:12:04 [notice] 1#1: start worker process 31
krzysztof@25940 ex1 % curl http://localhost:8080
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
krzysztof@25940 ex1 % docker compose down
[+] down 2/2
 ✔ Container ex1-web-1 Removed                                                                                                          0.1s
 ✔ Network ex1_default Removed                                                                                                          0.1s
```

**Screenshot:**

![Wynik docker compose ps](images/screenshot-01.png)

---

##### Ćwiczenie 1.2 - Wiele usług

**Opis:** Nginx + PostgreSQL + Redis jednocześnie.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab05/ex2 && cd ~/docker-lab05/ex2
cat > docker-compose.yaml << 'EOF'
services:
  web:
    image: nginx:alpine
    ports:
      - "8080:80"
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: myapp
  cache:
    image: redis:7-alpine
EOF
docker compose up -d
sleep 5
docker compose ps
docker compose logs db
docker compose exec db psql -U postgres -c "SELECT version();"
docker compose down
```

**Wynik działania:**

```text
krzysztof@25940 ex1 % mkdir -p ~/docker-lab05/ex2 && cd ~/docker-lab05/ex2
krzysztof@25940 ex2 % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   web:
heredoc>     image: nginx:alpine
heredoc>     ports:
heredoc>       - "8080:80"
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD: secret
heredoc>       POSTGRES_DB: myapp
heredoc>   cache:
heredoc>     image: redis:7-alpine
heredoc> EOF
krzysztof@25940 ex2 % docker compose up -d
[+] up 4/4
 ✔ Network ex2_default   Created                                                                                                        0.0s
 ✔ Container ex2-web-1   Started                                                                                                        0.1s
 ✔ Container ex2-db-1    Started                                                                                                        0.3s
 ✔ Container ex2-cache-1 Started                                                                                                        0.2s
krzysztof@25940 ex2 % sleep 5
krzysztof@25940 ex2 % docker compose ps
NAME          IMAGE                COMMAND                  SERVICE   CREATED         STATUS         PORTS
ex2-cache-1   redis:7-alpine       "docker-entrypoint.s…"   cache     7 seconds ago   Up 7 seconds   6379/tcp
ex2-db-1      postgres:16-alpine   "docker-entrypoint.s…"   db        7 seconds ago   Up 7 seconds   5432/tcp
ex2-web-1     nginx:alpine         "/docker-entrypoint.…"   web       7 seconds ago   Up 7 seconds   0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
krzysztof@25940 ex2 % docker compose logs db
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
db-1  | 2026-11-09 09:12:16.601 UTC [34] WARNING:  no usable system locales were found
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
db-1  | waiting for server to start....2026-11-09 09:12:16.888 UTC [40] LOG:  starting PostgreSQL 16.15 on aarch64-unknown-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit
db-1  | 2026-11-09 09:12:16.889 UTC [40] LOG:  listening on Unix socket "/var/run/postgresql/.s.PGSQL.5432"
db-1  | 2026-11-09 09:12:16.892 UTC [43] LOG:  database system was shut down at 2026-11-09 09:12:16 UTC
db-1  | 2026-11-09 09:12:16.894 UTC [40] LOG:  database system is ready to accept connections
db-1  |  done
db-1  | server started
db-1  | CREATE DATABASE
db-1  |
db-1  |
db-1  | /usr/local/bin/docker-entrypoint.sh: ignoring /docker-entrypoint-initdb.d/*
db-1  |
db-1  | waiting for server to shut down...2026-11-09 09:12:17.031 UTC [40] LOG:  received fast shutdown request
db-1  | .2026-11-09 09:12:17.031 UTC [40] LOG:  aborting any active transactions
db-1  | 2026-11-09 09:12:17.034 UTC [40] LOG:  background worker "logical replication launcher" (PID 46) exited with exit code 1
db-1  | 2026-11-09 09:12:17.034 UTC [41] LOG:  shutting down
db-1  | 2026-11-09 09:12:17.035 UTC [41] LOG:  checkpoint starting: shutdown immediate
db-1  | 2026-11-09 09:12:17.060 UTC [41] LOG:  checkpoint complete: wrote 926 buffers (5.7%); 0 WAL file(s) added, 0 removed, 0 recycled; write=0.010 s, sync=0.013 s, total=0.026 s; sync files=301, longest=0.004 s, average=0.001 s; distance=4283 kB, estimate=4283 kB; lsn=0/1925D18, redo lsn=0/1925D18
db-1  | 2026-11-09 09:12:17.063 UTC [40] LOG:  database system is shut down
db-1  |  done
db-1  | server stopped
db-1  |
db-1  | PostgreSQL init process complete; ready for start up.
db-1  |
db-1  | 2026-11-09 09:12:17.145 UTC [1] LOG:  starting PostgreSQL 16.15 on aarch64-unknown-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit
db-1  | 2026-11-09 09:12:17.145 UTC [1] LOG:  listening on IPv4 address "0.0.0.0", port 5432
db-1  | 2026-11-09 09:12:17.146 UTC [1] LOG:  listening on IPv6 address "::", port 5432
db-1  | 2026-11-09 09:12:17.148 UTC [1] LOG:  listening on Unix socket "/var/run/postgresql/.s.PGSQL.5432"
db-1  | 2026-11-09 09:12:17.151 UTC [56] LOG:  database system was shut down at 2026-11-09 09:12:17 UTC
db-1  | 2026-11-09 09:12:17.153 UTC [1] LOG:  database system is ready to accept connections
krzysztof@25940 ex2 % docker compose exec db psql -U postgres -c "SELECT version();"
                                            version
------------------------------------------------------------------------------------------------
 PostgreSQL 16.15 on aarch64-unknown-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit
(1 row)

krzysztof@25940 ex2 % docker compose down
[+] down 4/4
 ✔ Container ex2-db-1    Removed                                                                                                        0.1s
 ✔ Container ex2-cache-1 Removed                                                                                                        0.1s
 ✔ Container ex2-web-1   Removed                                                                                                        0.1s
 ✔ Network ex2_default   Removed                                                                                                        0.1s
```

**Screenshot:**

![Trzy usługi działające jednocześnie](images/screenshot-02.png)

---

##### Ćwiczenie 2.1 - Flask + PostgreSQL

**Opis:** Build Flask+Postgres. Mapowanie `5000:5000` z instrukcji: kontener działał, ale hostowy `curl` trafiał w AirTunes (HTTP 403, `Server: AirTunes`). Po potwierdzeniu działania aplikacji w kontenerze zmieniono port hosta na **5001**. Curl na 5001: strona Flask, `/db` connected, `/health` ok.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab05/flask-app && cd ~/docker-lab05/flask-app
cat > app.py << 'EOF'
from flask import Flask, jsonify
import psycopg2
import os

app = Flask(__name__)

def get_db():
    return psycopg2.connect(
        host=os.getenv('DB_HOST', 'db'),
        database=os.getenv('DB_NAME', 'myapp'),
        user=os.getenv('DB_USER', 'postgres'),
        password=os.getenv('DB_PASSWORD', 'secret')
    )

@app.route('/')
def hello():
    return '<h1>Flask + PostgreSQL w Docker Compose</h1>'

@app.route('/db')
def db_test():
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT version();')
        version = cur.fetchone()[0]
        cur.close()
        conn.close()
        return jsonify({"status": "connected", "version": version})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/health')
def health():
    return jsonify({"status": "ok"})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
EOF
cat > requirements.txt << 'EOF'
flask==3.0.0
psycopg2-binary==2.9.9
EOF
cat > Dockerfile << 'EOF'
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]
EOF
cat > docker-compose.yaml << 'EOF'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - DB_HOST=db
      - DB_NAME=myapp
      - DB_USER=postgres
      - DB_PASSWORD=secret
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: myapp
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  db-data:
EOF
docker compose up -d --build
docker compose ps
curl http://localhost:5000
curl http://localhost:5000/db
curl http://localhost:5000/health
docker compose logs app
curl -v http://127.0.0.1:5000/ 2>&1 | head -40
GET / HTTP/1.1
Host: 127.0.0.1:5000
User-Agent: curl/8.7.1
Accept: */*
docker compose exec app curl -s http://127.0.0.1:5000/health || docker compose exec app python -c "import urllib.request; print(urllib.request.urlopen('http://127.0.0.1:5000/health').read())"
docker compose down
sed -i '' 's/"5000:5000"/"5001:5000"/' docker-compose.yaml
grep -n ports -A2 docker-compose.yaml
docker compose up -d
sleep 3
curl http://localhost:5001
curl http://localhost:5001/db
curl http://localhost:5001/health
cat >> docker-compose.yaml << 'EOF'
```

**Wynik działania:**

```text
krzysztof@25940 ex2 % mkdir -p ~/docker-lab05/flask-app && cd ~/docker-lab05/flask-app
krzysztof@25940 flask-app % cat > app.py << 'EOF'
heredoc> from flask import Flask, jsonify
heredoc> import psycopg2
heredoc> import os
heredoc>
heredoc> app = Flask(__name__)
heredoc>
heredoc> def get_db():
heredoc>     return psycopg2.connect(
heredoc>         host=os.getenv('DB_HOST', 'db'),
heredoc>         database=os.getenv('DB_NAME', 'myapp'),
heredoc>         user=os.getenv('DB_USER', 'postgres'),
heredoc>         password=os.getenv('DB_PASSWORD', 'secret')
heredoc>     )
heredoc>
heredoc> @app.route('/')
heredoc> def hello():
heredoc>     return '<h1>Flask + PostgreSQL w Docker Compose</h1>'
heredoc>
heredoc> @app.route('/db')
heredoc> def db_test():
heredoc>     try:
heredoc>         conn = get_db()
heredoc>         cur = conn.cursor()
heredoc>         cur.execute('SELECT version();')
heredoc>         version = cur.fetchone()[0]
heredoc>         cur.close()
heredoc>         conn.close()
heredoc>         return jsonify({"status": "connected", "version": version})
heredoc>     except Exception as e:
heredoc>         return jsonify({"status": "error", "message": str(e)}), 500
heredoc>
heredoc> @app.route('/health')
heredoc> def health():
heredoc>     return jsonify({"status": "ok"})
heredoc>
heredoc> if __name__ == '__main__':
heredoc>     app.run(host='0.0.0.0', port=5000)
heredoc> EOF
krzysztof@25940 flask-app % cat > requirements.txt << 'EOF'
heredoc> flask==3.0.0
heredoc> psycopg2-binary==2.9.9
heredoc> EOF
krzysztof@25940 flask-app % cat > Dockerfile << 'EOF'
heredoc> FROM python:3.11-slim
heredoc> WORKDIR /app
heredoc> COPY requirements.txt .
heredoc> RUN pip install --no-cache-dir -r requirements.txt
heredoc> COPY . .
heredoc> EXPOSE 5000
heredoc> CMD ["python", "app.py"]
heredoc> EOF
krzysztof@25940 flask-app % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     build: .
heredoc>     ports:
heredoc>       - "5000:5000"
heredoc>     environment:
heredoc>       - DB_HOST=db
heredoc>       - DB_NAME=myapp
heredoc>       - DB_USER=postgres
heredoc>       - DB_PASSWORD=secret
heredoc>     depends_on:
heredoc>       db:
heredoc>         condition: service_healthy
heredoc>
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD: secret
heredoc>       POSTGRES_DB: myapp
heredoc>     volumes:
heredoc>       - db-data:/var/lib/postgresql/data
heredoc>     healthcheck:
heredoc>       test: ["CMD-SHELL", "pg_isready -U postgres"]
heredoc>       interval: 5s
heredoc>       timeout: 5s
heredoc>       retries: 5
heredoc>
heredoc> volumes:
heredoc>   db-data:
heredoc> EOF
krzysztof@25940 flask-app % docker compose up -d --build
[+] Building 4.4s (12/12) FINISHED
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 522B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 195B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 1.83kB                                                                                                    0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => [3/5] COPY requirements.txt .                                                                                                      0.0s
 => [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                           3.3s
 => [5/5] COPY . .                                                                                                                     0.0s
 => exporting to image                                                                                                                 0.8s
 => => exporting layers                                                                                                                0.6s
 => => exporting manifest sha256:69735b952ddafb8fd3a656a4ba6f5140dc6bf900621ac175ca739184df85904f                                      0.0s
 => => exporting config sha256:d7ca71bb3097a941fd82c6fcd03663d09e18188db8df9095215d2d7c38c9aec7                                        0.0s
 => => exporting attestation manifest sha256:c59ba264f20cfbd7457ce13d540768fb12247f11bbaec52ca61c56e06e82d904                          0.0s
 => => exporting manifest list sha256:ec52aed4e22d3ffcc11a7e81621d36cd5723031ef4fc675f8ed2cca8152a083d                                 0.0s
 => => naming to docker.io/library/flask-app-app:latest                                                                                0.0s
 => => unpacking to docker.io/library/flask-app-app:latest                                                                             0.2s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 5/5
 ✔ Image flask-app-app       Built                                                                                                      4.4s
 ✔ Network flask-app_default Created                                                                                                    0.0s
 ✔ Volume flask-app_db-data  Created                                                                                                    0.0s
 ✔ Container flask-app-db-1  Healthy                                                                                                    5.7s
 ✔ Container flask-app-app-1 Started                                                                                                    5.8s
krzysztof@25940 flask-app % docker compose ps
NAME              IMAGE                COMMAND                  SERVICE   CREATED         STATUS                   PORTS
flask-app-app-1   flask-app-app        "python app.py"          app       6 seconds ago   Up Less than a second    0.0.0.0:5000->5000/tcp, [::]:5000->5000/tcp
flask-app-db-1    postgres:16-alpine   "docker-entrypoint.s…"   db        6 seconds ago   Up 6 seconds (healthy)   5432/tcp
krzysztof@25940 flask-app % curl http://localhost:5000
krzysztof@25940 flask-app % curl http://localhost:5000/db
krzysztof@25940 flask-app % curl http://localhost:5000/health
krzysztof@25940 flask-app % docker compose logs app
app-1  |  * Serving Flask app 'app'
app-1  |  * Debug mode: off
app-1  | WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
app-1  |  * Running on all addresses (0.0.0.0)
app-1  |  * Running on http://127.0.0.1:5000
app-1  |  * Running on http://172.18.0.3:5000
app-1  | Press CTRL+C to quit
krzysztof@25940 flask-app % curl -v http://127.0.0.1:5000/ 2>&1 | head -40
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
  0     0    0     0    0     0      0      0 --:--:-- --:--:-- --:--:--     0*   Trying 127.0.0.1:5000...
* Connected to 127.0.0.1 (127.0.0.1) port 5000
> GET / HTTP/1.1
> Host: 127.0.0.1:5000
> User-Agent: curl/8.7.1
> Accept: */*
>
* Request completely sent off
< HTTP/1.1 403 Forbidden
< Content-Length: 0
< Server: AirTunes/1005.13.1
< X-Apple-ProcessingTime: 0
< X-Apple-RequestReceivedTimestamp: 422137766
<
  0     0    0     0    0     0      0      0 --:--:-- --:--:-- --:--:--     0
* Connection #0 to host 127.0.0.1 left intact
krzysztof@25940 flask-app % docker compose exec app curl -s http://127.0.0.1:5000/health || docker compose exec app python -c "import urllib.request; print(urllib.request.urlopen('http://127.0.0.1:5000/health').read())"
OCI runtime exec failed: exec failed: unable to start container process: exec: "curl": executable file not found in $PATH
b'{"status":"ok"}\n'
krzysztof@25940 flask-app % docker compose down
[+] down 3/3
 ✔ Container flask-app-app-1 Removed                                                                                                   10.1s
 ✔ Container flask-app-db-1  Removed                                                                                                    0.1s
 ✔ Network flask-app_default Removed                                                                                                    0.1s
krzysztof@25940 flask-app % sed -i '' 's/"5000:5000"/"5001:5000"/' docker-compose.yaml
krzysztof@25940 flask-app % grep -n ports -A2 docker-compose.yaml
4:    ports:
5-      - "5001:5000"
6-    environment:
krzysztof@25940 flask-app % docker compose up -d
[+] up 3/3
 ✔ Network flask-app_default Created                                                                                                    0.0s
 ✔ Container flask-app-db-1  Healthy                                                                                                    5.6s
 ✔ Container flask-app-app-1 Started                                                                                                    5.7s
krzysztof@25940 flask-app % sleep 3
krzysztof@25940 flask-app % curl http://localhost:5001
<h1>Flask + PostgreSQL w Docker Compose</h1>%                                                                                               krzysztof@25940 flask-app % curl http://localhost:5001/db
{"status":"connected","version":"PostgreSQL 16.15 on aarch64-unknown-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit"}
krzysztof@25940 flask-app % curl http://localhost:5001/health
{"status":"ok"}
krzysztof@25940 flask-app % cat >> docker-compose.yaml << 'EOF'
```

**Screenshot:**

![Aplikacja Flask połączona z PostgreSQL](images/screenshot-03.png)

---

##### Ćwiczenie 2.2 - Dodanie Adminer

**Opis:** Adminer na 8080, połączenie z bazą `db` w Safari (schemat public).

**Użyte polecenia:**

```bash
cat > docker-compose.yaml << 'EOF'
services:
  app:
    build: .
    ports:
      - "5001:5000"
    environment:
      - DB_HOST=db
      - DB_NAME=myapp
      - DB_USER=postgres
      - DB_PASSWORD=secret
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: myapp
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  adminer:
    image: adminer
    ports:
      - "8080:8080"
    depends_on:
      - db

volumes:
  db-data:
EOF
docker compose up -d
sleep 3
curl -s -o /dev/null -w "%{http_code}" http://localhost:8080
curl -s http://localhost:5001/; echo; curl -s http://localhost:5001/db; echo; curl -s http://localhost:5001/health; echo
```

**Wynik działania:**

```text
krzysztof@25940 flask-app % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     build: .
heredoc>     ports:
heredoc>       - "5001:5000"
heredoc>     environment:
heredoc>       - DB_HOST=db
heredoc>       - DB_NAME=myapp
heredoc>       - DB_USER=postgres
heredoc>       - DB_PASSWORD=secret
heredoc>     depends_on:
heredoc>       db:
heredoc>         condition: service_healthy
heredoc>
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD: secret
heredoc>       POSTGRES_DB: myapp
heredoc>     volumes:
heredoc>       - db-data:/var/lib/postgresql/data
heredoc>     healthcheck:
heredoc>       test: ["CMD-SHELL", "pg_isready -U postgres"]
heredoc>       interval: 5s
heredoc>       timeout: 5s
heredoc>       retries: 5
heredoc>
heredoc>   adminer:
heredoc>     image: adminer
heredoc>     ports:
heredoc>       - "8080:8080"
heredoc>     depends_on:
heredoc>       - db
heredoc>
heredoc> volumes:
heredoc>   db-data:
heredoc> EOF
krzysztof@25940 flask-app % docker compose up -d
[+] up 3/3
 ✔ Container flask-app-app-1     Running                                                                                                0.0s
 ✔ Container flask-app-db-1      Healthy                                                                                                0.6s
 ✔ Container flask-app-adminer-1 Started                                                                                                0.1s
krzysztof@25940 flask-app % sleep 3
krzysztof@25940 flask-app % curl -s -o /dev/null -w "%{http_code}" http://localhost:8080
200%                                                                                                                                        krzysztof@25940 flask-app % curl -s http://localhost:5001/; echo; curl -s http://localhost:5001/db; echo; curl -s http://localhost:5001/health; echo
<h1>Flask + PostgreSQL w Docker Compose</h1>
{"status":"connected","version":"PostgreSQL 16.15 on aarch64-unknown-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit"}

{"status":"ok"}
```

**Screenshot:**

![Adminer połączony z bazą danych](images/screenshot-04.png)

---

##### Ćwiczenie 3.1 - Plik .env

**Opis:** Interpolacja zmiennych z `.env` (`compose config`) i `psql` jako user `admin` w `production_db`. Uwaga: `APP_PORT=5000` z instrukcji mapuje Adminer na port zajęty przez AirTunes - config i db sprawdzono zgodnie z instrukcją.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab05/env-test && cd ~/docker-lab05/env-test
cat > .env << 'EOF'
POSTGRES_PASSWORD=super_secret_123
POSTGRES_DB=production_db
POSTGRES_USER=admin
APP_PORT=5000
EOF
cat > docker-compose.yaml << 'EOF'
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
    ports:
      - "5432:5432"

  adminer:
    image: adminer
    ports:
      - "${APP_PORT:-8080}:8080"
EOF
docker compose config
docker compose up -d
sleep 5
docker compose exec db psql -U admin -d production_db -c "SELECT current_user, current_database();"
docker compose down
```

**Wynik działania:**

```text
krzysztof@25940 flask-app % mkdir -p ~/docker-lab05/env-test && cd ~/docker-lab05/env-test
krzysztof@25940 env-test % cat > .env << 'EOF'
heredoc> POSTGRES_PASSWORD=super_secret_123
heredoc> POSTGRES_DB=production_db
heredoc> POSTGRES_USER=admin
heredoc> APP_PORT=5000
heredoc> EOF
krzysztof@25940 env-test % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
heredoc>       POSTGRES_DB: ${POSTGRES_DB}
heredoc>       POSTGRES_USER: ${POSTGRES_USER}
heredoc>     ports:
heredoc>       - "5432:5432"
heredoc>
heredoc>   adminer:
heredoc>     image: adminer
heredoc>     ports:
heredoc>       - "${APP_PORT:-8080}:8080"
heredoc> EOF
krzysztof@25940 env-test % docker compose config
name: env-test
services:
  adminer:
    image: adminer
    networks:
      default: null
    ports:
      - mode: ingress
        target: 8080
        published: "5000"
        protocol: tcp
  db:
    environment:
      POSTGRES_DB: production_db
      POSTGRES_PASSWORD: super_secret_123
      POSTGRES_USER: admin
    image: postgres:16-alpine
    networks:
      default: null
    ports:
      - mode: ingress
        target: 5432
        published: "5432"
        protocol: tcp
networks:
  default:
    name: env-test_default
krzysztof@25940 env-test % docker compose up -d
[+] up 3/3
 ✔ Network env-test_default     Created                                                                                                 0.0s
 ✔ Container env-test-db-1      Started                                                                                                 0.1s
 ✔ Container env-test-adminer-1 Started                                                                                                 0.2s
krzysztof@25940 env-test % sleep 5
krzysztof@25940 env-test % docker compose exec db psql -U admin -d production_db -c "SELECT current_user, current_database();"
 current_user | current_database
--------------+------------------
 admin        | production_db
(1 row)

krzysztof@25940 env-test % docker compose down
[+] down 3/3
 ✔ Container env-test-db-1      Removed                                                                                                 0.1s
 ✔ Container env-test-adminer-1 Removed                                                                                                 0.1s
 ✔ Network env-test_default     Removed                                                                                                 0.1s
```

**Screenshot:**

![Zmienne z .env użyte w konfiguracji](images/screenshot-05.png)


---

##### Ćwiczenie 3.2 - env_file

**Opis:** Załadowanie zmiennych z pliku `app.env` przez `env_file` i wypisanie wybranych kluczy w kontenerze (`docker compose run --rm app`).

**Użyte polecenia:**

```bash
cat > app.env << 'EOF'
DEBUG=true
SECRET_KEY=my-secret-key-123
LOG_LEVEL=debug
EOF
cat > docker-compose.yaml << 'EOF'
services:
  app:
    image: python:3.11-slim
    env_file:
      - app.env
    command: python -c "import os; [print(f'{k}={v}') for k,v in os.environ.items() if k in ('DEBUG','SECRET_KEY','LOG_LEVEL')]"
EOF
docker compose run --rm app
```

**Wynik działania:**

```
krzysztof@25940 env-test % cat > app.env << 'EOF'
heredoc> DEBUG=true
heredoc> SECRET_KEY=my-secret-key-123
heredoc> LOG_LEVEL=debug
heredoc> EOF
krzysztof@25940 env-test % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     image: python:3.11-slim
heredoc>     env_file:
heredoc>       - app.env
heredoc>     command: python -c "import os; [print(f'{k}={v}') for k,v in os.environ.items() if k in ('DEBUG','SECRET_KEY','LOG_LEVEL')]"
heredoc> EOF
krzysztof@25940 env-test % docker compose run --rm app
[+] run 1/1
 ✔ Network env-test_default Created                                                                                                     0.0s
Container env-test-app-run-5c88c9c6a42a Creating
Container env-test-app-run-5c88c9c6a42a Created
LOG_LEVEL=debug
DEBUG=true
SECRET_KEY=my-secret-key-123
```

---

##### Ćwiczenie 4.1 - Izolacja sieciowa

**Opis:** Sieci frontend/backend (backend internal). App pinga nginx i db; nginx nie widzi db; db nie ma internetu.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab05/networks && cd ~/docker-lab05/networks
cat > docker-compose.yaml << 'EOF'
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    networks:
      - frontend

  app:
    image: alpine
    command: sleep 3600
    networks:
      - frontend
      - backend

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: secret
    networks:
      - backend

networks:
  frontend:
    driver: bridge
  backend:
    driver: bridge
    internal: true
EOF
docker compose up -d
sleep 3
docker compose exec app ping -c 2 nginx
docker compose exec app ping -c 2 db
docker compose exec nginx ping -c 2 db
docker compose exec db ping -c 2 8.8.8.8
docker compose down
```

**Wynik działania:**

```text
krzysztof@25940 env-test % mkdir -p ~/docker-lab05/networks && cd ~/docker-lab05/networks
krzysztof@25940 networks % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   nginx:
heredoc>     image: nginx:alpine
heredoc>     ports:
heredoc>       - "80:80"
heredoc>     networks:
heredoc>       - frontend
heredoc>
heredoc>   app:
heredoc>     image: alpine
heredoc>     command: sleep 3600
heredoc>     networks:
heredoc>       - frontend
heredoc>       - backend
heredoc>
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD: secret
heredoc>     networks:
heredoc>       - backend
heredoc>
heredoc> networks:
heredoc>   frontend:
heredoc>     driver: bridge
heredoc>   backend:
heredoc>     driver: bridge
heredoc>     internal: true
heredoc> EOF
krzysztof@25940 networks % docker compose up -d
[+] up 5/5
 ✔ Network networks_backend   Created                                                                                                   0.0s
 ✔ Network networks_frontend  Created                                                                                                   0.0s
 ✔ Container networks-db-1    Started                                                                                                   0.3s
 ✔ Container networks-nginx-1 Started                                                                                                   0.2s
 ✔ Container networks-app-1   Started                                                                                                   0.1s
krzysztof@25940 networks % sleep 3
krzysztof@25940 networks % docker compose exec app ping -c 2 nginx
PING nginx (172.21.0.3): 56 data bytes
64 bytes from 172.21.0.3: seq=0 ttl=64 time=0.071 ms
64 bytes from 172.21.0.3: seq=1 ttl=64 time=0.116 ms

--- nginx ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.071/0.093/0.116 ms
krzysztof@25940 networks % docker compose exec app ping -c 2 db
PING db (172.20.0.3): 56 data bytes
64 bytes from 172.20.0.3: seq=0 ttl=64 time=0.081 ms
64 bytes from 172.20.0.3: seq=1 ttl=64 time=0.133 ms

--- db ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.081/0.107/0.133 ms
krzysztof@25940 networks % docker compose exec nginx ping -c 2 db
ping: bad address 'db'
krzysztof@25940 networks % docker compose exec db ping -c 2 8.8.8.8
PING 8.8.8.8 (8.8.8.8): 56 data bytes
ping: sendto: Network unreachable
krzysztof@25940 networks % docker compose down
[+] down 5/5
 ✔ Container networks-nginx-1 Removed                                                                                                   0.1s
 ✔ Container networks-app-1   Removed                                                                                                  10.2s
 ✔ Container networks-db-1    Removed                                                                                                   0.1s
 ✔ Network networks_frontend  Removed                                                                                                   0.1s
 ✔ Network networks_backend   Removed                                                                                                   0.1s
```

**Screenshot:**

![Izolacja sieciowa w Docker Compose](images/screenshot-06.png)

---

##### Ćwiczenie 4.2 - Wolumeny nazwane

**Opis:** `init.sql` ładuje tabelę tasks; dane przetrwały `down` bez `-v`; `down -v` usuwa wolumen.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab05/volumes && cd ~/docker-lab05/volumes
cat > init.sql << 'EOF'
CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    done BOOLEAN DEFAULT false
);
INSERT INTO tasks (title) VALUES ('Nauczyć się Docker Compose'), ('Zrobić projekt');
EOF
cat > docker-compose.yaml << 'EOF'
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql

volumes:
  pgdata:
    driver: local
EOF
docker compose up -d
sleep 3
docker compose exec db psql -U postgres -c "SELECT * FROM tasks;"
docker compose down
docker compose up -d
sleep 3
docker compose exec db psql -U postgres -c "SELECT * FROM tasks;"
docker compose down -v
```

**Wynik działania:**

```text
krzysztof@25940 networks % mkdir -p ~/docker-lab05/volumes && cd ~/docker-lab05/volumes
krzysztof@25940 volumes % cat > init.sql << 'EOF'
heredoc> CREATE TABLE IF NOT EXISTS tasks (
heredoc>     id SERIAL PRIMARY KEY,
heredoc>     title VARCHAR(200) NOT NULL,
heredoc>     done BOOLEAN DEFAULT false
heredoc> );
heredoc> INSERT INTO tasks (title) VALUES ('Nauczyć się Docker Compose'), ('Zrobić projekt');
heredoc> EOF
krzysztof@25940 volumes % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD: secret
heredoc>     volumes:
heredoc>       - pgdata:/var/lib/postgresql/data
heredoc>       - ./init.sql:/docker-entrypoint-initdb.d/init.sql
heredoc>
heredoc> volumes:
heredoc>   pgdata:
heredoc>     driver: local
heredoc> EOF
krzysztof@25940 volumes % docker compose up -d
[+] up 3/3
 ✔ Network volumes_default Created                                                                                                      0.0s
 ✔ Volume volumes_pgdata   Created                                                                                                      0.0s
 ✔ Container volumes-db-1  Started                                                                                                      0.1s
krzysztof@25940 volumes % sleep 3
krzysztof@25940 volumes % docker compose exec db psql -U postgres -c "SELECT * FROM tasks;"
 id |           title            | done
----+----------------------------+------
  1 | Nauczyć się Docker Compose | f
  2 | Zrobić projekt             | f
(2 rows)

krzysztof@25940 volumes % docker compose down
[+] down 2/2
 ✔ Container volumes-db-1  Removed                                                                                                      0.1s
 ✔ Network volumes_default Removed                                                                                                      0.1s
krzysztof@25940 volumes % docker compose up -d
[+] up 2/2
 ✔ Network volumes_default Created                                                                                                      0.0s
 ✔ Container volumes-db-1  Started                                                                                                      0.1s
krzysztof@25940 volumes % sleep 3
krzysztof@25940 volumes % docker compose exec db psql -U postgres -c "SELECT * FROM tasks;"
 id |           title            | done
----+----------------------------+------
  1 | Nauczyć się Docker Compose | f
  2 | Zrobić projekt             | f
(2 rows)

krzysztof@25940 volumes % docker compose down -v
[+] down 3/3
 ✔ Container volumes-db-1  Removed                                                                                                      0.1s
 ✔ Network volumes_default Removed                                                                                                      0.0s
 ✔ Volume volumes_pgdata   Removed                                                                                                      0.0s
```

**Screenshot:**

![Dane z init.sql załadowane automatycznie](images/screenshot-07.png)

---

##### Ćwiczenie 5.1 - Przegląd komend

**Opis:** Build, logs -f (przerwane Ctrl+C), exec, run, `--scale app=3`. Przy skali z opublikowanym portem `5001:5000` kolejne repliki kolidują na porcie hosta (realny komunikat przy restart) - typowe ograniczenie publikowania tego samego host portu dla wielu replik.

**Użyte polecenia:**

```bash
cd ~/docker-lab05/flask-app
docker compose build
docker compose build --no-cache app
docker compose up -d --build
docker compose logs -f app
docker compose exec app python -c "print('Hello from app')"
docker compose exec db psql -U postgres -c "SELECT 1;"
docker compose run --rm app python -c "print('One-time command')"
docker compose up -d --scale app=3
docker compose ps
docker compose restart app
docker compose stop
docker compose start
docker compose down
docker compose down -v
```

**Wynik działania:**

```text
krzysztof@25940 volumes % cd ~/docker-lab05/flask-app
krzysztof@25940 flask-app % docker compose build
[+] Building 0.3s (12/12) FINISHED
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 522B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 195B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 773B                                                                                                      0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => CACHED [3/5] COPY requirements.txt .                                                                                               0.0s
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                    0.0s
 => [5/5] COPY . .                                                                                                                     0.0s
 => exporting to image                                                                                                                 0.1s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:91c4e9422f29e757990872f3097440293ef0da73429df845b6ab2d3a6974a476                                      0.0s
 => => exporting config sha256:78dcc20026d4a3cac20d0f47371b5f2ad282c7f7936643acda884e6106fa6402                                        0.0s
 => => exporting attestation manifest sha256:d090a6dc0fa1deb1e1ab62fbddbe547d29c545237be30676cf9c2e52f4481db6                          0.0s
 => => exporting manifest list sha256:371330e4ccbb15076f19b595dcd81d9e5ee6ae20e4273f85fbc2ebf34c65a8c2                                 0.0s
 => => naming to docker.io/library/flask-app-app:latest                                                                                0.0s
 => => unpacking to docker.io/library/flask-app-app:latest                                                                             0.0s
 => resolving provenance for metadata file                                                                                             0.0s
[+] build 1/1
 ✔ Image flask-app-app Built                                                                                                            0.4s
krzysztof@25940 flask-app % docker compose build --no-cache app
[+] Building 3.9s (12/12) FINISHED
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 546B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 195B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 132B                                                                                                      0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => [3/5] COPY requirements.txt .                                                                                                      0.0s
 => [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                           3.0s
 => [5/5] COPY . .                                                                                                                     0.0s
 => exporting to image                                                                                                                 0.8s
 => => exporting layers                                                                                                                0.6s
 => => exporting manifest sha256:d65f6beffbff505f9f208acb22e3eabc10e1167bf38a4450f7d81d6b0250d146                                      0.0s
 => => exporting config sha256:e98469c6694cf93da448cfe926b233cc48cd119fbe5cc8c21036456a2989c268                                        0.0s
 => => exporting attestation manifest sha256:5b22a99b4ba4de2abadb83a001d48c544ccf4190a11b46d2954bda0ffe9d53f5                          0.0s
 => => exporting manifest list sha256:19d7c233ac19bd82d266ebf50fe87b9518e0a233036364f84662de5bcf621c62                                 0.0s
 => => naming to docker.io/library/flask-app-app:latest                                                                                0.0s
 => => unpacking to docker.io/library/flask-app-app:latest                                                                             0.1s
 => resolving provenance for metadata file                                                                                             0.0s
[+] build 1/1
 ✔ Image flask-app-app Built                                                                                                            4.0s
krzysztof@25940 flask-app % docker compose up -d --build
[+] Building 0.2s (12/12) FINISHED
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 522B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 195B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 132B                                                                                                      0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => CACHED [3/5] COPY requirements.txt .                                                                                               0.0s
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                    0.0s
 => CACHED [5/5] COPY . .                                                                                                              0.0s
 => exporting to image                                                                                                                 0.0s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:d65f6beffbff505f9f208acb22e3eabc10e1167bf38a4450f7d81d6b0250d146                                      0.0s
 => => exporting config sha256:e98469c6694cf93da448cfe926b233cc48cd119fbe5cc8c21036456a2989c268                                        0.0s
 => => exporting attestation manifest sha256:6dacbb0bd3522d24ad3684d77f2016bc3c9dec1600b12904d012898657ea37b9                          0.0s
 => => exporting manifest list sha256:7a2454da2bacab89f022453c10e16c58b596b36356eccf8ea1e0fffc69895b76                                 0.0s
 => => naming to docker.io/library/flask-app-app:latest                                                                                0.0s
 => => unpacking to docker.io/library/flask-app-app:latest                                                                             0.0s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 4/4
 ✔ Image flask-app-app           Built                                                                                                  0.2s
 ✔ Container flask-app-db-1      Healthy                                                                                               10.7s
 ✔ Container flask-app-adminer-1 Running                                                                                                0.0s
 ✔ Container flask-app-app-1     Started                                                                                               10.8s
krzysztof@25940 flask-app % docker compose logs -f app
app-1  |  * Serving Flask app 'app'
app-1  |  * Debug mode: off
app-1  | WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
app-1  |  * Running on all addresses (0.0.0.0)
app-1  |  * Running on http://127.0.0.1:5000
app-1  |  * Running on http://172.18.0.3:5000
app-1  | Press CTRL+C to quit
^C
krzysztof@25940 flask-app % docker compose exec app python -c "print('Hello from app')"
Hello from app
krzysztof@25940 flask-app % docker compose exec db psql -U postgres -c "SELECT 1;"
 ?column?
----------
        1
(1 row)

krzysztof@25940 flask-app % docker compose run --rm app python -c "print('One-time command')"
[+] run 1/1
 ✔ Container flask-app-db-1 Running                                                                                                     0.0s
Container flask-app-db-1 Waiting
Container flask-app-db-1 Healthy
Container flask-app-app-run-1e20988c7385 Creating
Container flask-app-app-run-1e20988c7385 Created
One-time command
krzysztof@25940 flask-app % docker compose up -d --scale app=3
[+] up 4/5
 ✔ Container flask-app-adminer-1 Running                                                                                                0.0s
 ✔ Container flask-app-app-1     Running                                                                                                0.0s
 ✔ Container flask-app-db-1      Healthy                                                                                                0.5s
 ✔ Container flask-app-app-3     Created                                                                                                0.0s
 ⠦ Container flask-app-app-2     Starting                                                                                               0.7s
Error response from daemon: failed to set up container networking: driver failed programming external connectivity on endpoint flask-app-app-2 (7bfbe747d4bd928f6235e9d4a11d5f2f01c9f1e93bee69808c0f184722532176): Bind for 0.0.0.0:5001 failed: port is already allocated
krzysztof@25940 flask-app % docker compose ps
NAME                  IMAGE                COMMAND                  SERVICE   CREATED          STATUS                   PORTS
flask-app-adminer-1   adminer              "entrypoint.sh docke…"   adminer   2 minutes ago    Up 2 minutes             0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp
flask-app-app-1       flask-app-app        "python app.py"          app       24 seconds ago   Up 14 seconds            0.0.0.0:5001->5000/tcp, [::]:5001->5000/tcp
flask-app-db-1        postgres:16-alpine   "docker-entrypoint.s…"   db        3 minutes ago    Up 3 minutes (healthy)   5432/tcp
krzysztof@25940 flask-app % docker compose restart app
[+] restart 0/3
 ⠙ Container flask-app-app-1 Restarting                                                                                                 0.2s
 ⠙ Container flask-app-app-2 Restarting                                                                                                 0.2s
 ⠙ Container flask-app-app-3 Restarting                                                                                                 0.2s
Error response from daemon: Cannot restart container cf317d59500ad6a2c87f5eaf5c608187ece62a69aa590b6eff0ef334a74ef7d6: failed to set up container networking: driver failed programming external connectivity on endpoint flask-app-app-3 (712e9ca67fe69bc3250181a8e406c10d8dd54d52f1f67d0b831f012e539781f7): Bind for :::5001 failed: port is already allocated
krzysztof@25940 flask-app % docker compose stop
[+] stop 5/5
 ✔ Container flask-app-adminer-1 Stopped                                                                                                0.1s
 ✔ Container flask-app-app-1     Stopped                                                                                                8.8s
 ✔ Container flask-app-app-2     Stopped                                                                                               10.1s
 ✔ Container flask-app-app-3     Stopped                                                                                                0.0s
 ✔ Container flask-app-db-1      Stopped                                                                                                0.1s
krzysztof@25940 flask-app % docker compose start
[+] start 4/4
 ✔ Container flask-app-db-1      Healthy                                                                                                5.6s
 ✔ Container flask-app-adminer-1 Started                                                                                                0.1s
 ✔ Container flask-app-app-2     Started                                                                                                0.1s
 ✔ Container flask-app-app-3     Started                                                                                                0.1s
krzysztof@25940 flask-app % docker compose down
[+] down 6/6
 ✔ Container flask-app-app-1     Removed                                                                                               10.2s
 ✔ Container flask-app-adminer-1 Removed                                                                                                0.1s
 ✔ Container flask-app-app-2     Removed                                                                                               10.2s
 ✔ Container flask-app-app-3     Removed                                                                                               10.1s
 ✔ Container flask-app-db-1      Removed                                                                                                0.1s
 ✔ Network flask-app_default     Removed                                                                                                0.1s
krzysztof@25940 flask-app % docker compose down -v
[+] down 1/1
 ✔ Volume flask-app_db-data Removed                                                                                                     0.0s
```

**Screenshot:**

![Skalowanie usługi (--scale app=3)](images/screenshot-08.png)

---

##### Ćwiczenie 6.1 - Depends_on i healthchecks

**Opis:** App startuje po healthy db i cache.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab05/depends && cd ~/docker-lab05/depends
cat > docker-compose.yaml << 'EOF'
services:
  app:
    image: alpine
    command: sh -c "echo 'App started at:' && date && sleep 3600"
    depends_on:
      db:
        condition: service_healthy
      cache:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: secret
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 3s
      timeout: 3s
      retries: 10
      start_period: 10s

  cache:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 3s
      timeout: 3s
      retries: 5
EOF
docker compose up -d
sleep 8
docker compose ps
docker compose logs app
docker compose down
```

**Wynik działania:**

```text
krzysztof@25940 flask-app % mkdir -p ~/docker-lab05/depends && cd ~/docker-lab05/depends
krzysztof@25940 depends % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     image: alpine
heredoc>     command: sh -c "echo 'App started at:' && date && sleep 3600"
heredoc>     depends_on:
heredoc>       db:
heredoc>         condition: service_healthy
heredoc>       cache:
heredoc>         condition: service_healthy
heredoc>
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD: secret
heredoc>     healthcheck:
heredoc>       test: ["CMD-SHELL", "pg_isready -U postgres"]
heredoc>       interval: 3s
heredoc>       timeout: 3s
heredoc>       retries: 10
heredoc>       start_period: 10s
heredoc>
heredoc>   cache:
heredoc>     image: redis:7-alpine
heredoc>     healthcheck:
heredoc>       test: ["CMD", "redis-cli", "ping"]
heredoc>       interval: 3s
heredoc>       timeout: 3s
heredoc>       retries: 5
heredoc> EOF
krzysztof@25940 depends % docker compose up -d
[+] up 4/4
 ✔ Network depends_default   Created                                                                                                    0.0s
 ✔ Container depends-db-1    Healthy                                                                                                    5.7s
 ✔ Container depends-cache-1 Healthy                                                                                                    3.2s
 ✔ Container depends-app-1   Started                                                                                                    5.8s
krzysztof@25940 depends % sleep 8
krzysztof@25940 depends % docker compose ps
NAME              IMAGE                COMMAND                  SERVICE   CREATED          STATUS                    PORTS
depends-app-1     alpine               "sh -c 'echo 'App st…"   app       16 seconds ago   Up 10 seconds
depends-cache-1   redis:7-alpine       "docker-entrypoint.s…"   cache     16 seconds ago   Up 15 seconds (healthy)   6379/tcp
depends-db-1      postgres:16-alpine   "docker-entrypoint.s…"   db        16 seconds ago   Up 15 seconds (healthy)   5432/tcp
krzysztof@25940 depends % docker compose logs app
app-1  | App started at:
app-1  | Mon Nov  9 09:17:43 UTC 2026
krzysztof@25940 depends % docker compose down
[+] down 4/4
 ✔ Container depends-app-1   Removed                                                                                                   10.1s
 ✔ Container depends-cache-1 Removed                                                                                                    0.1s
 ✔ Container depends-db-1    Removed                                                                                                    0.1s
 ✔ Network depends_default   Removed                                                                                                    0.1s
```

**Screenshot:**

![Usługi z healthcheck (healthy)](images/screenshot-09.png)

---

##### Ćwiczenie 7.1 - PHP + MySQL

**Opis:** `02-php-mysql` (curl :8080).

**Użyte polecenia:**

```bash
cd /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/02-php-mysql
cat docker-compose.yaml
cat src/index.php
docker compose up -d
sleep 8
curl -s http://localhost:8080 | head -30
docker compose ps
docker compose down
```

**Wynik działania:**

```text
krzysztof@25940 depends % cd /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/02-php-mysql
krzysztof@25940 02-php-mysql % cat docker-compose.yaml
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
krzysztof@25940 02-php-mysql % cat src/index.php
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
echo '<h1>PHP + MySQL (docker-compose) — simple demo</h1>';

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
[+] up 35/35
 ✔ Image mysql:8.0              Pulled                                                                                                 14.4s
 ✔ Image php:8.2-apache         Pulled                                                                                                 13.7s
 ✔ Network 02-php-mysql_default Created                                                                                                 0.0s
 ✔ Volume 02-php-mysql_db_data  Created                                                                                                 0.0s
 ✔ Container mysql-db           Healthy                                                                                                10.7s
 ✔ Container php-app            Started                                                                                                10.8s
krzysztof@25940 02-php-mysql % sleep 8
krzysztof@25940 02-php-mysql % curl -s http://localhost:8080 | head -30
<!doctype html><html><head><meta charset="utf-8"><title>PHP + MySQL Demo</title><style>body{font-family:Arial,sans-serif;margin:2rem;}code,pre{background:#f4f4f4;padding:.25rem .5rem;border-radius:4px;}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:.4rem .6rem}</style></head><body><h1>PHP + MySQL (docker-compose) — simple demo</h1><p><strong>DB connection status:</strong> <span style="color:#070">OK</span></p><h2>Add a note</h2><form method="post"><input name="message" placeholder="Type a message" required> <button type="submit">Save</button></form><h2>Notes</h2><table><tr><th>ID</th><th>Message</th></tr></table><p style="margin-top:2rem;color:#555">Open this app at <code>http://localhost:8080</code>. DB host: <code>db</code></p></body></html>%                                                                  krzysztof@25940 02-php-mysql % docker compose ps
WARN[0000] /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/02-php-mysql/docker-compose.yaml: the attribute `version` is obsolete, it will be ignored, please remove it to avoid potential confusion
NAME       IMAGE            COMMAND                  SERVICE   CREATED          STATUS                    PORTS
mysql-db   mysql:8.0        "docker-entrypoint.s…"   db        22 seconds ago   Up 21 seconds (healthy)   3306/tcp, 33060/tcp
php-app    php:8.2-apache   "docker-php-entrypoi…"   app       22 seconds ago   Up 10 seconds (healthy)   0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
krzysztof@25940 02-php-mysql % docker compose down
WARN[0000] /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/02-php-mysql/docker-compose.yaml: the attribute `version` is obsolete, it will be ignored, please remove it to avoid potential confusion
[+] down 3/3
 ✔ Container php-app            Removed                                                                                                 1.2s
 ✔ Container mysql-db           Removed                                                                                                 0.9s
 ✔ Network 02-php-mysql_default Removed                                                                                                 0.1s
```

---

##### Ćwiczenie 7.2 - Node.js + MongoDB

**Opis:** `05-mongodb-v1` (`up --build`, ps, logs).

**Użyte polecenia:**

```bash
cd /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/05-mongodb-v1
cat docker-compose.yaml
cat Dockerfile
docker compose up -d --build
docker compose ps
docker compose logs
docker compose down
```

**Wynik działania:**

```text
krzysztof@25940 02-php-mysql % cd /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/05-mongodb-v1
krzysztof@25940 05-mongodb-v1 % cat docker-compose.yaml
services:
  web:
    build: .
    image: todo-mongodb-v1:latest
    container_name: todo-web
    environment:
      - PORT=3000
      - MONGODB_URI=mongodb://mongo:27017/todos
    ports:
      - "3000:3000"
    depends_on:
      mongo:
        condition: service_healthy

  mongo:
    image: mongo:7
    container_name: todo-mongo
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval", "db.runCommand({ ping: 1 })"]
      interval: 5s
      timeout: 3s
      retries: 20

  mongo-express:
    image: mongo-express:1.0.2-20
    container_name: todo-mongo-express
    environment:
      - ME_CONFIG_MONGODB_SERVER=mongo
      - ME_CONFIG_BASICAUTH=false
    ports:
      - "8081:8081"
    depends_on:
      - mongo

volumes:
  mongo_data:
krzysztof@25940 05-mongodb-v1 % cat Dockerfile
# Simple Node.js Express + MongoDB To-Do app
FROM node:20-alpine

# Create app directory
WORKDIR /app

# Install app dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Bundle app source
COPY src ./src

EXPOSE 3000

ENV NODE_ENV=production \
    PORT=3000

CMD ["node", "src/app.js"]
krzysztof@25940 05-mongodb-v1 % docker compose up -d --build
[+] up 11/11
 ✔ Image mongo-express:1.0.2-20 Pulled                                                                                                  5.5s
[+] Building 8.5s (12/12) FINISHED
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 709B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 336B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/node:20-alpine                                                                      0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293                0.0s
 => => resolve docker.io/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293                0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 5.68kB                                                                                                    0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => [3/5] COPY package*.json ./                                                                                                        0.0s
 => [4/5] RUN npm install --omit=dev                                                                                                   7.2s
 => [5/5] COPY src ./src                                                                                                               0.0s
 => exporting to image                                                                                                                 0.9s
 => => exporting layers                                                                                                                0.6s
 => => exporting manifest sha256:d3235331968379cd098b918a27d2b97eb4edb3f3eb4bcd2476fa8bc8a0f03f8e                                      0.0s
 => => exporting config sha256:9ae1bc540a042aa8c5f319a91286d74110c92cb8fe87d1d59116b55036d8629c                                        0.0s
 => => exporting attestation manifest sha256:937ace8345f114daee3d996c272dc4b82632596c6a9cdc165f2658deeea8316f                          0.0s
 => => exporting manifest list sha256:e1b7a5cee0b7eb09b02b65812177d7cf34092287a45ccc5d66a970e8d1f20026                                 0.0s
 => => naming to docker.io/library/todo-mongodb-v1:latest                                                                              0.0s
 => => unpacking to docker.io/library/todo-mongodb-v1:latest                                                                           0.2s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 17/17
 ✔ Image mongo-express:1.0.2-20    Pulled                                                                                               5.5s
 ✔ Image todo-mongodb-v1:latest    Built                                                                                                8.5s
 ✔ Network 05-mongodb-v1_default   Created                                                                                              0.0s
 ✔ Volume 05-mongodb-v1_mongo_data Created                                                                                              0.0s
 ✔ Container todo-mongo            Healthy                                                                                              5.7s
 ✔ Container todo-web              Started                                                                                              5.7s
 ✔ Container todo-mongo-express    Started                                                                                              0.2s
krzysztof@25940 05-mongodb-v1 % docker compose ps
NAME                 IMAGE                    COMMAND                  SERVICE         CREATED         STATUS                   PORTS
todo-mongo           mongo:7                  "docker-entrypoint.s…"   mongo           7 seconds ago   Up 7 seconds (healthy)   0.0.0.0:27017->27017/tcp, [::]:27017->27017/tcp
todo-mongo-express   mongo-express:1.0.2-20   "/sbin/tini -- /dock…"   mongo-express   7 seconds ago   Up 6 seconds             0.0.0.0:8081->8081/tcp, [::]:8081->8081/tcp
todo-web             todo-mongodb-v1:latest   "docker-entrypoint.s…"   web             7 seconds ago   Up 1 second              0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp
krzysztof@25940 05-mongodb-v1 % docker compose logs
todo-web  | Połączono z MongoDB
todo-web  | Dodano przykładowe zadania.
todo-web  | Serwer działa na porcie 3000
todo-mongo-express  | Waiting for mongo:27017...
todo-mongo-express  | /docker-entrypoint.sh: connect: Connection refused
todo-mongo-express  | /docker-entrypoint.sh: line 15: /dev/tcp/mongo/27017: Connection refused
todo-mongo-express  | Mon Nov  9 09:19:12 UTC 2026 retrying to connect to mongo:27017 (2/10)
todo-mongo-express  | No custom config.js found, loading config.default.js
todo-mongo-express  | Welcome to mongo-express 1.0.2
todo-mongo-express  | ------------------------
todo-mongo-express  |
todo-mongo-express  |
todo-mongo-express  | Mongo Express server listening at http://0.0.0.0:8081
todo-mongo-express  | Server is open to allow connections from anyone (0.0.0.0)
todo-mongo-express  | Basic authentication is disabled. It is recommended to set the useBasicAuth to true in the config.js.
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.034+00:00"},"s":"I",  "c":"NETWORK",  "id":4915701, "ctx":"main","msg":"Initialized wire specification","attr":{"spec":{"incomingExternalClient":{"minWireVersion":0,"maxWireVersion":21},"incomingInternalClient":{"minWireVersion":0,"maxWireVersion":21},"outgoing":{"minWireVersion":6,"maxWireVersion":21},"isInternalClient":true}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.037+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"main","msg":"Starting thread pool","attr":{"poolName":"parallel execution pool","numThreads":0,"minThreads":0,"maxThreads":128}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.037+00:00"},"s":"I",  "c":"CONTROL",  "id":23285,   "ctx":"main","msg":"Automatically disabling TLS 1.0, to force-enable TLS 1.0 specify --sslDisabledProtocols 'none'"}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.037+00:00"},"s":"I",  "c":"NETWORK",  "id":4648601, "ctx":"main","msg":"Implicit TCP FastOpen unavailable. If TCP FastOpen is required, set tcpFastOpenServer, tcpFastOpenClient, and tcpFastOpenQueueSize."}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.037+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"main","msg":"Starting thread pool","attr":{"poolName":"ThreadPool1","numThreads":0,"minThreads":0,"maxThreads":1}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.038+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"main","msg":"Starting thread pool","attr":{"poolName":"ThreadPool2","numThreads":0,"minThreads":0,"maxThreads":1}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.038+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"main","msg":"Starting thread pool","attr":{"poolName":"AuthorizationManager","numThreads":0,"minThreads":0,"maxThreads":1000000000}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.038+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"main","msg":"Starting thread pool","attr":{"poolName":"OCSPCache","numThreads":0,"minThreads":0,"maxThreads":8}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.038+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"main","msg":"Starting thread pool","attr":{"poolName":"IndexBuildsCoordinatorMongod","numThreads":0,"minThreads":0,"maxThreads":1000000000}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.038+00:00"},"s":"I",  "c":"REPL",     "id":5123008, "ctx":"main","msg":"Successfully registered PrimaryOnlyService","attr":{"service":"TenantMigrationDonorService","namespace":"config.tenantMigrationDonors"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.038+00:00"},"s":"I",  "c":"REPL",     "id":5123008, "ctx":"main","msg":"Successfully registered PrimaryOnlyService","attr":{"service":"TenantMigrationRecipientService","namespace":"config.tenantMigrationRecipients"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.038+00:00"},"s":"I",  "c":"CONTROL",  "id":5945603, "ctx":"main","msg":"Multi threading initialized"}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.038+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"main","msg":"Starting thread pool","attr":{"poolName":"ReadWriteConcernDefaults","numThreads":0,"minThreads":0,"maxThreads":1}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.038+00:00"},"s":"I",  "c":"TENANT_M", "id":7091600, "ctx":"main","msg":"Starting TenantMigrationAccessBlockerRegistry"}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.039+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"main","msg":"Starting thread pool","attr":{"poolName":"TenantMigrationBlockerAsyncThreadPool","numThreads":0,"minThreads":0,"maxThreads":4}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.039+00:00"},"s":"I",  "c":"CONTROL",  "id":4615611, "ctx":"initandlisten","msg":"MongoDB starting","attr":{"pid":1,"port":27017,"dbPath":"/data/db","architecture":"64-bit","host":"63d7dd966d95"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.039+00:00"},"s":"I",  "c":"CONTROL",  "id":23403,   "ctx":"initandlisten","msg":"Build Info","attr":{"buildInfo":{"version":"7.0.45","gitVersion":"a52313e13ab55c9bddf7c3ff91dab286fa381796","openSSLVersion":"OpenSSL 3.0.2 15 Mar 2022","modules":[],"allocator":"tcmalloc","environment":{"distmod":"ubuntu2204","distarch":"aarch64","target_arch":"aarch64"}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.039+00:00"},"s":"I",  "c":"CONTROL",  "id":51765,   "ctx":"initandlisten","msg":"Operating System","attr":{"os":{"name":"Ubuntu","version":"22.04"}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.039+00:00"},"s":"I",  "c":"CONTROL",  "id":21951,   "ctx":"initandlisten","msg":"Options set by command line","attr":{"options":{"net":{"bindIp":"*"}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.039+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"initandlisten","msg":"Starting thread pool","attr":{"poolName":"OCSPManagerHTTP","numThreads":0,"minThreads":1,"maxThreads":10}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.041+00:00"},"s":"I",  "c":"STORAGE",  "id":22297,   "ctx":"initandlisten","msg":"Using the XFS filesystem is strongly recommended with the WiredTiger storage engine. See http://dochub.mongodb.org/core/prodnotes-filesystem","tags":["startupWarnings"]}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.041+00:00"},"s":"I",  "c":"STORAGE",  "id":22315,   "ctx":"initandlisten","msg":"Opening WiredTiger","attr":{"config":"create,cache_size=467M,session_max=33000,eviction=(threads_min=4,threads_max=4),config_base=false,statistics=(fast),log=(enabled=true,remove=true,path=journal,compressor=snappy),builtin_extension_config=(zstd=(compression_level=6)),file_manager=(close_idle_time=600,close_scan_interval=10,close_handle_minimum=2000),statistics_log=(wait=0),json_output=(error,message),verbose=[recovery_progress:1,checkpoint_progress:1,compact_progress:1,backup:0,checkpoint:0,compact:0,evict:0,history_store:0,recovery:0,rts:0,salvage:0,tiered:0,timestamp:0,transaction:0,verify:0,log:0],"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.711+00:00"},"s":"I",  "c":"WTRECOV",  "id":22430,   "ctx":"initandlisten","msg":"WiredTiger message","attr":{"message":{"ts_sec":1794215952,"ts_usec":711143,"thread":"1:0xe3fa78c4d040","session_name":"txn-recover","category":"WT_VERB_RECOVERY_PROGRESS","category_id":30,"verbose_level":"DEBUG_1","verbose_level_id":1,"msg":"recovery log replay has successfully finished and ran for 0 milliseconds"}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.711+00:00"},"s":"I",  "c":"WTRECOV",  "id":22430,   "ctx":"initandlisten","msg":"WiredTiger message","attr":{"message":{"ts_sec":1794215952,"ts_usec":711203,"thread":"1:0xe3fa78c4d040","session_name":"txn-recover","category":"WT_VERB_RECOVERY_PROGRESS","category_id":30,"verbose_level":"DEBUG_1","verbose_level_id":1,"msg":"Set global recovery timestamp: (0, 0)"}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.711+00:00"},"s":"I",  "c":"WTRECOV",  "id":22430,   "ctx":"initandlisten","msg":"WiredTiger message","attr":{"message":{"ts_sec":1794215952,"ts_usec":711213,"thread":"1:0xe3fa78c4d040","session_name":"txn-recover","category":"WT_VERB_RECOVERY_PROGRESS","category_id":30,"verbose_level":"DEBUG_1","verbose_level_id":1,"msg":"Set global oldest timestamp: (0, 0)"}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.711+00:00"},"s":"I",  "c":"WTRECOV",  "id":22430,   "ctx":"initandlisten","msg":"WiredTiger message","attr":{"message":{"ts_sec":1794215952,"ts_usec":711227,"thread":"1:0xe3fa78c4d040","session_name":"txn-recover","category":"WT_VERB_RECOVERY_PROGRESS","category_id":30,"verbose_level":"DEBUG_1","verbose_level_id":1,"msg":"recovery was completed successfully and took 0ms, including 0ms for the log replay, 0ms for the rollback to stable, and 0ms for the checkpoint."}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.713+00:00"},"s":"I",  "c":"STORAGE",  "id":4795906, "ctx":"initandlisten","msg":"WiredTiger opened","attr":{"durationMillis":672}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.713+00:00"},"s":"I",  "c":"RECOVERY", "id":23987,   "ctx":"initandlisten","msg":"WiredTiger recoveryTimestamp","attr":{"recoveryTimestamp":{"$timestamp":{"t":0,"i":0}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.719+00:00"},"s":"W",  "c":"CONTROL",  "id":22120,   "ctx":"initandlisten","msg":"Access control is not enabled for the database. Read and write access to data and configuration is unrestricted","tags":["startupWarnings"]}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.719+00:00"},"s":"W",  "c":"CONTROL",  "id":22184,   "ctx":"initandlisten","msg":"Soft rlimits for open file descriptors too low","attr":{"currentValue":1024,"recommendedMinimum":64000},"tags":["startupWarnings"]}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.719+00:00"},"s":"I",  "c":"STORAGE",  "id":20320,   "ctx":"initandlisten","msg":"createCollection","attr":{"namespace":"admin.system.version","uuidDisposition":"provided","uuid":{"uuid":{"$uuid":"ff131611-5c1f-4871-8866-aca85a554cbe"}},"options":{"uuid":{"$uuid":"ff131611-5c1f-4871-8866-aca85a554cbe"}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.723+00:00"},"s":"I",  "c":"INDEX",    "id":20345,   "ctx":"initandlisten","msg":"Index build: done building","attr":{"buildUUID":null,"collectionUUID":{"uuid":{"$uuid":"ff131611-5c1f-4871-8866-aca85a554cbe"}},"namespace":"admin.system.version","index":"_id_","ident":"index-1--170655796358819340","collectionIdent":"collection-0--170655796358819340","commitTimestamp":null}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.723+00:00"},"s":"I",  "c":"REPL",     "id":20459,   "ctx":"initandlisten","msg":"Setting featureCompatibilityVersion","attr":{"newVersion":"7.0"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.724+00:00"},"s":"I",  "c":"REPL",     "id":5853300, "ctx":"initandlisten","msg":"current featureCompatibilityVersion value","attr":{"featureCompatibilityVersion":"7.0","context":"setFCV"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.724+00:00"},"s":"I",  "c":"NETWORK",  "id":4915702, "ctx":"initandlisten","msg":"Updated wire specification","attr":{"oldSpec":{"incomingExternalClient":{"minWireVersion":0,"maxWireVersion":21},"incomingInternalClient":{"minWireVersion":0,"maxWireVersion":21},"outgoing":{"minWireVersion":6,"maxWireVersion":21},"isInternalClient":true},"newSpec":{"incomingExternalClient":{"minWireVersion":0,"maxWireVersion":21},"incomingInternalClient":{"minWireVersion":21,"maxWireVersion":21},"outgoing":{"minWireVersion":21,"maxWireVersion":21},"isInternalClient":true}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.724+00:00"},"s":"I",  "c":"NETWORK",  "id":4915702, "ctx":"initandlisten","msg":"Updated wire specification","attr":{"oldSpec":{"incomingExternalClient":{"minWireVersion":0,"maxWireVersion":21},"incomingInternalClient":{"minWireVersion":21,"maxWireVersion":21},"outgoing":{"minWireVersion":21,"maxWireVersion":21},"isInternalClient":true},"newSpec":{"incomingExternalClient":{"minWireVersion":0,"maxWireVersion":21},"incomingInternalClient":{"minWireVersion":21,"maxWireVersion":21},"outgoing":{"minWireVersion":21,"maxWireVersion":21},"isInternalClient":true}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.724+00:00"},"s":"I",  "c":"REPL",     "id":5853300, "ctx":"initandlisten","msg":"current featureCompatibilityVersion value","attr":{"featureCompatibilityVersion":"7.0","context":"startup"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.724+00:00"},"s":"I",  "c":"STORAGE",  "id":5071100, "ctx":"initandlisten","msg":"Clearing temp directory"}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.724+00:00"},"s":"I",  "c":"CONTROL",  "id":6608200, "ctx":"initandlisten","msg":"Initializing cluster server parameters from disk"}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.724+00:00"},"s":"I",  "c":"CONTROL",  "id":20536,   "ctx":"initandlisten","msg":"Flow Control is enabled on this deployment"}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.724+00:00"},"s":"I",  "c":"FTDC",     "id":20625,   "ctx":"initandlisten","msg":"Initializing full-time diagnostic data capture","attr":{"dataDirectory":"/data/db/diagnostic.data"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.727+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"initandlisten","msg":"Starting thread pool","attr":{"poolName":"deferred writer pool","numThreads":0,"minThreads":0,"maxThreads":1}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.727+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"initandlisten","msg":"Starting thread pool","attr":{"poolName":"StandaloneThreadPool","numThreads":0,"minThreads":1,"maxThreads":1000000000}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.728+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"initandlisten","msg":"Starting thread pool","attr":{"poolName":"WaitForMajorityServiceReadThreadPool","numThreads":0,"minThreads":0,"maxThreads":2}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.728+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"initandlisten","msg":"Starting thread pool","attr":{"poolName":"WaitForMajorityServiceWriteThreadPool","numThreads":0,"minThreads":0,"maxThreads":2}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.728+00:00"},"s":"I",  "c":"STORAGE",  "id":20320,   "ctx":"initandlisten","msg":"createCollection","attr":{"namespace":"local.startup_log","uuidDisposition":"generated","uuid":{"uuid":{"$uuid":"3a2b3983-7096-4031-9570-31beeb9fda30"}},"options":{"capped":true,"size":10485760}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.731+00:00"},"s":"I",  "c":"INDEX",    "id":20345,   "ctx":"initandlisten","msg":"Index build: done building","attr":{"buildUUID":null,"collectionUUID":{"uuid":{"$uuid":"3a2b3983-7096-4031-9570-31beeb9fda30"}},"namespace":"local.startup_log","index":"_id_","ident":"index-3--170655796358819340","collectionIdent":"collection-2--170655796358819340","commitTimestamp":null}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.731+00:00"},"s":"I",  "c":"REPL",     "id":6015317, "ctx":"initandlisten","msg":"Setting new configuration state","attr":{"newState":"ConfigReplicationDisabled","oldState":"ConfigPreStart"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.731+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"initandlisten","msg":"Starting thread pool","attr":{"poolName":"TTLMonitorMetadataRefresh","numThreads":0,"minThreads":0,"maxThreads":5}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.731+00:00"},"s":"I",  "c":"STORAGE",  "id":22262,   "ctx":"initandlisten","msg":"Timestamp monitor starting"}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.732+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"initandlisten","msg":"Starting thread pool","attr":{"poolName":"StatsCache","numThreads":0,"minThreads":0,"maxThreads":2}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.732+00:00"},"s":"I",  "c":"EXECUTOR", "id":11280000,"ctx":"initandlisten","msg":"Starting thread pool","attr":{"poolName":"ServiceExecutorFixed","numThreads":0,"minThreads":0,"maxThreads":1000}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.732+00:00"},"s":"I",  "c":"NETWORK",  "id":23015,   "ctx":"listener","msg":"Listening on","attr":{"address":"/tmp/mongodb-27017.sock"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.732+00:00"},"s":"I",  "c":"NETWORK",  "id":23015,   "ctx":"listener","msg":"Listening on","attr":{"address":"0.0.0.0"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.732+00:00"},"s":"I",  "c":"NETWORK",  "id":23016,   "ctx":"listener","msg":"Waiting for connections","attr":{"port":27017,"ssl":"off"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.732+00:00"},"s":"I",  "c":"CONTROL",  "id":8423403, "ctx":"initandlisten","msg":"mongod startup complete","attr":{"Summary of time elapsed":{"Startup from clean shutdown?":true,"Statistics":{"Transport layer setup":"0 ms","Run initial syncer crash recovery":"0 ms","Create storage engine lock file in the data directory":"0 ms","Get metadata describing storage engine":"0 ms","Create storage engine":"678 ms","Write current PID to file":"0 ms","Write a new metadata for storage engine":"0 ms","Initialize FCV before rebuilding indexes":"0 ms","Drop abandoned idents and get back indexes that need to be rebuilt or builds that need to be restarted":"0 ms","Rebuild indexes for collections":"0 ms","Load cluster parameters from disk for a standalone":"0 ms","Build user and roles graph":"0 ms","Set up the background thread pool responsible for waiting for opTimes to be majority committed":"0 ms","Initialize information needed to make a mongod instance shard aware":"0 ms","Start up the replication coordinator":"0 ms","Start transport layer":"0 ms","_initAndListen total elapsed time":"693 ms"}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.736+00:00"},"s":"I",  "c":"STORAGE",  "id":20320,   "ctx":"LogicalSessionCacheRefresh","msg":"createCollection","attr":{"namespace":"config.system.sessions","uuidDisposition":"generated","uuid":{"uuid":{"$uuid":"7a158b5e-7c05-4606-8ff3-cb3c3f6b582e"}},"options":{}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.737+00:00"},"s":"I",  "c":"CONTROL",  "id":20712,   "ctx":"LogicalSessionCacheReap","msg":"Sessions collection is not set up; waiting until next sessions reap interval","attr":{"error":"NamespaceNotFound: config.system.sessions does not exist"}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.740+00:00"},"s":"I",  "c":"REPL",     "id":7360102, "ctx":"LogicalSessionCacheRefresh","msg":"Added oplog entry for create to transaction","attr":{"namespace":"config.$cmd","uuid":{"uuid":{"$uuid":"7a158b5e-7c05-4606-8ff3-cb3c3f6b582e"}},"object":{"create":"system.sessions","idIndex":{"v":2,"key":{"_id":1},"name":"_id_"}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.740+00:00"},"s":"I",  "c":"REPL",     "id":7360100, "ctx":"LogicalSessionCacheRefresh","msg":"Added oplog entry for createIndexes to transaction","attr":{"namespace":"config.$cmd","uuid":{"uuid":{"$uuid":"7a158b5e-7c05-4606-8ff3-cb3c3f6b582e"}},"object":{"createIndexes":"system.sessions","v":2,"key":{"lastUse":1},"name":"lsidTTLIndex","expireAfterSeconds":1800}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.742+00:00"},"s":"I",  "c":"INDEX",    "id":20345,   "ctx":"LogicalSessionCacheRefresh","msg":"Index build: done building","attr":{"buildUUID":null,"collectionUUID":{"uuid":{"$uuid":"7a158b5e-7c05-4606-8ff3-cb3c3f6b582e"}},"namespace":"config.system.sessions","index":"_id_","ident":"index-5--170655796358819340","collectionIdent":"collection-4--170655796358819340","commitTimestamp":null}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.742+00:00"},"s":"I",  "c":"INDEX",    "id":20345,   "ctx":"LogicalSessionCacheRefresh","msg":"Index build: done building","attr":{"buildUUID":null,"collectionUUID":{"uuid":{"$uuid":"7a158b5e-7c05-4606-8ff3-cb3c3f6b582e"}},"namespace":"config.system.sessions","index":"lsidTTLIndex","ident":"index-6--170655796358819340","collectionIdent":"collection-4--170655796358819340","commitTimestamp":null}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.966+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"172.18.0.3:54934","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"75ed9311-32b1-4bfb-b357-22015e223f79"}},"connectionId":1,"connectionCount":1}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:12.968+00:00"},"s":"I",  "c":"NETWORK",  "id":22944,   "ctx":"conn1","msg":"Connection ended","attr":{"remote":"172.18.0.3:54934","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"75ed9311-32b1-4bfb-b357-22015e223f79"}},"connectionId":1,"connectionCount":0}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:13.384+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"172.18.0.3:54942","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"6cfc3920-4d56-421e-8fb9-b9ca16ec440f"}},"connectionId":2,"connectionCount":1}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:13.387+00:00"},"s":"I",  "c":"NETWORK",  "id":51800,   "ctx":"conn2","msg":"client metadata","attr":{"remote":"172.18.0.3:54942","client":"conn2","negotiatedCompressors":[],"doc":{"driver":{"name":"nodejs","version":"4.13.0"},"os":{"type":"Linux","name":"linux","architecture":"arm64","version":"6.8.0-117-generic"},"platform":"Node.js v20.13.1, LE (unified)|Node.js v20.13.1, LE (unified)"}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:13.387+00:00"},"s":"I",  "c":"ACCESS",   "id":10483900,"ctx":"conn2","msg":"Connection not authenticating","attr":{"client":"172.18.0.3:54942","doc":{"driver":{"name":"nodejs","version":"4.13.0"},"os":{"type":"Linux","name":"linux","architecture":"arm64","version":"6.8.0-117-generic"},"platform":"Node.js v20.13.1, LE (unified)|Node.js v20.13.1, LE (unified)"}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:13.392+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"172.18.0.3:54948","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"7affdab0-2b1a-4bff-a370-f0679c1c5120"}},"connectionId":3,"connectionCount":2}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:13.392+00:00"},"s":"I",  "c":"NETWORK",  "id":51800,   "ctx":"conn3","msg":"client metadata","attr":{"remote":"172.18.0.3:54948","client":"conn3","negotiatedCompressors":[],"doc":{"driver":{"name":"nodejs","version":"4.13.0"},"os":{"type":"Linux","name":"linux","architecture":"arm64","version":"6.8.0-117-generic"},"platform":"Node.js v20.13.1, LE (unified)|Node.js v20.13.1, LE (unified)"}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:13.392+00:00"},"s":"I",  "c":"ACCESS",   "id":10483900,"ctx":"conn3","msg":"Connection not authenticating","attr":{"client":"172.18.0.3:54948","doc":{"driver":{"name":"nodejs","version":"4.13.0"},"os":{"type":"Linux","name":"linux","architecture":"arm64","version":"6.8.0-117-generic"},"platform":"Node.js v20.13.1, LE (unified)|Node.js v20.13.1, LE (unified)"}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:13.394+00:00"},"s":"I",  "c":"NETWORK",  "id":6788700, "ctx":"conn3","msg":"Received first command on ingress connection since session start or auth handshake","attr":{"elapsedMillis":1}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.219+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"127.0.0.1:33270","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"32119dd0-6203-430c-8018-3666ecc94939"}},"connectionId":4,"connectionCount":3}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.221+00:00"},"s":"I",  "c":"NETWORK",  "id":51800,   "ctx":"conn4","msg":"client metadata","attr":{"remote":"127.0.0.1:33270","client":"conn4","negotiatedCompressors":[],"doc":{"application":{"name":"mongosh 2.14.0"},"driver":{"name":"nodejs|mongosh","version":"7.5.0|2.14.0"},"platform":"Node.js v24.22.1, LE","os":{"name":"linux","architecture":"arm64","version":"4.14.355-280.714.amzn2.aarch64","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.221+00:00"},"s":"I",  "c":"ACCESS",   "id":10483900,"ctx":"conn4","msg":"Connection not authenticating","attr":{"client":"127.0.0.1:33270","doc":{"application":{"name":"mongosh 2.14.0"},"driver":{"name":"nodejs|mongosh","version":"7.5.0|2.14.0"},"platform":"Node.js v24.22.1, LE","os":{"name":"linux","architecture":"arm64","version":"4.14.355-280.714.amzn2.aarch64","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.224+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"127.0.0.1:33284","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"056e0c7a-2888-4255-ae65-0cda880b5f2f"}},"connectionId":5,"connectionCount":4}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.224+00:00"},"s":"I",  "c":"NETWORK",  "id":51800,   "ctx":"conn5","msg":"client metadata","attr":{"remote":"127.0.0.1:33284","client":"conn5","negotiatedCompressors":[],"doc":{"application":{"name":"mongosh 2.14.0"},"driver":{"name":"nodejs|mongosh","version":"7.5.0|2.14.0"},"platform":"Node.js v24.22.1, LE","os":{"name":"linux","architecture":"arm64","version":"4.14.355-280.714.amzn2.aarch64","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.225+00:00"},"s":"I",  "c":"ACCESS",   "id":10483900,"ctx":"conn5","msg":"Connection not authenticating","attr":{"client":"127.0.0.1:33284","doc":{"application":{"name":"mongosh 2.14.0"},"driver":{"name":"nodejs|mongosh","version":"7.5.0|2.14.0"},"platform":"Node.js v24.22.1, LE","os":{"name":"linux","architecture":"arm64","version":"4.14.355-280.714.amzn2.aarch64","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.232+00:00"},"s":"I",  "c":"NETWORK",  "id":6788700, "ctx":"conn5","msg":"Received first command on ingress connection since session start or auth handshake","attr":{"elapsedMillis":7}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.309+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"127.0.0.1:33298","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"3cb560e0-09dd-4876-8467-452cf9c8cea5"}},"connectionId":6,"connectionCount":5}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.309+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"127.0.0.1:33300","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"1f22c30d-388a-44ad-bca3-2a209ab475e9"}},"connectionId":7,"connectionCount":6}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.311+00:00"},"s":"I",  "c":"NETWORK",  "id":51800,   "ctx":"conn6","msg":"client metadata","attr":{"remote":"127.0.0.1:33298","client":"conn6","negotiatedCompressors":[],"doc":{"application":{"name":"mongosh 2.14.0"},"driver":{"name":"nodejs|mongosh","version":"7.5.0|2.14.0"},"platform":"Node.js v24.22.1, LE","os":{"name":"linux","architecture":"arm64","version":"4.14.355-280.714.amzn2.aarch64","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.311+00:00"},"s":"I",  "c":"ACCESS",   "id":10483900,"ctx":"conn6","msg":"Connection not authenticating","attr":{"client":"127.0.0.1:33298","doc":{"application":{"name":"mongosh 2.14.0"},"driver":{"name":"nodejs|mongosh","version":"7.5.0|2.14.0"},"platform":"Node.js v24.22.1, LE","os":{"name":"linux","architecture":"arm64","version":"4.14.355-280.714.amzn2.aarch64","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.312+00:00"},"s":"I",  "c":"NETWORK",  "id":51800,   "ctx":"conn7","msg":"client metadata","attr":{"remote":"127.0.0.1:33300","client":"conn7","negotiatedCompressors":[],"doc":{"application":{"name":"mongosh 2.14.0"},"driver":{"name":"nodejs|mongosh","version":"7.5.0|2.14.0"},"platform":"Node.js v24.22.1, LE","os":{"name":"linux","architecture":"arm64","version":"4.14.355-280.714.amzn2.aarch64","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.312+00:00"},"s":"I",  "c":"ACCESS",   "id":10483900,"ctx":"conn7","msg":"Connection not authenticating","attr":{"client":"127.0.0.1:33300","doc":{"application":{"name":"mongosh 2.14.0"},"driver":{"name":"nodejs|mongosh","version":"7.5.0|2.14.0"},"platform":"Node.js v24.22.1, LE","os":{"name":"linux","architecture":"arm64","version":"4.14.355-280.714.amzn2.aarch64","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.314+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"127.0.0.1:33304","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"e405d353-ec91-4cfb-bc8a-079cf5258769"}},"connectionId":8,"connectionCount":7}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.315+00:00"},"s":"I",  "c":"NETWORK",  "id":6788700, "ctx":"conn7","msg":"Received first command on ingress connection since session start or auth handshake","attr":{"elapsedMillis":2}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.318+00:00"},"s":"I",  "c":"NETWORK",  "id":51800,   "ctx":"conn8","msg":"client metadata","attr":{"remote":"127.0.0.1:33304","client":"conn8","negotiatedCompressors":[],"doc":{"application":{"name":"mongosh 2.14.0"},"driver":{"name":"nodejs|mongosh","version":"7.5.0|2.14.0"},"platform":"Node.js v24.22.1, LE","os":{"name":"linux","architecture":"arm64","version":"4.14.355-280.714.amzn2.aarch64","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.318+00:00"},"s":"I",  "c":"ACCESS",   "id":10483900,"ctx":"conn8","msg":"Connection not authenticating","attr":{"client":"127.0.0.1:33304","doc":{"application":{"name":"mongosh 2.14.0"},"driver":{"name":"nodejs|mongosh","version":"7.5.0|2.14.0"},"platform":"Node.js v24.22.1, LE","os":{"name":"linux","architecture":"arm64","version":"4.14.355-280.714.amzn2.aarch64","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.321+00:00"},"s":"I",  "c":"NETWORK",  "id":6788700, "ctx":"conn8","msg":"Received first command on ingress connection since session start or auth handshake","attr":{"elapsedMillis":3}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.324+00:00"},"s":"I",  "c":"NETWORK",  "id":22944,   "ctx":"conn4","msg":"Connection ended","attr":{"remote":"127.0.0.1:33270","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"32119dd0-6203-430c-8018-3666ecc94939"}},"connectionId":4,"connectionCount":6}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.324+00:00"},"s":"I",  "c":"NETWORK",  "id":22944,   "ctx":"conn6","msg":"Connection ended","attr":{"remote":"127.0.0.1:33298","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"3cb560e0-09dd-4876-8467-452cf9c8cea5"}},"connectionId":6,"connectionCount":5}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.324+00:00"},"s":"I",  "c":"NETWORK",  "id":22944,   "ctx":"conn8","msg":"Connection ended","attr":{"remote":"127.0.0.1:33304","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"e405d353-ec91-4cfb-bc8a-079cf5258769"}},"connectionId":8,"connectionCount":4}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.324+00:00"},"s":"I",  "c":"NETWORK",  "id":22944,   "ctx":"conn7","msg":"Connection ended","attr":{"remote":"127.0.0.1:33300","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"1f22c30d-388a-44ad-bca3-2a209ab475e9"}},"connectionId":7,"connectionCount":3}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.324+00:00"},"s":"I",  "c":"NETWORK",  "id":22944,   "ctx":"conn5","msg":"Connection ended","attr":{"remote":"127.0.0.1:33284","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"056e0c7a-2888-4255-ae65-0cda880b5f2f"}},"connectionId":5,"connectionCount":2}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.678+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"172.18.0.4:38824","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"65a7fa84-865b-4808-bd0d-313438d19bf4"}},"connectionId":9,"connectionCount":3}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.685+00:00"},"s":"I",  "c":"NETWORK",  "id":51800,   "ctx":"conn9","msg":"client metadata","attr":{"remote":"172.18.0.4:38824","client":"conn9","negotiatedCompressors":[],"doc":{"driver":{"name":"nodejs|Mongoose","version":"6.20.0|8.24.8"},"platform":"Node.js v20.20.2, LE","os":{"name":"linux","architecture":"arm64","version":"6.8.0-117-generic","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.685+00:00"},"s":"I",  "c":"ACCESS",   "id":10483900,"ctx":"conn9","msg":"Connection not authenticating","attr":{"client":"172.18.0.4:38824","doc":{"driver":{"name":"nodejs|Mongoose","version":"6.20.0|8.24.8"},"platform":"Node.js v20.20.2, LE","os":{"name":"linux","architecture":"arm64","version":"6.8.0-117-generic","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.692+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"172.18.0.4:38826","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"8ac85524-8a90-4acf-80da-6c8d7dc8fbc8"}},"connectionId":10,"connectionCount":4}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.692+00:00"},"s":"I",  "c":"NETWORK",  "id":22943,   "ctx":"listener","msg":"Connection accepted","attr":{"remote":"172.18.0.4:38840","isLoadBalanced":false,"uuid":{"uuid":{"$uuid":"e73745e8-3de1-41ae-8c34-1d3add430e2d"}},"connectionId":11,"connectionCount":5}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.693+00:00"},"s":"I",  "c":"NETWORK",  "id":51800,   "ctx":"conn10","msg":"client metadata","attr":{"remote":"172.18.0.4:38826","client":"conn10","negotiatedCompressors":[],"doc":{"driver":{"name":"nodejs|Mongoose","version":"6.20.0|8.24.8"},"platform":"Node.js v20.20.2, LE","os":{"name":"linux","architecture":"arm64","version":"6.8.0-117-generic","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.693+00:00"},"s":"I",  "c":"ACCESS",   "id":10483900,"ctx":"conn10","msg":"Connection not authenticating","attr":{"client":"172.18.0.4:38826","doc":{"driver":{"name":"nodejs|Mongoose","version":"6.20.0|8.24.8"},"platform":"Node.js v20.20.2, LE","os":{"name":"linux","architecture":"arm64","version":"6.8.0-117-generic","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.693+00:00"},"s":"I",  "c":"NETWORK",  "id":51800,   "ctx":"conn11","msg":"client metadata","attr":{"remote":"172.18.0.4:38840","client":"conn11","negotiatedCompressors":[],"doc":{"driver":{"name":"nodejs|Mongoose","version":"6.20.0|8.24.8"},"platform":"Node.js v20.20.2, LE","os":{"name":"linux","architecture":"arm64","version":"6.8.0-117-generic","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.693+00:00"},"s":"I",  "c":"ACCESS",   "id":10483900,"ctx":"conn11","msg":"Connection not authenticating","attr":{"client":"172.18.0.4:38840","doc":{"driver":{"name":"nodejs|Mongoose","version":"6.20.0|8.24.8"},"platform":"Node.js v20.20.2, LE","os":{"name":"linux","architecture":"arm64","version":"6.8.0-117-generic","type":"Linux"},"env":{"container":{"runtime":"docker"}}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.695+00:00"},"s":"I",  "c":"NETWORK",  "id":6788700, "ctx":"conn10","msg":"Received first command on ingress connection since session start or auth handshake","attr":{"elapsedMillis":1}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.695+00:00"},"s":"I",  "c":"STORAGE",  "id":20320,   "ctx":"conn10","msg":"createCollection","attr":{"namespace":"todos.todos","uuidDisposition":"generated","uuid":{"uuid":{"$uuid":"e513b637-b8dc-49fb-8e3e-2eec2bd4cdb0"}},"options":{}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.696+00:00"},"s":"I",  "c":"NETWORK",  "id":6788700, "ctx":"conn11","msg":"Received first command on ingress connection since session start or auth handshake","attr":{"elapsedMillis":2}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.700+00:00"},"s":"I",  "c":"REPL",     "id":7360102, "ctx":"conn10","msg":"Added oplog entry for create to transaction","attr":{"namespace":"todos.$cmd","uuid":{"uuid":{"$uuid":"e513b637-b8dc-49fb-8e3e-2eec2bd4cdb0"}},"object":{"create":"todos","idIndex":{"v":2,"key":{"_id":1},"name":"_id_"}}}}
todo-mongo          | {"t":{"$date":"2026-11-09T09:19:17.700+00:00"},"s":"I",  "c":"INDEX",    "id":20345,   "ctx":"conn10","msg":"Index build: done building","attr":{"buildUUID":null,"collectionUUID":{"uuid":{"$uuid":"e513b637-b8dc-49fb-8e3e-2eec2bd4cdb0"}},"namespace":"todos.todos","index":"_id_","ident":"index-8--170655796358819340","collectionIdent":"collection-7--170655796358819340","commitTimestamp":null}}
krzysztof@25940 05-mongodb-v1 % docker compose down
[+] down 4/4
 ✔ Container todo-web            Removed                                                                                               10.2s
 ✔ Container todo-mongo-express  Removed                                                                                                0.1s
 ✔ Container todo-mongo          Removed                                                                                                0.1s
 ✔ Network 05-mongodb-v1_default Removed                                                                                                0.1s
```


**Screenshot:**

![Przykład z repozytorium uruchomiony](images/screenshot-10.png)

---

#### Zadania do samodzielnego wykonania

##### Zadanie 1 - WordPress + MySQL

**Opis:** Compose: wordpress + mysql:8, wolumeny, port hosta **8085**, healthcheck MySQL. HTTP z hosta sprawdzony kodem odpowiedzi.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab05/z1-wordpress && cd ~/docker-lab05/z1-wordpress
cat > docker-compose.yaml << 'EOF'
services:
  wordpress:
    image: wordpress:latest
    ports:
      - "8085:80"
    environment:
      WORDPRESS_DB_HOST: db
      WORDPRESS_DB_USER: wp
      WORDPRESS_DB_PASSWORD: secret
      WORDPRESS_DB_NAME: wordpress
    volumes:
      - wp-data:/var/www/html
    depends_on:
      db:
        condition: service_healthy

  db:
    image: mysql:8
    environment:
      MYSQL_DATABASE: wordpress
      MYSQL_USER: wp
      MYSQL_PASSWORD: secret
      MYSQL_ROOT_PASSWORD: secret
    volumes:
      - db-data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-psecret"]
      interval: 5s
      timeout: 5s
      retries: 20

volumes:
  wp-data:
  db-data:
EOF
docker compose up -d
sleep 25
docker compose ps
curl -s -o /dev/null -w "%{http_code}" http://localhost:8085
docker compose down -v
```

**Wynik działania:**

```text
krzysztof@25940 05-mongodb-v1 % mkdir -p ~/docker-lab05/z1-wordpress && cd ~/docker-lab05/z1-wordpress
krzysztof@25940 z1-wordpress % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   wordpress:
heredoc>     image: wordpress:latest
heredoc>     ports:
heredoc>       - "8085:80"
heredoc>     environment:
heredoc>       WORDPRESS_DB_HOST: db
heredoc>       WORDPRESS_DB_USER: wp
heredoc>       WORDPRESS_DB_PASSWORD: secret
heredoc>       WORDPRESS_DB_NAME: wordpress
heredoc>     volumes:
heredoc>       - wp-data:/var/www/html
heredoc>     depends_on:
heredoc>       db:
heredoc>         condition: service_healthy
heredoc>
heredoc>   db:
heredoc>     image: mysql:8
heredoc>     environment:
heredoc>       MYSQL_DATABASE: wordpress
heredoc>       MYSQL_USER: wp
heredoc>       MYSQL_PASSWORD: secret
heredoc>       MYSQL_ROOT_PASSWORD: secret
heredoc>     volumes:
heredoc>       - db-data:/var/lib/mysql
heredoc>     healthcheck:
heredoc>       test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-psecret"]
heredoc>       interval: 5s
heredoc>       timeout: 5s
heredoc>       retries: 20
heredoc>
heredoc> volumes:
heredoc>   wp-data:
heredoc>   db-data:
heredoc> EOF
krzysztof@25940 z1-wordpress % docker compose up -d
[+] up 31/31
 ✔ Image wordpress:latest             Pulled                                                                                           11.0s
 ✔ Network z1-wordpress_default       Created                                                                                           0.0s
 ✔ Volume z1-wordpress_db-data        Created                                                                                           0.0s
 ✔ Volume z1-wordpress_wp-data        Created                                                                                           0.0s
 ✔ Container z1-wordpress-db-1        Healthy                                                                                           5.7s
 ✔ Container z1-wordpress-wordpress-1 Started                                                                                           5.7s
krzysztof@25940 z1-wordpress % sleep 25
krzysztof@25940 z1-wordpress % docker compose ps
NAME                       IMAGE              COMMAND                  SERVICE     CREATED          STATUS                    PORTS
z1-wordpress-db-1          mysql:8            "docker-entrypoint.s…"   db          32 seconds ago   Up 31 seconds (healthy)   3306/tcp, 33060/tcp
z1-wordpress-wordpress-1   wordpress:latest   "docker-entrypoint.s…"   wordpress   32 seconds ago   Up 26 seconds             0.0.0.0:8085->80/tcp, [::]:8085->80/tcp
krzysztof@25940 z1-wordpress % curl -s -o /dev/null -w "%{http_code}" http://localhost:8085
302%                                                                                                                                        krzysztof@25940 z1-wordpress % docker compose down -v
[+] down 5/5
 ✔ Container z1-wordpress-wordpress-1 Removed                                                                                           1.1s
 ✔ Container z1-wordpress-db-1        Removed                                                                                           1.0s
 ✔ Volume z1-wordpress_wp-data        Removed                                                                                           0.0s
 ✔ Volume z1-wordpress_db-data        Removed                                                                                           0.0s
 ✔ Network z1-wordpress_default       Removed                                                                                           0.0s
```

**Screenshot:**

![WordPress + MySQL](images/zadanie-1.png)

---

##### Zadanie 2 - Stos MERN uproszczony

**Opis:** MongoDB + API Node (mongodb driver) + nginx (frontend + proxy `/api/`). Port **8086**. Celowo bez pełnego React (oszczędność RAM Colima ~2 GiB).

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab05/z2-mern/{api,web} && cd ~/docker-lab05/z2-mern
cat > api/server.js << 'EOF'
const http = require('http');
const { MongoClient } = require('mongodb');
const url = process.env.MONGO_URL || 'mongodb://mongo:27017';
const server = http.createServer(async (req, res) => {
  try {
    const c = await MongoClient.connect(url);
    const n = await c.db().admin().command({ ping: 1 });
    await c.close();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, mongo: n }));
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: String(e) }));
  }
});
server.listen(3000, () => console.log('api on 3000'));
EOF
cat > api/package.json << 'EOF'
{"name":"api","version":"1.0.0","main":"server.js","dependencies":{"mongodb":"^6.0.0"}}
EOF
cat > api/Dockerfile << 'EOF'
FROM node:20-alpine
WORKDIR /app
COPY package.json .
RUN npm install --omit=dev
COPY server.js .
EXPOSE 3000
CMD ["node", "server.js"]
EOF
echo '<h1>MERN-lite frontend</h1><p>API: <a href="/api/">/api/</a></p>' > web/index.html
cat > docker-compose.yaml << 'EOF'
services:
  mongo:
    image: mongo:7
    volumes:
      - mongo-data:/data/db

  api:
    build: ./api
    environment:
      MONGO_URL: mongodb://mongo:27017
    depends_on:
      - mongo
    expose:
      - "3000"

  web:
    image: nginx:alpine
    ports:
      - "8086:80"
    volumes:
      - ./web:/usr/share/nginx/html:ro
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - api

volumes:
  mongo-data:
EOF
cat > nginx.conf << 'EOF'
server {
  listen 80;
  location /api/ {
    proxy_pass http://api:3000/;
  }
  location / {
    root /usr/share/nginx/html;
  }
}
EOF
docker compose up -d --build
sleep 8
curl -s http://localhost:8086/
curl -s http://localhost:8086/api/
docker compose down -v
```

**Wynik działania:**

```text
krzysztof@25940 z1-wordpress % mkdir -p ~/docker-lab05/z2-mern/{api,web} && cd ~/docker-lab05/z2-mern
krzysztof@25940 z2-mern % cat > api/server.js << 'EOF'
heredoc> const http = require('http');
heredoc> const { MongoClient } = require('mongodb');
heredoc> const url = process.env.MONGO_URL || 'mongodb://mongo:27017';
heredoc> const server = http.createServer(async (req, res) => {
heredoc>   try {
heredoc>     const c = await MongoClient.connect(url);
heredoc>     const n = await c.db().admin().command({ ping: 1 });
heredoc>     await c.close();
heredoc>     res.writeHead(200, { 'Content-Type': 'application/json' });
heredoc>     res.end(JSON.stringify({ ok: true, mongo: n }));
heredoc>   } catch (e) {
heredoc>     res.writeHead(500, { 'Content-Type': 'application/json' });
heredoc>     res.end(JSON.stringify({ ok: false, error: String(e) }));
heredoc>   }
heredoc> });
heredoc> server.listen(3000, () => console.log('api on 3000'));
heredoc> EOF
krzysztof@25940 z2-mern % cat > api/package.json << 'EOF'
heredoc> {"name":"api","version":"1.0.0","main":"server.js","dependencies":{"mongodb":"^6.0.0"}}
heredoc> EOF
krzysztof@25940 z2-mern % cat > api/Dockerfile << 'EOF'
heredoc> FROM node:20-alpine
heredoc> WORKDIR /app
heredoc> COPY package.json .
heredoc> RUN npm install --omit=dev
heredoc> COPY server.js .
heredoc> EXPOSE 3000
heredoc> CMD ["node", "server.js"]
heredoc> EOF
krzysztof@25940 z2-mern % echo '<h1>MERN-lite frontend</h1><p>API: <a href="/api/">/api/</a></p>' > web/index.html
krzysztof@25940 z2-mern % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   mongo:
heredoc>     image: mongo:7
heredoc>     volumes:
heredoc>       - mongo-data:/data/db
heredoc>
heredoc>   api:
heredoc>     build: ./api
heredoc>     environment:
heredoc>       MONGO_URL: mongodb://mongo:27017
heredoc>     depends_on:
heredoc>       - mongo
heredoc>     expose:
heredoc>       - "3000"
heredoc>
heredoc>   web:
heredoc>     image: nginx:alpine
heredoc>     ports:
heredoc>       - "8086:80"
heredoc>     volumes:
heredoc>       - ./web:/usr/share/nginx/html:ro
heredoc>       - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
heredoc>     depends_on:
heredoc>       - api
heredoc>
heredoc> volumes:
heredoc>   mongo-data:
heredoc> EOF
krzysztof@25940 z2-mern % cat > nginx.conf << 'EOF'
heredoc> server {
heredoc>   listen 80;
heredoc>   location /api/ {
heredoc>     proxy_pass http://api:3000/;
heredoc>   }
heredoc>   location / {
heredoc>     root /usr/share/nginx/html;
heredoc>   }
heredoc> }
heredoc> EOF
krzysztof@25940 z2-mern % docker compose up -d --build
[+] Building 3.4s (12/12) FINISHED
 => [internal] load local bake definitions                                                                                             0.0s
 => => reading from stdin 522B                                                                                                         0.0s
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 174B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/node:20-alpine                                                                      0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293                0.0s
 => => resolve docker.io/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293                0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 812B                                                                                                      0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => [3/5] COPY package.json .                                                                                                          0.0s
 => [4/5] RUN npm install --omit=dev                                                                                                   2.7s
 => [5/5] COPY server.js .                                                                                                             0.0s
 => exporting to image                                                                                                                 0.5s
 => => exporting layers                                                                                                                0.3s
 => => exporting manifest sha256:bdfff6f39abc17e5fb4b1930078afdf7d98ad23d4faf5c8dda40bfb3782835b0                                      0.0s
 => => exporting config sha256:8301a922144f3ce1a3db5877e857341bb468c690cf24d523928e9147b6678f3f                                        0.0s
 => => exporting attestation manifest sha256:eaf9015f71376944332f487ca0aff27b8388cd37a5945e2718a78a64968cc7c5                          0.0s
 => => exporting manifest list sha256:0a5a09071c7dca3db4e9730b8c808d7b62a2bcda98d08b03ecb2f8cd26cd1f8c                                 0.0s
 => => naming to docker.io/library/z2-mern-api:latest                                                                                  0.0s
 => => unpacking to docker.io/library/z2-mern-api:latest                                                                               0.1s
 => resolving provenance for metadata file                                                                                             0.0s
[+] up 6/6
 ✔ Image z2-mern-api         Built                                                                                                      3.5s
 ✔ Network z2-mern_default   Created                                                                                                    0.0s
 ✔ Volume z2-mern_mongo-data Created                                                                                                    0.0s
 ✔ Container z2-mern-mongo-1 Started                                                                                                    0.2s
 ✔ Container z2-mern-api-1   Started                                                                                                    0.2s
 ✔ Container z2-mern-web-1   Started                                                                                                    0.4s
krzysztof@25940 z2-mern % sleep 8
krzysztof@25940 z2-mern % curl -s http://localhost:8086/
<h1>MERN-lite frontend</h1><p>API: <a href="/api/">/api/</a></p>
krzysztof@25940 z2-mern % curl -s http://localhost:8086/api/
{"ok":true,"mongo":{"ok":1}}%                                                                                                               krzysztof@25940 z2-mern % docker compose down -v
[+] down 5/5
 ✔ Container z2-mern-web-1   Removed                                                                                                    0.1s
 ✔ Container z2-mern-api-1   Removed                                                                                                   10.1s
 ✔ Container z2-mern-mongo-1 Removed                                                                                                    0.1s
 ✔ Network z2-mern_default   Removed                                                                                                    0.0s
 ✔ Volume z2-mern_mongo-data Removed                                                                                                    0.0s
```

**Screenshot:**

![MERN-lite: frontend i API](images/zadanie-2.png)

---

##### Zadanie 3 - Override files

**Opis:** `docker-compose.yaml` + `docker-compose.override.yaml` (dev DEBUG). `compose config` i `run` pokazują ENVIRONMENT=development.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab05/z3-override && cd ~/docker-lab05/z3-override
echo 'print("base")' > app.py
cat > docker-compose.yaml << 'EOF'
services:
  app:
    image: python:3.11-slim
    command: python /app/app.py
    volumes:
      - ./app.py:/app/app.py:ro
    environment:
      - ENVIRONMENT=production
EOF
cat > docker-compose.override.yaml << 'EOF'
services:
  app:
    environment:
      - ENVIRONMENT=development
      - DEBUG=true
    command: python -c "import os; print('ENV=', os.getenv('ENVIRONMENT'), 'DEBUG=', os.getenv('DEBUG'))"
EOF
docker compose config
docker compose run --rm app
```

**Wynik działania:**

```text
krzysztof@25940 z2-mern % mkdir -p ~/docker-lab05/z3-override && cd ~/docker-lab05/z3-override
krzysztof@25940 z3-override % echo 'print("base")' > app.py
krzysztof@25940 z3-override % cat > docker-compose.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     image: python:3.11-slim
heredoc>     command: python /app/app.py
heredoc>     volumes:
heredoc>       - ./app.py:/app/app.py:ro
heredoc>     environment:
heredoc>       - ENVIRONMENT=production
heredoc> EOF
krzysztof@25940 z3-override % cat > docker-compose.override.yaml << 'EOF'
heredoc> services:
heredoc>   app:
heredoc>     environment:
heredoc>       - ENVIRONMENT=development
heredoc>       - DEBUG=true
heredoc>     command: python -c "import os; print('ENV=', os.getenv('ENVIRONMENT'), 'DEBUG=', os.getenv('DEBUG'))"
heredoc> EOF
krzysztof@25940 z3-override % docker compose config
name: z3-override
services:
  app:
    command:
      - python
      - -c
      - import os; print('ENV=', os.getenv('ENVIRONMENT'), 'DEBUG=', os.getenv('DEBUG'))
    environment:
      DEBUG: "true"
      ENVIRONMENT: development
    image: python:3.11-slim
    networks:
      default: null
    volumes:
      - type: bind
        source: /Users/krzysztof/docker-lab05/z3-override/app.py
        target: /app/app.py
        read_only: true
        bind: {}
networks:
  default:
    name: z3-override_default
krzysztof@25940 z3-override % docker compose run --rm app
[+] run 1/1
 ✔ Network z3-override_default Created                                                                                                  0.0s
Container z3-override-app-run-ea79718c64b8 Creating
Container z3-override-app-run-ea79718c64b8 Created
ENV= development DEBUG= true
krzysztof@25940 z3-override %
```

**Screenshot:**

![Override development](images/zadanie-3.png)

---

#### 4. Pliki konfiguracyjne

Wybrane pliki także w `pliki/` (flask-app, z1-wordpress, z2-mern, z3-override).

---

#### 5. Napotkane problemy i ich rozwiązania

| Problem | Rozwiązanie |
|---------|-------------|
| Port 5000 na macOS: ControlCenter/AirTunes - `curl` zwracał HTTP 403 (`Server: AirTunes`), mimo że kontener Flask działał. | Po weryfikacji w kontenerze zmieniono publikację na `5001:5000`. |
| `--scale app=3` przy stałym `ports: "5001:5000"` - konflikt bind na porcie hosta dla kolejnych replik. | Pozostawiono wynik polecenia z instrukcji i opisano konflikt. W produkcji scale łączy się z reverse proxy bez publikacji portu aplikacji. |
| Komentarze `#` w poleceniach z instrukcji są w interaktywnym zsh przekazywane jako argumenty. | Polecenia wpisano bez komentarzy. |

---

#### 6. Wnioski

Compose upraszcza wielousługowe stosy: jedna komenda `up`/`down`, DNS po nazwie usługi, healthchecki porządkują start. Izolacja sieci (`internal`) i nazwane wolumeny działają jak w CLI. Skalowanie wymaga świadomego mapowania portów. Na macOS port 5000 jest problematyczny przez systemowe AirPlay Receiver.

---

#### 7. Bibliografia / źródła

- [Docker Compose](https://docs.docker.com/compose/)
