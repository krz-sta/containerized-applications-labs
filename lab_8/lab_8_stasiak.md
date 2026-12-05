### Sprawozdanie z laboratorium nr 8

**Przedmiot:** Aplikacje w środowisku kontenerowym  
**Temat:** Bezpieczeństwo i optymalizacja Docker  
**Data wykonania:** 08.11.2026  
**Autor:** Krzysztof Stasiak  
**Numer indeksu:** 25940  
**Grupa:** 235IC_AI

---

#### 1. Cel laboratorium

Celem było skanowanie podatności (Docker Scout, Trivy), optymalizacja rozmiaru obrazów, linting Dockerfile (Hadolint), hardening runtime (nie-root, read-only, limity, capabilities), dobre praktyki oraz Docker Bench Security.

---

#### 2. Wstęp teoretyczny

Scout i Trivy raportują CVE w warstwach obrazu. Slim/alpine i multi-stage redukują powierzchnię ataku i rozmiar. Hadolint egzekwuje reguły Dockerfile. Runtime: USER, `--read-only`, `--memory`/`--cpus`, `--cap-drop`. Bench audytuje konfigurację demona. Środowisko: macOS (Apple Silicon) z Dockerem w Colima (~2 GiB RAM). Docker Hub był już zalogowany (`krzysztofstasiak`); CLI plugin `docker-scout` zainstalowano lokalnie, skany działały bez ponownego logowania.

Pełne logi skanów Scout/Trivy: [`pliki/skany/`](pliki/skany/).

---

#### 3. Przebieg ćwiczeń

##### Ćwiczenie 1.1 - Docker Scout

**Opis:** Skan CVE oraz quickview dla `python:3.11`, `python:3.11-slim`, `python:3.11-alpine`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab08 && cd ~/docker-lab08
docker scout cves python:3.11
docker scout quickview python:3.11
docker scout quickview python:3.11-slim
docker scout quickview python:3.11-alpine
```

**Wynik działania:**

Pełny wynik `cves`: [pliki/skany/scout-cves-python-3.11.txt](pliki/skany/scout-cves-python-3.11.txt). Wyniki quickview:


*Scout quickview python:3.11:*

```
krzysztof@25940 docker-lab08 % docker scout quickview python:3.11
    ✓ SBOM of image already cached, 627 packages indexed
    ✓ Policy evaluation completed

 Target     │  python:3.11                                                                                 │    2C    29H    29M   223L    16?  
   digest   │  41ae1a7af1cc                                                                                │                                    
 Base image │  oisupport/staging-arm64v8:7f1593f189ecb82f94f7abf324ce182ab21f0d4b340fb6962b0953d780a594be  │                                    

Policy status  FAILED  (2/7 policies met)
Health score  D  (39%)

 Status │                     Policy                     │           Results           
────────┼────────────────────────────────────────────────┼─────────────────────────────
 !      │ Image runs as the root user                    │                             
 !      │ Copyleft licensed packages found               │    1403 packages
```



*Scout quickview python:3.11-slim:*

```
krzysztof@25940 docker-lab08 % docker scout quickview python:3.11-slim
    ✓ SBOM obtained from attestation, 143 packages found
    ✓ Provenance obtained from attestation
    ✓ Policy evaluation completed

 Target     │  python:3.11-slim                                                                            │    0C     4H     7M    30L  
   digest   │  31afb5c02f25                                                                                │                             
 Base image │  oisupport/staging-arm64v8:e8573ee9ef2bc6ec7959a58f56c3e6c9736224dcdb7ffe734cb8c55cd1dc7cc5  │                             

Policy status  FAILED  (2/7 policies met)
Health score  D  (39%)

 Status │                     Policy                     │           Results           
────────┼────────────────────────────────────────────────┼─────────────────────────────
 !      │ Image runs as the root user                    │
```



*Scout quickview python:3.11-alpine:*

```
krzysztof@25940 docker-lab08 % docker scout quickview python:3.11-alpine
    ✓ SBOM obtained from attestation, 71 packages found
    ✓ Provenance obtained from attestation
    ✓ Policy evaluation completed

 Target     │  python:3.11-alpine                                                                          │    1C     4H     6M     2L  
   digest   │  9c0d98ba1749                                                                                │                             
 Base image │  oisupport/staging-arm64v8:72dfb8dd78dd7d4ee1ca50c9825e83e999b64c87b8cd7d3353843f7d6b91c8a9  │                             

Policy status  FAILED  (2/7 policies met)
Health score  D  (39%)

 Status │                     Policy                     │           Results           
────────┼────────────────────────────────────────────────┼─────────────────────────────
 !      │ Image runs as the root user                    │
```


Pełne quickview: [scout-quickview-python-3.11.txt](pliki/skany/scout-quickview-python-3.11.txt), [scout-quickview-python-3.11-slim.txt](pliki/skany/scout-quickview-python-3.11-slim.txt), [scout-quickview-python-3.11-alpine.txt](pliki/skany/scout-quickview-python-3.11-alpine.txt).

**Screenshot:**

![Docker Scout](images/screenshot-01.png)

---

##### Ćwiczenie 1.2 - Trivy

**Opis:** Skan `python:3.11-slim` (pełny oraz `--severity HIGH,CRITICAL`) i `python:3.11-alpine`.

**Użyte polecenia:**

```bash
docker run --rm aquasec/trivy image python:3.11-slim
docker run --rm aquasec/trivy image --severity HIGH,CRITICAL python:3.11-slim
docker run --rm aquasec/trivy image python:3.11-alpine
```

**Wynik działania:**

Pełne logi: [trivy-python-3.11-slim.txt](pliki/skany/trivy-python-3.11-slim.txt), [trivy-python-3.11-slim-HIGH-CRITICAL.txt](pliki/skany/trivy-python-3.11-slim-HIGH-CRITICAL.txt), [trivy-python-3.11-alpine.txt](pliki/skany/trivy-python-3.11-alpine.txt).


*Trivy summary python:3.11-slim:*

```
krzysztof@25940 docker-lab08 % docker run --rm aquasec/trivy image python:3.11-slim
2026-11-09T09:47:43Z	INFO	Detected OS	family="debian" version="13.7"
2026-11-09T09:47:43Z	INFO	Number of language-specific files	num=1
Report Summary

┌──────────────────────────────────────────────────────────────────────────────────┬────────────┬─────────────────┬─────────┐
│                                      Target                                      │    Type    │ Vulnerabilities │ Secrets │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ python:3.11-slim (debian 13.7)                                                   │   debian   │       189       │    -    │
==============================
python:3.11-slim (debian 13.7)
Total: 189 (UNKNOWN: 0, LOW: 65, MEDIUM: 75, HIGH: 49, CRITICAL: 0)
===================
Python (python-pkg)
Total: 10 (UNKNOWN: 0, LOW: 2, MEDIUM: 6, HIGH: 2, CRITICAL: 0)
```



*Trivy HIGH,CRITICAL python:3.11-slim:*

```
krzysztof@25940 docker-lab08 % docker run --rm aquasec/trivy image --severity HIGH,CRITICAL python:3.11-slim
2026-11-09T09:47:55Z	INFO	Detected OS	family="debian" version="13.7"
2026-11-09T09:47:55Z	INFO	Number of language-specific files	num=1
Report Summary

┌──────────────────────────────────────────────────────────────────────────────────┬────────────┬─────────────────┬─────────┐
│                                      Target                                      │    Type    │ Vulnerabilities │ Secrets │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ python:3.11-slim (debian 13.7)                                                   │   debian   │       49        │    -    │
==============================
python:3.11-slim (debian 13.7)
Total: 49 (HIGH: 49, CRITICAL: 0)
===================
Python (python-pkg)
Total: 2 (HIGH: 2, CRITICAL: 0)

┌───────────────┬─────────────────┬──────────┬──────────────┬───────────────────────────────────┬──────────────────────────────────┬──────────────────────────────────────────────────────────────┐
│    Library    │  Vulnerability  │ Severity │    Status    │         Installed Version         │          Fixed Version           │                            Title                             │
├───────────────┼─────────────────┼──────────┼──────────────┼───────────────────────────────────┼──────────────────────────────────┼──────────────────────────────────────────────────────────────┤
│ bsdutils      │ CVE-2026-76642  │ HIGH     │ affected     │ 1:2.41.5-0+deb13u1                │                                  │ util-linux: util-linux: failed external mount helper still   │
│               │                 │          │              │                                   │                                  │ runs privileged X-mount post-hooks                           │
│               │                 │          │              │                                   │                                  │ https://avd.aquasec.com/nvd/cve-2026-76642                   │
│               ├─────────────────┤          │              │                                   ├──────────────────────────────────┼──────────────────────────────────────────────────────────────┤
│               │ CVE-2026-78408  │          │              │                                   │                                  │ util-linux: util-linux: nsenter --join-cgroup leaks root     │
│               │                 │          │              │                                   │                                  │ cgroup migration authority                                   │
│               │                 │          │              │                                   │                                  │ https://avd.aquasec.com/nvd/cve-2026-78408                   │
│               ├─────────────────┤          │              │                                   ├──────────────────────────────────┼──────────────────────────────────────────────────────────────┤
│               │ CVE-2026-78409  │          │              │                                   │                                  │ util-linux: util-linux: X-mount.subdir detached-tree         │
│               │                 │          │              │                                   │                                  │ resolution can escape via intermediate symlinks              │
│               │                 │          │              │                                   │                                  │ https://avd.aquasec.com/nvd/cve-2026-78409                   │
```



*Trivy summary python:3.11-alpine:*

```
krzysztof@25940 docker-lab08 % docker run --rm aquasec/trivy image python:3.11-alpine
2026-11-09T09:48:06Z	INFO	Detected OS	family="alpine" version="3.24.4"
2026-11-09T09:48:06Z	INFO	Number of language-specific files	num=1
Report Summary

