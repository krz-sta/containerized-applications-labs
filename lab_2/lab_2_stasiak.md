### Sprawozdanie z laboratorium nr 2

**Przedmiot:** Aplikacje w środowisku kontenerowym  
**Temat:** Budowanie obrazów z Dockerfile  
**Data wykonania:** 08.11.2026  
**Autor:** Krzysztof Stasiak  
**Numer indeksu:** 25940  
**Grupa:** 235IC_AI

---

#### 1. Cel laboratorium

Celem laboratorium była nauka tworzenia własnych obrazów Docker za pomocą Dockerfile: instrukcje FROM, RUN, COPY, ADD, WORKDIR, ENV, ARG, CMD, ENTRYPOINT, USER, HEALTHCHECK i LABEL, wpływ `.dockerignore` na kontekst budowania, multi-stage builds, optymalizacja cache warstw oraz publikacja obrazów w Docker Hub.

---

#### 2. Wstęp teoretyczny

Dockerfile to plik tekstowy z instrukcjami, na podstawie których `docker build` tworzy obraz. Każda instrukcja zmieniająca system plików tworzy nową warstwę, a warstwy są cache'owane, więc kolejność instrukcji wpływa na czas przebudowy. Multi-stage build pozwala użyć dużego obrazu do kompilacji i skopiować do obrazu końcowego tylko wynik. Ćwiczenia wykonano na macOS (Apple Silicon, arm64) z Docker 29 (BuildKit) w maszynie wirtualnej Colima. Wszystkie budowania uruchamiano z opcją `--progress=plain`, żeby wynik był zapisany w postaci pełnego logu tekstowego.

---

#### 3. Przebieg ćwiczeń

##### Ćwiczenie 1.1 - Prosty obraz z Pythonem

**Opis:** Utworzenie katalogu `hello-python`, plików `app.py` i `Dockerfile` (treść w sekcji 4), zbudowanie obrazu `hello-python:v1` i uruchomienie kontenera. Zmienna `USER` nie jest ustawiona w kontenerze, dlatego skrypt wypisuje `nieznany`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/hello-python && cd ~/docker-lab02/hello-python
docker build --progress=plain -t hello-python:v1 .
docker run --rm hello-python:v1
```

**Wynik działania:**

```text
krzysztof@25940 ~ % mkdir -p ~/docker-lab02/hello-python && cd ~/docker-lab02/hello-python
krzysztof@25940 hello-python % docker build --progress=plain -t hello-python:v1 .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 111B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 340B done
#4 DONE 0.0s

#5 [1/3] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 0.0s done
#5 DONE 0.0s

#6 [2/3] WORKDIR /app
#6 DONE 0.0s

#7 [3/3] COPY app.py .
#7 DONE 0.0s

#8 exporting to image
#8 exporting layers 0.0s done
#8 exporting manifest sha256:c7e959b0a91ddf5dc717b41fd9fde3a2643bf08aa79e6dc873f06cbcfa3540bb done
#8 exporting config sha256:a2a1cd4bc15478ec35bb5553b5b7dddd479ae6b7d5c4806ddddf50bb447c1505 done
#8 exporting attestation manifest sha256:6af3de08930e7da9422766477440e9bc392eba758426cae09be9691620d69bb5 done
#8 exporting manifest list sha256:40d3b9a8bef7d9a571518e0f6f4f7df2bdc182c415bafaf3a1a435c80fe2efb3 done
#8 naming to docker.io/library/hello-python:v1 done
#8 unpacking to docker.io/library/hello-python:v1 0.0s done
#8 DONE 0.1s
krzysztof@25940 hello-python % docker run --rm hello-python:v1
========================================
Witaj z kontenera Docker!
Python: 3.11.18
System: Linux 6.8.0-117-generic
Hostname: 92521b7cac5f
Użytkownik: nieznany
========================================
```

**Screenshot:**

![Wynik budowania i uruchomienia obrazu hello-python:v1](images/screenshot-01.png)

---

##### Ćwiczenie 1.2 - Analiza warstw

**Opis:** Historia warstw obrazu i jego rozmiar. Trzy górne warstwy (WORKDIR, COPY, CMD) pochodzą z naszego Dockerfile, pozostałe z obrazu bazowego `python:3.11-slim`.

**Użyte polecenia:**

```bash
docker history hello-python:v1
docker images hello-python
```

**Wynik działania:**

```
krzysztof@25940 hello-python % docker history hello-python:v1
IMAGE          CREATED         CREATED BY                                      SIZE      COMMENT
40d3b9a8bef7   5 seconds ago   CMD ["python" "app.py"]                         0B        buildkit.dockerfile.v0
<missing>      5 seconds ago   COPY app.py . # buildkit                        12.3kB    buildkit.dockerfile.v0
<missing>      5 seconds ago   WORKDIR /app                                    8.19kB    buildkit.dockerfile.v0
<missing>      3 days ago      CMD ["python3"]                                 0B        buildkit.dockerfile.v0
<missing>      3 days ago      RUN /bin/sh -c set -eux;  for src in idle3 p…   16.4kB    buildkit.dockerfile.v0
<missing>      3 days ago      RUN /bin/sh -c set -eux;   savedAptMark="$(a…   52.1MB    buildkit.dockerfile.v0
<missing>      3 days ago      ENV PYTHON_SHA256=9120e0a653868f6e3698d36cdd…   0B        buildkit.dockerfile.v0
<missing>      3 days ago      ENV PYTHON_VERSION=3.11.18                      0B        buildkit.dockerfile.v0
<missing>      3 days ago      ENV GPG_KEY=A035C8C19219BA821ECEA86B64E628F8…   0B        buildkit.dockerfile.v0
<missing>      3 days ago      RUN /bin/sh -c set -eux;  apt-get update;  a…   4.97MB    buildkit.dockerfile.v0
<missing>      3 days ago      ENV LANG=C.UTF-8                                0B        buildkit.dockerfile.v0
<missing>      3 days ago      ENV PATH=/usr/local/bin:/usr/local/sbin:/usr…   0B        buildkit.dockerfile.v0
<missing>      3 days ago      # debian.sh --arch 'arm64' out/ 'trixie' '@1…   110MB     debuerreotype 0.17
krzysztof@25940 hello-python % docker images hello-python
                                                                                                                        i Info →   U  In Use
IMAGE             ID             DISK USAGE   CONTENT SIZE   EXTRA
hello-python:v1   40d3b9a8bef7        213MB         45.9MB
```

---

##### Ćwiczenie 1.3 - Obraz z zależnościami

**Opis:** W tym samym katalogu zastąpiono `app.py` i `Dockerfile` wersją z Flask oraz dodano `requirements.txt`. Port 5000 na hoście (macOS) jest zajęty przez systemową usługę ControlCenter (odbiornik AirPlay), dlatego kontener opublikowano na porcie hosta 5001 (`-p 5001:5000`), a curl odpytuje port 5001.

**Użyte polecenia:**

```bash
docker build --progress=plain -t flask-app:v1 .
docker run -d --name flask-test -p 5001:5000 flask-app:v1
curl http://localhost:5001
curl http://localhost:5001/health
```

**Wynik działania:**

```text
krzysztof@25940 hello-python % docker build --progress=plain -t flask-app:v1 .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 195B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 662B done
#4 DONE 0.0s

#5 [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 done
#5 DONE 0.0s

#6 [2/5] WORKDIR /app
#6 CACHED

#7 [3/5] COPY requirements.txt .
#7 DONE 0.0s

#8 [4/5] RUN pip install --no-cache-dir -r requirements.txt
#8 1.285 Collecting flask==3.0.0 (from -r requirements.txt (line 1))
#8 1.453   Downloading flask-3.0.0-py3-none-any.whl.metadata (3.6 kB)
#8 1.548 Collecting requests==2.31.0 (from -r requirements.txt (line 2))
#8 1.586   Downloading requests-2.31.0-py3-none-any.whl.metadata (4.6 kB)
#8 1.663 Collecting Werkzeug>=3.0.0 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.701   Downloading werkzeug-3.1.9-py3-none-any.whl.metadata (4.1 kB)
#8 1.778 Collecting Jinja2>=3.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.816   Downloading jinja2-3.1.6-py3-none-any.whl.metadata (2.9 kB)
#8 1.868 Collecting itsdangerous>=2.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.910   Downloading itsdangerous-2.2.0-py3-none-any.whl.metadata (1.9 kB)
#8 1.971 Collecting click>=8.1.3 (from flask==3.0.0->-r requirements.txt (line 1))
#8 2.008   Downloading click-8.5.1-py3-none-any.whl.metadata (2.6 kB)
#8 2.052 Collecting blinker>=1.6.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 2.089   Downloading blinker-1.9.0-py3-none-any.whl.metadata (1.6 kB)
#8 2.310 Collecting charset-normalizer<4,>=2 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.353   Downloading charset_normalizer-3.5.2-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl.metadata (46 kB)
#8 2.388      ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 46.4/46.4 kB 1.1 MB/s eta 0:00:00
#8 2.435 Collecting idna<4,>=2.5 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.474   Downloading idna-3.20-py3-none-any.whl.metadata (7.2 kB)
#8 2.545 Collecting urllib3<3,>=1.21.1 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.583   Downloading urllib3-2.8.0-py3-none-any.whl.metadata (7.4 kB)
#8 2.638 Collecting certifi>=2017.4.17 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.674   Downloading certifi-2026.10.23-py3-none-any.whl.metadata (2.5 kB)
#8 2.769 Collecting MarkupSafe>=2.0 (from Jinja2>=3.1.2->flask==3.0.0->-r requirements.txt (line 1))
#8 2.806   Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl.metadata (2.7 kB)
#8 2.857 Downloading flask-3.0.0-py3-none-any.whl (99 kB)
#8 2.905    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 99.7/99.7 kB 2.3 MB/s eta 0:00:00
#8 2.943 Downloading requests-2.31.0-py3-none-any.whl (62 kB)
#8 2.947    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 62.6/62.6 kB 31.9 MB/s eta 0:00:00
#8 2.987 Downloading blinker-1.9.0-py3-none-any.whl (8.5 kB)
#8 3.027 Downloading certifi-2026.10.23-py3-none-any.whl (135 kB)
#8 3.040    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 135.1/135.1 kB 17.9 MB/s eta 0:00:00
#8 3.084 Downloading charset_normalizer-3.5.2-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl (259 kB)
#8 3.100    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 259.3/259.3 kB 28.4 MB/s eta 0:00:00
#8 3.140 Downloading click-8.5.1-py3-none-any.whl (126 kB)
#8 3.145    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 126.2/126.2 kB 124.2 MB/s eta 0:00:00
#8 3.185 Downloading idna-3.20-py3-none-any.whl (69 kB)
#8 3.189    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 69.6/69.6 kB 105.7 MB/s eta 0:00:00
#8 3.229 Downloading itsdangerous-2.2.0-py3-none-any.whl (16 kB)
#8 3.269 Downloading jinja2-3.1.6-py3-none-any.whl (134 kB)
#8 3.273    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 134.9/134.9 kB 153.0 MB/s eta 0:00:00
#8 3.312 Downloading urllib3-2.8.0-py3-none-any.whl (135 kB)
#8 3.318    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 135.7/135.7 kB 108.4 MB/s eta 0:00:00
#8 3.362 Downloading werkzeug-3.1.9-py3-none-any.whl (228 kB)
#8 3.368    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 228.7/228.7 kB 100.4 MB/s eta 0:00:00
#8 3.410 Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl (24 kB)
#8 3.507 Installing collected packages: urllib3, MarkupSafe, itsdangerous, idna, click, charset-normalizer, certifi, blinker, Werkzeug, requests, Jinja2, flask
#8 3.828 Successfully installed Jinja2-3.1.6 MarkupSafe-3.0.4 Werkzeug-3.1.9 blinker-1.9.0 certifi-2026.10.23 charset-normalizer-3.5.2 click-8.5.1 flask-3.0.0 idna-3.20 itsdangerous-2.2.0 requests-2.31.0 urllib3-2.8.0
#8 3.828 WARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv
#8 4.007
#8 4.007 [notice] A new release of pip is available: 24.0 -> 26.3
#8 4.007 [notice] To update, run: pip install --upgrade pip
#8 DONE 4.1s

#9 [5/5] COPY . .
#9 DONE 0.0s

#10 exporting to image
#10 exporting layers
#10 exporting layers 0.5s done
#10 exporting manifest sha256:2d349d089fb0371c6a541da013d2275d8592b7b55ea250c051680d85f655a3d4 done
#10 exporting config sha256:4912b9257116b93b4672f3881e8b88d7a783f095d52a8ad5702596f7374c2eb2 done
#10 exporting attestation manifest sha256:f79d1537537b306200e23932c5fbaf217ce517d3d7364e692682dc702925178d done
#10 exporting manifest list sha256:806d44e0d312e0c7799f5f8a8f8f6bb947bac6073f082f22e79d03503ab5b0bc done
#10 naming to docker.io/library/flask-app:v1 done
#10 unpacking to docker.io/library/flask-app:v1 0.1s done
#10 DONE 0.7s
krzysztof@25940 hello-python % docker run -d --name flask-test -p 5001:5000 flask-app:v1
452ddcfd7e1054ff15c0afd7aeb58d9193654487f8a1f3bca96c385e1ba81713
krzysztof@25940 hello-python % curl http://localhost:5001
<h1>Witaj z kontenera 452ddcfd7e10!</h1><p>Flask działa w Dockerze.</p>%                                                                    krzysztof@25940 hello-python % curl http://localhost:5001/health
{"status":"ok"}
```

**Screenshot:**

![Aplikacja Flask działająca w kontenerze](images/screenshot-02.png)

---

##### Ćwiczenie 2.1 - WORKDIR, COPY, ADD

**Opis:** Struktura katalogów i archiwum, Dockerfile z COPY i ADD. Wynik `RUN ls` w logu budowania pokazuje, że ADD rozpakował `archive.tar.gz` do `/app/extracted/` (plik `data.txt`).

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/workdir-test && cd ~/docker-lab02/workdir-test
mkdir -p src config
echo "print('Hello from src')" > src/main.py
echo "DEBUG=true" > config/app.conf
echo "Dane testowe" > data.txt
tar czf archive.tar.gz data.txt
docker build --progress=plain -t workdir-test .
docker run --rm workdir-test
```

**Wynik działania:**

```text
krzysztof@25940 hello-python % mkdir -p ~/docker-lab02/workdir-test && cd ~/docker-lab02/workdir-test
krzysztof@25940 workdir-test % mkdir -p src config
krzysztof@25940 workdir-test % echo "print('Hello from src')" > src/main.py
krzysztof@25940 workdir-test % echo "DEBUG=true" > config/app.conf
krzysztof@25940 workdir-test % echo "Dane testowe" > data.txt
krzysztof@25940 workdir-test % tar czf archive.tar.gz data.txt
krzysztof@25940 workdir-test % docker build --progress=plain -t workdir-test .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 376B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [1/6] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#4 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 done
#4 DONE 0.0s

#5 [2/6] WORKDIR /app
#5 CACHED

#6 [internal] load build context
#6 transferring context: 345B done
#6 DONE 0.0s

#7 [3/6] COPY src/ ./src/
#7 DONE 0.0s

#8 [4/6] COPY config/app.conf ./config/
#8 DONE 0.0s

#9 [5/6] ADD archive.tar.gz ./extracted/
#9 DONE 0.0s

#10 [6/6] RUN ls -la /app/ && ls -la /app/extracted/
#10 0.090 total 20
#10 0.090 drwxr-xr-x 1 root root 4096 Nov  8 20:12 .
#10 0.090 drwxr-xr-x 1 root root 4096 Nov  8 20:12 ..
#10 0.090 drwxr-xr-x 2 root root 4096 Nov  8 20:12 config
#10 0.090 drwxr-xr-x 2 root root 4096 Nov  8 20:12 extracted
#10 0.090 drwxr-xr-x 2 root root 4096 Nov  8 20:12 src
#10 0.090 total 12
#10 0.090 drwxr-xr-x 2 root root    4096 Nov  8 20:12 .
#10 0.090 drwxr-xr-x 1 root root    4096 Nov  8 20:12 ..
#10 0.090 -rw-r--r-- 1  501 dialout   13 Nov  8 20:12 data.txt
#10 DONE 0.1s

#11 exporting to image
#11 exporting layers 0.0s done
#11 exporting manifest sha256:61cf45b9e41e000f85d5adaec64fabc64711053563c47a33f5b53928046d0da0 done
#11 exporting config sha256:46bc4a3744bd1b536f6928f76ee53eb3d27d8b008a26c0271d4bfde1dc60bb9f done
#11 exporting attestation manifest sha256:4aa4e25b0cb2e9cc3390ec30ccb1a2f6e706193f38f9b78b9cf3cb0bbc5e46b8 done
#11 exporting manifest list sha256:73d19edef0aaefaa5f0ce167877f3c08300259915c80d76af294c6122e949966 done
#11 naming to docker.io/library/workdir-test:latest done
#11 unpacking to docker.io/library/workdir-test:latest 0.0s done
#11 DONE 0.1s
krzysztof@25940 workdir-test % docker run --rm workdir-test
Hello from src
```

---

##### Ćwiczenie 2.2 - ENV i ARG

**Opis:** Budowanie z argumentem `BUILD_DATE`, uruchomienie z domyślnymi wartościami ENV i z wartościami nadpisanymi przez `-e`. Nadpisane zostały `ENVIRONMENT` (production na development) i `DEBUG` (brak na true), a `APP_NAME` i `APP_VERSION` pozostały z obrazu.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/env-test && cd ~/docker-lab02/env-test
docker build --progress=plain --build-arg BUILD_DATE=$(date +%Y-%m-%d) -t env-test:v1 .
docker run --rm env-test:v1
docker run --rm -e ENVIRONMENT=development -e DEBUG=true env-test:v1
```

**Wynik działania:**

```text
krzysztof@25940 workdir-test % mkdir -p ~/docker-lab02/env-test && cd ~/docker-lab02/env-test
krzysztof@25940 env-test % docker build --progress=plain --build-arg BUILD_DATE=$(date +%Y-%m-%d) -t env-test:v1 .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 412B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 259B done
#4 DONE 0.0s

#5 [1/3] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 0.0s done
#5 DONE 0.0s

#6 [2/3] WORKDIR /app
#6 CACHED

#7 [3/3] COPY app.py .
#7 DONE 0.0s

#8 exporting to image
#8 exporting layers 0.0s done
#8 exporting manifest sha256:300ff5dafc22bd68507472050e8152611be6b6f7a9a60dfa8600523feb1f40c4 done
#8 exporting config sha256:6351741975c5ef6b012ee4ae2362061340d14ed92dff5a3a5fb07a53dfecc051 done
#8 exporting attestation manifest sha256:83185eb7becf02f01ddf2984e399e10aec12548cdf6ea4f485a1138bdf38cbb5 done
#8 exporting manifest list sha256:ccd24361025d6afbc6a059a2c1a6d0044a206bf78fd2c0f14de7a8f2a6d1d085
#8 exporting manifest list sha256:ccd24361025d6afbc6a059a2c1a6d0044a206bf78fd2c0f14de7a8f2a6d1d085 done
#8 naming to docker.io/library/env-test:v1 done
#8 unpacking to docker.io/library/env-test:v1 done
#8 DONE 0.1s
krzysztof@25940 env-test % docker run --rm env-test:v1
APP_NAME: Moja Aplikacja
APP_VERSION: 1.0.0
ENVIRONMENT: production
DEBUG: brak
krzysztof@25940 env-test % docker run --rm -e ENVIRONMENT=development -e DEBUG=true env-test:v1
APP_NAME: Moja Aplikacja
APP_VERSION: 1.0.0
ENVIRONMENT: development
DEBUG: true
```

**Screenshot:**

![Różnica między domyślnymi a nadpisanymi zmiennymi](images/screenshot-03.png)

---

##### Ćwiczenie 2.3 - CMD vs ENTRYPOINT

**Opis:** Wariant A (tylko CMD): argument po nazwie obrazu zastępuje całe CMD, więc `echo "nadpisane"` uruchamia echo zamiast skryptu. Wariant B (ENTRYPOINT + CMD): argument zastępuje tylko CMD, czyli parametr przekazywany do `greet.py`. Komentarze z oczekiwanym wynikiem pominięto przy wpisywaniu, bo w interaktywnym zsh nie są traktowane jako komentarze.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/cmd-test && cd ~/docker-lab02/cmd-test
docker build --progress=plain -t greet-cmd .
docker run --rm greet-cmd
docker run --rm greet-cmd echo "nadpisane"
docker build --progress=plain -t greet-entry -f Dockerfile.entry .
docker run --rm greet-entry
docker run --rm greet-entry "Docker"
docker run --rm greet-entry "Student"
```

**Wynik działania:**

```text
krzysztof@25940 env-test % mkdir -p ~/docker-lab02/cmd-test && cd ~/docker-lab02/cmd-test
krzysztof@25940 cmd-test % docker build --progress=plain -t greet-cmd .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 115B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 127B done
#4 DONE 0.0s

#5 [1/3] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 0.0s done
#5 DONE 0.0s

#6 [2/3] WORKDIR /app
#6 CACHED

#7 [3/3] COPY greet.py .
#7 DONE 0.0s

#8 exporting to image
#8 exporting layers 0.0s done
#8 exporting manifest sha256:0562115ed7b32a4ff9465300dc6a544b6aab0fd6fe9a5335393813d76389749a done
#8 exporting config sha256:a55eb15e5949c77ae280f5c73a067305f4d981368ea3d5f3f37ef6e428e5cd1f done
#8 exporting attestation manifest sha256:bda7d88d995c44f1231ba40542b38b67e126d7b60e583cb67a3baf553edbd80d done
#8 exporting manifest list sha256:bcad18486be8e0841531d7a4dfb2d45056660215b8f9b8edcf93c27ff77bc6eb done
#8 naming to docker.io/library/greet-cmd:latest done
#8 unpacking to docker.io/library/greet-cmd:latest done
#8 DONE 0.1s
krzysztof@25940 cmd-test % docker run --rm greet-cmd
Cześć, Świat!
krzysztof@25940 cmd-test % docker run --rm greet-cmd echo "nadpisane"
nadpisane
krzysztof@25940 cmd-test % docker build --progress=plain -t greet-entry -f Dockerfile.entry .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile.entry
#1 transferring dockerfile: 143B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 29B done
#4 DONE 0.0s

#5 [1/3] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 0.0s done
#5 DONE 0.0s

#6 [2/3] WORKDIR /app
#6 CACHED

#7 [3/3] COPY greet.py .
#7 CACHED

#8 exporting to image
#8 exporting layers done
#8 exporting manifest sha256:323632519b2b6a297ab1d7ce2655df2de26eff77d377f662f00cf3265802a8e6 done
#8 exporting config sha256:76ac24cf13448b99eb788621a7827e13f0306f9bf492849f01373feab2a4283e done
#8 exporting attestation manifest sha256:b10bde9cacee690b08f1599d5a34b15fff9884553476ff986da3d20bbcea75e1 done
#8 exporting manifest list sha256:59ce8a06c55e9aa7fe1ab077d836bcc8fa5b1c80fd050305d0b19d61b5c96791 done
#8 naming to docker.io/library/greet-entry:latest done
#8 unpacking to docker.io/library/greet-entry:latest done
#8 DONE 0.0s
krzysztof@25940 cmd-test % docker run --rm greet-entry
Cześć, Świat!
krzysztof@25940 cmd-test % docker run --rm greet-entry "Docker"
Cześć, Docker!
krzysztof@25940 cmd-test % docker run --rm greet-entry "Student"
Cześć, Student!
```

**Screenshot:**

![Porównanie zachowania CMD vs ENTRYPOINT](images/screenshot-04.png)

---

##### Ćwiczenie 2.4 - USER - użytkownik nie-root

**Opis:** Obraz z użytkownikiem systemowym `appuser`. Kontener działa jako UID 999, a obraz bazowy `python:3.11-slim` domyślnie jako root (UID 0).

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/user-test && cd ~/docker-lab02/user-test
echo "" > app.py
docker build --progress=plain -t user-test .
docker run --rm user-test
docker run --rm python:3.11-slim python -c "import os; print(f'UID: {os.getuid()}')"
```

**Wynik działania:**

```text
krzysztof@25940 cmd-test % mkdir -p ~/docker-lab02/user-test && cd ~/docker-lab02/user-test
krzysztof@25940 user-test % echo "" > app.py
krzysztof@25940 user-test % docker build --progress=plain -t user-test .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 354B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 34B done
#4 DONE 0.0s

#5 [1/4] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 0.0s done
#5 CACHED

#6 [2/4] RUN groupadd -r appuser && useradd -r -g appuser -d /app appuser
#6 DONE 0.1s

#7 [3/4] WORKDIR /app
#7 DONE 0.0s

#8 [4/4] COPY --chown=appuser:appuser app.py .
#8 DONE 0.0s

#9 exporting to image
#9 exporting layers 0.0s done
#9 exporting manifest sha256:39a126c6ddaf13d83619e7a264f746241b5f06e5eb6bf5984697ae23fcd0285e done
#9 exporting config sha256:c9e3004df6c3918612c6cf866d612f236941412364a2560fbd6dcc0971843565 done
#9 exporting attestation manifest sha256:143081e0da59b698d44a75e4241456eadcd80096eed3228c57ef2c010e1b4683 done
#9 exporting manifest list sha256:116a5e7ea3858c32bb933768f161fa91397ca4c9d30f488c5b8b598d4a3c3f18 done
#9 naming to docker.io/library/user-test:latest done
#9 unpacking to docker.io/library/user-test:latest 0.0s done
#9 DONE 0.1s
krzysztof@25940 user-test % docker run --rm user-test
UID: 999, User: appuser
krzysztof@25940 user-test % docker run --rm python:3.11-slim python -c "import os; print(f'UID: {os.getuid()}')"
UID: 0
```

---

##### Ćwiczenie 3.1 - Wpływ .dockerignore

**Opis:** Katalog z plikiem 50 MB w `node_modules`, katalogami `.git`, `__pycache__` i plikiem `.env`. Instrukcja nie zawiera Dockerfile dla tego ćwiczenia, więc pierwsze budowanie zakończyło się błędem `open Dockerfile: no such file or directory`. Dodano minimalny Dockerfile z `COPY . .` (sekcja 4) i powtórzono budowanie. BuildKit nie wypisuje komunikatu "Sending build context to docker daemon" ze starego buildera, rozmiar kontekstu widać w linii `transferring context`: 52.44MB bez `.dockerignore` i 149B z `.dockerignore`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/ignore-test && cd ~/docker-lab02/ignore-test
echo "print('app')" > app.py
mkdir -p node_modules .git __pycache__
dd if=/dev/zero of=node_modules/big-file bs=1M count=50 2>/dev/null
echo "secret" > .env
docker build --progress=plain -t ignore-test:without .
# po dodaniu Dockerfile:
docker build --progress=plain -t ignore-test:without .
# po dodaniu .dockerignore:
docker build --progress=plain -t ignore-test:with .
```

**Wynik działania:**