┌──────────────────────────────────────────────────────────────────────────────────┬────────────┬─────────────────┬─────────┐
│                                      Target                                      │    Type    │ Vulnerabilities │ Secrets │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ python:3.11-alpine (alpine 3.24.4)                                               │   alpine   │        1        │    -    │
==================================
python:3.11-alpine (alpine 3.24.4)
Total: 1 (UNKNOWN: 0, LOW: 0, MEDIUM: 1, HIGH: 0, CRITICAL: 0)
===================
Python (python-pkg)
Total: 10 (UNKNOWN: 0, LOW: 2, MEDIUM: 6, HIGH: 2, CRITICAL: 0)
```


**Screenshot:**

![Trivy](images/screenshot-02.png)

---

##### Ćwiczenie 2.1 - Porównanie obrazów bazowych

**Opis:** `docker pull` trzech tagów Python 3.11 i porównanie rozmiarów.

**Użyte polecenia:**

```bash
docker pull python:3.11
docker pull python:3.11-slim
docker pull python:3.11-alpine
docker images python --format "table {{.Tag}}\t{{.Size}}"
```

**Wynik działania:**


*docker images python:*

```
krzysztof@25940 docker-lab08 % docker images python --format "table {{.Tag}}\t{{.Size}}"
TAG           SIZE
3.11-alpine   89.5MB
3.11          1.62GB
3.11-slim     215MB
3.12-slim     205MB
```


**Screenshot:**

![Rozmiary Python](images/screenshot-03.png)

---

##### Ćwiczenie 2.2 - Optymalizacja Dockerfile krok po kroku

**Opis:** Cztery warianty Dockerfile (v1-v4) i porównanie rozmiarów obrazów `opt`.

**Użyte polecenia:**

```bash
docker build -t opt:v1 -f Dockerfile.v1 .
docker build -t opt:v2 -f Dockerfile.v2 .
docker build -t opt:v3 -f Dockerfile.v3 .
docker build -t opt:v4 -f Dockerfile.v4 .
docker images opt --format "table {{.Tag}}\t{{.Size}}"
```

**Wynik działania:**


*docker images opt:*

```
krzysztof@25940 optimize % docker images opt --format "table {{.Tag}}\t{{.Size}}"
TAG       SIZE
v4        220MB
v3        113MB
v2        237MB
v1        1.74GB
```


**Screenshot:**

![opt v1-v4](images/screenshot-04.png)

---

##### Ćwiczenie 3.1 - Analiza Dockerfile (Hadolint)

**Opis:** Skan `Dockerfile.bad` oraz `Dockerfile.v3` narzędziem Hadolint.

**Użyte polecenia:**

```bash
cd ~/docker-lab08/optimize
docker run --rm -i hadolint/hadolint < Dockerfile.bad
docker run --rm -i hadolint/hadolint < Dockerfile.v3
```

**Wynik działania:**


*Hadolint Dockerfile.bad:*

```
krzysztof@25940 optimize % docker run --rm -i hadolint/hadolint < Dockerfile.bad
facf8f5e5ecd: Download complete 
-:1 DL3007 warning: Using latest is prone to errors if the image will ever update. Pin the version explicitly to a release tag
-:2 DL3009 info: Delete the apt lists (/var/lib/apt/lists) after installing something
-:3 DL3008 warning: Pin versions in apt get install. Instead of `apt-get install <package>` use `apt-get install <package>=<version>`
-:3 DL3015 info: Avoid additional packages by specifying `--no-install-recommends`
-:3 DL3059 info: Multiple consecutive `RUN` instructions. Consider consolidation.
-:4 DL3015 info: Avoid additional packages by specifying `--no-install-recommends`
-:4 DL3059 info: Multiple consecutive `RUN` instructions. Consider consolidation.
-:4 DL3008 warning: Pin versions in apt get install. Instead of `apt-get install <package>` use `apt-get install <package>=<version>`
-:5 DL3045 warning: `COPY` to a relative destination without `WORKDIR` set.
-:6 DL3042 warning: Avoid use of cache directory with pip. Use `pip install --no-cache-dir <package>`
-:7 DL3003 warning: Use WORKDIR to switch to a directory
-:8 DL3025 warning: Use arguments JSON notation for CMD and ENTRYPOINT arguments
```



*Hadolint Dockerfile.v3:*

```
krzysztof@25940 optimize % docker run --rm -i hadolint/hadolint < Dockerfile.v3
-:7 DL3066 info: Non-numeric user-id may not be resolvable by host system
-:9 DL3025 warning: Use arguments JSON notation for CMD and ENTRYPOINT arguments
```


Pełny zapis Hadolint (ćw. 3.1-3.2) oraz testów runtime (ćw. 4.1-4.4): [`pliki/skany/hadolint-and-runtime.txt`](pliki/skany/hadolint-and-runtime.txt).

---

##### Ćwiczenie 3.2 - Naprawa ostrzeżeń Hadolint

**Opis:** Poprawiony plik `Dockerfile.bad.fixed` i ponowny skan Hadolint.

**Użyte polecenia:**

```bash
cp Dockerfile.bad.fixed Dockerfile.bad.fixed.yaml 2>/dev/null; cat Dockerfile.bad.fixed
docker run --rm -i hadolint/hadolint < Dockerfile.bad.fixed
```

**Wynik działania:**


*Hadolint Dockerfile.bad.fixed:*

```
krzysztof@25940 optimize % docker run --rm -i hadolint/hadolint < Dockerfile.bad.fixed
-:3 DL3008 warning: Pin versions in apt get install. Instead of `apt-get install <package>` use `apt-get install <package>=<version>`
```


**Screenshot:**

![Hadolint](images/screenshot-05.png)

---

##### Ćwiczenie 4.1 - Użytkownik nie-root

**Opis:** Porównanie UID w domyślnym `python:3.11-slim` oraz w `opt:v3` (USER app).

**Użyte polecenia:**

```bash
docker run --rm python:3.11-slim python -c "import os; print(f\"UID: {os.getuid()}, GID: {os.getgid()}\")"
docker run --rm opt:v3 python -c "import os; print(f\"UID: {os.getuid()}, GID: {os.getgid()}\")"
```

**Wynik działania:**


*UID root vs opt:v3:*

```
krzysztof@25940 optimize % docker run --rm python:3.11-slim python -c "import os; print(f\"UID: {os.getuid()}, GID: {os.getgid()}\")"
UID: 0, GID: 0
krzysztof@25940 optimize % docker run --rm opt:v3 python -c "import os; print(f\"UID: {os.getuid()}, GID: {os.getgid()}\")"
UID: 100, GID: 101
```


---

##### Ćwiczenie 4.2 - Read-only filesystem

**Opis:** Kontener nginx z `--read-only` i `--tmpfs /tmp`.

**Użyte polecenia:**

```bash
docker run --rm --read-only --tmpfs /tmp nginx:alpine sh -c "echo test > /tmp/ok.txt && echo tmpfs_OK && echo test > /var/fail.txt" 2>&1 || true
```

**Wynik działania:**


*read-only + tmpfs:*

```
krzysztof@25940 optimize % docker run --rm --read-only --tmpfs /tmp nginx:alpine sh -c "echo test > /tmp/ok.txt && echo tmpfs_OK && echo test > /var/fail.txt" 2>&1 || true
tmpfs_OK
sh: can't create /var/fail.txt: Read-only file system
```


---

##### Ćwiczenie 4.3 - Ograniczenia zasobów

**Opis:** Limit pamięci 64m oraz limit CPU 0.5 z `docker stats`.

**Użyte polecenia:**

```bash
docker run --rm --memory=64m -v "$HOME/memtest.py:/memtest.py:ro" python:3.11-slim python /memtest.py; echo MEM_EXIT:$?
docker run -d --name cpu-test --cpus=0.5 ubuntu bash -c "while true; do :; done"
docker stats --no-stream cpu-test
docker stop cpu-test && docker rm cpu-test
```

**Wynik działania:**

Pierwsza próba wieloliniowego `python -c` w zsh wpadła w `dquote`. Skuteczny test pamięci przez plik `memtest.py`:


*memory limit (MEM_EXIT):*

```
krzysztof@25940 z2-secure % docker run --rm --memory=64m -v "$HOME/memtest.py:/memtest.py:ro" python:3.11-slim python /memtest.py; echo MEM_EXIT:$?
MEM_EXIT:137
```



*cpu-test stats:*

```
krzysztof@25940 optimize % docker run -d --name cpu-test --cpus=0.5 ubuntu bash -c "while true; do :; done"
8c0be70ecb77ffdac034393307587b4e2933516bcb26e0eb0d79c8a0181fe145
krzysztof@25940 optimize % docker stats --no-stream cpu-test
CONTAINER ID   NAME       CPU %     MEM USAGE / LIMIT     MEM %     NET I/O       BLOCK I/O     PIDS
8c0be70ecb77   cpu-test   50.48%    3.941MiB / 1.914GiB   0.20%     646B / 126B   3.93MB / 0B   1
krzysztof@25940 optimize % docker stop cpu-test && docker rm cpu-test
cpu-test
cpu-test
```


Kod wyjścia 137 oznacza zabicie procesu przez limit pamięci cgroup (OOM kill).

---

##### Ćwiczenie 4.4 - Capabilities

**Opis:** Domyślne capabilities w alpine oraz zawężenie `--cap-drop=ALL --cap-add=NET_BIND_SERVICE` dla nginx.

**Użyte polecenia:**

```bash
docker run --rm alpine sh -c "cat /proc/1/status | grep -i cap"
docker run --rm --cap-drop=ALL --cap-add=NET_BIND_SERVICE nginx:alpine sh -c "cat /proc/1/status | grep -i cap"
```

**Wynik działania:**


*capabilities:*

```
krzysztof@25940 optimize % docker run --rm alpine sh -c "cat /proc/1/status | grep -i cap"
CapInh:	0000000000000000
CapPrm:	00000000a80425fb
CapEff:	00000000a80425fb
CapBnd:	00000000a80425fb
CapAmb:	0000000000000000
krzysztof@25940 optimize % docker run --rm --cap-drop=ALL --cap-add=NET_BIND_SERVICE nginx:alpine sh -c "cat /proc/1/status | grep -i cap"
CapInh:	0000000000000000
CapPrm:	0000000000000400
CapEff:	0000000000000400
CapBnd:	0000000000000400
CapAmb:	0000000000000000
```


**Screenshot:**

![Limity zasobów / runtime](images/screenshot-06.png)

---

##### Ćwiczenie 5.1 - Analiza przykładów Dockerfile

**Opis:** Porównanie `Dockerfile.python-bad`, `Dockerfile.python-good`, `Dockerfile.node-good` z examples.

**Użyte polecenia:**

```bash
cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/08-best-practices-dockerfile' && cat Dockerfile.python-bad && echo '====' && cat Dockerfile.python-good && echo '====' && cat Dockerfile.node-good
```

**Wynik działania:**

Wypisano trzy pliki (zły vs dobry Python oraz dobry Node). Pełna treść wszystkich trzech plików jest w wyniku poniżej i na zrzucie ekranu.

**Screenshot:**

![Best practices Dockerfile](images/screenshot-07.png)

---

##### Ćwiczenie 5.2 - Dobre praktyki Docker Compose

**Opis:** Porównanie `docker-compose.bad.yaml`, `good` i `good2`.

**Użyte polecenia:**

```bash
cd '/Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/09-best-practices-docker-compose' && cat docker-compose.bad.yaml && echo '====' && cat docker-compose.good.yaml && echo '====' && cat docker-compose.good2.yaml
```

**Wynik działania:**

Wariant bad bez healthchecków/sieci/restart; good/good2 z sieciami, healthcheck, logging limits, restart.

**Screenshot:**

![Best practices Compose](images/screenshot-08.png)

---

##### Ćwiczenie 6.1 - Docker Bench Security

**Opis:** Audyt `docker/docker-bench-security` poleceniem z instrukcji, bez zmian.

**Użyte polecenia:**

```bash
docker run --rm --net host --pid host \
  --userns host --cap-add audit_control \
  -v /var/lib:/var/lib:ro \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /etc:/etc:ro \
  docker/docker-bench-security
```

**Wynik działania:**


*Docker Bench - wynik polecenia z instrukcji:*

```
krzysztof@25940 09-best-practices-docker-compose % docker run --rm --net host --pid host --userns host --cap-add audit_control -v /var/lib:/var/lib:ro -v /var/run/docker.sock:/var/run/docker.sock:ro -v /etc:/etc:ro docker/docker-bench-security
Unable to find image 'docker/docker-bench-security:latest' locally
latest: Pulling from docker/docker-bench-security
378ed37ea5ff: Pull complete 
48fe0d48816d: Pull complete 
164e5e0f48c5: Pull complete 
cd784148e348: Pull complete 
Digest: sha256:ddbdf4f86af4405da4a8a7b7cc62bb63bfeb75e85bf22d2ece70c204d7cfabb8
Status: Downloaded newer image for docker/docker-bench-security:latest
WARNING: The requested image's platform (linux/amd64) does not match the detected host platform (linux/arm64/v8) and no specific platform was requested
Error connecting to docker daemon (does docker ps work?)
```


Na Colima: ostrzeżenie platformy amd64 vs arm64 oraz `Error connecting to docker daemon`. Pełny log: [docker-bench.txt](pliki/skany/docker-bench.txt).

**Screenshot:**

![Docker Bench](images/screenshot-09.png)

---

#### Zadania do samodzielnego wykonania

##### Zadanie 1 - Optymalizacja własnego obrazu

**Opis:** Optymalizowany jest własny projekt z lab 7 - aplikacja „Lista zakupów” (Node.js + Express), której obrazy `lista-zakupow:v1` i `lista-zakupow:opt` zbudowano w lab 7 (Z1, Z2). W lab 8 dodano trzeci krok, `Dockerfile.lab8` w [`pliki/lista-zakupow/`](pliki/lista-zakupow/): zależności instalowane w etapie `node:22-alpine`, a obraz końcowy to czyste `alpine:3.20` z samym pakietem `nodejs` (bez npm, yarn i corepack), własny użytkownik `app`, HEALTHCHECK. Polecenia wykonano w tej samej sesji terminala co lab 7, stąd `cd` z katalogu `lab_7/pliki/lista-zakupow`.

| Krok | Obraz | Zmiana | Rozmiar | Redukcja względem v1 |
|------|-------|--------|---------|----------------------|
| 1 | `lista-zakupow:v1` | `node:22-slim`, jeden etap, `npm ci --omit=dev` | 359MB | - |
| 2 | `lista-zakupow:opt` | `node:22-alpine`, multi-stage, czyszczenie cache npm | 240MB | -119MB (33%) |
| 3 | `lista-zakupow:lab8` | `alpine:3.20` + sam `nodejs`, bez npm w obrazie końcowym | 95.4MB | -263.6MB (73%) |

Obraz `lab8` przeszedł test: status `(healthy)`, API dodaje pozycję, proces działa jako `app`, w obrazie nie ma `npm`. Kosztem tego kroku jest runtime z repozytorium Alpine 3.20 (`node -v` = v20.15.1 zamiast 22), co wychodzi też w skanie w Z3.

**Użyte polecenia:**

```bash
cd ../../../lab_8/pliki/lista-zakupow
ls -la
cat Dockerfile.lab8
docker build -f Dockerfile.lab8 -t lista-zakupow:lab8 .
docker images lista-zakupow --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}"
docker run -d --name lz-lab8 -p 8092:3000 lista-zakupow:lab8
sleep 5
docker ps --filter name=lz-lab8 --format "table {{.Names}}\t{{.Image}}\t{{.Status}}"
curl -s -X POST http://localhost:8092/api/items -H "Content-Type: application/json" -d '{"name":"masło"}'; echo
curl -s http://localhost:8092/health; echo
docker exec lz-lab8 sh -c "whoami; node -v; which npm || echo brak npm"
docker rm -f lz-lab8
```

**Wynik działania:**

```text
krzysztof@25940 lista-zakupow % cd ../../../lab_8/pliki/lista-zakupow
krzysztof@25940 lista-zakupow % ls -la
total 96
drwxr-xr-x@ 7 krzysztof  staff    224  4 gru 18:13 .
drwx------  7 krzysztof  staff    224  4 gru 18:13 ..
-rw-r--r--@ 1 krzysztof  staff     58  4 gru 18:13 .dockerignore
-rw-r--r--@ 1 krzysztof  staff    763  4 gru 18:13 Dockerfile.lab8
-rw-r--r--@ 1 krzysztof  staff  29755  4 gru 18:13 package-lock.json
-rw-r--r--@ 1 krzysztof  staff    239  4 gru 18:13 package.json
-rw-r--r--@ 1 krzysztof  staff   1277  4 gru 18:13 server.js
krzysztof@25940 lista-zakupow % cat Dockerfile.lab8
# Etap 1: zależności produkcyjne (npm potrzebny tylko tutaj)
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Etap 2: czyste Alpine z samym runtime Node.js (bez npm, yarn, corepack)
FROM alpine:3.20
RUN apk add --no-cache nodejs \
    && addgroup -S app && adduser -S -G app app
WORKDIR /app
COPY --from=deps --chown=app:app /app/node_modules ./node_modules
COPY --chown=app:app package.json server.js ./
ENV NODE_ENV=production
USER app
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --start-interval=2s --retries=3 CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
krzysztof@25940 lista-zakupow % docker build -f Dockerfile.lab8 -t lista-zakupow:lab8 .
[+] Building 4.6s (15/15) FINISHED                                                                                            docker:colima
 => [internal] load build definition from Dockerfile.lab8                                                                              0.0s
 => => transferring dockerfile: 807B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/alpine:3.20                                                                         1.4s
 => [internal] load metadata for docker.io/library/node:22-alpine                                                                      0.5s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 98B                                                                                                       0.0s
 => [deps 1/4] FROM docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a           0.0s
 => => resolve docker.io/library/node:22-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a                0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 31.40kB                                                                                                   0.0s
 => [stage-1 1/5] FROM docker.io/library/alpine:3.20@sha256:d9e853e87e55526f6b2917df91a2115c36dd7c696a35be12163d44e6e2a4b6bc           0.4s
 => => resolve docker.io/library/alpine:3.20@sha256:d9e853e87e55526f6b2917df91a2115c36dd7c696a35be12163d44e6e2a4b6bc                   0.0s
 => => sha256:3f26bc2dec0b515f1c2818f6e13a8f1da1f88179a008445d4e587233386bff78 4.09MB / 4.09MB                                         0.3s
 => => extracting sha256:3f26bc2dec0b515f1c2818f6e13a8f1da1f88179a008445d4e587233386bff78                                              0.1s
 => CACHED [deps 2/4] WORKDIR /app                                                                                                     0.0s
 => CACHED [deps 3/4] COPY package.json package-lock.json ./                                                                           0.0s
 => CACHED [deps 4/4] RUN npm ci --omit=dev && npm cache clean --force                                                                 0.0s
 => [stage-1 2/5] RUN apk add --no-cache nodejs     && addgroup -S app && adduser -S -G app app                                        1.7s
 => [stage-1 3/5] WORKDIR /app                                                                                                         0.0s
 => [stage-1 4/5] COPY --from=deps --chown=app:app /app/node_modules ./node_modules                                                    0.0s
 => [stage-1 5/5] COPY --chown=app:app package.json server.js ./                                                                       0.0s 
 => exporting to image                                                                                                                 1.0s 
 => => exporting layers                                                                                                                0.9s 
 => => exporting manifest sha256:a31dac9f72b7bb4fcd892b8c5d3e2532e54251fb8396963f85dd1a8bdff0a5e7                                      0.0s 
 => => exporting config sha256:976805e2bc089c9b5a16901bf40b3b4e22c84ec32ac9a773a65d04cd5fb42f54                                        0.0s
 => => exporting attestation manifest sha256:fa0bec572e116a96c34c48da333d0742f49c3a6dbae846f714487ed7c0a72b2f                          0.0s
 => => exporting manifest list sha256:e65e3b28ed265b35882f8a7fea6b79816c4fb6040eca0e9752aedeee9ed375a9                                 0.0s
 => => naming to docker.io/library/lista-zakupow:lab8                                                                                  0.0s
 => => unpacking to docker.io/library/lista-zakupow:lab8                                                                               0.2s