```text
krzysztof@25940 user-test % mkdir -p ~/docker-lab02/ignore-test && cd ~/docker-lab02/ignore-test
krzysztof@25940 ignore-test % echo "print('app')" > app.py
krzysztof@25940 ignore-test % mkdir -p node_modules .git __pycache__
krzysztof@25940 ignore-test % dd if=/dev/zero of=node_modules/big-file bs=1M count=50 2>/dev/null
krzysztof@25940 ignore-test % echo "secret" > .env
krzysztof@25940 ignore-test % docker build --progress=plain -t ignore-test:without .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 2B done
#1 DONE 0.0s
WARNING: current commit information was not captured by the build: failed to read current commit information with git rev-parse --is-inside-work-tree
ERROR: failed to build: failed to solve: failed to read dockerfile: open Dockerfile: no such file or directory
krzysztof@25940 ignore-test % docker build --progress=plain -t ignore-test:without .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 106B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [1/3] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#4 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 0.0s done
#4 DONE 0.0s

#5 [2/3] WORKDIR /app
#5 CACHED

#6 [internal] load build context
#6 transferring context: 52.44MB 0.3s done
#6 DONE 0.3s

#7 [3/3] COPY . .
#7 DONE 0.1s

#8 exporting to image
#8 exporting layers 0.1s done
#8 exporting manifest sha256:cad89a042b1d955197a64b95b760c1fe65ea46ae7f6177f4df3b53c5eee6eb22
#8 exporting manifest sha256:cad89a042b1d955197a64b95b760c1fe65ea46ae7f6177f4df3b53c5eee6eb22 done
#8 exporting config sha256:1a94c32741f535bf213c22e0f1ca332ff8d74fc054f78124c5d82bae6dbcd8ea done
#8 exporting attestation manifest sha256:f3aa25da8921969f9cbd016efe3e784932de432ff70945677b08c414f5c678a4 done
#8 exporting manifest list sha256:7d032dd3286467c299ab4537f8ae72f8e3d932bccdd68d9346440fa95ae9538b done
#8 naming to docker.io/library/ignore-test:without done
#8 unpacking to docker.io/library/ignore-test:without 0.1s done
#8 DONE 0.3s
WARNING: current commit information was not captured by the build: failed to read current commit information with git rev-parse --is-inside-work-tree
krzysztof@25940 ignore-test % docker build --progress=plain -t ignore-test:with .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 106B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 95B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 149B done
#4 DONE 0.0s

#5 [1/3] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 0.0s done
#5 DONE 0.0s

#6 [2/3] WORKDIR /app
#6 CACHED

#7 [3/3] COPY . .
#7 DONE 0.0s

#8 exporting to image
#8 exporting layers 0.0s done
#8 exporting manifest sha256:0daac32074d66c88157c53c3ef6edb061365dfb4d738ad67fc76ed438c7666b8
#8 exporting manifest sha256:0daac32074d66c88157c53c3ef6edb061365dfb4d738ad67fc76ed438c7666b8 done
#8 exporting config sha256:72f79f8c09c26e90b84bf1b5b16913a683e22a31da1ffd494559e69257cbe294 done
#8 exporting attestation manifest sha256:8557814012760748abdbed8537b675b4bdc64787f626b3d310d536da596fcb51 done
#8 exporting manifest list sha256:c69b8498e2164d14849091761224df48f79a9a7a4286f911172975dcabe36263 done
#8 naming to docker.io/library/ignore-test:with done
#8 unpacking to docker.io/library/ignore-test:with done
#8 DONE 0.1s
WARNING: current commit information was not captured by the build: failed to read current commit information with git rev-parse --is-inside-work-tree
```

**Screenshot:**

![Porównanie rozmiaru kontekstu z i bez .dockerignore](images/screenshot-05.png)

---

##### Ćwiczenie 4.1 - Multi-stage dla aplikacji Go

**Opis:** Budowanie tej samej aplikacji Go w wersji jednoetapowej (obraz `golang:1.22`) i wieloetapowej (statyczny plik wykonywalny skopiowany do `scratch`). Obraz multi-stage ma 10.5MB, a single 1.3GB.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/go-multistage && cd ~/docker-lab02/go-multistage
docker build --progress=plain -t go-app:single -f Dockerfile.single .
docker build --progress=plain -t go-app:multi -f Dockerfile.multi .
docker images go-app
```

**Wynik działania:**

```text
krzysztof@25940 ignore-test % mkdir -p ~/docker-lab02/go-multistage && cd ~/docker-lab02/go-multistage
krzysztof@25940 go-multistage % docker build --progress=plain -t go-app:single -f Dockerfile.single .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile.single
#1 transferring dockerfile: 137B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/golang:1.22
#2 DONE 1.4s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 862B done
#4 DONE 0.0s

#5 [1/4] FROM docker.io/library/golang:1.22@sha256:1cf6c45ba39db9fd6db16922041d074a63c935556a05c5ccb62d181034df7f02
#5 resolve docker.io/library/golang:1.22@sha256:1cf6c45ba39db9fd6db16922041d074a63c935556a05c5ccb62d181034df7f02 0.0s done
#5 sha256:57dbbf9ce594cc754a73fd4187ffcab90bc86d0666530017aa2cd0361f85d84c 126B / 126B 0.1s done
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 0B / 66.29MB 0.2s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 0B / 86.38MB 0.2s
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 0B / 64.36MB 0.2s
#5 sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 0B / 23.60MB 0.2s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 6.29MB / 66.29MB 0.5s
#5 sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 3.15MB / 23.60MB 0.5s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 11.53MB / 66.29MB 0.6s
#5 sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 5.24MB / 23.60MB 0.6s
#5 sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 7.34MB / 23.60MB 0.8s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 17.83MB / 66.29MB 0.9s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 5.24MB / 86.38MB 0.9s
#5 sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 11.53MB / 23.60MB 0.9s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 23.07MB / 66.29MB 1.1s
#5 sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 14.68MB / 23.60MB 1.1s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 27.26MB / 66.29MB 1.2s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 12.58MB / 86.38MB 1.2s
#5 sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 16.78MB / 23.60MB 1.2s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 32.51MB / 66.29MB 1.4s
#5 sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 19.92MB / 23.60MB 1.4s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 36.70MB / 66.29MB 1.5s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 18.87MB / 86.38MB 1.5s
#5 sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 22.02MB / 23.60MB 1.5s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 45.09MB / 66.29MB 1.8s
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 4.19MB / 64.36MB 1.7s
#5 sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 23.60MB / 23.60MB 1.5s done
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 49.28MB / 66.29MB 2.0s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 27.26MB / 86.38MB 1.8s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 0B / 48.31MB 0.2s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 55.57MB / 66.29MB 2.3s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 34.60MB / 86.38MB 2.1s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 4.19MB / 48.31MB 0.5s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 39.85MB / 86.38MB 2.3s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 7.34MB / 48.31MB 0.6s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 60.82MB / 66.29MB 2.6s
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 8.39MB / 64.36MB 2.4s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 48.23MB / 86.38MB 2.6s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 11.53MB / 48.31MB 0.9s
#5 sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 66.29MB / 66.29MB 2.8s done
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 14.68MB / 48.31MB 1.1s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 62.91MB / 86.38MB 3.0s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 68.16MB / 86.38MB 3.2s
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 13.63MB / 64.36MB 3.2s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 18.87MB / 48.31MB 1.4s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 73.40MB / 86.38MB 3.3s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 22.02MB / 48.31MB 1.5s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 78.64MB / 86.38MB 3.5s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 25.17MB / 48.31MB 1.7s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 84.46MB / 86.38MB 3.6s
#5 sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 86.38MB / 86.38MB 3.7s done
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 18.87MB / 64.36MB 3.8s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 29.36MB / 48.31MB 2.0s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 32.51MB / 48.31MB 2.1s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 35.65MB / 48.31MB 2.3s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 38.80MB / 48.31MB 2.4s
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 23.07MB / 64.36MB 4.4s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 41.94MB / 48.31MB 2.6s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 46.14MB / 48.31MB 2.7s
#5 sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 48.31MB / 48.31MB 2.8s done
#5 extracting sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 27.26MB / 64.36MB 4.8s
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 33.55MB / 64.36MB 5.1s
#5 extracting sha256:106abeaee908db66722312b3379ae398e2bcc5b2fdad0cc248509efa14a819ff 0.8s done
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 40.89MB / 64.36MB 5.4s
#5 extracting sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 46.14MB / 64.36MB 5.6s
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 50.33MB / 64.36MB 5.7s
#5 extracting sha256:193c44006e77abbadfdd7be72b4ab6d7a5c08640ef575970f722b798ee7800ac 0.3s done
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 54.53MB / 64.36MB 5.9s
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 59.77MB / 64.36MB 6.0s
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 64.36MB / 64.36MB 6.2s
#5 sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 64.36MB / 64.36MB 6.2s done
#5 extracting sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7
#5 extracting sha256:c9d3572a68af0b860060b7ea84adfa8406fa20cfd1337c947dfb661aa965eee7 1.0s done
#5 DONE 7.2s

#5 [1/4] FROM docker.io/library/golang:1.22@sha256:1cf6c45ba39db9fd6db16922041d074a63c935556a05c5ccb62d181034df7f02
#5 extracting sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f
#5 extracting sha256:5ac3f7121b9240f61d416dba8be2c96da4ffe9fe1f25831725071946bb7fc54f 1.1s done
#5 DONE 8.3s

#5 [1/4] FROM docker.io/library/golang:1.22@sha256:1cf6c45ba39db9fd6db16922041d074a63c935556a05c5ccb62d181034df7f02
#5 extracting sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4
#5 extracting sha256:90fc70e12d60da9fe07466871c454610a4e5c1031087182e69b164f64aacd1c4 1.5s done
#5 DONE 9.8s

#5 [1/4] FROM docker.io/library/golang:1.22@sha256:1cf6c45ba39db9fd6db16922041d074a63c935556a05c5ccb62d181034df7f02
#5 extracting sha256:57dbbf9ce594cc754a73fd4187ffcab90bc86d0666530017aa2cd0361f85d84c done
#5 extracting sha256:4f4fb700ef54461cfa02571ae0db9a0dc1e0cdb5577484a6d75e68dc38e8acc1 done
#5 DONE 9.8s

#6 [2/4] WORKDIR /app
#6 DONE 0.0s

#7 [3/4] COPY . .
#7 DONE 0.0s

#8 [4/4] RUN go build -o server .
#8 DONE 7.0s

#9 exporting to image
#9 exporting layers
#9 exporting layers 1.5s done
#9 exporting manifest sha256:496419e1b3b900d6117e14e7f9431fd08d636db349f851839aafaf0cb8645892 done
#9 exporting config sha256:beea822578033beea42768cc29e8ee0eb2ca185880de565ca44df464c395585a done
#9 exporting attestation manifest sha256:d73cbe353d25a216729bf231b4f83f847b6fd0cbcaf064c1aaa303d6696db07e done
#9 exporting manifest list sha256:f73b5f12fe446616765ace84b8d2af315ac9435fa154c2fde7090d59c036e716 done
#9 naming to docker.io/library/go-app:single done
#9 unpacking to docker.io/library/go-app:single
#9 unpacking to docker.io/library/go-app:single 0.3s done
#9 DONE 1.8s
krzysztof@25940 go-multistage % docker build --progress=plain -t go-app:multi -f Dockerfile.multi .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile.multi
#1 transferring dockerfile: 286B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/golang:1.22
#2 DONE 0.2s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [builder 1/5] FROM docker.io/library/golang:1.22@sha256:1cf6c45ba39db9fd6db16922041d074a63c935556a05c5ccb62d181034df7f02
#4 resolve docker.io/library/golang:1.22@sha256:1cf6c45ba39db9fd6db16922041d074a63c935556a05c5ccb62d181034df7f02 0.0s done
#4 DONE 0.0s

#5 [builder 2/5] WORKDIR /app
#5 CACHED

#6 [internal] load build context
#6 transferring context: 54B done
#6 DONE 0.0s

#7 [builder 3/5] COPY go.mod .
#7 DONE 0.1s

#8 [builder 4/5] COPY main.go .
#8 DONE 0.0s

#9 [builder 5/5] RUN CGO_ENABLED=0 GOOS=linux go build -o server .
#9 DONE 6.2s

#10 [stage-1 1/1] COPY --from=builder /app/server /server
#10 DONE 0.0s

#11 exporting to image
#11 exporting layers
#11 exporting layers 0.2s done
#11 exporting manifest sha256:bb75295ef210923a7d1124c0e5c5702b652d44088da7a81e30993918c71e15a5
#11 exporting manifest sha256:bb75295ef210923a7d1124c0e5c5702b652d44088da7a81e30993918c71e15a5 done
#11 exporting config sha256:8b8ae4ab7c506d6b920001f36e232a48ce2322a9000cfe1919549090eca25502 done
#11 exporting attestation manifest sha256:b1f9c11549a3fd5f99924d0f830d6ef3701e851179bc0df94845bf93e96d0402 0.0s done
#11 exporting manifest list sha256:0c64e8077e8922a26ea801aed04ef7a97606cdc8ee667dd12bc30cde7f72880f done
#11 naming to docker.io/library/go-app:multi done
#11 unpacking to docker.io/library/go-app:multi 0.0s done
#11 DONE 0.3s
krzysztof@25940 go-multistage % docker images go-app
                                                                                                                        i Info →   U  In Use
IMAGE           ID             DISK USAGE   CONTENT SIZE   EXTRA
go-app:multi    0c64e8077e89       10.5MB         3.79MB
go-app:single   f73b5f12fe44        1.3GB          308MB
```

**Screenshot:**

![Porównanie rozmiarów obrazów single vs multi-stage](images/screenshot-06.png)

---

##### Ćwiczenie 4.2 - Multi-stage dla Node.js

**Opis:** Instrukcja nie dostarcza pliku `package-lock.json`, którego wymaga `npm ci`. Przed budowaniem wygenerowano go poleceniem `npm install --package-lock-only` w kontenerze `node:20-alpine` (bez instalowania Node.js na hoście). npm zgłosił ostrzeżenie, że opcja `--only` jest przestarzała (zalecane `--omit=dev`). Ostatnia linia wyniku zawiera też początek następnego polecenia z ćwiczenia 5.1, bo odpowiedź curl nie kończy się znakiem nowej linii.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/node-multistage && cd ~/docker-lab02/node-multistage
docker run --rm -v "$PWD":/app -w /app node:20-alpine npm install --package-lock-only
docker build --progress=plain -t node-app:v1 .
docker run -d --name node-test -p 3000:3000 node-app:v1
curl http://localhost:3000
```

**Wynik działania:**