krzysztof@25940 lista-zakupow % docker images lista-zakupow --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}"
REPOSITORY:TAG       SIZE
lista-zakupow:lab8   95.4MB
lista-zakupow:opt    240MB
lista-zakupow:v1     359MB
krzysztof@25940 lista-zakupow % docker run -d --name lz-lab8 -p 8092:3000 lista-zakupow:lab8
277d05da32dc51da5b1dec24dbede2221f80c679827f4ee02882c31bbbe43e59
krzysztof@25940 lista-zakupow % sleep 5
krzysztof@25940 lista-zakupow % docker ps --filter name=lz-lab8 --format "table {{.Names}}\t{{.Image}}\t{{.Status}}"
NAMES     IMAGE                STATUS
lz-lab8   lista-zakupow:lab8   Up 8 seconds (healthy)
krzysztof@25940 lista-zakupow % curl -s -X POST http://localhost:8092/api/items -H "Content-Type: application/json" -d '{"name":"masło"}'; echo
{"id":1,"name":"masło","qty":1}
krzysztof@25940 lista-zakupow % curl -s http://localhost:8092/health; echo
{"status":"ok","host":"277d05da32dc","items":1}
krzysztof@25940 lista-zakupow % docker exec lz-lab8 sh -c "whoami; node -v; which npm || echo brak npm"
app
v20.15.1
brak npm
krzysztof@25940 lista-zakupow % docker rm -f lz-lab8
lz-lab8
krzysztof@25940 lista-zakupow % 
```

**Screenshot:**

![Z1 optymalizacja Listy zakupów](images/zadanie-1.png)

---

##### Zadanie 2 - Bezpieczny Dockerfile

**Opis:** Obraz `secure-app:v1` (alpine, multi-stage, nie-root, HEALTHCHECK, `.dockerignore`) + Hadolint.

**Użyte polecenia:**

```bash
docker build -t secure-app:v1 .
docker run --rm -i hadolint/hadolint < Dockerfile
docker images secure-app --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}"
```

**Wynik działania:**


*Hadolint secure-app:*

```
krzysztof@25940 z2-secure % docker run --rm -i hadolint/hadolint < Dockerfile
-:7 DL3018 warning: Pin versions in apk add. Instead of `apk add <package>` use `apk add <package>=<version>`
-:12 DL3066 info: Non-numeric user-id may not be resolvable by host system
-:14 DL3025 warning: Use arguments JSON notation for CMD and ENTRYPOINT arguments
```



*secure-app size:*

```
krzysztof@25940 z2-secure % docker images secure-app --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}"
REPOSITORY:TAG   SIZE
secure-app:v1    101MB
```


**Screenshot:**

![Z2 secure](images/zadanie-2.png)

---

##### Zadanie 3 - Skanowanie projektu (Trivy, 3 obrazy)

**Opis:** Trivy (HIGH/CRITICAL) na trzech obrazach: oficjalnym `python:3.11-slim`, własnym `lista-zakupow:lab8` z Z1 oraz społecznościowym `bitnami/nginx:latest` (popularny obraz Bitnami, nie Official Image). Wszystkie trzy skany wykonano jeden po drugim, z tą samą bazą podatności Trivy.

**Użyte polecenia:**

```bash
docker run --rm aquasec/trivy image --severity HIGH,CRITICAL python:3.11-slim
docker run --rm aquasec/trivy image --severity HIGH,CRITICAL lista-zakupow:lab8
docker save lista-zakupow:lab8 -o ~/lista-zakupow-lab8.tar
docker run --rm -v "$HOME/lista-zakupow-lab8.tar:/work/lista-zakupow-lab8.tar:ro" aquasec/trivy image --input /work/lista-zakupow-lab8.tar --severity HIGH,CRITICAL
docker run --rm aquasec/trivy image --severity HIGH,CRITICAL bitnami/nginx:latest
rm ~/lista-zakupow-lab8.tar
```

**Wynik działania:**

Skan lokalnego `lista-zakupow:lab8` poleceniem z instrukcji zakończył się błędem (brak docker.sock w kontenerze Trivy na Colima, a obrazu nie ma w Docker Hub). Skan przez `docker save` + `--input` OK. Logi: [trivy-z3-python-3.11-slim-HIGH-CRITICAL.txt](pliki/skany/trivy-z3-python-3.11-slim-HIGH-CRITICAL.txt), [trivy-z3-lista-zakupow-lab8-failed-sock.txt](pliki/skany/trivy-z3-lista-zakupow-lab8-failed-sock.txt), [trivy-z3-lista-zakupow-lab8-via-tar.txt](pliki/skany/trivy-z3-lista-zakupow-lab8-via-tar.txt), [trivy-z3-bitnami-nginx-HIGH-CRITICAL.txt](pliki/skany/trivy-z3-bitnami-nginx-HIGH-CRITICAL.txt).


*Z3 Trivy python:3.11-slim (oficjalny):*

```
krzysztof@25940 lista-zakupow % docker run --rm aquasec/trivy image --severity HIGH,CRITICAL python:3.11-slim
2026-12-04T17:24:10Z	INFO	[vulndb] Need to update DB
2026-12-04T17:24:10Z	INFO	[vulndb] Downloading vulnerability DB...
2026-12-04T17:24:10Z	INFO	[vulndb] Downloading artifact...	repo="mirror.gcr.io/aquasec/trivy-db:2"
2.66 MiB / 142.90 MiB [->____________________________________________________________] 1.86% ? p/s ?9.44 MiB / 142.90 MiB [---->_________________________________________________________] 6.61% ? p/s ?15.93 MiB / 142.90 MiB [------>_____________________________________________________] 11.15% ? p/s ?22.62 MiB / 142.90 MiB [------->_______________________________________] 15.83% 33.26 MiB p/s ETA 3s29.38 MiB / 142.90 MiB [--------->_____________________________________] 20.56% 33.26 MiB p/s ETA 3s36.15 MiB / 142.90 MiB [----------->___________________________________] 25.30% 33.26 MiB p/s ETA 3s42.93 MiB / 142.90 MiB [-------------->________________________________] 30.04% 33.30 MiB p/s ETA 3s49.67 MiB / 142.90 MiB [---------------->______________________________] 34.76% 33.30 MiB p/s ETA 2s56.42 MiB / 142.90 MiB [------------------>____________________________] 39.48% 33.30 MiB p/s ETA 2s63.16 MiB / 142.90 MiB [-------------------->__________________________] 44.20% 33.32 MiB p/s ETA 2s69.87 MiB / 142.90 MiB [---------------------->________________________] 48.89% 33.32 MiB p/s ETA 2s76.56 MiB / 142.90 MiB [------------------------->_____________________] 53.57% 33.32 MiB p/s ETA 1s83.39 MiB / 142.90 MiB [--------------------------->___________________] 58.35% 33.35 MiB p/s ETA 1s90.15 MiB / 142.90 MiB [----------------------------->_________________] 63.09% 33.35 MiB p/s ETA 1s96.87 MiB / 142.90 MiB [------------------------------->_______________] 67.79% 33.35 MiB p/s ETA 1s103.63 MiB / 142.90 MiB [--------------------------------->____________] 72.52% 33.37 MiB p/s ETA 1s110.45 MiB / 142.90 MiB [----------------------------------->__________] 77.29% 33.37 MiB p/s ETA 0s116.30 MiB / 142.90 MiB [------------------------------------->________] 81.39% 33.37 MiB p/s ETA 0s123.09 MiB / 142.90 MiB [--------------------------------------->______] 86.14% 33.31 MiB p/s ETA 0s129.93 MiB / 142.90 MiB [----------------------------------------->____] 90.92% 33.31 MiB p/s ETA 0s136.59 MiB / 142.90 MiB [------------------------------------------->__] 95.58% 33.31 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 33.29 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 33.29 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 33.29 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.15 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.15 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.15 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.14 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.14 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.14 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 27.26 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 27.26 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-----------------------------------------------] 100.00% 22.49 MiB p/s 6.6s2026-12-04T17:24:17Z	INFO	[vulndb] Artifact successfully downloaded	repo="mirror.gcr.io/aquasec/trivy-db:2"
2026-12-04T17:24:17Z	INFO	[vuln] Vulnerability scanning is enabled
2026-12-04T17:24:17Z	INFO	[secret] Secret scanning is enabled
2026-12-04T17:24:17Z	INFO	[secret] If your scanning is slow, please try '--scanners vuln' to disable secret scanning
2026-12-04T17:24:17Z	INFO	[secret] Please see https://trivy.dev/docs/v0.77/guide/scanner/secret#recommendation for faster secret detection
2026-12-04T17:24:20Z	INFO	[python] Licenses acquired from one or more METADATA files may be subject to additional terms. Use `--debug` flag to see all affected packages.
2026-12-04T17:24:20Z	INFO	Detected OS	family="debian" version="13.8"
2026-12-04T17:24:20Z	INFO	[debian] Detecting vulnerabilities...	os_version="13" pkg_num=87
2026-12-04T17:24:20Z	INFO	Number of language-specific files	num=1
2026-12-04T17:24:20Z	INFO	[python-pkg] Detecting vulnerabilities...
2026-12-04T17:24:20Z	WARN	Using severities from other vendors for some vulnerabilities. Read https://trivy.dev/docs/v0.77/guide/scanner/vulnerability#severity-selection for details.
2026-12-04T17:24:20Z	INFO	Table result includes only package filenames. Use '--format json' option to get the full path to the package file.

Report Summary

┌──────────────────────────────────────────────────────────────────────────────────┬────────────┬─────────────────┬─────────┐
│                                      Target                                      │    Type    │ Vulnerabilities │ Secrets │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ python:3.11-slim (debian 13.8)                                                   │   debian   │       54        │    -    │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/packaging-26.4.dist-info/METADATA         │ python-pkg │        0        │    -    │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/pip-24.0.dist-info/METADATA               │ python-pkg │        0        │    -    │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools-79.0.1.dist-info/METADATA      │ python-pkg │        0        │    -    │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/autocommand-2.2.2.dis- │ python-pkg │        0        │    -    │
│ t-info/METADATA                                                                  │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/backports.tarfile-1.2- │ python-pkg │        0        │    -    │
│ .0.dist-info/METADATA                                                            │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/importlib_metadata-8.- │ python-pkg │        0        │    -    │
│ 0.0.dist-info/METADATA                                                           │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/inflect-7.3.1.dist-in- │ python-pkg │        0        │    -    │
│ fo/METADATA                                                                      │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/jaraco.collections-5.- │ python-pkg │        0        │    -    │
│ 1.0.dist-info/METADATA                                                           │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/jaraco.context-5.3.0.- │ python-pkg │        1        │    -    │
│ dist-info/METADATA                                                               │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/jaraco.functools-4.0.- │ python-pkg │        0        │    -    │
│ 1.dist-info/METADATA                                                             │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/jaraco.text-3.12.1.di- │ python-pkg │        0        │    -    │
│ st-info/METADATA                                                                 │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/more_itertools-10.3.0- │ python-pkg │        0        │    -    │
│ .dist-info/METADATA                                                              │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/packaging-24.2.dist-i- │ python-pkg │        0        │    -    │
│ nfo/METADATA                                                                     │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/platformdirs-4.2.2.di- │ python-pkg │        0        │    -    │
│ st-info/METADATA                                                                 │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/tomli-2.0.1.dist-info- │ python-pkg │        0        │    -    │
│ /METADATA                                                                        │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/typeguard-4.3.0.dist-- │ python-pkg │        0        │    -    │
│ info/METADATA                                                                    │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/typing_extensions-4.1- │ python-pkg │        0        │    -    │
│ 2.2.dist-info/METADATA                                                           │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/wheel-0.45.1.dist-inf- │ python-pkg │        1        │    -    │
│ o/METADATA                                                                       │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/setuptools/_vendor/zipp-3.19.2.dist-info- │ python-pkg │        0        │    -    │
│ /METADATA                                                                        │            │                 │         │
├──────────────────────────────────────────────────────────────────────────────────┼────────────┼─────────────────┼─────────┤
│ usr/local/lib/python3.11/site-packages/wheel-0.46.3.dist-info/METADATA           │ python-pkg │        0        │    -    │
└──────────────────────────────────────────────────────────────────────────────────┴────────────┴─────────────────┴─────────┘
Legend:
- '-': Not scanned
- '0': Clean (no security findings detected)


python:3.11-slim (debian 13.8)
==============================
Total: 54 (HIGH: 54, CRITICAL: 0)