```text
krzysztof@25940 go-multistage % mkdir -p ~/docker-lab02/node-multistage && cd ~/docker-lab02/node-multistage
krzysztof@25940 node-multistage % docker run --rm -v "$PWD":/app -w /app node:20-alpine npm install --package-lock-only
Unable to find image 'node:20-alpine' locally
20-alpine: Pulling from library/node
d17f077ada11: Pull complete
bda5d7ef971f: Pull complete
cd322d0ddd02: Pull complete
13e45b12880f: Pull complete
e68c4317c820: Download complete
85e939e07fce: Download complete
Digest: sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293
Status: Downloaded newer image for node:20-alpine

up to date, audited 69 packages in 3s

18 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
npm notice
npm notice New major version of npm available! 10.8.2 -> 12.2.2
npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.2
npm notice To update run: npm install -g npm@12.2.2
npm notice
krzysztof@25940 node-multistage % docker build --progress=plain -t node-app:v1 .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 392B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/node:20-alpine
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 30.57kB done
#4 DONE 0.0s

#5 [builder 1/4] FROM docker.io/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293
#5 resolve docker.io/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293 0.0s done
#5 DONE 0.0s

#6 [builder 2/4] WORKDIR /app
#6 DONE 0.0s

#7 [builder 3/4] COPY package*.json ./
#7 DONE 0.0s

#8 [stage-1 2/5] RUN addgroup -S app && adduser -S -G app app
#8 DONE 0.1s

#9 [builder 4/4] RUN npm ci --only=production
#9 ...

#10 [stage-1 3/5] WORKDIR /app
#10 DONE 0.0s

#9 [builder 4/4] RUN npm ci --only=production
#9 0.163 npm warn config only Use `--omit=dev` to omit dev dependencies from the install.
#9 0.810
#9 0.810 added 68 packages, and audited 69 packages in 664ms
#9 0.810
#9 0.810 18 packages are looking for funding
#9 0.810   run `npm fund` for details
#9 0.811
#9 0.811 found 0 vulnerabilities
#9 0.811 npm notice
#9 0.811 npm notice New major version of npm available! 10.8.2 -> 12.2.2
#9 0.811 npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.2
#9 0.811 npm notice To update run: npm install -g npm@12.2.2
#9 0.811 npm notice
#9 DONE 0.8s

#11 [stage-1 4/5] COPY --from=builder /app/node_modules ./node_modules
#11 DONE 0.0s

#12 [stage-1 5/5] COPY --chown=app:app . .
#12 DONE 0.0s

#13 exporting to image
#13 exporting layers 0.1s done
#13 exporting manifest sha256:6db21528def93972604b6fba5b5f237b6d5c223665c93a2be3578da126cb5f98 done
#13 exporting config sha256:c057491f4adc473f227edf9497f6b077c5a78cd576799bc84fe76db6572eaae2 done
#13 exporting attestation manifest sha256:aa268bb584519813892947b6068e8384badfd8a837f0831b25ec1bd6007719c7
#13 exporting attestation manifest sha256:aa268bb584519813892947b6068e8384badfd8a837f0831b25ec1bd6007719c7 done
#13 exporting manifest list sha256:64e6672d6279882da8da9a77e0294efc299e3e17f35d2d077f8c15e27f77bbb9 done
#13 naming to docker.io/library/node-app:v1 done
#13 unpacking to docker.io/library/node-app:v1 0.1s done
#13 DONE 0.2s
krzysztof@25940 node-multistage % docker run -d --name node-test -p 3000:3000 node-app:v1
c742f8158df79cb8803992f24c545c6815cd2e7846f4fd52016975cd010ca62d
krzysztof@25940 node-multistage % curl http://localhost:3000
Hello from Node.js v20.20.2!%                                                                                                               krzysztof@25940 node-multistage % mkdir -p ~/docker-lab02/cache-test && cd ~/docker-lab02/cache-test
```

---

##### Ćwiczenie 5.1 - Kolejność instrukcji

**Opis:** Dwa warianty Dockerfile i przebudowa po zmianie `app.py`. W wariancie złym `COPY . .` jest przed `pip install`, więc zmiana kodu unieważnia cache i pip instaluje Flask od nowa. W wariancie dobrym kroki `COPY requirements.txt` i `RUN pip install` mają status CACHED. Zamiast GNU `sed -i` użyto `sed -i ''`, bo sed w macOS (BSD) wymaga podania rozszerzenia kopii zapasowej.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/cache-test && cd ~/docker-lab02/cache-test
docker build --progress=plain -t cache-bad -f Dockerfile.bad .
docker build --progress=plain -t cache-good -f Dockerfile.good .
sed -i '' 's/Wersja 1/Wersja 2/' app.py
docker build --progress=plain -t cache-bad:v2 -f Dockerfile.bad .
docker build --progress=plain -t cache-good:v2 -f Dockerfile.good .
```

**Wynik działania:**

```text
krzysztof@25940 cache-test % docker build --progress=plain -t cache-bad -f Dockerfile.bad .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile.bad
#1 transferring dockerfile: 161B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [1/4] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#4 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 0.0s done
#4 DONE 0.0s

#5 [internal] load build context
#5 transferring context: 611B done
#5 DONE 0.0s

#6 [2/4] WORKDIR /app
#6 CACHED

#7 [3/4] COPY . .
#7 DONE 0.0s

#8 [4/4] RUN pip install --no-cache-dir -r requirements.txt
#8 1.180 Collecting flask==3.0.0 (from -r requirements.txt (line 1))
#8 1.377   Downloading flask-3.0.0-py3-none-any.whl.metadata (3.6 kB)
#8 1.483 Collecting Werkzeug>=3.0.0 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.530   Downloading werkzeug-3.1.9-py3-none-any.whl.metadata (4.1 kB)
#8 1.597 Collecting Jinja2>=3.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.647   Downloading jinja2-3.1.6-py3-none-any.whl.metadata (2.9 kB)
#8 1.704 Collecting itsdangerous>=2.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.752   Downloading itsdangerous-2.2.0-py3-none-any.whl.metadata (1.9 kB)
#8 1.827 Collecting click>=8.1.3 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.874   Downloading click-8.5.1-py3-none-any.whl.metadata (2.6 kB)
#8 1.929 Collecting blinker>=1.6.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.977   Downloading blinker-1.9.0-py3-none-any.whl.metadata (1.6 kB)
#8 2.129 Collecting MarkupSafe>=2.0 (from Jinja2>=3.1.2->flask==3.0.0->-r requirements.txt (line 1))
#8 2.174   Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl.metadata (2.7 kB)
#8 2.230 Downloading flask-3.0.0-py3-none-any.whl (99 kB)
#8 2.297    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 99.7/99.7 kB 1.5 MB/s eta 0:00:00
#8 2.348 Downloading blinker-1.9.0-py3-none-any.whl (8.5 kB)
#8 2.398 Downloading click-8.5.1-py3-none-any.whl (126 kB)
#8 2.422    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 126.2/126.2 kB 6.5 MB/s eta 0:00:00
#8 2.473 Downloading itsdangerous-2.2.0-py3-none-any.whl (16 kB)
#8 2.524 Downloading jinja2-3.1.6-py3-none-any.whl (134 kB)
#8 2.535    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 134.9/134.9 kB 21.5 MB/s eta 0:00:00
#8 2.586 Downloading werkzeug-3.1.9-py3-none-any.whl (228 kB)
#8 2.605    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 228.7/228.7 kB 14.7 MB/s eta 0:00:00
#8 2.654 Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl (24 kB)
#8 2.724 Installing collected packages: MarkupSafe, itsdangerous, click, blinker, Werkzeug, Jinja2, flask
#8 2.925 Successfully installed Jinja2-3.1.6 MarkupSafe-3.0.4 Werkzeug-3.1.9 blinker-1.9.0 click-8.5.1 flask-3.0.0 itsdangerous-2.2.0
#8 2.926 WARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv
#8 3.292
#8 3.292 [notice] A new release of pip is available: 24.0 -> 26.3
#8 3.292 [notice] To update, run: pip install --upgrade pip
#8 DONE 3.4s

#9 exporting to image
#9 exporting layers
#9 exporting layers 0.4s done
#9 exporting manifest sha256:9a76bdaace8690fc618560357f6ef6dad4cdad9da3229ca7ab84966e552eab92
#9 exporting manifest sha256:9a76bdaace8690fc618560357f6ef6dad4cdad9da3229ca7ab84966e552eab92 done
#9 exporting config sha256:e373b73038dfb5bbabd88d51ece348daa67985985ee755a9146ad635da77fb23 done
#9 exporting attestation manifest sha256:3d06e16e3cbdc874075fb9bb58a1a859dd8bdb86798be12a215d1243d5d339cf done
#9 exporting manifest list sha256:3d24414b9e489297ab149d0a2bbf27df2d30f8aadeb5d000d41c4a0fdaaaa0e0 done
#9 naming to docker.io/library/cache-bad:latest done
#9 unpacking to docker.io/library/cache-bad:latest 0.1s done
#9 DONE 0.6s
krzysztof@25940 cache-test % docker build --progress=plain -t cache-good -f Dockerfile.good .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile.good
#1 transferring dockerfile: 188B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 131B done
#4 DONE 0.0s

#5 [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 done
#5 DONE 0.0s

#6 [2/5] WORKDIR /app
#6 CACHED

#7 [3/5] COPY requirements.txt .
#7 DONE 0.0s

#8 [4/5] RUN pip install --no-cache-dir -r requirements.txt
#8 1.080 Collecting flask==3.0.0 (from -r requirements.txt (line 1))
#8 1.206   Downloading flask-3.0.0-py3-none-any.whl.metadata (3.6 kB)
#8 1.293 Collecting Werkzeug>=3.0.0 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.332   Downloading werkzeug-3.1.9-py3-none-any.whl.metadata (4.1 kB)
#8 1.396 Collecting Jinja2>=3.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.440   Downloading jinja2-3.1.6-py3-none-any.whl.metadata (2.9 kB)
#8 1.502 Collecting itsdangerous>=2.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.543   Downloading itsdangerous-2.2.0-py3-none-any.whl.metadata (1.9 kB)
#8 1.624 Collecting click>=8.1.3 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.666   Downloading click-8.5.1-py3-none-any.whl.metadata (2.6 kB)
#8 1.727 Collecting blinker>=1.6.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.768   Downloading blinker-1.9.0-py3-none-any.whl.metadata (1.6 kB)
#8 1.935 Collecting MarkupSafe>=2.0 (from Jinja2>=3.1.2->flask==3.0.0->-r requirements.txt (line 1))
#8 1.974   Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl.metadata (2.7 kB)
#8 2.015 Downloading flask-3.0.0-py3-none-any.whl (99 kB)
#8 2.065    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 99.7/99.7 kB 2.1 MB/s eta 0:00:00
#8 2.103 Downloading blinker-1.9.0-py3-none-any.whl (8.5 kB)
#8 2.141 Downloading click-8.5.1-py3-none-any.whl (126 kB)
#8 2.154    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 126.2/126.2 kB 11.3 MB/s eta 0:00:00
#8 2.194 Downloading itsdangerous-2.2.0-py3-none-any.whl (16 kB)
#8 2.235 Downloading jinja2-3.1.6-py3-none-any.whl (134 kB)
#8 2.242    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 134.9/134.9 kB 85.1 MB/s eta 0:00:00
#8 2.282 Downloading werkzeug-3.1.9-py3-none-any.whl (228 kB)
#8 2.294    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 228.7/228.7 kB 28.0 MB/s eta 0:00:00
#8 2.341 Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl (24 kB)
#8 2.405 Installing collected packages: MarkupSafe, itsdangerous, click, blinker, Werkzeug, Jinja2, flask
#8 2.602 Successfully installed Jinja2-3.1.6 MarkupSafe-3.0.4 Werkzeug-3.1.9 blinker-1.9.0 click-8.5.1 flask-3.0.0 itsdangerous-2.2.0
#8 2.602 WARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv
#8 2.812
#8 2.812 [notice] A new release of pip is available: 24.0 -> 26.3
#8 2.812 [notice] To update, run: pip install --upgrade pip
#8 DONE 2.9s

#9 [5/5] COPY . .
#9 DONE 0.0s

#10 exporting to image
#10 exporting layers
#10 exporting layers 0.4s done
#10 exporting manifest sha256:b98bde3f4cd32f67b13873ab718043a9b4317b23122a26be09958e5f8af49554
#10 exporting manifest sha256:b98bde3f4cd32f67b13873ab718043a9b4317b23122a26be09958e5f8af49554 done
#10 exporting config sha256:e5e4239a9197a35c3c133fb8f4137c567896dcb8f7bf347cfc8dcc670b0edc00 done
#10 exporting attestation manifest sha256:b921db146227bc6894fb144565b5d75b9ae4472f71334d4b1662c23f8e1fd2f8 done
#10 exporting manifest list sha256:91ebe400f8081c7f5f9de3bf4c160fadf6e82ba7efebcc5f8b7c7d44f54799e2 done
#10 naming to docker.io/library/cache-good:latest done
#10 unpacking to docker.io/library/cache-good:latest 0.1s done
#10 DONE 0.6s
krzysztof@25940 cache-test % sed -i '' 's/Wersja 1/Wersja 2/' app.py
krzysztof@25940 cache-test % docker build --progress=plain -t cache-bad:v2 -f Dockerfile.bad .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile.bad
#1 transferring dockerfile: 161B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [1/4] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#4 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 done
#4 DONE 0.0s

#5 [internal] load build context
#5 transferring context: 307B done
#5 DONE 0.0s

#6 [2/4] WORKDIR /app
#6 CACHED

#7 [3/4] COPY . .
#7 DONE 0.0s

#8 [4/4] RUN pip install --no-cache-dir -r requirements.txt
#8 1.146 Collecting flask==3.0.0 (from -r requirements.txt (line 1))
#8 1.248   Downloading flask-3.0.0-py3-none-any.whl.metadata (3.6 kB)
#8 1.333 Collecting Werkzeug>=3.0.0 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.362   Downloading werkzeug-3.1.9-py3-none-any.whl.metadata (4.1 kB)
#8 1.421 Collecting Jinja2>=3.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.454   Downloading jinja2-3.1.6-py3-none-any.whl.metadata (2.9 kB)
#8 1.511 Collecting itsdangerous>=2.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.544   Downloading itsdangerous-2.2.0-py3-none-any.whl.metadata (1.9 kB)
#8 1.622 Collecting click>=8.1.3 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.657   Downloading click-8.5.1-py3-none-any.whl.metadata (2.6 kB)
#8 1.717 Collecting blinker>=1.6.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.749   Downloading blinker-1.9.0-py3-none-any.whl.metadata (1.6 kB)
#8 1.915 Collecting MarkupSafe>=2.0 (from Jinja2>=3.1.2->flask==3.0.0->-r requirements.txt (line 1))
#8 1.944   Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl.metadata (2.7 kB)
#8 1.980 Downloading flask-3.0.0-py3-none-any.whl (99 kB)
#8 2.023    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 99.7/99.7 kB 2.3 MB/s eta 0:00:00
#8 2.055 Downloading blinker-1.9.0-py3-none-any.whl (8.5 kB)
#8 2.090 Downloading click-8.5.1-py3-none-any.whl (126 kB)
#8 2.100    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 126.2/126.2 kB 21.4 MB/s eta 0:00:00
#8 2.145 Downloading itsdangerous-2.2.0-py3-none-any.whl (16 kB)
#8 2.181 Downloading jinja2-3.1.6-py3-none-any.whl (134 kB)
#8 2.187    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 134.9/134.9 kB 112.5 MB/s eta 0:00:00
#8 2.224 Downloading werkzeug-3.1.9-py3-none-any.whl (228 kB)
#8 2.236    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 228.7/228.7 kB 52.8 MB/s eta 0:00:00
#8 2.270 Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl (24 kB)
#8 2.338 Installing collected packages: MarkupSafe, itsdangerous, click, blinker, Werkzeug, Jinja2, flask
#8 2.533 Successfully installed Jinja2-3.1.6 MarkupSafe-3.0.4 Werkzeug-3.1.9 blinker-1.9.0 click-8.5.1 flask-3.0.0 itsdangerous-2.2.0
#8 2.533 WARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv
#8 2.747
#8 2.747 [notice] A new release of pip is available: 24.0 -> 26.3
#8 2.747 [notice] To update, run: pip install --upgrade pip
#8 DONE 2.8s