┌─────────────────────────┬─────────────────┬──────────┬──────────────┬───────────────────────────────────┬──────────────────────┬──────────────────────────────────────────────────────────────┐
│         Library         │  Vulnerability  │ Severity │    Status    │         Installed Version         │    Fixed Version     │                            Title                             │
├─────────────────────────┼─────────────────┼──────────┼──────────────┼───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ bsdutils                │ CVE-2026-76642  │ HIGH     │ affected     │ 1:2.41.5-0+deb13u1                │                      │ util-linux: util-linux: failed external mount helper still   │
│                         │                 │          │              │                                   │                      │ runs privileged X-mount post-hooks                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-76642                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78408  │          │              │                                   │                      │ util-linux: util-linux: nsenter --join-cgroup leaks root     │
│                         │                 │          │              │                                   │                      │ cgroup migration authority                                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78408                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78409  │          │              │                                   │                      │ util-linux: util-linux: X-mount.subdir detached-tree         │
│                         │                 │          │              │                                   │                      │ resolution can escape via intermediate symlinks              │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78409                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78410  │          │              │                                   │                      │ util-linux: util-linux: restricted bind mounts do not pin    │
│                         │                 │          │              │                                   │                      │ the source, allowing X-mount.owner/group/mode...             │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78410                   │
├─────────────────────────┼─────────────────┤          │              ├───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libacl1                 │ CVE-2026-54369  │          │              │ 2.3.2-2+b1                        │                      │ acl: Symlink traversal privilege escalation via libacl       │
│                         │                 │          │              │                                   │                      │ functions                                                    │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-54369                   │
├─────────────────────────┼─────────────────┤          │              ├───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libblkid1               │ CVE-2026-76642  │          │              │ 2.41.5-0+deb13u1                  │                      │ util-linux: util-linux: failed external mount helper still   │
│                         │                 │          │              │                                   │                      │ runs privileged X-mount post-hooks                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-76642                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78408  │          │              │                                   │                      │ util-linux: util-linux: nsenter --join-cgroup leaks root     │
│                         │                 │          │              │                                   │                      │ cgroup migration authority                                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78408                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78409  │          │              │                                   │                      │ util-linux: util-linux: X-mount.subdir detached-tree         │
│                         │                 │          │              │                                   │                      │ resolution can escape via intermediate symlinks              │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78409                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78410  │          │              │                                   │                      │ util-linux: util-linux: restricted bind mounts do not pin    │
│                         │                 │          │              │                                   │                      │ the source, allowing X-mount.owner/group/mode...             │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78410                   │
├─────────────────────────┼─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│ liblastlog2-2           │ CVE-2026-76642  │          │              │                                   │                      │ util-linux: util-linux: failed external mount helper still   │
│                         │                 │          │              │                                   │                      │ runs privileged X-mount post-hooks                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-76642                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78408  │          │              │                                   │                      │ util-linux: util-linux: nsenter --join-cgroup leaks root     │
│                         │                 │          │              │                                   │                      │ cgroup migration authority                                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78408                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78409  │          │              │                                   │                      │ util-linux: util-linux: X-mount.subdir detached-tree         │
│                         │                 │          │              │                                   │                      │ resolution can escape via intermediate symlinks              │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78409                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78410  │          │              │                                   │                      │ util-linux: util-linux: restricted bind mounts do not pin    │
│                         │                 │          │              │                                   │                      │ the source, allowing X-mount.owner/group/mode...             │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78410                   │
├─────────────────────────┼─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libmount1               │ CVE-2026-76642  │          │              │                                   │                      │ util-linux: util-linux: failed external mount helper still   │
│                         │                 │          │              │                                   │                      │ runs privileged X-mount post-hooks                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-76642                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78408  │          │              │                                   │                      │ util-linux: util-linux: nsenter --join-cgroup leaks root     │
│                         │                 │          │              │                                   │                      │ cgroup migration authority                                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78408                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78409  │          │              │                                   │                      │ util-linux: util-linux: X-mount.subdir detached-tree         │
│                         │                 │          │              │                                   │                      │ resolution can escape via intermediate symlinks              │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78409                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78410  │          │              │                                   │                      │ util-linux: util-linux: restricted bind mounts do not pin    │
│                         │                 │          │              │                                   │                      │ the source, allowing X-mount.owner/group/mode...             │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78410                   │
├─────────────────────────┼─────────────────┤          │              ├───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libncursesw6            │ CVE-2025-69720  │          │              │ 6.5+20250216-2                    │                      │ ncurses: ncurses: Buffer overflow vulnerability may lead to  │
│                         │                 │          │              │                                   │                      │ arbitrary code execution.                                    │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2025-69720                   │
├─────────────────────────┼─────────────────┤          │              ├───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libsmartcols1           │ CVE-2026-76642  │          │              │ 2.41.5-0+deb13u1                  │                      │ util-linux: util-linux: failed external mount helper still   │
│                         │                 │          │              │                                   │                      │ runs privileged X-mount post-hooks                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-76642                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78408  │          │              │                                   │                      │ util-linux: util-linux: nsenter --join-cgroup leaks root     │
│                         │                 │          │              │                                   │                      │ cgroup migration authority                                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78408                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78409  │          │              │                                   │                      │ util-linux: util-linux: X-mount.subdir detached-tree         │
│                         │                 │          │              │                                   │                      │ resolution can escape via intermediate symlinks              │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78409                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78410  │          │              │                                   │                      │ util-linux: util-linux: restricted bind mounts do not pin    │
│                         │                 │          │              │                                   │                      │ the source, allowing X-mount.owner/group/mode...             │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78410                   │
├─────────────────────────┼─────────────────┤          │              ├───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libsqlite3-0            │ CVE-2026-119373 │          │              │ 3.46.1-7+deb13u2                  │                      │ sqlite: sqlite: Denial of service via heap-based buffer      │
│                         │                 │          │              │                                   │                      │ overflow in FTS5                                             │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-119373                  │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-119374 │          │              │                                   │                      │ sqlite: sqlite: Arbitrary code execution via corrupted FTS5  │
│                         │                 │          │              │                                   │                      │ index                                                        │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-119374                  │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-119379 │          │              │                                   │                      │ sqlite: sqlite: Arbitrary code execution via crafted session │
│                         │                 │          │              │                                   │                      │ changesets                                                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-119379                  │
├─────────────────────────┼─────────────────┤          ├──────────────┼───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libssl3t64              │ CVE-2026-107494 │          │ fixed        │ 3.5.9-1~deb13u1                   │ 3.5.10-1~deb13u1     │ openssl: OpenSSL: Denial of Service via unbounded QUIC frame │
│                         │                 │          │              │                                   │                      │ queueing                                                     │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-107494                  │
│                         ├─────────────────┤          │              │                                   │                      ├──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-124709 │          │              │                                   │                      │ openssl: openssl: Denial of Service via memory leak in QUIC  │
│                         │                 │          │              │                                   │                      │ stream handling...                                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-124709                  │
├─────────────────────────┼─────────────────┤          ├──────────────┼───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libsystemd0             │ CVE-2026-16742  │          │ affected     │ 257.13-1~deb13u1                  │                      │ systemd: systemd-homed: Local privilege escalation via       │
│                         │                 │          │              │                                   │                      │ missing home-record signature verification                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-16742                   │
├─────────────────────────┼─────────────────┤          │              ├───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libtinfo6               │ CVE-2025-69720  │          │              │ 6.5+20250216-2                    │                      │ ncurses: ncurses: Buffer overflow vulnerability may lead to  │
│                         │                 │          │              │                                   │                      │ arbitrary code execution.                                    │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2025-69720                   │
├─────────────────────────┼─────────────────┤          │              ├───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libudev1                │ CVE-2026-16742  │          │              │ 257.13-1~deb13u1                  │                      │ systemd: systemd-homed: Local privilege escalation via       │
│                         │                 │          │              │                                   │                      │ missing home-record signature verification                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-16742                   │
├─────────────────────────┼─────────────────┤          │              ├───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libuuid1                │ CVE-2026-76642  │          │              │ 2.41.5-0+deb13u1                  │                      │ util-linux: util-linux: failed external mount helper still   │
│                         │                 │          │              │                                   │                      │ runs privileged X-mount post-hooks                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-76642                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78408  │          │              │                                   │                      │ util-linux: util-linux: nsenter --join-cgroup leaks root     │
│                         │                 │          │              │                                   │                      │ cgroup migration authority                                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78408                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78409  │          │              │                                   │                      │ util-linux: util-linux: X-mount.subdir detached-tree         │
│                         │                 │          │              │                                   │                      │ resolution can escape via intermediate symlinks              │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78409                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78410  │          │              │                                   │                      │ util-linux: util-linux: restricted bind mounts do not pin    │
│                         │                 │          │              │                                   │                      │ the source, allowing X-mount.owner/group/mode...             │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78410                   │
├─────────────────────────┼─────────────────┤          ├──────────────┼───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ libzstd1                │ CVE-2026-124851 │          │ fixed        │ 1.5.7+dfsg-1                      │ 1.5.7+dfsg-1+deb13u1 │ zstd: Zstandard Information Disclosure via Uninitialized     │
│                         │                 │          │              │                                   │                      │ Buffer                                                       │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-124851                  │
├─────────────────────────┼─────────────────┤          ├──────────────┼───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ login                   │ CVE-2026-76642  │          │ affected     │ 1:4.16.0-2+really2.41.5-0+deb13u1 │                      │ util-linux: util-linux: failed external mount helper still   │
│                         │                 │          │              │                                   │                      │ runs privileged X-mount post-hooks                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-76642                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78408  │          │              │                                   │                      │ util-linux: util-linux: nsenter --join-cgroup leaks root     │
│                         │                 │          │              │                                   │                      │ cgroup migration authority                                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78408                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78409  │          │              │                                   │                      │ util-linux: util-linux: X-mount.subdir detached-tree         │
│                         │                 │          │              │                                   │                      │ resolution can escape via intermediate symlinks              │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78409                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78410  │          │              │                                   │                      │ util-linux: util-linux: restricted bind mounts do not pin    │
│                         │                 │          │              │                                   │                      │ the source, allowing X-mount.owner/group/mode...             │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78410                   │
├─────────────────────────┼─────────────────┤          │              ├───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ mount                   │ CVE-2026-76642  │          │              │ 2.41.5-0+deb13u1                  │                      │ util-linux: util-linux: failed external mount helper still   │
│                         │                 │          │              │                                   │                      │ runs privileged X-mount post-hooks                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-76642                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78408  │          │              │                                   │                      │ util-linux: util-linux: nsenter --join-cgroup leaks root     │
│                         │                 │          │              │                                   │                      │ cgroup migration authority                                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78408                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78409  │          │              │                                   │                      │ util-linux: util-linux: X-mount.subdir detached-tree         │
│                         │                 │          │              │                                   │                      │ resolution can escape via intermediate symlinks              │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78409                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78410  │          │              │                                   │                      │ util-linux: util-linux: restricted bind mounts do not pin    │
│                         │                 │          │              │                                   │                      │ the source, allowing X-mount.owner/group/mode...             │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78410                   │
├─────────────────────────┼─────────────────┤          │              ├───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ ncurses-base            │ CVE-2025-69720  │          │              │ 6.5+20250216-2                    │                      │ ncurses: ncurses: Buffer overflow vulnerability may lead to  │
│                         │                 │          │              │                                   │                      │ arbitrary code execution.                                    │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2025-69720                   │
├─────────────────────────┤                 │          │              │                                   ├──────────────────────┤                                                              │
│ ncurses-bin             │                 │          │              │                                   │                      │                                                              │
│                         │                 │          │              │                                   │                      │                                                              │
│                         │                 │          │              │                                   │                      │                                                              │
├─────────────────────────┼─────────────────┤          ├──────────────┼───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ openssl                 │ CVE-2026-107494 │          │ fixed        │ 3.5.9-1~deb13u1                   │ 3.5.10-1~deb13u1     │ openssl: OpenSSL: Denial of Service via unbounded QUIC frame │
│                         │                 │          │              │                                   │                      │ queueing                                                     │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-107494                  │
│                         ├─────────────────┤          │              │                                   │                      ├──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-124709 │          │              │                                   │                      │ openssl: openssl: Denial of Service via memory leak in QUIC  │
│                         │                 │          │              │                                   │                      │ stream handling...                                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-124709                  │
├─────────────────────────┼─────────────────┤          │              │                                   │                      ├──────────────────────────────────────────────────────────────┤
│ openssl-provider-legacy │ CVE-2026-107494 │          │              │                                   │                      │ openssl: OpenSSL: Denial of Service via unbounded QUIC frame │
│                         │                 │          │              │                                   │                      │ queueing                                                     │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-107494                  │
│                         ├─────────────────┤          │              │                                   │                      ├──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-124709 │          │              │                                   │                      │ openssl: openssl: Denial of Service via memory leak in QUIC  │
│                         │                 │          │              │                                   │                      │ stream handling...                                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-124709                  │
├─────────────────────────┼─────────────────┤          ├──────────────┼───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ perl-base               │ CVE-2026-9538   │          │ fix_deferred │ 5.40.1-6+deb13u1                  │                      │ perl-Archive-Tar: perl-Archive-Tar: Denial of Service via    │
│                         │                 │          │              │                                   │                      │ crafted tar header with large entry...                       │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-9538                    │
├─────────────────────────┼─────────────────┤          ├──────────────┼───────────────────────────────────┼──────────────────────┼──────────────────────────────────────────────────────────────┤
│ util-linux              │ CVE-2026-76642  │          │ affected     │ 2.41.5-0+deb13u1                  │                      │ util-linux: util-linux: failed external mount helper still   │
│                         │                 │          │              │                                   │                      │ runs privileged X-mount post-hooks                           │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-76642                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78408  │          │              │                                   │                      │ util-linux: util-linux: nsenter --join-cgroup leaks root     │
│                         │                 │          │              │                                   │                      │ cgroup migration authority                                   │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78408                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78409  │          │              │                                   │                      │ util-linux: util-linux: X-mount.subdir detached-tree         │
│                         │                 │          │              │                                   │                      │ resolution can escape via intermediate symlinks              │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78409                   │
│                         ├─────────────────┤          │              │                                   ├──────────────────────┼──────────────────────────────────────────────────────────────┤
│                         │ CVE-2026-78410  │          │              │                                   │                      │ util-linux: util-linux: restricted bind mounts do not pin    │
│                         │                 │          │              │                                   │                      │ the source, allowing X-mount.owner/group/mode...             │
│                         │                 │          │              │                                   │                      │ https://avd.aquasec.com/nvd/cve-2026-78410                   │
└─────────────────────────┴─────────────────┴──────────┴──────────────┴───────────────────────────────────┴──────────────────────┴──────────────────────────────────────────────────────────────┘

Python (python-pkg)
===================
Total: 2 (HIGH: 2, CRITICAL: 0)

┌───────────────────────────┬────────────────┬──────────┬────────┬───────────────────┬───────────────┬──────────────────────────────────────────────────────────────┐
│          Library          │ Vulnerability  │ Severity │ Status │ Installed Version │ Fixed Version │                            Title                             │
├───────────────────────────┼────────────────┼──────────┼────────┼───────────────────┼───────────────┼──────────────────────────────────────────────────────────────┤
│ jaraco.context (METADATA) │ CVE-2026-23949 │ HIGH     │ fixed  │ 5.3.0             │ 6.1.0         │ jaraco.context: jaraco.context: Path traversal via malicious │
│                           │                │          │        │                   │               │ tar archives                                                 │
│                           │                │          │        │                   │               │ https://avd.aquasec.com/nvd/cve-2026-23949                   │
├───────────────────────────┼────────────────┤          │        ├───────────────────┼───────────────┼──────────────────────────────────────────────────────────────┤
│ wheel (METADATA)          │ CVE-2026-24049 │          │        │ 0.45.1            │ 0.46.2        │ wheel: wheel: Privilege Escalation or Arbitrary Code         │
│                           │                │          │        │                   │               │ Execution via malicious wheel file...                        │
│                           │                │          │        │                   │               │ https://avd.aquasec.com/nvd/cve-2026-24049                   │
└───────────────────────────┴────────────────┴──────────┴────────┴───────────────────┴───────────────┴──────────────────────────────────────────────────────────────┘
```


*Z3 Trivy lista-zakupow:lab8 - polecenie z instrukcji, błąd sock:*

```
krzysztof@25940 lista-zakupow % docker run --rm aquasec/trivy image --severity HIGH,CRITICAL lista-zakupow:lab8
2026-12-04T17:24:25Z	INFO	[vulndb] Need to update DB
2026-12-04T17:24:25Z	INFO	[vulndb] Downloading vulnerability DB...
2026-12-04T17:24:25Z	INFO	[vulndb] Downloading artifact...	repo="mirror.gcr.io/aquasec/trivy-db:2"
2.63 MiB / 142.90 MiB [->____________________________________________________________] 1.84% ? p/s ?9.14 MiB / 142.90 MiB [--->__________________________________________________________] 6.39% ? p/s ?16.19 MiB / 142.90 MiB [------>_____________________________________________________] 11.33% ? p/s ?23.26 MiB / 142.90 MiB [------->_______________________________________] 16.28% 34.41 MiB p/s ETA 3s30.37 MiB / 142.90 MiB [--------->_____________________________________] 21.26% 34.41 MiB p/s ETA 3s37.38 MiB / 142.90 MiB [------------>__________________________________] 26.16% 34.41 MiB p/s ETA 3s44.38 MiB / 142.90 MiB [-------------->________________________________] 31.06% 34.46 MiB p/s ETA 2s51.36 MiB / 142.90 MiB [---------------->______________________________] 35.94% 34.46 MiB p/s ETA 2s58.47 MiB / 142.90 MiB [------------------->___________________________] 40.91% 34.46 MiB p/s ETA 2s65.45 MiB / 142.90 MiB [--------------------->_________________________] 45.80% 34.50 MiB p/s ETA 2s72.45 MiB / 142.90 MiB [----------------------->_______________________] 50.70% 34.50 MiB p/s ETA 2s79.55 MiB / 142.90 MiB [-------------------------->____________________] 55.67% 34.50 MiB p/s ETA 1s86.54 MiB / 142.90 MiB [---------------------------->__________________] 60.56% 34.54 MiB p/s ETA 1s93.67 MiB / 142.90 MiB [------------------------------>________________] 65.55% 34.54 MiB p/s ETA 1s100.62 MiB / 142.90 MiB [-------------------------------->_____________] 70.42% 34.54 MiB p/s ETA 1s107.68 MiB / 142.90 MiB [---------------------------------->___________] 75.35% 34.59 MiB p/s ETA 1s114.82 MiB / 142.90 MiB [------------------------------------>_________] 80.35% 34.59 MiB p/s ETA 0s121.89 MiB / 142.90 MiB [--------------------------------------->______] 85.30% 34.59 MiB p/s ETA 0s129.04 MiB / 142.90 MiB [----------------------------------------->____] 90.30% 34.65 MiB p/s ETA 0s136.09 MiB / 142.90 MiB [------------------------------------------->__] 95.23% 34.65 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 34.65 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 33.91 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 33.91 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 33.91 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.72 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.72 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.72 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.67 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.67 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.67 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-----------------------------------------------] 100.00% 23.88 MiB p/s 6.2s2026-12-04T17:24:32Z	INFO	[vulndb] Artifact successfully downloaded	repo="mirror.gcr.io/aquasec/trivy-db:2"
2026-12-04T17:24:32Z	INFO	[vuln] Vulnerability scanning is enabled
2026-12-04T17:24:32Z	INFO	[secret] Secret scanning is enabled
2026-12-04T17:24:32Z	INFO	[secret] If your scanning is slow, please try '--scanners vuln' to disable secret scanning
2026-12-04T17:24:32Z	INFO	[secret] Please see https://trivy.dev/docs/v0.77/guide/scanner/secret#recommendation for faster secret detection
2026-12-04T17:24:33Z	FATAL	Fatal error	run error: image scan error: scan error: unable to initialize a scan service: unable to initialize artifact: unable to initialize container image: unable to find the specified image "lista-zakupow:lab8" in ["docker" "containerd" "podman" "remote"]: 4 errors occurred:
	* docker error: unable to inspect the image (lista-zakupow:lab8): failed to connect to the docker API at unix:///var/run/docker.sock; check if the path is correct and if the daemon is running: dial unix /var/run/docker.sock: connect: no such file or directory
	* containerd error: containerd socket not found: /run/containerd/containerd.sock
	* podman error: unable to initialize Podman client: no podman socket found: stat podman/podman.sock: no such file or directory
	* remote error: GET https://index.docker.io/v2/library/lista-zakupow/manifests/lab8: UNAUTHORIZED: authentication required; [map[Action:pull Class: Name:library/lista-zakupow Type:repository]]
```


*Z3 Trivy lista-zakupow:lab8 (własny) przez tar:*

```
krzysztof@25940 lista-zakupow % docker save lista-zakupow:lab8 -o ~/lista-zakupow-lab8.tar
krzysztof@25940 lista-zakupow % docker run --rm -v "$HOME/lista-zakupow-lab8.tar:/work/lista-zakupow-lab8.tar:ro" aquasec/trivy image --input /work/lista-zakupow-lab8.tar --severity HIGH,CRITICAL
2026-12-04T17:24:37Z	INFO	[vulndb] Need to update DB
2026-12-04T17:24:37Z	INFO	[vulndb] Downloading vulnerability DB...
2026-12-04T17:24:37Z	INFO	[vulndb] Downloading artifact...	repo="mirror.gcr.io/aquasec/trivy-db:2"
2.68 MiB / 142.90 MiB [->____________________________________________________________] 1.88% ? p/s ?8.61 MiB / 142.90 MiB [--->__________________________________________________________] 6.03% ? p/s ?14.08 MiB / 142.90 MiB [------>______________________________________________________] 9.85% ? p/s ?20.99 MiB / 142.90 MiB [------>________________________________________] 14.69% 30.53 MiB p/s ETA 3s27.92 MiB / 142.90 MiB [--------->_____________________________________] 19.54% 30.53 MiB p/s ETA 3s34.80 MiB / 142.90 MiB [----------->___________________________________] 24.35% 30.53 MiB p/s ETA 3s41.32 MiB / 142.90 MiB [------------->_________________________________] 28.92% 30.75 MiB p/s ETA 3s47.84 MiB / 142.90 MiB [--------------->_______________________________] 33.48% 30.75 MiB p/s ETA 3s54.67 MiB / 142.90 MiB [----------------->_____________________________] 38.26% 30.75 MiB p/s ETA 2s61.45 MiB / 142.90 MiB [-------------------->__________________________] 43.00% 30.93 MiB p/s ETA 2s68.26 MiB / 142.90 MiB [---------------------->________________________] 47.77% 30.93 MiB p/s ETA 2s75.07 MiB / 142.90 MiB [------------------------>______________________] 52.54% 30.93 MiB p/s ETA 2s81.92 MiB / 142.90 MiB [-------------------------->____________________] 57.33% 31.13 MiB p/s ETA 1s88.82 MiB / 142.90 MiB [----------------------------->_________________] 62.15% 31.13 MiB p/s ETA 1s95.70 MiB / 142.90 MiB [------------------------------->_______________] 66.97% 31.13 MiB p/s ETA 1s102.56 MiB / 142.90 MiB [--------------------------------->____________] 71.77% 31.34 MiB p/s ETA 1s109.46 MiB / 142.90 MiB [----------------------------------->__________] 76.60% 31.34 MiB p/s ETA 1s116.36 MiB / 142.90 MiB [------------------------------------->________] 81.43% 31.34 MiB p/s ETA 0s123.18 MiB / 142.90 MiB [--------------------------------------->______] 86.20% 31.54 MiB p/s ETA 0s130.03 MiB / 142.90 MiB [----------------------------------------->____] 91.00% 31.54 MiB p/s ETA 0s136.79 MiB / 142.90 MiB [-------------------------------------------->_] 95.73% 31.54 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.62 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.62 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.62 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.58 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.58 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.58 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 27.67 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 27.67 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 27.67 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 25.89 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 25.89 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-----------------------------------------------] 100.00% 22.79 MiB p/s 6.5s2026-12-04T17:24:44Z	INFO	[vulndb] Artifact successfully downloaded	repo="mirror.gcr.io/aquasec/trivy-db:2"
2026-12-04T17:24:44Z	INFO	[vuln] Vulnerability scanning is enabled
2026-12-04T17:24:44Z	INFO	[secret] Secret scanning is enabled
2026-12-04T17:24:44Z	INFO	[secret] If your scanning is slow, please try '--scanners vuln' to disable secret scanning
2026-12-04T17:24:44Z	INFO	[secret] Please see https://trivy.dev/docs/v0.77/guide/scanner/secret#recommendation for faster secret detection
2026-12-04T17:24:44Z	INFO	Detected OS	family="alpine" version="3.20.10"
2026-12-04T17:24:44Z	INFO	[alpine] Detecting vulnerabilities...	os_version="3.20" repository="3.20" pkg_num=25
2026-12-04T17:24:44Z	INFO	Number of language-specific files	num=1
2026-12-04T17:24:44Z	INFO	[node-pkg] Detecting vulnerabilities...
2026-12-04T17:24:44Z	WARN	Using severities from other vendors for some vulnerabilities. Read https://trivy.dev/docs/v0.77/guide/scanner/vulnerability#severity-selection for details.
2026-12-04T17:24:44Z	WARN	This OS version is no longer supported by the distribution	family="alpine" version="3.20.10"
2026-12-04T17:24:44Z	WARN	The vulnerability detection may be insufficient because security updates are not provided
2026-12-04T17:24:44Z	INFO	Table result includes only package filenames. Use '--format json' option to get the full path to the package file.