#9 exporting to image
#9 exporting layers
#9 exporting layers 0.4s done
#9 exporting manifest sha256:6e4d258ea24053083f95c660859c6b71e36a1a13f60fcd24316883fcf5c75093 done
#9 exporting config sha256:34b75fef3af3374a839a6077c4b0eccad3b69d33acbdc8e43b3be09da46d79d4 done
#9 exporting attestation manifest sha256:da5891870a18dfc6fd010cef3d3586676aa43b2c8cc54eb5d4120e3a323d68db done
#9 exporting manifest list sha256:0b8864a7bf910b05edc5d5159179031e283fbc9461e0531aedddc5d5ca9d328b done
#9 naming to docker.io/library/cache-bad:v2 done
#9 unpacking to docker.io/library/cache-bad:v2 0.1s done
#9 DONE 0.6s
krzysztof@25940 cache-test % docker build --progress=plain -t cache-good:v2 -f Dockerfile.good .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile.good
#1 transferring dockerfile: 188B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 131B done
#4 DONE 0.0s

#5 [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 0.0s done
#5 DONE 0.0s

#6 [2/5] WORKDIR /app
#6 CACHED

#7 [3/5] COPY requirements.txt .
#7 CACHED

#8 [4/5] RUN pip install --no-cache-dir -r requirements.txt
#8 CACHED

#9 [5/5] COPY . .
#9 DONE 0.0s

#10 exporting to image
#10 exporting layers 0.0s done
#10 exporting manifest sha256:bbb21705fa97563f6d8ab2a93a633187af16c716b415bb0218ec956877126e9d done
#10 exporting config sha256:22683b9f0d867185e166f2c0f9c4c43d76eb7792e9df1438f136751dbe0d0660
#10 exporting config sha256:22683b9f0d867185e166f2c0f9c4c43d76eb7792e9df1438f136751dbe0d0660 done
#10 exporting attestation manifest sha256:1e2cc2581842f73c37d86f93d7993ce8dc8c3ab1dfd571ea6a72420b2c938421 done
#10 exporting manifest list sha256:25380e6bfdf1b01ec7726f0ea39c549834997e378fadb186620e660adb43d1f0 done
#10 naming to docker.io/library/cache-good:v2 done
#10 unpacking to docker.io/library/cache-good:v2 done
#10 DONE 0.1s
```

**Screenshot:**

![Porównanie użycia cache (CACHED vs brak)](images/screenshot-07.png)

---

##### Ćwiczenie 6.1 - Healthcheck

**Opis:** Obraz z HEALTHCHECK. Port 5001 był zajęty przez `flask-test` z ćwiczenia 1.3, więc przed uruchomieniem `health-app` zatrzymano ten kontener. Pierwsze `docker ps` pokazuje `(health: starting)`, a po kilku sekundach `docker inspect` zwraca `healthy`. Drugie `docker ps` pokazuje status `(healthy)`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/health-test && cd ~/docker-lab02/health-test
docker build --progress=plain -t health-test .
docker stop flask-test
docker run -d --name health-app -p 5001:5000 health-test
docker ps
docker inspect --format='{{.State.Health.Status}}' health-app
docker ps
```

**Wynik działania:**

```text
krzysztof@25940 cache-test % mkdir -p ~/docker-lab02/health-test && cd ~/docker-lab02/health-test
krzysztof@25940 health-test % docker build --progress=plain -t health-test .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 351B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 269B done
#4 DONE 0.0s

#5 [1/4] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 0.0s done
#5 DONE 0.0s

#6 [2/4] WORKDIR /app
#6 CACHED

#7 [3/4] RUN pip install --no-cache-dir flask==3.0.0
#7 1.064 Collecting flask==3.0.0
#7 1.185   Downloading flask-3.0.0-py3-none-any.whl.metadata (3.6 kB)
#7 1.263 Collecting Werkzeug>=3.0.0 (from flask==3.0.0)
#7 1.299   Downloading werkzeug-3.1.9-py3-none-any.whl.metadata (4.1 kB)
#7 1.352 Collecting Jinja2>=3.1.2 (from flask==3.0.0)
#7 1.390   Downloading jinja2-3.1.6-py3-none-any.whl.metadata (2.9 kB)
#7 1.437 Collecting itsdangerous>=2.1.2 (from flask==3.0.0)
#7 1.476   Downloading itsdangerous-2.2.0-py3-none-any.whl.metadata (1.9 kB)
#7 1.544 Collecting click>=8.1.3 (from flask==3.0.0)
#7 1.581   Downloading click-8.5.1-py3-none-any.whl.metadata (2.6 kB)
#7 1.628 Collecting blinker>=1.6.2 (from flask==3.0.0)
#7 1.665   Downloading blinker-1.9.0-py3-none-any.whl.metadata (1.6 kB)
#7 1.816 Collecting MarkupSafe>=2.0 (from Jinja2>=3.1.2->flask==3.0.0)
#7 1.852   Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl.metadata (2.7 kB)
#7 1.896 Downloading flask-3.0.0-py3-none-any.whl (99 kB)
#7 1.946    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 99.7/99.7 kB 1.9 MB/s eta 0:00:00
#7 1.989 Downloading blinker-1.9.0-py3-none-any.whl (8.5 kB)
#7 2.048 Downloading click-8.5.1-py3-none-any.whl (126 kB)
#7 2.062    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 126.2/126.2 kB 11.4 MB/s eta 0:00:00
#7 2.102 Downloading itsdangerous-2.2.0-py3-none-any.whl (16 kB)
#7 2.138 Downloading jinja2-3.1.6-py3-none-any.whl (134 kB)
#7 2.149    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 134.9/134.9 kB 20.6 MB/s eta 0:00:00
#7 2.187 Downloading werkzeug-3.1.9-py3-none-any.whl (228 kB)
#7 2.203    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 228.7/228.7 kB 20.3 MB/s eta 0:00:00
#7 2.243 Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl (24 kB)
#7 2.312 Installing collected packages: MarkupSafe, itsdangerous, click, blinker, Werkzeug, Jinja2, flask
#7 2.529 Successfully installed Jinja2-3.1.6 MarkupSafe-3.0.4 Werkzeug-3.1.9 blinker-1.9.0 click-8.5.1 flask-3.0.0 itsdangerous-2.2.0
#7 2.529 WARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv
#7 2.700
#7 2.700 [notice] A new release of pip is available: 24.0 -> 26.3
#7 2.700 [notice] To update, run: pip install --upgrade pip
#7 DONE 2.8s

#8 [4/4] COPY app.py .
#8 DONE 0.0s

#9 exporting to image
#9 exporting layers
#9 exporting layers 0.4s done
#9 exporting manifest sha256:cea187506f3b1fc7fb9fad6b9e0c5837b04de6af5aee5ad5b8bfd30e84be8173 done
#9 exporting config sha256:a1221c18b0e88ca56143c606aed2beb5d56cbd14ca7e90cf055b2ead839625af done
#9 exporting attestation manifest sha256:c78e5ca06ed0034a67bc6f6e1c114c7db9c7059492d4e9a03567bb001f1f6c17 done
#9 exporting manifest list sha256:fe3db2f007024a5e14bab83526a4c5d5fc14f734b2d7a519441699e6be46b52a done
#9 naming to docker.io/library/health-test:latest done
#9 unpacking to docker.io/library/health-test:latest 0.1s done
#9 DONE 0.6s
krzysztof@25940 health-test % docker stop flask-test
flask-test
krzysztof@25940 health-test % docker run -d --name health-app -p 5001:5000 health-test
86bf2a3239771ca577aa0b1223dfb07ae64779c0eb5e21bb97020a55fef6f58c
krzysztof@25940 health-test % docker ps
CONTAINER ID   IMAGE                COMMAND                  CREATED              STATUS                           PORTS                                         NAMES
86bf2a323977   health-test          "python app.py"          1 second ago         Up 1 second (health: starting)   0.0.0.0:5001->5000/tcp, [::]:5001->5000/tcp   health-app
c742f8158df7   node-app:v1          "docker-entrypoint.s…"   About a minute ago   Up About a minute                0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp   node-test
cf673b8b965c   postgres:16-alpine   "docker-entrypoint.s…"   23 minutes ago       Up 23 minutes                    5432/tcp                                      pg
fcc72409c8ac   httpd:alpine         "httpd-foreground"       24 minutes ago       Up 24 minutes                    0.0.0.0:8888->80/tcp, [::]:8888->80/tcp       apache
krzysztof@25940 health-test % docker inspect --format='{{.State.Health.Status}}' health-app
healthy
krzysztof@25940 health-test % docker ps
CONTAINER ID   IMAGE                COMMAND                  CREATED              STATUS                   PORTS                                         NAMES
86bf2a323977   health-test          "python app.py"          7 seconds ago        Up 7 seconds (healthy)   0.0.0.0:5001->5000/tcp, [::]:5001->5000/tcp   health-app
c742f8158df7   node-app:v1          "docker-entrypoint.s…"   About a minute ago   Up About a minute        0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp   node-test
cf673b8b965c   postgres:16-alpine   "docker-entrypoint.s…"   23 minutes ago       Up 23 minutes            5432/tcp                                      pg
fcc72409c8ac   httpd:alpine         "httpd-foreground"       24 minutes ago       Up 24 minutes            0.0.0.0:8888->80/tcp, [::]:8888->80/tcp       apache
```

**Screenshot:**

![Kontener ze statusem healthy](images/screenshot-08.png)

---

##### Ćwiczenie 7.1 - Tagowanie i push