Report Summary

┌───────────────────────────────────────────────────────────┬──────────┬─────────────────┬─────────┐
│                          Target                           │   Type   │ Vulnerabilities │ Secrets │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ /work/lista-zakupow-lab8.tar (alpine 3.20.10)             │  alpine  │        2        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/accepts/package.json                     │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/array-flatten/package.json               │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/body-parser/package.json                 │ node-pkg │        1        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/bytes/package.json                       │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/call-bind-apply-helpers/package.json     │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/call-bound/package.json                  │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/content-disposition/package.json         │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/content-type/package.json                │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/cookie-signature/package.json            │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/cookie/package.json                      │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/debug/package.json                       │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/depd/package.json                        │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/destroy/package.json                     │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/dunder-proto/package.json                │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/ee-first/package.json                    │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/encodeurl/package.json                   │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/es-define-property/package.json          │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/es-errors/package.json                   │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/es-object-atoms/package.json             │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/escape-html/package.json                 │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/etag/package.json                        │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/express/package.json                     │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/finalhandler/package.json                │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/forwarded/package.json                   │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/fresh/package.json                       │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/function-bind/package.json               │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/get-intrinsic/package.json               │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/get-proto/package.json                   │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/gopd/package.json                        │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/has-symbols/package.json                 │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/hasown/package.json                      │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/http-errors/package.json                 │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/iconv-lite/package.json                  │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/inherits/package.json                    │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/ipaddr.js/package.json                   │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/math-intrinsics/package.json             │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/media-typer/package.json                 │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/merge-descriptors/package.json           │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/methods/package.json                     │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/mime-db/package.json                     │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/mime-types/package.json                  │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/mime/package.json                        │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/ms/package.json                          │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/negotiator/package.json                  │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/object-inspect/package.json              │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/on-finished/package.json                 │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/parseurl/package.json                    │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/path-to-regexp/package.json              │ node-pkg │        1        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/proxy-addr/package.json                  │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/qs/package.json                          │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/range-parser/package.json                │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/raw-body/package.json                    │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/safe-buffer/package.json                 │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/safer-buffer/package.json                │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/send/node_modules/encodeurl/package.json │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/send/node_modules/ms/package.json        │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/send/package.json                        │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/serve-static/package.json                │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/setprototypeof/package.json              │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/side-channel-list/package.json           │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/side-channel-map/package.json            │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/side-channel-weakmap/package.json        │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/side-channel/package.json                │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/statuses/package.json                    │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/toidentifier/package.json                │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/type-is/package.json                     │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/unpipe/package.json                      │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/utils-merge/package.json                 │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/node_modules/vary/package.json                        │ node-pkg │        0        │    -    │
├───────────────────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ app/package.json                                          │ node-pkg │        0        │    -    │
└───────────────────────────────────────────────────────────┴──────────┴─────────────────┴─────────┘
Legend:
- '-': Not scanned
- '0': Clean (no security findings detected)


/work/lista-zakupow-lab8.tar (alpine 3.20.10)
=============================================
Total: 2 (HIGH: 2, CRITICAL: 0)

┌────────────┬─────────────────┬──────────┬────────┬───────────────────┬───────────────┬──────────────────────────────────────────────────────────────┐
│  Library   │  Vulnerability  │ Severity │ Status │ Installed Version │ Fixed Version │                            Title                             │
├────────────┼─────────────────┼──────────┼────────┼───────────────────┼───────────────┼──────────────────────────────────────────────────────────────┤
│ musl       │ CVE-2026-107891 │ HIGH     │ fixed  │ 1.2.5-r3          │ 1.2.5-r4      │ musl: musl: Arbitrary code execution via integer overflow in │
│            │                 │          │        │                   │               │ regcomp                                                      │
│            │                 │          │        │                   │               │ https://avd.aquasec.com/nvd/cve-2026-107891                  │
├────────────┤                 │          │        │                   │               │                                                              │
│ musl-utils │                 │          │        │                   │               │                                                              │
│            │                 │          │        │                   │               │                                                              │
│            │                 │          │        │                   │               │                                                              │
└────────────┴─────────────────┴──────────┴────────┴───────────────────┴───────────────┴──────────────────────────────────────────────────────────────┘

Node.js (node-pkg)
==================
Total: 2 (HIGH: 2, CRITICAL: 0)

┌───────────────────────────────┬─────────────────┬──────────┬────────┬───────────────────┬───────────────┬────────────────────────────────────────────────────────────┐
│            Library            │  Vulnerability  │ Severity │ Status │ Installed Version │ Fixed Version │                           Title                            │
├───────────────────────────────┼─────────────────┼──────────┼────────┼───────────────────┼───────────────┼────────────────────────────────────────────────────────────┤
│ body-parser (package.json)    │ CVE-2026-111181 │ HIGH     │ fixed  │ 1.20.3            │ 2.4.0, 1.20.9 │ body-parser: body-parser: Denial of Service via unhandled  │
│                               │                 │          │        │                   │               │ decompression stream error                                 │
│                               │                 │          │        │                   │               │ https://avd.aquasec.com/nvd/cve-2026-111181                │
├───────────────────────────────┼─────────────────┤          │        ├───────────────────┼───────────────┼────────────────────────────────────────────────────────────┤
│ path-to-regexp (package.json) │ CVE-2026-4867   │          │        │ 0.1.12            │ 0.1.13        │ path-to-regexp: path-to-regexp: Denial of Service via      │
│                               │                 │          │        │                   │               │ catastrophic backtracking from malformed URL parameters... │
│                               │                 │          │        │                   │               │ https://avd.aquasec.com/nvd/cve-2026-4867                  │
└───────────────────────────────┴─────────────────┴──────────┴────────┴───────────────────┴───────────────┴────────────────────────────────────────────────────────────┘
```


*Z3 Trivy bitnami/nginx:latest (społecznościowy):*

```
krzysztof@25940 lista-zakupow % docker run --rm aquasec/trivy image --severity HIGH,CRITICAL bitnami/nginx:latest
2026-12-04T17:24:49Z	INFO	[vulndb] Need to update DB
2026-12-04T17:24:49Z	INFO	[vulndb] Downloading vulnerability DB...
2026-12-04T17:24:49Z	INFO	[vulndb] Downloading artifact...	repo="mirror.gcr.io/aquasec/trivy-db:2"
2.53 MiB / 142.90 MiB [->____________________________________________________________] 1.77% ? p/s ?9.48 MiB / 142.90 MiB [---->_________________________________________________________] 6.64% ? p/s ?16.06 MiB / 142.90 MiB [------>_____________________________________________________] 11.24% ? p/s ?22.54 MiB / 142.90 MiB [------->_______________________________________] 15.77% 33.29 MiB p/s ETA 3s28.71 MiB / 142.90 MiB [--------->_____________________________________] 20.09% 33.29 MiB p/s ETA 3s35.49 MiB / 142.90 MiB [----------->___________________________________] 24.83% 33.29 MiB p/s ETA 3s42.32 MiB / 142.90 MiB [------------->_________________________________] 29.62% 33.28 MiB p/s ETA 3s49.13 MiB / 142.90 MiB [---------------->______________________________] 34.38% 33.28 MiB p/s ETA 2s55.89 MiB / 142.90 MiB [------------------>____________________________] 39.11% 33.28 MiB p/s ETA 2s62.66 MiB / 142.90 MiB [-------------------->__________________________] 43.85% 33.32 MiB p/s ETA 2s69.50 MiB / 142.90 MiB [---------------------->________________________] 48.63% 33.32 MiB p/s ETA 2s76.31 MiB / 142.90 MiB [------------------------->_____________________] 53.40% 33.32 MiB p/s ETA 1s83.09 MiB / 142.90 MiB [--------------------------->___________________] 58.15% 33.36 MiB p/s ETA 1s89.87 MiB / 142.90 MiB [----------------------------->_________________] 62.89% 33.36 MiB p/s ETA 1s96.55 MiB / 142.90 MiB [------------------------------->_______________] 67.57% 33.36 MiB p/s ETA 1s103.29 MiB / 142.90 MiB [--------------------------------->____________] 72.28% 33.38 MiB p/s ETA 1s109.97 MiB / 142.90 MiB [----------------------------------->__________] 76.96% 33.38 MiB p/s ETA 0s116.60 MiB / 142.90 MiB [------------------------------------->________] 81.60% 33.38 MiB p/s ETA 0s123.34 MiB / 142.90 MiB [--------------------------------------->______] 86.32% 33.39 MiB p/s ETA 0s130.06 MiB / 142.90 MiB [----------------------------------------->____] 91.02% 33.39 MiB p/s ETA 0s136.68 MiB / 142.90 MiB [------------------------------------------->__] 95.65% 33.39 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 33.33 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 33.33 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 33.33 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.18 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.18 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 31.18 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.17 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.17 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 29.17 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 27.29 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-------------------------------------------->] 100.00% 27.29 MiB p/s ETA 0s142.90 MiB / 142.90 MiB [-----------------------------------------------] 100.00% 22.97 MiB p/s 6.4s2026-12-04T17:24:55Z	INFO	[vulndb] Artifact successfully downloaded	repo="mirror.gcr.io/aquasec/trivy-db:2"
2026-12-04T17:24:55Z	INFO	[vuln] Vulnerability scanning is enabled
2026-12-04T17:24:55Z	INFO	[secret] Secret scanning is enabled
2026-12-04T17:24:55Z	INFO	[secret] If your scanning is slow, please try '--scanners vuln' to disable secret scanning
2026-12-04T17:24:55Z	INFO	[secret] Please see https://trivy.dev/docs/v0.77/guide/scanner/secret#recommendation for faster secret detection
2026-12-04T17:24:59Z	INFO	Detected OS	family="photon" version="5.0"
2026-12-04T17:24:59Z	INFO	[photon] Detecting vulnerabilities...	os_version="5.0" pkg_num=79
2026-12-04T17:24:59Z	INFO	Number of language-specific files	num=4
2026-12-04T17:24:59Z	INFO	[bitnami] Detecting vulnerabilities...
2026-12-04T17:24:59Z	INFO	[gobinary] Detecting vulnerabilities...