**Opis:** Logowanie do Docker Hub (`docker login`, logowanie przez przeglądarkę z jednorazowym kodem urządzenia; tego fragmentu sesji nie zamieszczono, bo zawiera kod), zbudowanie obrazu, nadanie tagów `krzysztofstasiak/flask-app:v1` i `:latest`, wysłanie do publicznego repozytorium, usunięcie lokalnych tagów, pobranie i uruchomienie obrazu z Docker Hub. Przed wysłaniem sprawdzono, że w repozytorium nie ma tych tagów (`no such manifest`). Katalog `hello-python` zawierał wtedy wersję Flask z ćwiczenia 1.3, więc wszystkie warstwy budowania pochodziły z cache. Oba tagi mają ten sam digest `sha256:aa4769d53b8d22490285a314be58975b09d213b4f1c9728d8a4b9f0687fe3d71`, a `docker pull` zwrócił identyczny digest. Na stronie tagów Docker Hub widać digest platformy linux/arm64 (`2d349d089fb0...`); `docker push` i `docker pull` podają digest indeksu (manifest list) `sha256:aa4769d53b8d...`. `docker rmi` usunął tylko tagi z nazwą użytkownika (obraz nadal miał tag `flask-app:v1`), dlatego pull nie musiał pobierać warstw. Kontener `docker run --rm` uruchamia serwer Flask na pierwszym planie, przerwano go Ctrl+C. Port nie był publikowany. Repozytorium: [hub.docker.com/r/krzysztofstasiak/flask-app](https://hub.docker.com/r/krzysztofstasiak/flask-app).

**Użyte polecenia:**

```bash
docker login
docker build --progress=plain -t flask-app:v1 ~/docker-lab02/hello-python/
docker tag flask-app:v1 krzysztofstasiak/flask-app:v1
docker tag flask-app:v1 krzysztofstasiak/flask-app:latest
docker push krzysztofstasiak/flask-app:v1
docker push krzysztofstasiak/flask-app:latest
docker rmi krzysztofstasiak/flask-app:v1 krzysztofstasiak/flask-app:latest
docker pull krzysztofstasiak/flask-app:v1
docker run --rm krzysztofstasiak/flask-app:v1
```

**Wynik działania (od `docker build`):**

```text
krzysztof@25940 flask-optimized % docker build --progress=plain -t flask-app:v1 ~/docker-lab02/hello-python/
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 195B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 93B done
#4 DONE 0.0s

#5 [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 done
#5 DONE 0.0s

#6 [3/5] COPY requirements.txt .
#6 CACHED

#7 [2/5] WORKDIR /app
#7 CACHED

#8 [4/5] RUN pip install --no-cache-dir -r requirements.txt
#8 CACHED

#9 [5/5] COPY . .
#9 CACHED

#10 exporting to image
#10 exporting layers done
#10 exporting manifest sha256:2d349d089fb0371c6a541da013d2275d8592b7b55ea250c051680d85f655a3d4 done
#10 exporting config sha256:4912b9257116b93b4672f3881e8b88d7a783f095d52a8ad5702596f7374c2eb2 done
#10 exporting attestation manifest sha256:c4e0fd8558b655259e63006db0d6e0eab972e927cc1b9cbff4bfc4f85a7b169f done
#10 exporting manifest list sha256:aa4769d53b8d22490285a314be58975b09d213b4f1c9728d8a4b9f0687fe3d71 done
#10 naming to docker.io/library/flask-app:v1 done
#10 unpacking to docker.io/library/flask-app:v1 done
#10 DONE 0.0s
krzysztof@25940 flask-optimized % docker tag flask-app:v1 krzysztofstasiak/flask-app:v1
krzysztof@25940 flask-optimized % docker tag flask-app:v1 krzysztofstasiak/flask-app:latest
krzysztof@25940 flask-optimized % docker push krzysztofstasiak/flask-app:v1
The push refers to repository [docker.io/krzysztofstasiak/flask-app]
657dd0432839: Mounted from library/python
e8ca77f52ccd: Mounted from library/python
8dc5948e846a: Pushed
acd43e9bebc3: Mounted from library/python
fcbeeb45cd1c: Mounted from library/python
2a1dbbbbc180: Pushed
8287b6fde7b7: Pushed
868c1483244c: Pushed
97be6eaf6e84: Pushed
v1: digest: sha256:aa4769d53b8d22490285a314be58975b09d213b4f1c9728d8a4b9f0687fe3d71 size: 856
krzysztof@25940 flask-optimized % docker push krzysztofstasiak/flask-app:latest
The push refers to repository [docker.io/krzysztofstasiak/flask-app]
97be6eaf6e84: Layer already exists
e8ca77f52ccd: Layer already exists
acd43e9bebc3: Layer already exists
657dd0432839: Layer already exists
2a1dbbbbc180: Layer already exists
868c1483244c: Already exists
fcbeeb45cd1c: Layer already exists
8287b6fde7b7: Layer already exists
8dc5948e846a: Layer already exists
latest: digest: sha256:aa4769d53b8d22490285a314be58975b09d213b4f1c9728d8a4b9f0687fe3d71 size: 856
krzysztof@25940 flask-optimized % docker rmi krzysztofstasiak/flask-app:v1 krzysztofstasiak/flask-app:latest
Untagged: krzysztofstasiak/flask-app:v1
Untagged: krzysztofstasiak/flask-app:latest
krzysztof@25940 flask-optimized % docker pull krzysztofstasiak/flask-app:v1
v1: Pulling from krzysztofstasiak/flask-app
Digest: sha256:aa4769d53b8d22490285a314be58975b09d213b4f1c9728d8a4b9f0687fe3d71
Status: Downloaded newer image for krzysztofstasiak/flask-app:v1
docker.io/krzysztofstasiak/flask-app:v1
krzysztof@25940 flask-optimized % docker run --rm krzysztofstasiak/flask-app:v1
 * Serving Flask app 'app'
 * Debug mode: off
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on all addresses (0.0.0.0)
 * Running on http://127.0.0.1:5000
 * Running on http://172.17.0.9:5000
Press CTRL+C to quit
^C%                                                                                                                                         krzysztof@25940 flask-optimized %
```

**Screenshot:**

![Obraz krzysztofstasiak/flask-app na Docker Hub](images/screenshot-09.png)

![Push, pull i uruchomienie obrazu z Docker Hub](images/screenshot-09-terminal.png)

---

#### Zadania do samodzielnego wykonania

##### Zadanie 1 - Dockerfile dla Django

**Opis:** Skopiowano do katalogu roboczego przykładową aplikację Django (meteo) udostępnioną w ramach kursu i napisano własny Dockerfile oraz `.dockerignore` (sekcja 4). Dockerfile instaluje zależności przed skopiowaniem kodu (lepsze wykorzystanie cache), kopiuje tylko kod aplikacji i przy starcie wykonuje migracje oraz uruchamia serwer na porcie 8000. Ostrzeżenie `staticfiles.W004` wynika z ustawień przykładu (brak katalogu `static`) i nie wpływa na działanie strony.

**Użyte polecenia:**

```bash
cp -R ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/04-django ~/docker-lab02/django-app && cd ~/docker-lab02/django-app
docker build --progress=plain -t django-app:v1 .
docker run -d --name django-app -p 8000:8000 django-app:v1
docker logs django-app
curl -s http://localhost:8000 | head -20
```

**Wynik działania:**

```text
krzysztof@25940 health-test % cp -R ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/04-django ~/docker-lab02/django-app && cd ~/docker-lab02/django-app
krzysztof@25940 django-app % docker build --progress=plain -t django-app:v1 .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 391B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.12-slim
#2 DONE 1.4s

#3 [internal] load .dockerignore
#3 transferring context: 108B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 12.04kB done
#4 DONE 0.0s

#5 [1/7] FROM docker.io/library/python:3.12-slim@sha256:5e2bdb1b0d542d5039cffb8181c65930093949194a65c365dfb1b0fe13a4fa5b
#5 resolve docker.io/library/python:3.12-slim@sha256:5e2bdb1b0d542d5039cffb8181c65930093949194a65c365dfb1b0fe13a4fa5b 0.0s done
#5 sha256:70b4f81c82dc6ea2a5fc08c59c75940cc3f45dad8e2038b7773cd1b6ac24c7a0 0B / 249B 0.2s
#5 sha256:70b4f81c82dc6ea2a5fc08c59c75940cc3f45dad8e2038b7773cd1b6ac24c7a0 249B / 249B 0.2s done
#5 sha256:0ba3a3e89cd986f09d548ebfd13261fd4ad86bb310bb69923010538e0c5ce222 0B / 12.06MB 0.3s
#5 sha256:0373269344dc260a94623aecbafee3cf336984ad3bbe8a49ac047d85aa69be9b 0B / 1.27MB 0.2s
#5 sha256:0ba3a3e89cd986f09d548ebfd13261fd4ad86bb310bb69923010538e0c5ce222 4.19MB / 12.06MB 0.5s
#5 sha256:0ba3a3e89cd986f09d548ebfd13261fd4ad86bb310bb69923010538e0c5ce222 8.39MB / 12.06MB 0.6s
#5 sha256:0373269344dc260a94623aecbafee3cf336984ad3bbe8a49ac047d85aa69be9b 1.27MB / 1.27MB 0.5s done
#5 extracting sha256:0373269344dc260a94623aecbafee3cf336984ad3bbe8a49ac047d85aa69be9b 0.1s done
#5 sha256:0ba3a3e89cd986f09d548ebfd13261fd4ad86bb310bb69923010538e0c5ce222 12.06MB / 12.06MB 0.7s done
#5 extracting sha256:0ba3a3e89cd986f09d548ebfd13261fd4ad86bb310bb69923010538e0c5ce222
#5 extracting sha256:0ba3a3e89cd986f09d548ebfd13261fd4ad86bb310bb69923010538e0c5ce222 0.2s done
#5 DONE 0.9s

#5 [1/7] FROM docker.io/library/python:3.12-slim@sha256:5e2bdb1b0d542d5039cffb8181c65930093949194a65c365dfb1b0fe13a4fa5b
#5 extracting sha256:70b4f81c82dc6ea2a5fc08c59c75940cc3f45dad8e2038b7773cd1b6ac24c7a0 done
#5 DONE 0.9s

#6 [2/7] WORKDIR /app
#6 DONE 0.0s

#7 [3/7] COPY requirements.txt .
#7 DONE 0.0s

#8 [4/7] RUN pip install --no-cache-dir -r requirements.txt
#8 1.056 Collecting Django<6.0,>=5.0 (from -r requirements.txt (line 1))
#8 1.195   Downloading django-5.2.19-py3-none-any.whl.metadata (4.1 kB)
#8 1.258 Collecting httpx<1.0,>=0.27 (from -r requirements.txt (line 2))
#8 1.290   Downloading httpx-0.28.1-py3-none-any.whl.metadata (7.1 kB)
#8 1.377 Collecting pytz>=2024.1 (from -r requirements.txt (line 3))
#8 1.407   Downloading pytz-2026.6-py2.py3-none-any.whl.metadata (22 kB)
#8 1.474 Collecting asgiref>=3.8.1 (from Django<6.0,>=5.0->-r requirements.txt (line 1))
#8 1.504   Downloading asgiref-3.13.0-py3-none-any.whl.metadata (12 kB)
#8 1.564 Collecting sqlparse>=0.3.1 (from Django<6.0,>=5.0->-r requirements.txt (line 1))
#8 1.598   Downloading sqlparse-0.6.1-py3-none-any.whl.metadata (6.9 kB)
#8 1.668 Collecting anyio (from httpx<1.0,>=0.27->-r requirements.txt (line 2))
#8 1.703   Downloading anyio-4.16.0-py3-none-any.whl.metadata (4.7 kB)
#8 1.764 Collecting certifi (from httpx<1.0,>=0.27->-r requirements.txt (line 2))
#8 1.795   Downloading certifi-2026.10.23-py3-none-any.whl.metadata (2.5 kB)
#8 1.858 Collecting httpcore==1.* (from httpx<1.0,>=0.27->-r requirements.txt (line 2))
#8 1.890   Downloading httpcore-1.0.9-py3-none-any.whl.metadata (21 kB)
#8 1.957 Collecting idna (from httpx<1.0,>=0.27->-r requirements.txt (line 2))
#8 1.991   Downloading idna-3.20-py3-none-any.whl.metadata (7.2 kB)
#8 2.046 Collecting h11>=0.16 (from httpcore==1.*->httpx<1.0,>=0.27->-r requirements.txt (line 2))
#8 2.080   Downloading h11-0.16.0-py3-none-any.whl.metadata (8.3 kB)
#8 2.153 Collecting typing_extensions>=4.16.0 (from anyio->httpx<1.0,>=0.27->-r requirements.txt (line 2))
#8 2.206   Downloading typing_extensions-4.16.0-py3-none-any.whl.metadata (3.3 kB)
#8 2.251 Downloading django-5.2.19-py3-none-any.whl (8.3 MB)
#8 2.594    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 8.3/8.3 MB 29.2 MB/s eta 0:00:00
#8 2.627 Downloading httpx-0.28.1-py3-none-any.whl (73 kB)
#8 2.661 Downloading httpcore-1.0.9-py3-none-any.whl (78 kB)
#8 2.695 Downloading pytz-2026.6-py2.py3-none-any.whl (506 kB)
#8 2.745 Downloading asgiref-3.13.0-py3-none-any.whl (27 kB)
#8 2.779 Downloading sqlparse-0.6.1-py3-none-any.whl (51 kB)
#8 2.812 Downloading anyio-4.16.0-py3-none-any.whl (134 kB)
#8 2.850 Downloading idna-3.20-py3-none-any.whl (69 kB)
#8 2.886 Downloading certifi-2026.10.23-py3-none-any.whl (135 kB)
#8 2.921 Downloading h11-0.16.0-py3-none-any.whl (37 kB)
#8 2.954 Downloading typing_extensions-4.16.0-py3-none-any.whl (45 kB)
#8 3.025 Installing collected packages: pytz, typing_extensions, sqlparse, idna, h11, certifi, asgiref, httpcore, Django, anyio, httpx
#8 4.228 Successfully installed Django-5.2.19 anyio-4.16.0 asgiref-3.13.0 certifi-2026.10.23 h11-0.16.0 httpcore-1.0.9 httpx-0.28.1 idna-3.20 pytz-2026.6 sqlparse-0.6.1 typing_extensions-4.16.0
#8 4.229 WARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager, possibly rendering your system unusable. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv. Use the --root-user-action option if you know what you are doing and want to suppress this warning.
#8 4.458
#8 4.458 [notice] A new release of pip is available: 25.0.1 -> 26.3
#8 4.458 [notice] To update, run: pip install --upgrade pip
#8 DONE 4.6s

#9 [5/7] COPY manage.py .
#9 DONE 0.0s

#10 [6/7] COPY meteo/ ./meteo/
#10 DONE 0.0s

#11 [7/7] COPY weatherproj/ ./weatherproj/
#11 DONE 0.0s

#12 exporting to image
#12 exporting layers
#12 exporting layers 1.0s done
#12 exporting manifest sha256:38c7dc703e7652e554bc29cd02f9e04e9d9f0c8f796a4cea2945a15bab5874d9
#12 exporting manifest sha256:38c7dc703e7652e554bc29cd02f9e04e9d9f0c8f796a4cea2945a15bab5874d9 done
#12 exporting config sha256:8f95e088bb89ee6da2d0421231fbcb233282f8acc5752f29e63bb2f20465aa14 done
#12 exporting attestation manifest sha256:c7a3169bddf5f568a8db001ec386d0a34a5bb85f2200e36c83d270f6e5d18091 done
#12 exporting manifest list sha256:d4d1d8b59ab2faa2148f34a37307e25f83118ede95d31ac6f04c0671cc7bdbe7 done
#12 naming to docker.io/library/django-app:v1 done
#12 unpacking to docker.io/library/django-app:v1
#12 unpacking to docker.io/library/django-app:v1 0.6s done
#12 DONE 1.6s
krzysztof@25940 django-app % docker run -d --name django-app -p 8000:8000 django-app:v1
609f3470629f499dbd6d4647c285d9d8edfd154bcf46478038ef432b3215ee31
krzysztof@25940 django-app % docker logs django-app
System check identified some issues:

WARNINGS:
?: (staticfiles.W004) The directory '/app/static' in the STATICFILES_DIRS setting does not exist.
Operations to perform:
  Apply all migrations: admin, auth, contenttypes, sessions
Running migrations:
  Applying contenttypes.0001_initial... OK
  Applying auth.0001_initial... OK
  Applying admin.0001_initial... OK
  Applying admin.0002_logentry_remove_auto_add... OK
  Applying admin.0003_logentry_add_action_flag_choices... OK
  Applying contenttypes.0002_remove_content_type_name... OK
  Applying auth.0002_alter_permission_name_max_length... OK
  Applying auth.0003_alter_user_email_max_length... OK
  Applying auth.0004_alter_user_username_opts... OK
  Applying auth.0005_alter_user_last_login_null... OK
  Applying auth.0006_require_contenttypes_0002... OK
  Applying auth.0007_alter_validators_add_error_messages... OK
  Applying auth.0008_alter_user_username_max_length... OK
  Applying auth.0009_alter_user_last_name_max_length... OK
  Applying auth.0010_alter_group_name_max_length... OK
  Applying auth.0011_update_proxy_permissions... OK
  Applying auth.0012_alter_user_first_name_max_length... OK
  Applying sessions.0001_initial... OK
Performing system checks...

System check identified some issues:

WARNINGS:
?: (staticfiles.W004) The directory '/app/static' in the STATICFILES_DIRS setting does not exist.

System check identified 1 issue (0 silenced).
November 08, 2026 - 21:20:21
Django version 5.2.19, using settings 'weatherproj.settings'
Starting development server at http://0.0.0.0:8000/
Quit the server with CONTROL-C.

WARNING: This is a development server. Do not use it in a production setting. Use a production WSGI or ASGI server instead.
For more information on production servers see: https://docs.djangoproject.com/en/5.2/howto/deployment/
krzysztof@25940 django-app % curl -s http://localhost:8000 | head -20
<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Open‑Meteo – Zapytania</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; margin: 2rem; }
    .container { max-width: 960px; margin: 0 auto; }
    .card { border: 1px solid #ddd; padding: 1rem; margin: 1rem 0; border-radius: 8px; }
    .error { color: #a00; }
    label { display:block; margin-top: .5rem; font-weight: 600; }
    input[type="text"], input[type="number"] { width: 100%; padding: .5rem; margin-top: .25rem; }
    button { margin-top: .75rem; padding: .5rem 1rem; }
    small { color: #555; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #eee; padding: .5rem; text-align: left; }
  </style>
</head>
<body>
```

**Screenshot:**

![Aplikacja Django w przeglądarce (localhost:8000)](images/zadanie-1.png)

---

##### Zadanie 2 - Multi-stage dla Pythona

**Opis:** Aplikacja Flask z ćwiczenia 1.3 w Dockerfile dwuetapowym: etap `builder` instaluje zależności do katalogu `/install`, a etap końcowy kopiuje tylko zainstalowane pakiety i `app.py`. Obraz ma 225MB, czyli o 17MB mniej niż `flask-app:v1` (242MB). Obraz końcowy nie zawiera warstwy, w której wykonywano `pip install`, a jedynie skopiowany katalog z gotowymi pakietami.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/python-multistage && cd ~/docker-lab02/python-multistage
docker build --progress=plain -t python-multistage:v1 .
docker run -d --name python-multistage -p 5002:5000 python-multistage:v1
curl http://localhost:5002/health
docker run --rm python-multistage:v1 pip list
docker images python-multistage
```

**Wynik działania:**

```text
krzysztof@25940 django-app % mkdir -p ~/docker-lab02/python-multistage && cd ~/docker-lab02/python-multistage
krzysztof@25940 python-multistage % docker build --progress=plain -t python-multistage:v1 .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 371B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 465B done
#4 DONE 0.0s

#5 [builder 1/4] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
#5 resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535 done
#5 DONE 0.0s

#6 [builder 3/4] COPY requirements.txt .
#6 CACHED

#7 [builder 2/4] WORKDIR /app
#7 CACHED

#8 [builder 4/4] RUN pip install --no-cache-dir --prefix=/install -r requirements.txt
#8 1.149 Collecting flask==3.0.0 (from -r requirements.txt (line 1))
#8 1.301   Downloading flask-3.0.0-py3-none-any.whl.metadata (3.6 kB)
#8 1.397 Collecting requests==2.31.0 (from -r requirements.txt (line 2))
#8 1.448   Downloading requests-2.31.0-py3-none-any.whl.metadata (4.6 kB)
#8 1.538 Collecting Werkzeug>=3.0.0 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.587   Downloading werkzeug-3.1.9-py3-none-any.whl.metadata (4.1 kB)
#8 1.648 Collecting Jinja2>=3.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.696   Downloading jinja2-3.1.6-py3-none-any.whl.metadata (2.9 kB)
#8 1.757 Collecting itsdangerous>=2.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.807   Downloading itsdangerous-2.2.0-py3-none-any.whl.metadata (1.9 kB)
#8 1.884 Collecting click>=8.1.3 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.930   Downloading click-8.5.1-py3-none-any.whl.metadata (2.6 kB)
#8 1.992 Collecting blinker>=1.6.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 2.042   Downloading blinker-1.9.0-py3-none-any.whl.metadata (1.6 kB)
#8 2.291 Collecting charset-normalizer<4,>=2 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.337   Downloading charset_normalizer-3.5.2-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl.metadata (46 kB)
#8 2.385      ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 46.4/46.4 kB 953.4 kB/s eta 0:00:00
#8 2.436 Collecting idna<4,>=2.5 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.485   Downloading idna-3.20-py3-none-any.whl.metadata (7.2 kB)
#8 2.565 Collecting urllib3<3,>=1.21.1 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.614   Downloading urllib3-2.8.0-py3-none-any.whl.metadata (7.4 kB)
#8 2.678 Collecting certifi>=2017.4.17 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.725   Downloading certifi-2026.10.23-py3-none-any.whl.metadata (2.5 kB)
#8 2.835 Collecting MarkupSafe>=2.0 (from Jinja2>=3.1.2->flask==3.0.0->-r requirements.txt (line 1))
#8 2.881   Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl.metadata (2.7 kB)
#8 2.941 Downloading flask-3.0.0-py3-none-any.whl (99 kB)
#8 2.988    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 99.7/99.7 kB 2.0 MB/s eta 0:00:00
#8 3.038 Downloading requests-2.31.0-py3-none-any.whl (62 kB)
#8 3.045    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 62.6/62.6 kB 24.6 MB/s eta 0:00:00
#8 3.095 Downloading blinker-1.9.0-py3-none-any.whl (8.5 kB)
#8 3.147 Downloading certifi-2026.10.23-py3-none-any.whl (135 kB)
#8 3.163    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 135.1/135.1 kB 12.5 MB/s eta 0:00:00
#8 3.215 Downloading charset_normalizer-3.5.2-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl (259 kB)
#8 3.235    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 259.3/259.3 kB 16.1 MB/s eta 0:00:00
#8 3.285 Downloading click-8.5.1-py3-none-any.whl (126 kB)
#8 3.291    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 126.2/126.2 kB 35.5 MB/s eta 0:00:00
#8 3.341 Downloading idna-3.20-py3-none-any.whl (69 kB)
#8 3.343    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 69.6/69.6 kB 343.0 MB/s eta 0:00:00
#8 3.389 Downloading itsdangerous-2.2.0-py3-none-any.whl (16 kB)
#8 3.436 Downloading jinja2-3.1.6-py3-none-any.whl (134 kB)
#8 3.444    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 134.9/134.9 kB 29.9 MB/s eta 0:00:00
#8 3.494 Downloading urllib3-2.8.0-py3-none-any.whl (135 kB)
#8 3.499    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 135.7/135.7 kB 127.6 MB/s eta 0:00:00
#8 3.549 Downloading werkzeug-3.1.9-py3-none-any.whl (228 kB)
#8 3.561    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 228.7/228.7 kB 28.3 MB/s eta 0:00:00
#8 3.613 Downloading markupsafe-3.0.4-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl (24 kB)
#8 3.709 Installing collected packages: urllib3, MarkupSafe, itsdangerous, idna, click, charset-normalizer, certifi, blinker, Werkzeug, requests, Jinja2, flask
#8 4.009 Successfully installed Jinja2-3.1.6 MarkupSafe-3.0.4 Werkzeug-3.1.9 blinker-1.9.0 certifi-2026.10.23 charset-normalizer-3.5.2 click-8.5.1 flask-3.0.0 idna-3.20 itsdangerous-2.2.0 requests-2.31.0 urllib3-2.8.0
#8 4.009 WARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv
#8 4.245
#8 4.245 [notice] A new release of pip is available: 24.0 -> 26.3
#8 4.245 [notice] To update, run: pip install --upgrade pip
#8 DONE 4.4s

#9 [stage-1 3/4] COPY --from=builder /install /usr/local
#9 DONE 0.0s

#10 [stage-1 4/4] COPY app.py .
#10 DONE 0.0s

#11 exporting to image
#11 exporting layers
#11 exporting layers 0.3s done
#11 exporting manifest sha256:3bba0f150423414accbd4bc01ee03e988620a8f3f576af0c39dfc94294ec624b done
#11 exporting config sha256:c6be313430191a2cf6273a4ee9620ba3c9343618bbe75e51211c8154846ce6ea done
#11 exporting attestation manifest sha256:aa0e777fe229a2ee65e53ab072040d547bba3389353387950dff6da4c7e9330e done
#11 exporting manifest list sha256:956f73dfaeb0bfd1fd5c8764402f3f37b30b6379f17a5d62cc508d7247882dd0 done
#11 naming to docker.io/library/python-multistage:v1 done
#11 unpacking to docker.io/library/python-multistage:v1 0.1s done
#11 DONE 0.3s
krzysztof@25940 python-multistage % docker run -d --name python-multistage -p 5002:5000 python-multistage:v1
b7dbff5478cce73933bc9a6743a2671eb905e8cf2d986657f5288c9535221349
krzysztof@25940 python-multistage % curl http://localhost:5002/health
{"status":"ok"}
krzysztof@25940 python-multistage % docker run --rm python-multistage:v1 pip list
Package            Version
------------------ ----------
blinker            1.9.0
certifi            2026.10.23
charset-normalizer 3.5.2
click              8.5.1
Flask              3.0.0
idna               3.20
itsdangerous       2.2.0
Jinja2             3.1.6
MarkupSafe         3.0.4
packaging          26.3
pip                24.0
requests           2.31.0
setuptools         79.0.1
urllib3            2.8.0
Werkzeug           3.1.9
wheel              0.46.3

[notice] A new release of pip is available: 24.0 -> 26.3
[notice] To update, run: pip install --upgrade pip
krzysztof@25940 python-multistage % docker images python-multistage
                                                                                                                        i Info →   U  In Use
IMAGE                  ID             DISK USAGE   CONTENT SIZE   EXTRA
python-multistage:v1   956f73dfaeb0        225MB         48.7MB    U
```

**Screenshot:**

![Multi-stage dla Pythona](images/zadanie-2.png)

---

##### Zadanie 3 - Optymalizacja rozmiaru

**Opis:** Optymalizacja obrazu `flask-app:v1` z ćwiczenia 1.3: obraz bazowy `python:3.11-alpine`, multi-stage build i `.dockerignore`. Rozmiar spadł z 242MB do 101MB (rozmiar warstw skompresowanych z 52.7MB do 23.7MB), a aplikacja nadal odpowiada na `/health`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab02/flask-optimized && cd ~/docker-lab02/flask-optimized
docker build --progress=plain -t flask-app:optimized .
docker run -d --name flask-optimized -p 5003:5000 flask-app:optimized
curl http://localhost:5003/health
docker images flask-app
```

**Wynik działania:**

```text
krzysztof@25940 python-multistage % mkdir -p ~/docker-lab02/flask-optimized && cd ~/docker-lab02/flask-optimized
krzysztof@25940 flask-optimized % docker build --progress=plain -t flask-app:optimized .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 378B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-alpine
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 93B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 465B done
#4 DONE 0.0s

#5 [builder 1/4] FROM docker.io/library/python:3.11-alpine@sha256:bb1d70c1df30d8ee1e05214dbe82d6cdfd29833c1f47ce917f20991aca93acaa
#5 resolve docker.io/library/python:3.11-alpine@sha256:bb1d70c1df30d8ee1e05214dbe82d6cdfd29833c1f47ce917f20991aca93acaa 0.0s done
#5 DONE 0.0s

#6 [builder 2/4] WORKDIR /app
#6 DONE 0.0s

#7 [builder 3/4] COPY requirements.txt .
#7 DONE 0.0s

#8 [builder 4/4] RUN pip install --no-cache-dir --prefix=/install -r requirements.txt
#8 1.389 Collecting flask==3.0.0 (from -r requirements.txt (line 1))
#8 1.530   Downloading flask-3.0.0-py3-none-any.whl.metadata (3.6 kB)
#8 1.670 Collecting requests==2.31.0 (from -r requirements.txt (line 2))
#8 1.711   Downloading requests-2.31.0-py3-none-any.whl.metadata (4.6 kB)
#8 1.807 Collecting Werkzeug>=3.0.0 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.846   Downloading werkzeug-3.1.9-py3-none-any.whl.metadata (4.1 kB)
#8 1.917 Collecting Jinja2>=3.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 1.955   Downloading jinja2-3.1.6-py3-none-any.whl.metadata (2.9 kB)
#8 2.018 Collecting itsdangerous>=2.1.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 2.057   Downloading itsdangerous-2.2.0-py3-none-any.whl.metadata (1.9 kB)
#8 2.145 Collecting click>=8.1.3 (from flask==3.0.0->-r requirements.txt (line 1))
#8 2.226   Downloading click-8.5.1-py3-none-any.whl.metadata (2.6 kB)
#8 2.296 Collecting blinker>=1.6.2 (from flask==3.0.0->-r requirements.txt (line 1))
#8 2.340   Downloading blinker-1.9.0-py3-none-any.whl.metadata (1.6 kB)
#8 2.635 Collecting charset-normalizer<4,>=2 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.676   Downloading charset_normalizer-3.5.2-cp311-cp311-musllinux_1_2_aarch64.whl.metadata (46 kB)
#8 2.714      ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 46.4/46.4 kB 1.3 MB/s eta 0:00:00
#8 2.778 Collecting idna<4,>=2.5 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.817   Downloading idna-3.20-py3-none-any.whl.metadata (7.2 kB)
#8 2.910 Collecting urllib3<3,>=1.21.1 (from requests==2.31.0->-r requirements.txt (line 2))
#8 2.947   Downloading urllib3-2.8.0-py3-none-any.whl.metadata (7.4 kB)
#8 3.023 Collecting certifi>=2017.4.17 (from requests==2.31.0->-r requirements.txt (line 2))
#8 3.061   Downloading certifi-2026.10.23-py3-none-any.whl.metadata (2.5 kB)
#8 3.185 Collecting MarkupSafe>=2.0 (from Jinja2>=3.1.2->flask==3.0.0->-r requirements.txt (line 1))
#8 3.225   Downloading markupsafe-3.0.4-cp311-cp311-musllinux_1_2_aarch64.whl.metadata (2.7 kB)
#8 3.275 Downloading flask-3.0.0-py3-none-any.whl (99 kB)
#8 3.311    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 99.7/99.7 kB 2.6 MB/s eta 0:00:00
#8 3.348 Downloading requests-2.31.0-py3-none-any.whl (62 kB)
#8 3.354    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 62.6/62.6 kB 12.8 MB/s eta 0:00:00
#8 3.394 Downloading blinker-1.9.0-py3-none-any.whl (8.5 kB)
#8 3.447 Downloading certifi-2026.10.23-py3-none-any.whl (135 kB)
#8 3.455    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 135.1/135.1 kB 49.0 MB/s eta 0:00:00
#8 3.500 Downloading charset_normalizer-3.5.2-cp311-cp311-musllinux_1_2_aarch64.whl (261 kB)
#8 3.516    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 261.7/261.7 kB 22.2 MB/s eta 0:00:00
#8 3.563 Downloading click-8.5.1-py3-none-any.whl (126 kB)
#8 3.569    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 126.2/126.2 kB 108.4 MB/s eta 0:00:00
#8 3.610 Downloading idna-3.20-py3-none-any.whl (69 kB)
#8 3.615    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 69.6/69.6 kB 143.3 MB/s eta 0:00:00
#8 3.658 Downloading itsdangerous-2.2.0-py3-none-any.whl (16 kB)
#8 3.702 Downloading jinja2-3.1.6-py3-none-any.whl (134 kB)
#8 3.715    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 134.9/134.9 kB 25.6 MB/s eta 0:00:00
#8 3.756 Downloading urllib3-2.8.0-py3-none-any.whl (135 kB)
#8 3.764    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 135.7/135.7 kB 49.7 MB/s eta 0:00:00
#8 3.810 Downloading werkzeug-3.1.9-py3-none-any.whl (228 kB)
#8 3.818    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 228.7/228.7 kB 76.5 MB/s eta 0:00:00
#8 3.861 Downloading markupsafe-3.0.4-cp311-cp311-musllinux_1_2_aarch64.whl (23 kB)
#8 3.968 Installing collected packages: urllib3, MarkupSafe, itsdangerous, idna, click, charset-normalizer, certifi, blinker, Werkzeug, requests, Jinja2, flask
#8 4.356 Successfully installed Jinja2-3.1.6 MarkupSafe-3.0.4 Werkzeug-3.1.9 blinker-1.9.0 certifi-2026.10.23 charset-normalizer-3.5.2 click-8.5.1 flask-3.0.0 idna-3.20 itsdangerous-2.2.0 requests-2.31.0 urllib3-2.8.0
#8 4.356 WARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv
#8 4.528
#8 4.528 [notice] A new release of pip is available: 24.0 -> 26.3
#8 4.528 [notice] To update, run: pip install --upgrade pip
#8 DONE 4.6s

#9 [stage-1 3/4] COPY --from=builder /install /usr/local
#9 DONE 0.0s

#10 [stage-1 4/4] COPY app.py .
#10 DONE 0.0s

#11 exporting to image
#11 exporting layers
#11 exporting layers 0.2s done
#11 exporting manifest sha256:6ccc8c6a163373e3619fdd1bf7ce68826f4277836a4a2d666b4ff7706cda3eb1 done
#11 exporting config sha256:1de79d17b9fd47d19a1db6650d93a0ec599006fc7d62cf68c8c0b1d0aafbac8f done
#11 exporting attestation manifest sha256:8e33a9b8e970f80e4e3bb7d53b483a66d29c564841a7f41b26e7ce12ada4640b done
#11 exporting manifest list sha256:425efd19d46a3d3e963eab1a2845fa2c09f262c5b696c9e10a4e0872286b17ff done
#11 naming to docker.io/library/flask-app:optimized done
#11 unpacking to docker.io/library/flask-app:optimized 0.1s done
#11 DONE 0.3s
krzysztof@25940 flask-optimized % docker run -d --name flask-optimized -p 5003:5000 flask-app:optimized
34c86a108342e623b2815a4299829821b2db28d27564aaf0afc1133970b5c130
krzysztof@25940 flask-optimized % curl http://localhost:5003/health
{"status":"ok"}
krzysztof@25940 flask-optimized % docker images flask-app
                                                                                                                        i Info →   U  In Use
IMAGE                 ID             DISK USAGE   CONTENT SIZE   EXTRA
flask-app:optimized   425efd19d46a        101MB         23.7MB    U
flask-app:v1          806d44e0d312        242MB         52.7MB    U
krzysztof@25940 flask-optimized %
```

**Screenshot:**

![Porównanie rozmiaru obrazu przed i po optymalizacji](images/zadanie-3.png)

| Obraz | Baza | Multi-stage | .dockerignore | DISK USAGE | CONTENT SIZE |
|---|---|---|---|---|---|
| flask-app:v1 | python:3.11-slim | nie | nie | 242MB | 52.7MB |
| python-multistage:v1 | python:3.11-slim | tak | nie | 225MB | 48.7MB |
| flask-app:optimized | python:3.11-alpine | tak | tak | 101MB | 23.7MB |

---

#### 4. Pliki konfiguracyjne

Pliki źródłowe znajdują się również w katalogu [`pliki/`](pliki/). Aplikacje w zadaniach 2 i 3 to `app.py` i `requirements.txt` z ćwiczenia 1.3. Plik `package-lock.json` z ćwiczenia 4.2 został wygenerowany przez npm i jest dostępny w `pliki/node-multistage/`.

##### hello-python (ćw. 1.1) - app.py

```python
# app.py
import platform
import os

print("=" * 40)
print("Witaj z kontenera Docker!")
print(f"Python: {platform.python_version()}")
print(f"System: {platform.system()} {platform.release()}")
print(f"Hostname: {os.uname().nodename}")
print(f"Użytkownik: {os.getenv('USER', 'nieznany')}")
print("=" * 40)
```

##### hello-python (ćw. 1.1) - Dockerfile

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY app.py .
CMD ["python", "app.py"]
```

##### hello-python (ćw. 1.3) - app.py

```python
from flask import Flask
import requests
import os

app = Flask(__name__)

@app.route('/')
def hello():
    hostname = os.uname().nodename
    return f"<h1>Witaj z kontenera {hostname}!</h1><p>Flask działa w Dockerze.</p>"

@app.route('/health')
def health():
    return {"status": "ok"}

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

##### hello-python (ćw. 1.3) - requirements.txt

```
flask==3.0.0
requests==2.31.0
```

##### hello-python (ćw. 1.3) - Dockerfile

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]
```

##### workdir-test - Dockerfile

```dockerfile
FROM python:3.11-slim

# WORKDIR tworzy katalog jeśli nie istnieje
WORKDIR /app

# COPY — kopiowanie plików
COPY src/ ./src/
COPY config/app.conf ./config/

# ADD — rozpakowuje archiwum automatycznie
ADD archive.tar.gz ./extracted/

# Sprawdzenie struktury
RUN ls -la /app/ && ls -la /app/extracted/

CMD ["python", "src/main.py"]
```

##### env-test - app.py

```python
import os
print(f"APP_NAME: {os.getenv('APP_NAME', 'brak')}")
print(f"APP_VERSION: {os.getenv('APP_VERSION', 'brak')}")
print(f"ENVIRONMENT: {os.getenv('ENVIRONMENT', 'brak')}")
print(f"DEBUG: {os.getenv('DEBUG', 'brak')}")
```

##### env-test - Dockerfile

```dockerfile
# ARG — dostępny tylko podczas budowania
ARG PYTHON_VERSION=3.11

FROM python:${PYTHON_VERSION}-slim

# ENV — dostępny w kontenerze
ENV APP_NAME="Moja Aplikacja" \
    APP_VERSION="1.0.0" \
    ENVIRONMENT="production"

WORKDIR /app
COPY app.py .

# ARG po FROM musi być ponownie zadeklarowany
ARG BUILD_DATE
LABEL build_date=${BUILD_DATE}