Report Summary

┌───────────────────────────────────────────────┬──────────┬─────────────────┬─────────┐
│                    Target                     │   Type   │ Vulnerabilities │ Secrets │
├───────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ bitnami/nginx:latest (photon 5.0)             │  photon  │       16        │    -    │
├───────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ opt/bitnami/common                            │ bitnami  │        0        │    -    │
├───────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ opt/bitnami/common/.spdx-render-template.spdx │ gobinary │        0        │    -    │
├───────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ opt/bitnami/common/bin/render-template        │ gobinary │        0        │    -    │
├───────────────────────────────────────────────┼──────────┼─────────────────┼─────────┤
│ opt/bitnami/nginx                             │ bitnami  │        0        │    -    │
└───────────────────────────────────────────────┴──────────┴─────────────────┴─────────┘
Legend:
- '-': Not scanned
- '0': Clean (no security findings detected)


bitnami/nginx:latest (photon 5.0)
=================================
Total: 16 (HIGH: 16, CRITICAL: 0)

┌──────────────┬─────────────────┬──────────┬────────┬───────────────────┬────────────────┬──────────────────────────────────────────────────────────────┐
│   Library    │  Vulnerability  │ Severity │ Status │ Installed Version │ Fixed Version  │                            Title                             │
├──────────────┼─────────────────┼──────────┼────────┼───────────────────┼────────────────┼──────────────────────────────────────────────────────────────┤
│ openssl      │ CVE-2026-107493 │ HIGH     │ fixed  │ 3.5.9-3.ph5       │ 3.5.10-0.4.ph5 │ openssl: openssl: Denial of Service via malformed PEM data   │
│              │                 │          │        │                   │                │ in PEM_X509_INFO_read_bio_ex                                 │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-107493                  │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-107494 │          │        │                   │                │ openssl: OpenSSL: Denial of Service via unbounded QUIC frame │
│              │                 │          │        │                   │                │ queueing                                                     │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-107494                  │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-107496 │          │        │                   │                │ openssl: openssl: Denial of Service via crafted EC           │
│              │                 │          │        │                   │                │ certificate in CMS encryption...                             │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-107496                  │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-121482 │          │        │                   │                │ openssl: openssl: Denial of Service via crafted CMS or       │
│              │                 │          │        │                   │                │ PKCS#7 SignedData message...                                 │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-121482                  │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-124709 │          │        │                   │                │ openssl: openssl: Denial of Service via memory leak in QUIC  │
│              │                 │          │        │                   │                │ stream handling...                                           │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-124709                  │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-84786  │          │        │                   │                │ openssl: OpenSSL: Denial of Service via NULL pointer         │
│              │                 │          │        │                   │                │ dereference during DANE TLSA...                              │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-84786                   │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-88823  │          │        │                   │                │ openssl: OpenSSL: Message authentication bypass via          │
│              │                 │          │        │                   │                │ zero-length AAD update                                       │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-88823                   │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-95692  │          │        │                   │                │ openssl: OpenSSL: Denial of Service via out-of-bounds read   │
│              │                 │          │        │                   │                │ in AES-GCM-SIV                                               │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-95692                   │
├──────────────┼─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│ openssl-libs │ CVE-2026-107493 │          │        │                   │                │ openssl: openssl: Denial of Service via malformed PEM data   │
│              │                 │          │        │                   │                │ in PEM_X509_INFO_read_bio_ex                                 │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-107493                  │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-107494 │          │        │                   │                │ openssl: OpenSSL: Denial of Service via unbounded QUIC frame │
│              │                 │          │        │                   │                │ queueing                                                     │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-107494                  │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-107496 │          │        │                   │                │ openssl: openssl: Denial of Service via crafted EC           │
│              │                 │          │        │                   │                │ certificate in CMS encryption...                             │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-107496                  │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-121482 │          │        │                   │                │ openssl: openssl: Denial of Service via crafted CMS or       │
│              │                 │          │        │                   │                │ PKCS#7 SignedData message...                                 │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-121482                  │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-124709 │          │        │                   │                │ openssl: openssl: Denial of Service via memory leak in QUIC  │
│              │                 │          │        │                   │                │ stream handling...                                           │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-124709                  │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-84786  │          │        │                   │                │ openssl: OpenSSL: Denial of Service via NULL pointer         │
│              │                 │          │        │                   │                │ dereference during DANE TLSA...                              │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-84786                   │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-88823  │          │        │                   │                │ openssl: OpenSSL: Message authentication bypass via          │
│              │                 │          │        │                   │                │ zero-length AAD update                                       │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-88823                   │
│              ├─────────────────┤          │        │                   │                ├──────────────────────────────────────────────────────────────┤
│              │ CVE-2026-95692  │          │        │                   │                │ openssl: OpenSSL: Denial of Service via out-of-bounds read   │
│              │                 │          │        │                   │                │ in AES-GCM-SIV                                               │
│              │                 │          │        │                   │                │ https://avd.aquasec.com/nvd/cve-2026-95692                   │
└──────────────┴─────────────────┴──────────┴────────┴───────────────────┴────────────────┴──────────────────────────────────────────────────────────────┘
krzysztof@25940 lista-zakupow % rm ~/lista-zakupow-lab8.tar
```


| Obraz | Typ | System | HIGH/CRITICAL w systemie | HIGH/CRITICAL w pakietach aplikacji |
|-------|-----|--------|--------------------------|-------------------------------------|
| `python:3.11-slim` | oficjalny | Debian 13.8 | 54 / 0 (m.in. util-linux, ncurses, openssl, systemd, sqlite, perl) | 2 / 0 (Python: `jaraco.context`, `wheel`) |
| `lista-zakupow:lab8` | własny | Alpine 3.20.10 | 2 / 0 (`musl`, `musl-utils`) | 2 / 0 (Node.js: `body-parser` 1.20.3, `path-to-regexp` 0.1.12) |
| `bitnami/nginx:latest` | społecznościowy | Photon 5.0 | 16 / 0 (`openssl`, `openssl-libs`) | 0 |

Porównanie: najwięcej podatności ma oficjalny `python:3.11-slim` - nawet wersja slim Debiana niesie dużo bibliotek systemowych, których aplikacja nie używa. Własny obraz na Alpine ma tylko 4 HIGH, ale Trivy ostrzega, że Alpine 3.20 nie jest już wspierane (`This OS version is no longer supported by the distribution`), więc kolejne poprawki bezpieczeństwa nie będą wydawane. Obraz społecznościowy Bitnami ma 16 HIGH wyłącznie w OpenSSL (8 CVE w dwóch pakietach), wszystkie z dostępną poprawką `3.5.10-0.4.ph5`.

Proponowane poprawki:

- `lista-zakupow:lab8`: zmiana bazy na wspierane `alpine:3.24` (w repozytorium jest `nodejs` 24.22.3, nowszy niż v20 z 3.20) oraz podniesienie `express` z 4.21.2 do 4.22.3 i odświeżenie `package-lock.json` - ta wersja wymaga `path-to-regexp` ~0.1.13 i `body-parser` ~1.20.5, co pozwala pobrać wersje z poprawkami (0.1.13 i 1.20.9); `musl` 1.2.5-r4 przyjdzie z nowszą bazą lub z `apk upgrade --no-cache musl` w obrazie;
- `python:3.11-slim`: przypięcie aktualnego digestu i regularne przebudowywanie obrazu, a dla aplikacji, które nie potrzebują narzędzi Debiana, przejście na `python:3.11-alpine` lub obraz distroless; aktualizacja `wheel` (0.46.2) i `jaraco.context` (6.1.0) w obrazie;
- `bitnami/nginx:latest`: zamiast `latest` przypiąć konkretną wersję i przejść na nowszy build z OpenSSL 3.5.10, a gdy obraz nie jest aktualizowany - użyć oficjalnego `nginx:alpine`;
- dla wszystkich: skan Trivy w CI z progiem `--exit-code 1 --severity CRITICAL,HIGH`, żeby obraz z nowymi podatnościami nie trafiał na produkcję.

**Screenshot:**

![Trivy: lista-zakupow:lab8 przez tar - 2 HIGH w Alpine (musl) i 2 HIGH w pakietach Node.js](images/zadanie-3.png)

![Trivy HIGH/CRITICAL: bitnami/nginx:latest (Photon 5.0) - koniec tabeli podatności OpenSSL](images/zadanie-3b.png)

---

#### 4. Pliki konfiguracyjne

Wybrane pliki w `pliki/` (optimize, z2-secure), własny projekt z lab 7 z `Dockerfile.lab8` w `pliki/lista-zakupow/`, pełny log Z1 w sekcji 3 (Wynik działania zadania 1) oraz pełne logi skanów w [`pliki/skany/`](pliki/skany/).

---

#### 5. Napotkane problemy i ich rozwiązania


| Problem | Rozwiązanie |
|---------|-------------|
| `docker scout` nie był zainstalowany jako plugin | Zainstalowano CLI plugin v1.29.0 do `~/.docker/cli-plugins/`; Hub już zalogowany (`krzysztofstasiak`) - skany OK bez ponownego logowania. |
| Docker Bench: brak połączenia z daemonem na Colima | Pozostawiono wynik polecenia z instrukcji; gniazdo Dockera w Colima jest w `~/.colima/default/docker.sock`, nie `/var/run/docker.sock`. |
| Trivy `lista-zakupow:lab8` lokalnie: brak docker.sock w kontenerze | Skan przez `docker save` + `trivy --input` (mount z `$HOME`). |
| Wieloliniowe `python -c` z instrukcji w zsh (prompt `dquote>`) | Ponowiony test przez plik `memtest.py`; exit 137 = OOM kill przy `--memory=64m`. |
| Mount `/tmp/...` w Colima bywa katalogiem w kontenerze | Użyto plików z `$HOME`. |


---

#### 6. Wnioski


Alpine/slim i multi-stage wyraźnie zmniejszają rozmiar obrazu i liczbę CVE - własna Lista zakupów zeszła z 359MB do 95.4MB, a jej skan pokazał tylko 4 HIGH wobec 56 w `python:3.11-slim`. Skan pokazał też, że minimalny obraz trzeba utrzymywać: baza `alpine:3.20` jest już bez wsparcia, a zależności npm wymagają aktualizacji. Scout/Trivy potwierdzają przewagę minimalnych baz. Hardening runtime (USER, read-only, limity, cap-drop) jest prosty w CLI. Na Colima audyt Bench i skan lokalnych obrazów Trivy wymagają świadomości ścieżki docker.sock - polecenia z instrukcji kończą się tu błędem połączenia z demonem.


---

#### 7. Bibliografia / źródła

- [Docker Scout](https://docs.docker.com/scout/)
- [Trivy](https://trivy.dev/)
- [Hadolint](https://github.com/hadolint/hadolint)