CMD ["python", "app.py"]
```

##### cmd-test - greet.py

```python
import sys
name = sys.argv[1] if len(sys.argv) > 1 else "Świat"
print(f"Cześć, {name}!")
```

##### cmd-test - Dockerfile (wariant A)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY greet.py .
CMD ["python", "greet.py"]
```

##### cmd-test - Dockerfile.entry (wariant B)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY greet.py .
ENTRYPOINT ["python", "greet.py"]
CMD ["Świat"]
```

##### user-test - Dockerfile

```dockerfile
FROM python:3.11-slim

# Tworzenie użytkownika
RUN groupadd -r appuser && useradd -r -g appuser -d /app appuser

WORKDIR /app
COPY --chown=appuser:appuser app.py .

# Przełączenie na nie-root
USER appuser

CMD ["python", "-c", "import os; print(f'UID: {os.getuid()}, User: {os.getenv(\"USER\", \"appuser\")}')"]
```

##### ignore-test - Dockerfile (dodany, brak w instrukcji)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY . .
CMD ["python", "app.py"]
```

##### ignore-test - .dockerignore

```
node_modules
.git
__pycache__
*.pyc
.env
.vscode
.idea
```

##### go-multistage - main.go

```go
package main

import (
    "fmt"
    "net/http"
    "os"
)

func main() {
    http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
        hostname, _ := os.Hostname()
        fmt.Fprintf(w, "Hello from Go container: %s\n", hostname)
    })
    fmt.Println("Server starting on :8080")
    http.ListenAndServe(":8080", nil)
}
```

##### go-multistage - go.mod

```
module hello-go
go 1.22
```

##### go-multistage - Dockerfile.single

```dockerfile
FROM golang:1.22
WORKDIR /app
COPY . .
RUN go build -o server .
EXPOSE 8080
CMD ["./server"]
```

##### go-multistage - Dockerfile.multi

```dockerfile
# Stage 1: Build
FROM golang:1.22 AS builder
WORKDIR /app
COPY go.mod .
COPY main.go .
RUN CGO_ENABLED=0 GOOS=linux go build -o server .

# Stage 2: Run
FROM scratch
COPY --from=builder /app/server /server
EXPOSE 8080
ENTRYPOINT ["/server"]
```

##### node-multistage - package.json

```json
{
  "name": "docker-node-app",
  "version": "1.0.0",
  "scripts": { "start": "node server.js" },
  "dependencies": { "express": "^4.18.0" }
}
```

##### node-multistage - server.js

```javascript
const express = require('express');
const app = express();
app.get('/', (req, res) => res.send(`Hello from Node.js ${process.version}!`));
app.listen(3000, () => console.log('Server on port 3000'));
```

##### node-multistage - Dockerfile

```dockerfile
# Stage 1: Install dependencies
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Stage 2: Production
FROM node:20-alpine
RUN addgroup -S app && adduser -S -G app app
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --chown=app:app . .
USER app
EXPOSE 3000
CMD ["node", "server.js"]
```

##### cache-test - requirements.txt

```
flask==3.0.0
```

##### cache-test - app.py (przed zmianą na "Wersja 2")

```python
from flask import Flask
app = Flask(__name__)

@app.route('/')
def hello():
    return "Wersja 1"

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

##### cache-test - Dockerfile.bad

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY . .
RUN pip install --no-cache-dir -r requirements.txt
CMD ["python", "app.py"]
```

##### cache-test - Dockerfile.good

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "app.py"]
```

##### health-test - app.py

```python
from flask import Flask
app = Flask(__name__)

@app.route('/')
def hello():
    return "OK"

@app.route('/health')
def health():
    return {"status": "healthy"}, 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

##### health-test - requirements.txt

```
flask==3.0.0
```

##### health-test - Dockerfile

```dockerfile
FROM python:3.11-slim
WORKDIR /app
RUN pip install --no-cache-dir flask==3.0.0
COPY app.py .

HEALTHCHECK --interval=10s --timeout=5s --start-period=5s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:5000/health')" || exit 1

EXPOSE 5000
CMD ["python", "app.py"]
```

##### Zadanie 1 - Dockerfile (django-app)

```dockerfile
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY manage.py .
COPY meteo/ ./meteo/
COPY weatherproj/ ./weatherproj/

EXPOSE 8000

CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py runserver 0.0.0.0:8000"]
```

##### Zadanie 1 - .dockerignore

```
__pycache__
*.pyc
db.sqlite3
docker-compose.yaml
README.md
info.txt
```

##### Zadanie 2 - Dockerfile (python-multistage)

```dockerfile
# Etap 1: instalacja zależności
FROM python:3.11-slim AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

# Etap 2: tylko potrzebne pliki
FROM python:3.11-slim
WORKDIR /app
COPY --from=builder /install /usr/local
COPY app.py .
EXPOSE 5000
CMD ["python", "app.py"]
```

##### Zadanie 3 - Dockerfile (flask-optimized)

```dockerfile
# Etap 1: instalacja zależności na alpine
FROM python:3.11-alpine AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

# Etap 2: obraz końcowy
FROM python:3.11-alpine
WORKDIR /app
COPY --from=builder /install /usr/local
COPY app.py .
EXPOSE 5000
CMD ["python", "app.py"]
```

##### Zadanie 3 - .dockerignore

```
__pycache__
*.pyc
.git
.env
Dockerfile
.dockerignore
```

---

#### 5. Napotkane problemy i ich rozwiązania

| Problem | Rozwiązanie |
|---------|-------------|
| Port 5000 na hoście jest zajęty przez usługę macOS ControlCenter (odbiornik AirPlay), więc `-p 5000:5000` z instrukcji nie mógłby zostać użyty. | W ćw. 1.3 i 6.1 użyto `-p 5001:5000` i odpytywano port 5001. Przed ćw. 6.1 zatrzymano `flask-test`, żeby zwolnić port 5001. |
| Ćw. 3.1: instrukcja nie zawiera Dockerfile, pierwsze `docker build` zakończyło się błędem `open Dockerfile: no such file or directory`. | Dodano minimalny Dockerfile z `COPY . .` (sekcja 4) i powtórzono budowanie. |
| Ćw. 3.1: BuildKit nie wypisuje komunikatu "Sending build context to docker daemon". | Rozmiar kontekstu odczytano z linii `transferring context` (52.44MB bez i 149B z `.dockerignore`). |
| Ćw. 4.2: `npm ci` wymaga pliku `package-lock.json`, którego nie ma w instrukcji. | Plik wygenerowano poleceniem `npm install --package-lock-only` w kontenerze `node:20-alpine`. npm ostrzegł, że `--only=production` jest przestarzałe (zalecane `--omit=dev`). |
| Ćw. 5.1: `sed -i 's/.../.../' app.py` w składni GNU nie działa z sed w macOS (BSD). | Użyto `sed -i '' 's/Wersja 1/Wersja 2/' app.py`. |
| Komentarze w liniach poleceń (np. `docker run --rm greet-cmd   # Cześć, Świat!`) w interaktywnym zsh są przekazywane jako argumenty. | Polecenia wpisano bez komentarzy objaśniających. |
| BuildKit wypisuje ostrzeżenie `current commit information was not captured by the build`, gdy katalog zawiera pusty katalog `.git`. | Ostrzeżenie informacyjne (ćw. 3.1), nie wpływa na wynik budowania. |
| Ćw. 7.1: CLI nie miało zapisanych danych logowania do Docker Hub. | `docker login` przez przeglądarkę (kod urządzenia). Docker ostrzegł, że dane są zapisane bez credential helpera. |

---

#### 6. Wnioski

Najważniejszy praktyczny wniosek dotyczy rozmiaru i czasu budowania. Multi-stage build zmniejszył obraz Go z 1.3GB do 10.5MB, a optymalizacja obrazu Flask (alpine, multi-stage, `.dockerignore`) z 242MB do 101MB. Kolejność instrukcji decyduje o wykorzystaniu cache: po zmianie samego kodu wariant z `COPY requirements.txt` przed `pip install` przebudował się z cache, a wariant z `COPY . .` instalował zależności od nowa. `.dockerignore` zmniejszył kontekst budowania z 52.44MB do 149B i chroni przed przypadkowym skopiowaniem plików takich jak `.env`. Różnica między CMD a ENTRYPOINT jest istotna przy projektowaniu obrazów narzędziowych: ENTRYPOINT ustala program, a CMD domyślne argumenty. Uruchamianie aplikacji jako użytkownik nie-root i HEALTHCHECK to proste elementy, które poprawiają bezpieczeństwo i obserwowalność kontenerów. Trudnością były różnice środowiska macOS względem przykładów pisanych pod Linuksa: zajęty port 5000, BSD sed i komentarze w zsh.

---

#### 7. Bibliografia / źródła

- [Docker Documentation](https://docs.docker.com/)
- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/)
- [Multi-stage builds](https://docs.docker.com/build/building/multi-stage/)
- [Build cache](https://docs.docker.com/build/cache/)
