### Sprawozdanie z laboratorium nr 10

**Przedmiot:** Aplikacje w środowisku kontenerowym  
**Temat:** Powtórzenie materiału i przygotowanie do egzaminu  
**Data wykonania:** 08.11.2026  
**Autor:** Krzysztof Stasiak  
**Numer indeksu:** 25940  
**Grupa:** 235IC_AI

---

#### 1. Cel laboratorium

Celem było powtórzenie całego materiału kursu: wykonanie wybranych ćwiczeń z kursu DevOps with Docker (części 1-3) oraz dwunastu zadań egzaminacyjnych obejmujących budowanie obrazów, kopiowanie plików, `ENTRYPOINT`/`CMD`, Docker Compose z bazą danych, instrukcje `ADD`/`COPY`/`WORKDIR`, `docker inspect` i `docker logs`, sieci, wolumeny, publikację obrazu w Docker Hub i dobre praktyki. Na końcu przewidziano sprzątanie środowiska.

---

#### 2. Wstęp teoretyczny

Obraz jest niezmiennym szablonem złożonym z warstw, a kontener to uruchomiona instancja obrazu z własną warstwą zapisu - z jednego obrazu można uruchomić wiele kontenerów. `ENTRYPOINT` określa program uruchamiany w kontenerze, a `CMD` jego domyślne argumenty, które można nadpisać przy `docker run`. Dane zapisane w warstwie kontenera znikają razem z nim, dlatego trwałe dane trzymane są w wolumenach. Kontenery w tej samej sieci użytkownika rozwiązują swoje nazwy przez wbudowany DNS Dockera, a kontenery z innych sieci są od nich odizolowane. Docker Compose opisuje wiele usług, sieci i wolumenów w jednym pliku YAML. Rejestr (np. Docker Hub) przechowuje obrazy pod nazwą `użytkownik/repozytorium:tag`.

Ćwiczenia wykonano na macOS (Apple Silicon) z Dockerem w Colima. Zadania egzaminacyjne wykonano w katalogu `~/docker-exam`, a materiały kursu DevOps with Docker czytano w wersji polskiej, a część 3 po angielsku, bo nie ma jej polskiego tłumaczenia. Jako „własny projekt” w ćwiczeniu 3.10 wykorzystano projekt „Książka kucharska” z laboratorium 9. Obrazy `devopsdockeruh/simple-web-service` są dostępne tylko dla `linux/amd64`, więc Docker uruchamia je w emulacji i wypisuje ostrzeżenie o niedopasowanej platformie - kurs opisuje to w sekcji „Niedopasowana platforma hosta”. Pliki zadań znajdują się w [`pliki/docker-exam/`](pliki/docker-exam/), pełne logi terminala w sekcjach „Wynik działania” poszczególnych ćwiczeń.

---

#### 3. Przebieg ćwiczeń

##### Część 1: DevOps with Docker - wybrane ćwiczenia

##### Ćwiczenie 1.1 - Part 1: ćwiczenia 1.3 (Secret message) i 1.10 (Ports open)

**Opis:** Z części 1 wybrano dwa ćwiczenia z sekcji 2 i 5. W ćwiczeniu 1.3 uruchomiono w tle kontener `devopsdockeruh/simple-web-service:ubuntu`, wejście do niego wykonano interaktywnie przez `docker exec -it ... bash`, a logi śledzono poleceniem `tail -f ./text.log`. Co 10 sekund w logu pojawia się sekretna wiadomość: **„You can find the source code here: https://github.com/docker-hy”**. Śledzenie przerwano klawiszami Ctrl+C (widoczne `^C`) i wyjściem z powłoki kontenera. W ćwiczeniu 1.10 ten sam obraz uruchomiono z argumentem `server` i opublikowano port kontenera 8080 na porcie hosta 8181 (port 8080 jest potrzebny Adminerowi w zadaniu 4). Odpowiedź sprawdzono przez `curl` i w przeglądarce, a `docker logs` pokazuje obsłużone żądania.

**Użyte polecenia:**

```bash
cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/devops-with-docker/part-1
ls
sed -n '172,186p' section-2.pl.md
docker run -d --name secret-message devopsdockeruh/simple-web-service:ubuntu
docker ps --filter name=secret-message
docker exec -it secret-message bash
# wewnątrz kontenera:
ls -l
tail -f ./text.log
exit
# z powrotem na hoście:
sed -n '79,92p' section-5.pl.md
docker run -d --name ports-open -p 8181:8080 devopsdockeruh/simple-web-service server
curl -s http://localhost:8181/egzamin/cwiczenie-1-10; echo
open -a Safari http://localhost:8181/egzamin/cwiczenie-1-10
docker logs ports-open
docker stop secret-message ports-open && docker rm secret-message ports-open
```

**Wynik działania:**

```text
krzysztof@25940 ~ % cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/devops-with-docker/part-1
krzysztof@25940 part-1 % ls
index.md	section-1.md	section-2.md	section-3.md	section-4.md	section-5.md	section-6.md	section-7.md
index.pl.md	section-1.pl.md	section-2.pl.md	section-3.pl.md	section-4.pl.md	section-5.pl.md	section-6.pl.md	section-7.pl.md
krzysztof@25940 part-1 % sed -n '172,186p' section-2.pl.md
### Ćwiczenie 1.3

::::info Exercise 1.3: Secret message

Skoro się rozgrzaliśmy, czas wejść do kontenera w trakcie jego działania!

Obraz `devopsdockeruh/simple-web-service:ubuntu` uruchomi kontener, który zapisuje logi do pliku. Wejdź do działającego kontenera i użyj `tail -f ./text.log`, aby śledzić logi. Co 10 sekund zegar wyśle Ci „sekretną wiadomość”.

Prześlij sekretne hasło i użyte polecenia w odpowiedzi.

::::

## Niedopasowana platforma hosta

Jeśli pracujesz na Macu M1/M2, bardzo prawdopodobne, że zobaczysz poniższe ostrzeżenie podczas uruchamiania obrazu _devopsdockeruh/simple-web-service:ubuntu_:
krzysztof@25940 part-1 % docker run -d --name secret-message devopsdockeruh/simple-web-service:ubuntu
WARNING: The requested image's platform (linux/amd64) does not match the detected host platform (linux/arm64/v8) and no specific platform was requested
4bbd6fb18d619fd5692c461a077ae865ddf2100c38ff4f61000e88fadaa9211d
krzysztof@25940 part-1 % docker ps --filter name=secret-message
CONTAINER ID   IMAGE                                      COMMAND                 CREATED         STATUS        PORTS     NAMES
4bbd6fb18d61   devopsdockeruh/simple-web-service:ubuntu   "/usr/src/app/server"   2 seconds ago   Up 1 second             secret-message
krzysztof@25940 part-1 % docker exec -it secret-message bash
root@4bbd6fb18d61:/usr/src/app# ls -l
total 9856
-rwxr-xr-x 1 root root 10085718 Mar 14  2021 server
-rw-r--r-- 1 root root      265 Dec  5 18:50 text.log
root@4bbd6fb18d61:/usr/src/app# tail -f ./text.log
2026-12-05 18:50:19 +0000 UTC
2026-12-05 18:50:21 +0000 UTC
2026-12-05 18:50:23 +0000 UTC
2026-12-05 18:50:25 +0000 UTC
2026-12-05 18:50:27 +0000 UTC
Secret message is: 'You can find the source code here: https://github.com/docker-hy'
2026-12-05 18:50:29 +0000 UTC
2026-12-05 18:50:31 +0000 UTC
2026-12-05 18:50:33 +0000 UTC
2026-12-05 18:50:35 +0000 UTC
2026-12-05 18:50:37 +0000 UTC
Secret message is: 'You can find the source code here: https://github.com/docker-hy'
2026-12-05 18:50:39 +0000 UTC
2026-12-05 18:50:41 +0000 UTC
2026-12-05 18:50:43 +0000 UTC
2026-12-05 18:50:45 +0000 UTC
2026-12-05 18:50:47 +0000 UTC
Secret message is: 'You can find the source code here: https://github.com/docker-hy'
2026-12-05 18:50:49 +0000 UTC
2026-12-05 18:50:51 +0000 UTC
2026-12-05 18:50:53 +0000 UTC
2026-12-05 18:50:55 +0000 UTC
2026-12-05 18:50:57 +0000 UTC
Secret message is: 'You can find the source code here: https://github.com/docker-hy'
2026-12-05 18:50:59 +0000 UTC
^C

root@4bbd6fb18d61:/usr/src/app#
root@4bbd6fb18d61:/usr/src/app# exit
exit
krzysztof@25940 part-1 % sed -n '79,92p' section-5.pl.md
## Ćwiczenie 1.10

::::info Exercise 1.10: Ports open

W tym ćwiczeniu nie tworzymy nowego Dockerfile.

Obraz `devopsdockeruh/simple-web-service` uruchomi usługę webową na porcie `8080`, gdy dostanie argument „server”. W [Ćwiczeniu 1.8](/part-1/section-3#exercises-17---18) stworzyłeś już obraz, który można użyć do uruchomienia usługi bez argumentów.

Użyj teraz flagi -p, aby uzyskać dostęp do treści w przeglądarce. Wyjście w przeglądarce powinno wyglądać mniej więcej tak:
`{ message: "You connected to the following path: ...`

Prześlij komendy, których użyłeś w tym ćwiczeniu.

::::
krzysztof@25940 part-1 % docker run -d --name ports-open -p 8181:8080 devopsdockeruh/simple-web-service server
WARNING: The requested image's platform (linux/amd64) does not match the detected host platform (linux/arm64/v8) and no specific platform was requested
246730c3487d4ea5d61c74d162e579b7a530bad90d08e3a179b3aecdc32c4f12
krzysztof@25940 part-1 % curl -s http://localhost:8181/egzamin/cwiczenie-1-10; echo
{"message":"You connected to the following path: /egzamin/cwiczenie-1-10","path":"/egzamin/cwiczenie-1-10"}
krzysztof@25940 part-1 % open -a Safari http://localhost:8181/egzamin/cwiczenie-1-10
krzysztof@25940 part-1 % docker logs ports-open
[GIN-debug] [WARNING] Creating an Engine instance with the Logger and Recovery middleware already attached.

[GIN-debug] [WARNING] Running in "debug" mode. Switch to "release" mode in production.
 - using env:	export GIN_MODE=release
 - using code:	gin.SetMode(gin.ReleaseMode)

[GIN-debug] GET    /*path                    --> server.Start.func1 (3 handlers)
[GIN-debug] Listening and serving HTTP on :8080
[GIN] 2026/12/05 - 18:51:09 | 200 |       3.546ms |      172.17.0.1 | GET      "/egzamin/cwiczenie-1-10"
[GIN] 2026/12/05 - 18:51:11 | 200 |         211µs |      172.17.0.1 | GET      "/egzamin/cwiczenie-1-10"
[GIN] 2026/12/05 - 18:51:11 | 200 |         135µs |      172.17.0.1 | GET      "/apple-touch-icon-precomposed.png"
[GIN] 2026/12/05 - 18:51:11 | 200 |          34µs |      172.17.0.1 | GET      "/apple-touch-icon.png"
[GIN] 2026/12/05 - 18:51:11 | 200 |          47µs |      172.17.0.1 | GET      "/favicon.ico"
krzysztof@25940 part-1 % docker stop secret-message ports-open && docker rm secret-message ports-open
secret-message
ports-open
secret-message
ports-open
```

**Screenshot:**

![Ćwiczenie 1.3 - sekretna wiadomość w tail -f i przerwanie Ctrl+C](images/screenshot-01.png)

![Ćwiczenie 1.10 - odpowiedź usługi na porcie 8181 w przeglądarce](images/screenshot-01-przegladarka.png)

---

##### Ćwiczenie 1.2 - Part 2: ćwiczenie 2.2 (Docker Compose z `command`)

**Opis:** Z części 2 wybrano ćwiczenie 2.2 z sekcji 1 (migracja do Docker Compose). Plik `docker-compose.yml` uruchamia `devopsdockeruh/simple-web-service` z `command: server` i mapowaniem `8182:8080`. Usługę uruchomiono samym `docker compose up` (na pierwszym planie), sprawdzono zapytaniem z hosta i w przeglądarce (w logu widać żądania `GET`), a następnie zatrzymano klawiszami Ctrl+C - Compose zatrzymał kontener (`Stopping`/`Stopped`), program zakończył się kodem 2. Na końcu `docker compose down` usunął kontener i sieć `dwd-22_default`. Terminal zapisywał w historii pasek skrótów Compose (`w Enable Watch   d Detach`) doklejony do każdej linii wyjścia `docker compose up`; w pliku logu ten pasek i powstałe przez niego puste linie usunięto, treść wyjścia jest bez zmian. Nazwa projektu `dwd-22` powstała z nazwy katalogu `dwd-2.2` (Compose usuwa kropkę).

**Użyte polecenia:**

```bash
cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/devops-with-docker/part-2
sed -n '138,150p' section-1.pl.md
mkdir -p ~/docker-exam/dwd-2.2 && cd ~/docker-exam/dwd-2.2
cat > docker-compose.yml <<'YML'
services:
  simple-web-service:
    image: devopsdockeruh/simple-web-service
    command: server
    ports:
      - "8182:8080"
YML
cat docker-compose.yml
docker compose up
docker compose ps -a
docker compose down
```

**Wynik działania:**

```text
krzysztof@25940 ~ % cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/devops-with-docker/part-2
krzysztof@25940 part-2 % sed -n '138,150p' section-1.pl.md
## Ćwiczenia 2.2 - 2.3

::::info Exercise 2.2

  Przeczytaj, jak dodać command do docker-compose.yml w [dokumentacji](https://docs.docker.com/compose/compose-file/compose-file-v3/#command).

  Znany obraz `devopsdockeruh/simple-web-service` może posłużyć do uruchomienia usługi webowej — zobacz [ćwiczenie 1.10](/part-1/section-5#exercise-110).

  Utwórz docker-compose.yml i użyj go, aby uruchomić usługę tak, aby można było z niej korzystać w przeglądarce.

  Prześlij docker-compose.yml i upewnij się, że działa po prostu po uruchomieniu `docker compose up`

::::
krzysztof@25940 part-2 % mkdir -p ~/docker-exam/dwd-2.2 && cd ~/docker-exam/dwd-2.2
krzysztof@25940 dwd-2.2 % cat > docker-compose.yml <<'YML'
heredoc> services:
heredoc>   simple-web-service:
heredoc>     image: devopsdockeruh/simple-web-service
heredoc>     command: server
heredoc>     ports:
heredoc>       - "8182:8080"
heredoc> YML
krzysztof@25940 dwd-2.2 % cat docker-compose.yml
services:
  simple-web-service:
    image: devopsdockeruh/simple-web-service
    command: server
    ports:
      - "8182:8080"
krzysztof@25940 dwd-2.2 % docker compose up
[+] up 3/3
 ✔ Network dwd-22_default                Created                                                                                                                                0.0s
 ✔ Container dwd-22-simple-web-service-1 Created                                                                                                                                0.0s
 ! simple-web-service                    The requested image's platform (linux/amd64) does not match the detected host platform (linux/arm64/v8) and no specific platform wa... 0.0s
Attaching to simple-web-service-1
simple-web-service-1  | [GIN-debug] [WARNING] Creating an Engine instance with the Logger and Recovery middleware already attached.
simple-web-service-1  |
simple-web-service-1  | [GIN-debug] [WARNING] Running in "debug" mode. Switch to "release" mode in production.
simple-web-service-1  |  - using env:	export GIN_MODE=release
simple-web-service-1  |  - using code:	gin.SetMode(gin.ReleaseMode)
simple-web-service-1  |
simple-web-service-1  | [GIN-debug] GET    /*path                    --> server.Start.func1 (3 handlers)
simple-web-service-1  | [GIN-debug] Listening and serving HTTP on :8080
simple-web-service-1  | [GIN] 2026/12/05 - 18:51:50 | 200 |       4.381ms |      172.19.0.1 | GET      "/"
simple-web-service-1  | [GIN] 2026/12/05 - 18:51:50 | 200 |         222µs |      172.19.0.1 | GET      "/egzamin/cwiczenie-2-2"
simple-web-service-1  | [GIN] 2026/12/05 - 18:51:50 | 200 |         133µs |      172.19.0.1 | GET      "/apple-touch-icon-precomposed.png"
simple-web-service-1  | [GIN] 2026/12/05 - 18:51:50 | 200 |         105µs |      172.19.0.1 | GET      "/apple-touch-icon.png"
simple-web-service-1  | [GIN] 2026/12/05 - 18:51:50 | 200 |          35µs |      172.19.0.1 | GET      "/favicon.ico"
Gracefully Stopping... press Ctrl+C again to force
Container dwd-22-simple-web-service-1 Stopping
Container dwd-22-simple-web-service-1 Stopped
simple-web-service-1 exited with code 2
krzysztof@25940 dwd-2.2 % docker compose ps -a
NAME                          IMAGE                               COMMAND                  SERVICE              CREATED          STATUS                     PORTS
dwd-22-simple-web-service-1   devopsdockeruh/simple-web-service   "/usr/src/app/server…"   simple-web-service   28 seconds ago   Exited (2) 7 seconds ago
krzysztof@25940 dwd-2.2 % docker compose down
[+] down 2/2
 ✔ Container dwd-22-simple-web-service-1 Removed                                                                                                                                0.0s
 ✔ Network dwd-22_default                Removed                                                                                                                                0.1s
```

**Screenshot:**

![Ćwiczenie 2.2 - docker compose up, żądania w logu i zatrzymanie Ctrl+C](images/screenshot-02.png)

![Ćwiczenie 2.2 - usługa z Compose w przeglądarce na porcie 8182](images/screenshot-02-przegladarka.png)

---

##### Ćwiczenie 1.3 - Part 3: bezpieczeństwo i rozmiar obrazu (ćwiczenie 3.10 na własnym projekcie)

**Opis:** Przeczytano sekcje części 3 wskazane w instrukcji:

- **section-1 (Official Images and trust)** - obrazy oficjalne są utrzymywane i przeglądane przez Docker oraz opiekunów projektów; warto sprawdzać, z czego obraz jest zbudowany (Dockerfile, warstwy), przypinać konkretne tagi zamiast `latest` i korzystać z zaufanych źródeł.
- **section-3 (Using a non-root user)** - proces w kontenerze domyślnie działa jako root; dodanie użytkownika i instrukcji `USER` ogranicza skutki ewentualnego włamania do aplikacji.
- **section-4 (Optimizing the image size)** - mniejszy obraz to szybsze pobieranie i mniejsza powierzchnia ataku: łączenie poleceń `RUN`, czyszczenie cache menedżera pakietów, wariant Alpine lub `slim`, multi-stage build i pomijanie zależności deweloperskich.

Ćwiczenie 3.10 (optymalizacje „od bezpieczeństwa do rozmiaru” dla jednego Dockerfile, z dokumentacją wersji przed i po) wykonano na backendzie własnego projektu „Książka kucharska” z laboratorium 9. Wersja „przed” (`Dockerfile.przed`) to typowy pierwszy Dockerfile: pełny obraz `node:22`, `COPY . .` i `npm install`, proces jako root. Wersja „po” (`Dockerfile.po`) to Dockerfile używany w projekcie: `node:22-alpine`, `NODE_ENV=production`, najpierw kopiowane tylko `package*.json` (lepsze wykorzystanie cache), `npm ci --omit=dev` z czyszczeniem cache npm, kopiowane tylko potrzebne pliki aplikacji z właścicielem 1000:1000, `USER 1000:1000` i `HEALTHCHECK`. Oba obrazy zbudowano z tego samego kodu i porównano.

| Cecha | `kk-api:przed` | `kk-api:po` |
|-------|----------------|-------------|
| Obraz bazowy | `node:22` (Debian, pełny) | `node:22-alpine` |
| Rozmiar na dysku / rozmiar zawartości | 1.64GB / 403MB | 249MB / 62.7MB |
| Użytkownik procesu (`id`) | `uid=0(root)` | `uid=1000(node)` |
| Zawartość `/app` | także `Dockerfile.po` i `Dockerfile.przed` (efekt `COPY . .`) | tylko `node_modules`, `package*.json`, `server.js`, `validate.js` |
| Zależności | `npm install` (bez gwarancji zgodności z `package-lock.json`), cache npm zostaje w warstwie | `npm ci --omit=dev` (dokładnie wersje z `package-lock.json`) + `npm cache clean --force` |

**Użyte polecenia:**

```bash
cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/devops-with-docker/part-3
grep -n "^## " section-1.md section-3.md section-4.md
sed -n '308,314p' section-4.md
mkdir -p ~/docker-exam/dwd-3.10 && cd ~/docker-exam/dwd-3.10
cp ~/docker-lab09/ksiazka-kucharska/backend/{package.json,package-lock.json,server.js,validate.js} .
cat > Dockerfile.przed <<'DF'
FROM node:22
WORKDIR /app
COPY . .
RUN npm install
EXPOSE 3000
CMD ["node", "server.js"]
DF
cp ~/docker-lab09/ksiazka-kucharska/backend/Dockerfile Dockerfile.po
ls -l
cat Dockerfile.przed
cat Dockerfile.po
docker build -f Dockerfile.przed -t kk-api:przed .
docker build -f Dockerfile.po -t kk-api:po .
docker images kk-api
docker run --rm kk-api:przed id
docker run --rm kk-api:po id
docker run --rm kk-api:przed ls /app
docker run --rm kk-api:po ls /app
```

**Wynik działania:**

```text
krzysztof@25940 ~ % cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/devops-with-docker/part-3
krzysztof@25940 part-3 % grep -n "^## " section-1.md section-3.md section-4.md
section-1.md:13:## Look into official images
section-3.md:84:## Exercise 3.5
section-4.md:94:## Exercise 3.6
section-4.md:107:## Alpine Linux variant ##
section-4.md:160:## Image with preinstalled environment
section-4.md:212:## Exercise 3.7
section-4.md:228:## Multi-stage builds ##
section-4.md:283:## Exercises 3.8 - 3.10
krzysztof@25940 part-3 % sed -n '308,314p' section-4.md
:::info Exercise 3.10

  Do all or most of the optimizations from security to size for **one** other Dockerfile you have access to, in your own project or for example the ones used in previous "standalone" exercises.

  Please document Dockerfiles both before and after.

:::
krzysztof@25940 part-3 % mkdir -p ~/docker-exam/dwd-3.10 && cd ~/docker-exam/dwd-3.10
krzysztof@25940 dwd-3.10 % cp ~/docker-lab09/ksiazka-kucharska/backend/{package.json,package-lock.json,server.js,validate.js} .
krzysztof@25940 dwd-3.10 % cat > Dockerfile.przed <<'DF'
heredoc> FROM node:22
heredoc> WORKDIR /app
heredoc> COPY . .
heredoc> RUN npm install
heredoc> EXPOSE 3000
heredoc> CMD ["node", "server.js"]
heredoc> DF
krzysztof@25940 dwd-3.10 % cp ~/docker-lab09/ksiazka-kucharska/backend/Dockerfile Dockerfile.po
krzysztof@25940 dwd-3.10 % ls -l
total 128
-rw-r--r--@ 1 krzysztof  staff    469  5 gru 19:52 Dockerfile.po
-rw-r--r--  1 krzysztof  staff     89  5 gru 19:52 Dockerfile.przed
-rw-r--r--@ 1 krzysztof  staff  38661  5 gru 19:52 package-lock.json
-rw-r--r--@ 1 krzysztof  staff    347  5 gru 19:52 package.json
-rw-r--r--@ 1 krzysztof  staff   5958  5 gru 19:52 server.js
-rw-r--r--@ 1 krzysztof  staff   1220  5 gru 19:52 validate.js
krzysztof@25940 dwd-3.10 % cat Dockerfile.przed
FROM node:22
WORKDIR /app
COPY . .
RUN npm install
EXPOSE 3000
CMD ["node", "server.js"]
krzysztof@25940 dwd-3.10 % cat Dockerfile.po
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
krzysztof@25940 dwd-3.10 % docker build -f Dockerfile.przed -t kk-api:przed .
[+] Building 0.8s (9/9) FINISHED                                                                                                                                      docker:colima
 => [internal] load build definition from Dockerfile.przed                                                                                                                     0.0s
 => => transferring dockerfile: 132B                                                                                                                                           0.0s
 => [internal] load metadata for docker.io/library/node:22                                                                                                                     0.7s
 => [internal] load .dockerignore                                                                                                                                              0.0s
 => => transferring context: 2B                                                                                                                                                0.0s
 => [1/4] FROM docker.io/library/node:22@sha256:452a97b71465cc1dfb61eddf8e5f3b6f156bab7de21f37d25d8a61eaccc24844                                                               0.0s
 => => resolve docker.io/library/node:22@sha256:452a97b71465cc1dfb61eddf8e5f3b6f156bab7de21f37d25d8a61eaccc24844                                                               0.0s
 => [internal] load build context                                                                                                                                              0.0s
 => => transferring context: 47.01kB                                                                                                                                           0.0s
 => CACHED [2/4] WORKDIR /app                                                                                                                                                  0.0s
 => CACHED [3/4] COPY . .                                                                                                                                                      0.0s
 => CACHED [4/4] RUN npm install                                                                                                                                               0.0s
 => exporting to image                                                                                                                                                         0.0s
 => => exporting layers                                                                                                                                                        0.0s
 => => exporting manifest sha256:d159f9d830b761eeca0bb4816bb2a5c30b0bf38287e84c36889a717a5748ae28                                                                              0.0s
 => => exporting config sha256:0f2ffebf737639bed5f24ed5139a425ba600e3742c5572a66bd72be714586d4b                                                                                0.0s
 => => exporting attestation manifest sha256:224da4e4ed6ecc15974f366d46a6d77ec85e64e651deba1f06dc78154237fe08                                                                  0.0s
 => => exporting manifest list sha256:3c92c4a9af3f7dec5d9cb29c551fbef4ca21661ab23b3b67474704a8137ba731                                                                         0.0s
 => => naming to docker.io/library/kk-api:przed                                                                                                                                0.0s
 => => unpacking to docker.io/library/kk-api:przed                                                                                                                             0.0s
krzysztof@25940 dwd-3.10 % docker build -f Dockerfile.po -t kk-api:po .
[+] Building 0.3s (10/10) FINISHED                                                                                                                                    docker:colima
 => [internal] load build definition from Dockerfile.po                                                                                                                        0.0s
 => => transferring dockerfile: 511B                                                                                                                                           0.0s
 => [internal] load metadata for docker.io/library/node:22-alpine                                                                                                              0.2s
 => [internal] load .dockerignore                                                                                                                                              0.0s
 => => transferring context: 2B                                                                                                                                                0.0s
 => [1/5] FROM docker.io/library/node:22-alpine@sha256:4e5e4d771c83a7427bf92fa7706b43a3bb0e0374ff2583319a4af2e46e05e694                                                        0.0s
 => => resolve docker.io/library/node:22-alpine@sha256:4e5e4d771c83a7427bf92fa7706b43a3bb0e0374ff2583319a4af2e46e05e694                                                        0.0s
 => [internal] load build context                                                                                                                                              0.0s
 => => transferring context: 132B                                                                                                                                              0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                                                                  0.0s
 => CACHED [3/5] COPY package.json package-lock.json ./                                                                                                                        0.0s
 => CACHED [4/5] RUN npm ci --omit=dev && npm cache clean --force                                                                                                              0.0s
 => CACHED [5/5] COPY --chown=1000:1000 server.js validate.js ./                                                                                                               0.0s
 => exporting to image                                                                                                                                                         0.0s
 => => exporting layers                                                                                                                                                        0.0s
 => => exporting manifest sha256:dd05ebf3cfe8f12b51deb81d441b72c10d3b20d6a2d31842ba465c349d7ba70f                                                                              0.0s
 => => exporting config sha256:f1cca2f58913b0f7f1e9eb1ee77859af2137e43c75bba726fa3b635a5c06750b                                                                                0.0s
 => => exporting attestation manifest sha256:1448fbb516e9b3b21fbb41468973b32daf9833c030ef656da359f1e44c94e67e                                                                  0.0s
 => => exporting manifest list sha256:ca0284acaeda88f0a19ee48abdedfb8f3dfd1e73957e6139844c3fe2532277a2                                                                         0.0s
 => => naming to docker.io/library/kk-api:po                                                                                                                                   0.0s
 => => unpacking to docker.io/library/kk-api:po                                                                                                                                0.0s
krzysztof@25940 dwd-3.10 % docker images kk-api
                                                                                                                                                                   Info ->  U In Use
IMAGE          ID             DISK USAGE   CONTENT SIZE   EXTRA
kk-api:po      ca0284acaeda        249MB         62.7MB
kk-api:przed   3c92c4a9af3f       1.64GB          403MB
krzysztof@25940 dwd-3.10 % docker run --rm kk-api:przed id
uid=0(root) gid=0(root) groups=0(root)
krzysztof@25940 dwd-3.10 % docker run --rm kk-api:po id
uid=1000(node) gid=1000(node) groups=1000(node)
krzysztof@25940 dwd-3.10 % docker run --rm kk-api:przed ls /app
Dockerfile.po
Dockerfile.przed
node_modules
package-lock.json
package.json
server.js
validate.js
krzysztof@25940 dwd-3.10 % docker run --rm kk-api:po ls /app
node_modules
package-lock.json
package.json
server.js
validate.js
```

**Screenshot:**

![Ćwiczenie 3.10 - porównanie obrazów przed i po optymalizacji](images/screenshot-03.png)

---

##### Część 2: Zadania egzaminacyjne

##### Zadanie 1 - Dockerfile z kopiowaniem kodu

**Opis:** Utworzono folder `code` ze skryptem `app.py` (polecenia z instrukcji) i własny Dockerfile: obraz `python:3.11-slim`, `WORKDIR /app`, `COPY code/ ./code/` i `CMD ["python", "code/app.py"]`. Po zbudowaniu obrazu `zad1-python` skrypt uruchomiono w kontenerze; dodatkowo `ls` pokazuje skopiowany plik w `/app/code`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-exam/zad1/code && cd ~/docker-exam/zad1
echo 'print("Hello from Docker container!")' > code/app.py
echo 'import sys; print(f"Python {sys.version}")' >> code/app.py
cat > Dockerfile <<'DF'
FROM python:3.11-slim
WORKDIR /app
COPY code/ ./code/
CMD ["python", "code/app.py"]
DF
cat code/app.py Dockerfile
docker build -t zad1-python .
docker run --rm zad1-python
docker run --rm zad1-python ls -l /app/code
```

**Wynik działania:**

```text
krzysztof@25940 ~ % mkdir -p ~/docker-exam/zad1/code && cd ~/docker-exam/zad1
krzysztof@25940 zad1 % echo 'print("Hello from Docker container!")' > code/app.py
krzysztof@25940 zad1 % echo 'import sys; print(f"Python {sys.version}")' >> code/app.py
krzysztof@25940 zad1 % cat > Dockerfile <<'DF'
heredoc> FROM python:3.11-slim
heredoc> WORKDIR /app
heredoc> COPY code/ ./code/
heredoc> CMD ["python", "code/app.py"]
heredoc> DF
krzysztof@25940 zad1 % cat code/app.py Dockerfile
print("Hello from Docker container!")
import sys; print(f"Python {sys.version}")
FROM python:3.11-slim
WORKDIR /app
COPY code/ ./code/
CMD ["python", "code/app.py"]
krzysztof@25940 zad1 % docker build -t zad1-python .
[+] Building 0.8s (8/8) FINISHED                                                                                                                                      docker:colima
 => [internal] load build definition from Dockerfile                                                                                                                           0.0s
 => => transferring dockerfile: 121B                                                                                                                                           0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                                                            0.8s
 => [internal] load .dockerignore                                                                                                                                              0.0s
 => => transferring context: 2B                                                                                                                                                0.0s
 => [1/3] FROM docker.io/library/python:3.11-slim@sha256:7032841967d07aa3353905945dc186901c89b6b319c61425f4439f677a4a8a34                                                      0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:7032841967d07aa3353905945dc186901c89b6b319c61425f4439f677a4a8a34                                                      0.0s
 => [internal] load build context                                                                                                                                              0.0s
 => => transferring context: 147B                                                                                                                                              0.0s
 => CACHED [2/3] WORKDIR /app                                                                                                                                                  0.0s
 => CACHED [3/3] COPY code/ ./code/                                                                                                                                            0.0s
 => exporting to image                                                                                                                                                         0.0s
 => => exporting layers                                                                                                                                                        0.0s
 => => exporting manifest sha256:2e2f389af590ed3bce25abfd7d490f1f948e6d1ccda3fe3a6ea3c0ced5be3278                                                                              0.0s
 => => exporting config sha256:c508202a367a56445f23b407cc784b7c4867837311ea35ae8592d734a2f388c8                                                                                0.0s
 => => exporting attestation manifest sha256:274b7bd1f21d245de1cae5d37b9a38bdca313a70303ff1b54fc963dd38eda181                                                                  0.0s
 => => exporting manifest list sha256:139fe14b6ea8a23dbe789ccb70d46681b54bcaf4ca2860b14fae74ede8cfcbc1                                                                         0.0s
 => => naming to docker.io/library/zad1-python:latest                                                                                                                          0.0s
 => => unpacking to docker.io/library/zad1-python:latest                                                                                                                       0.0s
krzysztof@25940 zad1 % docker run --rm zad1-python
Hello from Docker container!
Python 3.11.18 (main, Nov 24 2026, 05:07:50) [GCC 14.2.0]
krzysztof@25940 zad1 % docker run --rm zad1-python ls -l /app/code
total 4
-rw-r--r-- 1 root root 81 Dec  5 06:47 app.py
```

**Screenshot:**

![Zadanie 1 - skrypt Python uruchomiony w kontenerze](images/screenshot-04.png)

---

##### Zadanie 2 - Kopiowanie plików host - kontener

**Opis:** Wykonano polecenia z instrukcji w katalogu `~/docker-exam/zad2`. `docker cp` skopiował plik z hosta do `/tmp` kontenera `copy-test`, a plik utworzony w kontenerze - z powrotem na hosta. Zawartość obu plików odczytano po obu stronach, po czym kontener zatrzymano i usunięto.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-exam/zad2 && cd ~/docker-exam/zad2
docker run -d --name copy-test ubuntu sleep 3600
echo "Dane z hosta $(date)" > host-file.txt
docker cp host-file.txt copy-test:/tmp/
docker exec copy-test bash -c "echo 'Dane z kontenera' > /tmp/container-file.txt"
docker cp copy-test:/tmp/container-file.txt ./
cat host-file.txt
docker exec copy-test cat /tmp/host-file.txt
cat container-file.txt
docker stop copy-test && docker rm copy-test
```

**Wynik działania:**

```text
krzysztof@25940 ~ % mkdir -p ~/docker-exam/zad2 && cd ~/docker-exam/zad2
krzysztof@25940 zad2 % docker run -d --name copy-test ubuntu sleep 3600
3408f60449525ab953948c6b32f27333eb12018dd147dc03f22cd92dafc8ab56
krzysztof@25940 zad2 % echo "Dane z hosta $(date)" > host-file.txt
krzysztof@25940 zad2 % docker cp host-file.txt copy-test:/tmp/
Successfully copied 43B (transferred 2.05kB) to copy-test:/tmp/
krzysztof@25940 zad2 % docker exec copy-test bash -c "echo 'Dane z kontenera' > /tmp/container-file.txt"
krzysztof@25940 zad2 % docker cp copy-test:/tmp/container-file.txt ./
Successfully copied 17B (transferred 2.05kB) to /Users/krzysztof/docker-exam/zad2/./
krzysztof@25940 zad2 % cat host-file.txt
Dane z hosta sob.  5 gru 2026 19:53:17 CET
krzysztof@25940 zad2 % docker exec copy-test cat /tmp/host-file.txt
Dane z hosta sob.  5 gru 2026 19:53:17 CET
krzysztof@25940 zad2 % cat container-file.txt
Dane z kontenera
krzysztof@25940 zad2 % docker stop copy-test && docker rm copy-test
copy-test
copy-test
```

**Screenshot:**

![Zadanie 2 - kopiowanie plików w obu kierunkach](images/screenshot-05.png)

---

##### Zadanie 3 - ENTRYPOINT i CMD

**Opis:** Skrypt `greet.sh` jest ustawiony jako `ENTRYPOINT`, a `CMD ["Docker"]` podaje domyślny argument. Uruchomienie bez argumentów daje „Witaj, Docker!”, a argument podany po nazwie obrazu zastępuje `CMD` („Student”, „Egzamin”) - `ENTRYPOINT` pozostaje ten sam. Dodatkowo pokazano, że `ENTRYPOINT` można nadpisać tylko jawnie flagą `--entrypoint` (tu `cat /etc/os-release`, co potwierdza obraz Ubuntu 22.04).

**Użyte polecenia:**

```bash
mkdir -p ~/docker-exam/zad3 && cd ~/docker-exam/zad3
cat > greet.sh <<'SH'
#!/bin/bash
echo "Witaj, ${1:-Świecie}! Czas: $(date)"
SH
cat > Dockerfile <<'DF'
FROM ubuntu:22.04
COPY greet.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/greet.sh
ENTRYPOINT ["greet.sh"]
CMD ["Docker"]
DF
cat greet.sh Dockerfile
docker build -t greet .
docker run --rm greet
docker run --rm greet "Student"
docker run --rm greet "Egzamin"
docker run --rm --entrypoint cat greet /etc/os-release
```

**Wynik działania:**

```text
krzysztof@25940 ~ % mkdir -p ~/docker-exam/zad3 && cd ~/docker-exam/zad3
krzysztof@25940 zad3 % cat > greet.sh <<'SH'
heredoc> #!/bin/bash
heredoc> echo "Witaj, ${1:-Świecie}! Czas: $(date)"
heredoc> SH
krzysztof@25940 zad3 % cat > Dockerfile <<'DF'
heredoc> FROM ubuntu:22.04
heredoc> COPY greet.sh /usr/local/bin/
heredoc> RUN chmod +x /usr/local/bin/greet.sh
heredoc> ENTRYPOINT ["greet.sh"]
heredoc> CMD ["Docker"]
heredoc> DF
krzysztof@25940 zad3 % cat greet.sh Dockerfile
#!/bin/bash
echo "Witaj, ${1:-Świecie}! Czas: $(date)"
FROM ubuntu:22.04
COPY greet.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/greet.sh
ENTRYPOINT ["greet.sh"]
CMD ["Docker"]
krzysztof@25940 zad3 % docker build -t greet .
[+] Building 0.9s (8/8) FINISHED                                                                                                                                      docker:colima
 => [internal] load build definition from Dockerfile                                                                                                                           0.0s
 => => transferring dockerfile: 161B                                                                                                                                           0.0s
 => [internal] load metadata for docker.io/library/ubuntu:22.04                                                                                                                0.8s
 => [internal] load .dockerignore                                                                                                                                              0.0s
 => => transferring context: 2B                                                                                                                                                0.0s
 => [internal] load build context                                                                                                                                              0.0s
 => => transferring context: 91B                                                                                                                                               0.0s
 => [1/3] FROM docker.io/library/ubuntu:22.04@sha256:b000e69a50ff940390233025e7a337fb8469b509e2334fa4d018ac30f3e18cdb                                                          0.0s
 => => resolve docker.io/library/ubuntu:22.04@sha256:b000e69a50ff940390233025e7a337fb8469b509e2334fa4d018ac30f3e18cdb                                                          0.0s
 => CACHED [2/3] COPY greet.sh /usr/local/bin/                                                                                                                                 0.0s
 => CACHED [3/3] RUN chmod +x /usr/local/bin/greet.sh                                                                                                                          0.0s
 => exporting to image                                                                                                                                                         0.0s
 => => exporting layers                                                                                                                                                        0.0s
 => => exporting manifest sha256:6ce0c4d7975ff719a383fa4ced34d80c8ff1a49f4d3cb59009ee81b7f141976a                                                                              0.0s
 => => exporting config sha256:7cb16deb45b32ee841dcebd8934c78ae467fcdcb3039d3368ae8181df2025504                                                                                0.0s
 => => exporting attestation manifest sha256:77cb81975edf383ec81930784009450d9184146176b780953b8eacb75001db44                                                                  0.0s
 => => exporting manifest list sha256:2f950a624e8b67958f37697b35d8d0bb6b3e665b4129ca1da4ad9fe3111e83cb                                                                         0.0s
 => => naming to docker.io/library/greet:latest                                                                                                                                0.0s
 => => unpacking to docker.io/library/greet:latest                                                                                                                             0.0s
krzysztof@25940 zad3 % docker run --rm greet
Witaj, Docker! Czas: Sat Dec  5 18:53:56 UTC 2026
krzysztof@25940 zad3 % docker run --rm greet "Student"
Witaj, Student! Czas: Sat Dec  5 18:53:57 UTC 2026
krzysztof@25940 zad3 % docker run --rm greet "Egzamin"
Witaj, Egzamin! Czas: Sat Dec  5 18:53:59 UTC 2026
krzysztof@25940 zad3 % docker run --rm --entrypoint cat greet /etc/os-release
PRETTY_NAME="Ubuntu 22.04.5 LTS"
NAME="Ubuntu"
VERSION_ID="22.04"
VERSION="22.04.5 LTS (Jammy Jellyfish)"
VERSION_CODENAME=jammy
ID=ubuntu
ID_LIKE=debian
HOME_URL="https://www.ubuntu.com/"
SUPPORT_URL="https://help.ubuntu.com/"
BUG_REPORT_URL="https://bugs.launchpad.net/ubuntu/"
PRIVACY_POLICY_URL="https://www.ubuntu.com/legal/terms-and-policies/privacy-policy"
UBUNTU_CODENAME=jammy
```

**Screenshot:**

![Zadanie 3 - działanie ENTRYPOINT i CMD](images/screenshot-06.png)

---

##### Zadanie 4 - Baza danych z Docker Compose

**Opis:** Plik `docker-compose.yaml` z instrukcji uruchamia PostgreSQL 16 z wolumenem `pgdata` i healthcheckiem `pg_isready` oraz Adminera, który startuje dopiero po przejściu bazy w stan `healthy` (`depends_on` z `condition: service_healthy`). Po `docker compose up -d` baza ma status `healthy`. Przez `docker compose exec` utworzono tabelę `students`, dodano dwa wiersze i odczytano je. Adminer odpowiada na porcie 8080 (HTTP 200). Stos pozostał uruchomiony do części 3 (sprzątanie).

**Użyte polecenia:**

```bash
mkdir -p ~/docker-exam/zad4 && cd ~/docker-exam/zad4
cat > docker-compose.yaml <<'YML'
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: exam123
      POSTGRES_DB: examdb
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 5

  adminer:
    image: adminer
    ports:
      - "8080:8080"
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:
YML
docker compose up -d
docker compose ps
docker compose exec db psql -U postgres -d examdb -c "CREATE TABLE students (id SERIAL, name TEXT); INSERT INTO students (name) VALUES ('Jan'), ('Anna'); SELECT * FROM students;"
curl -s -o /dev/null -w "adminer HTTP %{http_code}\n" http://localhost:8080
```

**Wynik działania:**

```text
krzysztof@25940 ~ % mkdir -p ~/docker-exam/zad4 && cd ~/docker-exam/zad4
krzysztof@25940 zad4 % cat > docker-compose.yaml <<'YML'
heredoc> services:
heredoc>   db:
heredoc>     image: postgres:16-alpine
heredoc>     environment:
heredoc>       POSTGRES_PASSWORD: exam123
heredoc>       POSTGRES_DB: examdb
heredoc>     volumes:
heredoc>       - pgdata:/var/lib/postgresql/data
heredoc>     ports:
heredoc>       - "5432:5432"
heredoc>     healthcheck:
heredoc>       test: ["CMD-SHELL", "pg_isready -U postgres"]
heredoc>       interval: 5s
heredoc>       retries: 5
heredoc>
heredoc>   adminer:
heredoc>     image: adminer
heredoc>     ports:
heredoc>       - "8080:8080"
heredoc>     depends_on:
heredoc>       db:
heredoc>         condition: service_healthy
heredoc>
heredoc> volumes:
heredoc>   pgdata:
heredoc> YML
krzysztof@25940 zad4 % docker compose up -d
[+] up 3/3
 ✔ Volume zad4_pgdata       Created                                                                                                                                             0.0s
 ✔ Container zad4-db-1      Healthy                                                                                                                                             5.6s
 ✔ Container zad4-adminer-1 Started                                                                                                                                             5.7s
krzysztof@25940 zad4 % docker compose ps
NAME             IMAGE                COMMAND                  SERVICE   CREATED         STATUS                   PORTS
zad4-adminer-1   adminer              "entrypoint.sh docke…"   adminer   8 seconds ago   Up 1 second              0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp
zad4-db-1        postgres:16-alpine   "docker-entrypoint.s…"   db        8 seconds ago   Up 7 seconds (healthy)   0.0.0.0:5432->5432/tcp, [::]:5432->5432/tcp
krzysztof@25940 zad4 % docker compose exec db psql -U postgres -d examdb -c "CREATE TABLE students (id SERIAL, name TEXT); INSERT INTO students (name) VALUES ('Jan'), ('Anna'); SELECT * FROM students;"
CREATE TABLE
INSERT 0 2
 id | name
----+------
  1 | Jan
  2 | Anna
(2 rows)

krzysztof@25940 zad4 % curl -s -o /dev/null -w "adminer HTTP %{http_code}\n" http://localhost:8080
adminer HTTP 200
```

**Screenshot:**

![Zadanie 4 - baza danych z Docker Compose](images/screenshot-07.png)

---

##### Zadanie 5 - ADD, COPY, WORKDIR

**Opis:** `WORKDIR /app` tworzy katalog roboczy i ustawia go dla kolejnych instrukcji (dlatego `COPY src/app.py ./` trafia do `/app`, a `pwd` w kontenerze zwraca `/app`). `COPY` kopiuje plik bez zmian, a `ADD` automatycznie rozpakował lokalne archiwum `data.tar.gz` do `/app/extracted/` - w obrazie jest `config.txt`, a nie archiwum. Budowanie wykonano z `--progress=plain` i `--no-cache`, żeby w wyniku był widoczny wynik `RUN ls`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-exam/zad5/src && cd ~/docker-exam/zad5
echo "print('from src')" > src/app.py
echo "config data" > config.txt
tar czf data.tar.gz config.txt
cat > Dockerfile <<'DF'
FROM python:3.11-slim
WORKDIR /app
COPY src/app.py ./
ADD data.tar.gz ./extracted/
RUN ls -la /app/ && ls -la /app/extracted/
CMD ["python", "app.py"]
DF
docker build --no-cache --progress=plain -t zad5 .
docker run --rm zad5
docker run --rm zad5 pwd
docker run --rm zad5 cat /app/extracted/config.txt
```

**Wynik działania:**

```text
krzysztof@25940 ~ % mkdir -p ~/docker-exam/zad5/src && cd ~/docker-exam/zad5
krzysztof@25940 zad5 % echo "print('from src')" > src/app.py
krzysztof@25940 zad5 % echo "config data" > config.txt
krzysztof@25940 zad5 % tar czf data.tar.gz config.txt
krzysztof@25940 zad5 % cat > Dockerfile <<'DF'
heredoc> FROM python:3.11-slim
heredoc> WORKDIR /app
heredoc> COPY src/app.py ./
heredoc> ADD data.tar.gz ./extracted/
heredoc> RUN ls -la /app/ && ls -la /app/extracted/
heredoc> CMD ["python", "app.py"]
heredoc> DF
krzysztof@25940 zad5 % docker build --no-cache --progress=plain -t zad5 .
#0 building with "colima" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 DONE 0.0s

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 190B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/python:3.11-slim
#2 DONE 0.6s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [1/5] FROM docker.io/library/python:3.11-slim@sha256:7032841967d07aa3353905945dc186901c89b6b319c61425f4439f677a4a8a34
#4 resolve docker.io/library/python:3.11-slim@sha256:7032841967d07aa3353905945dc186901c89b6b319c61425f4439f677a4a8a34 0.0s done
#4 DONE 0.0s

#5 [2/5] WORKDIR /app
#5 CACHED

#6 [internal] load build context
#6 transferring context: 253B done
#6 DONE 0.0s

#7 [3/5] COPY src/app.py ./
#7 DONE 0.0s

#8 [4/5] ADD data.tar.gz ./extracted/
#8 DONE 0.0s

#9 [5/5] RUN ls -la /app/ && ls -la /app/extracted/
#9 0.078 total 16
#9 0.078 drwxr-xr-x 1 root root 4096 Dec  5 18:54 .
#9 0.078 drwxr-xr-x 1 root root 4096 Dec  5 18:54 ..
#9 0.078 -rw-r--r-- 1 root root   18 Dec  5 18:54 app.py
#9 0.078 drwxr-xr-x 2 root root 4096 Dec  5 18:54 extracted
#9 0.078 total 12
#9 0.078 drwxr-xr-x 2 root root    4096 Dec  5 18:54 .
#9 0.078 drwxr-xr-x 1 root root    4096 Dec  5 18:54 ..
#9 0.078 -rw-r--r-- 1  501 dialout   12 Dec  5 18:54 config.txt
#9 DONE 0.1s

#10 exporting to image
#10 exporting layers 0.0s done
#10 exporting manifest sha256:fa949a0eb049b23e63fb93252794d3b21d64966c74981fac591090dd1a06dc90 done
#10 exporting config sha256:fc6e58fa0fac0cf15fea35c6acdb40505a6d850c1afc18ddfb91bf07c7c9ced1 done
#10 exporting attestation manifest sha256:c149e52a7b0c4ebb7adf8e79ffb3da7a4303fa17437583d92bd71510adecb015 done
#10 exporting manifest list sha256:0bb26fa7b7d5f1192dd3ed152ada2a2ada7714e0df6878ef923bd945b8a7a604 done
#10 naming to docker.io/library/zad5:latest done
#10 unpacking to docker.io/library/zad5:latest 0.0s done
#10 DONE 0.1s
krzysztof@25940 zad5 % docker run --rm zad5
from src
krzysztof@25940 zad5 % docker run --rm zad5 pwd
/app
krzysztof@25940 zad5 % docker run --rm zad5 cat /app/extracted/config.txt
config data
```

**Screenshot:**

![Zadanie 5 - działanie ADD, COPY i WORKDIR](images/screenshot-08.png)

---


##### Zadanie 6 - docker inspect i docker logs

**Opis:** `docker logs` wyświetla standardowe wyjście i błędy procesu kontenera - tu komunikaty startowe Nginx i wpis o żądaniu wysłanym przez `curl` na port 9090. `--tail 5` ogranicza wynik do ostatnich 5 linii, a `-t` dodaje znaczniki czasu Dockera. `docker inspect` zwraca pełną konfigurację i stan obiektu w JSON; flaga `-f` z szablonem Go wybiera konkretne pola: status (`running`), adres IP w sieci `bridge` (`172.17.0.2`) i zmienne środowiskowe z obrazu.

**Użyte polecenia:**

```bash
docker run -d --name inspect-demo -p 9090:80 nginx:alpine
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://localhost:9090
docker logs inspect-demo
docker logs --tail 5 -t inspect-demo
docker inspect -f '{{.State.Status}}' inspect-demo
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' inspect-demo
docker inspect -f '{{json .Config.Env}}' inspect-demo
docker stop inspect-demo && docker rm inspect-demo
```

**Wynik działania:**

```text
krzysztof@25940 ~ % docker run -d --name inspect-demo -p 9090:80 nginx:alpine
7ce679da42c9908b0ab72391f253de1f83e2e65b56b88cdb16ddb1b714a0d4c4
krzysztof@25940 ~ % curl -s -o /dev/null -w "HTTP %{http_code}\n" http://localhost:9090
HTTP 200
krzysztof@25940 ~ % docker logs inspect-demo
/docker-entrypoint.sh: /docker-entrypoint.d/ is not empty, will attempt to perform configuration
/docker-entrypoint.sh: Looking for shell scripts in /docker-entrypoint.d/
/docker-entrypoint.sh: Launching /docker-entrypoint.d/10-listen-on-ipv6-by-default.sh
10-listen-on-ipv6-by-default.sh: info: Getting the checksum of /etc/nginx/conf.d/default.conf
10-listen-on-ipv6-by-default.sh: info: Enabled listen on IPv6 in /etc/nginx/conf.d/default.conf
/docker-entrypoint.sh: Sourcing /docker-entrypoint.d/15-local-resolvers.envsh
/docker-entrypoint.sh: Launching /docker-entrypoint.d/20-envsubst-on-templates.sh
/docker-entrypoint.sh: Launching /docker-entrypoint.d/30-tune-worker-processes.sh
/docker-entrypoint.sh: Configuration complete; ready for start up
2026/12/05 18:54:53 [notice] 1#1: using the "epoll" event method
2026/12/05 18:54:53 [notice] 1#1: nginx/1.31.10
2026/12/05 18:54:53 [notice] 1#1: built by gcc 15.2.0 (Alpine 15.2.0)
2026/12/05 18:54:53 [notice] 1#1: OS: Linux 6.8.0-117-generic
2026/12/05 18:54:53 [notice] 1#1: getrlimit(RLIMIT_NOFILE): 1024:524288
2026/12/05 18:54:53 [notice] 1#1: start worker processes
2026/12/05 18:54:53 [notice] 1#1: start worker process 30
2026/12/05 18:54:53 [notice] 1#1: start worker process 31
2026/12/05 18:54:53 [notice] 1#1: start worker process 32
2026/12/05 18:54:53 [notice] 1#1: start worker process 33
172.17.0.1 - - [05/Dec/2026:18:54:55 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
krzysztof@25940 ~ % docker logs --tail 5 -t inspect-demo
2026-12-05T18:54:53.539472889Z 2026/12/05 18:54:53 [notice] 1#1: start worker process 30
2026-12-05T18:54:53.539474973Z 2026/12/05 18:54:53 [notice] 1#1: start worker process 31
2026-12-05T18:54:53.539475806Z 2026/12/05 18:54:53 [notice] 1#1: start worker process 32
2026-12-05T18:54:53.539476598Z 2026/12/05 18:54:53 [notice] 1#1: start worker process 33
2026-12-05T18:54:55.185117265Z 172.17.0.1 - - [05/Dec/2026:18:54:55 +0000] "GET / HTTP/1.1" 200 896 "-" "curl/8.7.1" "-"
krzysztof@25940 ~ % docker inspect -f '{{.State.Status}}' inspect-demo
running
krzysztof@25940 ~ % docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' inspect-demo
172.17.0.2
krzysztof@25940 ~ % docker inspect -f '{{json .Config.Env}}' inspect-demo
["PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin","NGINX_VERSION=1.31.10","PKG_RELEASE=1","DYNPKG_RELEASE=1","NJS_VERSION=1.0.2","NJS_RELEASE=1","ACME_VERSION=0.4.2"]
krzysztof@25940 ~ % docker stop inspect-demo && docker rm inspect-demo
inspect-demo
inspect-demo
```

**Screenshot:**

![Zadanie 6 - wynik docker inspect i docker logs](images/screenshot-09.png)

---

##### Zadanie 7 - Sieci Docker

**Opis:** Sieć to wirtualny przełącznik, do którego podłącza się kontenery; w sieci utworzonej przez użytkownika działa DNS Dockera, więc kontenery widzą się po nazwach. Kontener `client` w sieci `exam-net` pinguje `web` po nazwie (adres 172.19.0.2) i pobiera stronę Nginx przez `wget`. Kontener uruchomiony bez `--network` trafia do domyślnej sieci `bridge`, w której nazwa `web` nie istnieje (`bad address 'web'`) - to izolacja między sieciami. Na końcu kontenery i sieć usunięto.

**Użyte polecenia:**

```bash
docker network create exam-net
docker run -d --name web --network exam-net nginx:alpine
docker run -d --name client --network exam-net alpine sleep 3600
docker exec client ping -c 3 web
docker exec client wget -qO- http://web:80
docker run --rm alpine ping -c 1 web
docker stop web client && docker rm web client
docker network rm exam-net
```

**Wynik działania:**

```text
krzysztof@25940 ~ % docker network create exam-net
e290f6f726bb138e843a8e0dd921160df3aadd94160951dab56f0f78bf5e0e49
krzysztof@25940 ~ % docker run -d --name web --network exam-net nginx:alpine
45976f2182418333d066d553d33d3e36f3c5551d3948707a4478e97a31237d9c
krzysztof@25940 ~ % docker run -d --name client --network exam-net alpine sleep 3600
58a4dc4567476467811bfd238f432a87c458495116eb7d9b514bc73e87f79d1b
krzysztof@25940 ~ % docker exec client ping -c 3 web
PING web (172.19.0.2): 56 data bytes
64 bytes from 172.19.0.2: seq=0 ttl=64 time=0.139 ms
64 bytes from 172.19.0.2: seq=1 ttl=64 time=0.204 ms
64 bytes from 172.19.0.2: seq=2 ttl=64 time=0.117 ms

--- web ping statistics ---
3 packets transmitted, 3 packets received, 0% packet loss
round-trip min/avg/max = 0.117/0.153/0.204 ms
krzysztof@25940 ~ % docker exec client wget -qO- http://web:80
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
krzysztof@25940 ~ % docker run --rm alpine ping -c 1 web
ping: bad address 'web'
krzysztof@25940 ~ % docker stop web client && docker rm web client
web
client
web
client
krzysztof@25940 ~ % docker network rm exam-net
exam-net
```

**Screenshot:**

![Zadanie 7 - sieci Docker, DNS i izolacja](images/screenshot-10.png)

---

##### Zadanie 8 - Obraz a kontener, budowanie

**Opis:** Obraz `exam-app:v1` (aplikacja Flask) zbudowano raz - to niezmienny szablon widoczny w `docker images`. Z tego jednego obrazu uruchomiono dwa niezależne kontenery `exam-c1` i `exam-c2` (różne identyfikatory, porty hosta 5001 i 5002, oba mapowane na port 5000 w kontenerze). Oba odpowiadają „Exam app!” (znak `%` za odpowiedzią to oznaczenie zsh, że odpowiedź nie kończyła się znakiem nowej linii). Po zatrzymaniu i usunięciu kontenerów obraz nadal istnieje.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-exam/zad8 && cd ~/docker-exam/zad8
echo 'from flask import Flask; app = Flask(__name__)
@app.route("/")
def hello(): return "Exam app!"
app.run(host="0.0.0.0", port=5000)' > app.py
echo "flask==3.0.0" > requirements.txt
cat > Dockerfile <<'DF'
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "app.py"]
DF
cat app.py
docker build -t exam-app:v1 .
docker images exam-app
docker run -d --name exam-c1 -p 5001:5000 exam-app:v1
docker run -d --name exam-c2 -p 5002:5000 exam-app:v1
docker ps --filter name=exam
curl http://localhost:5001
curl http://localhost:5002
docker stop exam-c1 exam-c2 && docker rm exam-c1 exam-c2
```

**Wynik działania:**

```text
krzysztof@25940 ~ % mkdir -p ~/docker-exam/zad8 && cd ~/docker-exam/zad8
krzysztof@25940 zad8 % echo 'from flask import Flask; app = Flask(__name__)
quote> @app.route("/")
quote> def hello(): return "Exam app!"
quote> app.run(host="0.0.0.0", port=5000)' > app.py
krzysztof@25940 zad8 % echo "flask==3.0.0" > requirements.txt
krzysztof@25940 zad8 % cat > Dockerfile <<'DF'
heredoc> FROM python:3.11-slim
heredoc> WORKDIR /app
heredoc> COPY requirements.txt .
heredoc> RUN pip install --no-cache-dir -r requirements.txt
heredoc> COPY . .
heredoc> CMD ["python", "app.py"]
heredoc> DF
krzysztof@25940 zad8 % cat app.py
from flask import Flask; app = Flask(__name__)
@app.route("/")
def hello(): return "Exam app!"
app.run(host="0.0.0.0", port=5000)
krzysztof@25940 zad8 % docker build -t exam-app:v1 .
[+] Building 0.5s (10/10) FINISHED                                                                                                                                    docker:colima
 => [internal] load build definition from Dockerfile                                                                                                                           0.0s
 => => transferring dockerfile: 183B                                                                                                                                           0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                                                            0.5s
 => [internal] load .dockerignore                                                                                                                                              0.0s
 => => transferring context: 2B                                                                                                                                                0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:7032841967d07aa3353905945dc186901c89b6b319c61425f4439f677a4a8a34                                                      0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:7032841967d07aa3353905945dc186901c89b6b319c61425f4439f677a4a8a34                                                      0.0s
 => [internal] load build context                                                                                                                                              0.0s
 => => transferring context: 408B                                                                                                                                              0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                                                                  0.0s
 => CACHED [3/5] COPY requirements.txt .                                                                                                                                       0.0s
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                                                            0.0s
 => CACHED [5/5] COPY . .                                                                                                                                                      0.0s
 => exporting to image                                                                                                                                                         0.0s
 => => exporting layers                                                                                                                                                        0.0s
 => => exporting manifest sha256:ce9abcfba4392e5da1153a11c9b3815bd2a47c7a5e066349eb3d35bf6a683789                                                                              0.0s
 => => exporting config sha256:fabbadd260ee8e6c798f553b464f7218861899db3a6c09523c208b9b8a98d783                                                                                0.0s
 => => exporting attestation manifest sha256:a9d3d6582136b907235d6d98f5667ea330b8a78f912bb8945ef6370fcd9c883d                                                                  0.0s
 => => exporting manifest list sha256:71e9090ada3c73c8e5186d93bee8a8cbd2cc89074a50f25a1fa7a02db31b3f74                                                                         0.0s
 => => naming to docker.io/library/exam-app:v1                                                                                                                                 0.0s
 => => unpacking to docker.io/library/exam-app:v1                                                                                                                              0.0s
krzysztof@25940 zad8 % docker images exam-app
                                                                                                                                                                   Info ->  U In Use
IMAGE         ID             DISK USAGE   CONTENT SIZE   EXTRA
exam-app:v1   71e9090ada3c        237MB         51.6MB
krzysztof@25940 zad8 % docker run -d --name exam-c1 -p 5001:5000 exam-app:v1
278a58c25cd2610163555fafb4d506b895415e029b76d577ad05c8146626e851
krzysztof@25940 zad8 % docker run -d --name exam-c2 -p 5002:5000 exam-app:v1
3e7e58b546f1e495766ca849bdd60335cc657c9524dc580ccf8a345ee90a9d9f
krzysztof@25940 zad8 % docker ps --filter name=exam
CONTAINER ID   IMAGE         COMMAND           CREATED         STATUS         PORTS                                         NAMES
3e7e58b546f1   exam-app:v1   "python app.py"   5 seconds ago   Up 4 seconds   0.0.0.0:5002->5000/tcp, [::]:5002->5000/tcp   exam-c2
278a58c25cd2   exam-app:v1   "python app.py"   7 seconds ago   Up 6 seconds   0.0.0.0:5001->5000/tcp, [::]:5001->5000/tcp   exam-c1
krzysztof@25940 zad8 % curl http://localhost:5001
Exam app!%
krzysztof@25940 zad8 % curl http://localhost:5002
Exam app!%
krzysztof@25940 zad8 % docker stop exam-c1 exam-c2 && docker rm exam-c1 exam-c2
exam-c1
exam-c2
exam-c1
exam-c2
```

**Screenshot:**

![Zadanie 8 - jeden obraz i dwa kontenery](images/screenshot-11.png)

---

##### Zadanie 9 - Wejście do kontenera i trwałość danych

**Opis:** Do działającego kontenera `exam-vol` wchodzi się interaktywnie przez `docker exec -it exam-vol bash` - zmienia się znak zachęty na `root@<id>:/#`. W środku zapisano plik na wolumenie `exam-data` zamontowanym w `/data` i wyjściem `exit` wrócono na hosta. Po zatrzymaniu i usunięciu kontenera nowy kontener z tym samym wolumenem odczytał ten sam plik z tą samą datą - dane przetrwały, bo są w wolumenie, a nie w warstwie kontenera. Echo wpisanego polecenia w powłoce kontenera pokazuje „ż” jako `\305\274` (bash w obrazie Ubuntu działa z lokalizacją POSIX i wyświetla bajty UTF-8 jako kody ósemkowe), ale zapisany plik ma poprawną treść „Ważne dane”.

**Użyte polecenia:**

```bash
docker volume create exam-data
docker run -d --name exam-vol -v exam-data:/data ubuntu sleep 3600
docker exec -it exam-vol bash
# wewnątrz kontenera:
echo "Wa\305\274ne dane - $(date)" > /data/important.txt
cat /data/important.txt
exit
# z powrotem na hoście:
docker stop exam-vol && docker rm exam-vol
docker run --rm -v exam-data:/data ubuntu cat /data/important.txt
docker volume rm exam-data
```

**Wynik działania:**

```
krzysztof@25940 ~ % docker volume create exam-data
exam-data
krzysztof@25940 ~ % docker run -d --name exam-vol -v exam-data:/data ubuntu sleep 3600
8f1c8067a12bbea4ce84a3edd7a2893f132d54d040bec07285526ea6bd8edbe8
krzysztof@25940 ~ % docker exec -it exam-vol bash
root@8f1c8067a12b:/# echo "Wa\305\274ne dane - $(date)" > /data/important.txt
root@8f1c8067a12b:/# cat /data/important.txt
Ważne dane - Sat Dec  5 18:56:37 UTC 2026
root@8f1c8067a12b:/# exit
exit
krzysztof@25940 ~ % docker stop exam-vol && docker rm exam-vol
exam-vol
exam-vol
krzysztof@25940 ~ % docker run --rm -v exam-data:/data ubuntu cat /data/important.txt
Ważne dane - Sat Dec  5 18:56:37 UTC 2026
krzysztof@25940 ~ % docker volume rm exam-data
exam-data
```


**Screenshot:**

![Zadanie 9 - trwałość danych z wolumenem](images/screenshot-12.png)

---

##### Zadanie 10 - Tag i Docker Hub

**Opis:** Obraz `exam-app:v1` zbudowano ponownie z katalogu zadania 8 (wszystkie warstwy z cache) i nadano mu drugi tag `krzysztofstasiak/exam-app:v1` - oba tagi wskazują ten sam identyfikator obrazu. Przy pierwszym sprawdzeniu klient nie był jeszcze zalogowany do Docker Hub (`docker info` bez pola `Username`). Po zalogowaniu (`docker login`) `docker info` pokazał `Username: krzysztofstasiak`. Wtedy wykonano pozostałe kroki z instrukcji: `docker push krzysztofstasiak/exam-app:v1` (digest `sha256:65910d08acd5...`), usunięcie obu tagów lokalnie, ponowne `docker pull` i `docker run --rm ... python -c "print('Pobrano z DockerHub!')"` - kontener wypisał `Pobrano z DockerHub!`. Publiczna strona obrazu: [hub.docker.com/r/krzysztofstasiak/exam-app](https://hub.docker.com/r/krzysztofstasiak/exam-app/tags) (tag `v1`, linux/arm64).

**Użyte polecenia:**

```bash
docker build -t exam-app:v1 ~/docker-exam/zad8/
docker tag exam-app:v1 krzysztofstasiak/exam-app:v1
docker images | grep exam-app
docker info 2>/dev/null | grep -i -E "username|registry:"
cat ~/.docker/config.json
docker info 2>/dev/null | awk -F': ' 'BEGIN{IGNORECASE=1} $1 ~ /^ Username/{print "Username:", $2}'
docker push krzysztofstasiak/exam-app:v1
docker rmi krzysztofstasiak/exam-app:v1 exam-app:v1
docker pull krzysztofstasiak/exam-app:v1
docker run --rm krzysztofstasiak/exam-app:v1 python -c "print('Pobrano z DockerHub!')"
docker images krzysztofstasiak/exam-app
open -a Safari https://hub.docker.com/r/krzysztofstasiak/exam-app/tags
```

**Wynik działania:**

```text
krzysztof@25940 ~ % docker build -t exam-app:v1 ~/docker-exam/zad8/
[+] Building 0.5s (10/10) FINISHED                                                                                                                                    docker:colima
 => [internal] load build definition from Dockerfile                                                                                                                           0.0s
 => => transferring dockerfile: 183B                                                                                                                                           0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                                                            0.5s
 => [internal] load .dockerignore                                                                                                                                              0.0s
 => => transferring context: 2B                                                                                                                                                0.0s
 => [internal] load build context                                                                                                                                              0.0s
 => => transferring context: 93B                                                                                                                                               0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:7032841967d07aa3353905945dc186901c89b6b319c61425f4439f677a4a8a34                                                      0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:7032841967d07aa3353905945dc186901c89b6b319c61425f4439f677a4a8a34                                                      0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                                                                  0.0s
 => CACHED [3/5] COPY requirements.txt .                                                                                                                                       0.0s
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                                                            0.0s
 => CACHED [5/5] COPY . .                                                                                                                                                      0.0s
 => exporting to image                                                                                                                                                         0.0s
 => => exporting layers                                                                                                                                                        0.0s
 => => exporting manifest sha256:ce9abcfba4392e5da1153a11c9b3815bd2a47c7a5e066349eb3d35bf6a683789                                                                              0.0s
 => => exporting config sha256:fabbadd260ee8e6c798f553b464f7218861899db3a6c09523c208b9b8a98d783                                                                                0.0s
 => => exporting attestation manifest sha256:bb6618fb181491688cd06440ec1fff909e24a94bcd598bba319622325c202e1b                                                                  0.0s
 => => exporting manifest list sha256:65910d08acd545406cf25cf4a993cdf13996e779f9a4ac86df3ee921f9fb3b50                                                                         0.0s
 => => naming to docker.io/library/exam-app:v1                                                                                                                                 0.0s
 => => unpacking to docker.io/library/exam-app:v1                                                                                                                              0.0s
krzysztof@25940 ~ % docker tag exam-app:v1 krzysztofstasiak/exam-app:v1
krzysztof@25940 ~ % docker images | grep exam-app
exam-app:v1                                65910d08acd5        237MB         51.6MB
krzysztofstasiak/exam-app:v1               65910d08acd5        237MB         51.6MB
krzysztof@25940 ~ % docker info 2>/dev/null | grep -i -E "username|registry:"
krzysztof@25940 ~ % cat ~/.docker/config.json
{
	"auths": {},
	"currentContext": "colima",
	"cliPluginsExtraDirs": [
		"/opt/homebrew/lib/docker/cli-plugins"
	]
}%
```

**Screenshot (nadanie tagu, przed logowaniem):**

![Zadanie 10 - tag krzysztofstasiak/exam-app:v1 i brak aktywnego logowania](images/zadanie-10-tag.png)

**Push, usunięcie lokalne, ponowne pobranie i uruchomienie**:

```text
krzysztof@25940 ~ % docker info 2>/dev/null | awk -F': ' 'BEGIN{IGNORECASE=1} $1 ~ /^ Username/{print "Username:", $2}'
Username: krzysztofstasiak
krzysztof@25940 ~ % docker push krzysztofstasiak/exam-app:v1
The push refers to repository [docker.io/krzysztofstasiak/exam-app]
e1e0d89463f7: Pushed
b20826707910: Pushed
72aeb3316d27: Pushed
b0903eef2256: Pushed
975512168f6c: Pushed
5f972926b11f: Pushed
f0955f66ea3b: Pushed
7a80a2441b04: Pushed
48fb00926fe4: Pushed
v1: digest: sha256:65910d08acd545406cf25cf4a993cdf13996e779f9a4ac86df3ee921f9fb3b50 size: 856
krzysztof@25940 ~ % docker rmi krzysztofstasiak/exam-app:v1 exam-app:v1
Untagged: krzysztofstasiak/exam-app:v1
Untagged: exam-app:v1
Deleted: sha256:65910d08acd545406cf25cf4a993cdf13996e779f9a4ac86df3ee921f9fb3b50
krzysztof@25940 ~ % docker pull krzysztofstasiak/exam-app:v1
v1: Pulling from krzysztofstasiak/exam-app
Digest: sha256:65910d08acd545406cf25cf4a993cdf13996e779f9a4ac86df3ee921f9fb3b50
Status: Downloaded newer image for krzysztofstasiak/exam-app:v1
docker.io/krzysztofstasiak/exam-app:v1
krzysztof@25940 ~ % docker run --rm krzysztofstasiak/exam-app:v1 python -c "print('Pobrano z DockerHub!')"
Pobrano z DockerHub!
krzysztof@25940 ~ % docker images krzysztofstasiak/exam-app
                                                                                                                                                                   Info ->  U In Use
IMAGE                          ID             DISK USAGE   CONTENT SIZE   EXTRA
krzysztofstasiak/exam-app:v1   65910d08acd5        237MB         51.6MB
krzysztof@25940 ~ % open -a Safari https://hub.docker.com/r/krzysztofstasiak/exam-app/tags
```

**Screenshot (polecenia push/pull/run w terminalu):**

![Zadanie 10 - push, usunięcie, pull i uruchomienie z Docker Hub](images/zadanie-10-push.png)

**Screenshot 13 (obraz na Docker Hub):**

![Zadanie 10 - obraz krzysztofstasiak/exam-app:v1 na Docker Hub](images/screenshot-13.png)

---

##### Zadanie 11 - Dobre praktyki Dockerfile

**Opis:** Porównano `Dockerfile.python-bad` i `Dockerfile.python-good` z przykładów kursu. Dobre praktyki widoczne w wersji poprawnej:

1. **Przypięty, mały obraz bazowy** - `python:3.12-slim` zamiast `python:latest` (powtarzalny build, mniejszy obraz).
2. **Multi-stage build** - etap `builder` instaluje zależności, a etap `runtime` zawiera tylko to, co potrzebne do uruchomienia.
3. **Użytkownik bez uprawnień roota** - `USER app` zamiast domyślnego roota.
4. **Lepsze wykorzystanie cache i mniejsze warstwy** - najpierw kopiowane są pliki zależności, instalacja z `--no-cache-dir`, pakiety systemowe w jednej warstwie z czyszczeniem list apt.

Te same praktyki stosuje Dockerfile backendu własnego projektu z laboratorium 9 (ostatnie polecenie): przypięty `node:22-alpine`, `npm ci` z czyszczeniem cache, `COPY --chown`, `USER 1000:1000` i `HEALTHCHECK`.

**Użyte polecenia:**

```bash
cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/08-best-practices-dockerfile
cat Dockerfile.python-bad
cat Dockerfile.python-good
grep -n -E "^FROM|AS |^USER|HEALTHCHECK|no-cache|chown" Dockerfile.python-good
grep -n -E "^FROM|npm ci|chown|^USER|HEALTHCHECK" ~/docker-lab09/ksiazka-kucharska/backend/Dockerfile
```

**Wynik działania:**

```text
krzysztof@25940 ~ % cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/08-best-practices-dockerfile
krzysztof@25940 08-best-practices-dockerfile % cat Dockerfile.python-bad
# PRZYKŁAD ANTYWZORCA – tak NIE pisać Dockerfile
# (Komentarze wyjaśniają problemy w każdej linii.)

# 1) Użycie latest – nieprzewidywalność buildu
FROM python:latest

# 2) Brak .dockerignore i niepotrzebne kopiowanie wszystkiego
WORKDIR /app
COPY . .  # Kopiuje lokalne śmieci (node_modules, .git, .env, logi...) i psuje cache

# 3) Instalacja pakietów OS w osobnych warstwach + bez czyszczenia cache
RUN apt-get update
RUN apt-get install -y build-essential curl  # brak --no-install-recommends, powiększa obraz

# 4) Instalacja zależności Python po skopiowaniu całego kodu → słaby cache
RUN pip install -r requirements.txt  # brak pinningu (konkretnej wartości) wersji, brak --no-cache-dir

# 5) Uruchamianie jako root – niepotrzebne uprawnienia
# (Brak USER)

# 6) Brak metadanych i healthchecka

# 7) ENTRYPOINT zamiast CMD bez potrzeby
ENTRYPOINT ["python", "app.py"]
krzysztof@25940 08-best-practices-dockerfile % cat Dockerfile.python-good
# syntax=docker/dockerfile:1.7

# Etap 1: builder – instalacja zależności i przygotowanie artefaktów
FROM python:3.12-slim AS builder

# Wersje bazowe są przypięte (brak :latest). Dodatkowo możesz użyć digestu.

# Ustawienia środowiska dla powtarzalności
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# Opcjonalne: narzędzia potrzebne do budowania zależności (kompilatory, nagłówki)
# Instalujemy i czyścimy w jednej warstwie
RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Najpierw kopiujemy lockfile/zależności, aby maksymalnie wykorzystać cache
# Jeśli używasz poetry/pip-tools – skopiuj odpowiednie pliki (poetry.lock, requirements.txt itp.)
COPY requirements.txt ./

# Tworzymy wirtualne środowisko i instalujemy zależności
# (venv w oddzielnym katalogu ułatwia kopiowanie do finalnego obrazu)
RUN python -m venv /opt/venv \
 && . /opt/venv/bin/activate \
 && pip install --upgrade pip \
 && pip install -r requirements.txt

# Skopiuj resztę kodu (po zainstalowaniu deps – lepszy cache)
COPY . .

# Tu ewentualnie: budowanie assetów statycznych, kompilacja, testy itd.
# RUN python -m compileall -q .

# Etap 2: finalny obraz runtime – minimalny i bez narzędzi buildowych
FROM python:3.12-slim AS runtime

# Metadane obrazu
LABEL org.opencontainers.image.title="Przykład dobrego Dockerfile dla Pythona" \
      org.opencontainers.image.description="Multi-stage build, non-root, cache-friendly" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.source="https://example.local/repo"

# Dla niektórych aplikacji sensowne jest ustawienie locale
ENV LC_ALL=C.UTF-8 LANG=C.UTF-8

# Użytkownik nie-root
RUN useradd -u 10001 -m -d /home/app -s /sbin/nologin app

# Ustalamy katalog roboczy i uprawnienia
WORKDIR /app

# Kopiujemy gotowe venv z etapu builder
COPY --from=builder /opt/venv /opt/venv
# Kopiujemy tylko to, co potrzebne do uruchomienia (kod, pliki runtime)
COPY --from=builder /app /app

# Ustawiamy PATH tak, aby używać pakietów z venv
ENV PATH="/opt/venv/bin:$PATH"

# Opcjonalnie: HEALTHCHECK (jeśli aplikacja wystawia endpoint "zdrowia")
# Przykład dla serwera HTTP na :8000
# HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
#   CMD wget -qO- http://localhost:8000/health || exit 1

# Przykładowy port (jeśli serwer HTTP)
EXPOSE 8000

# Przechodzimy na użytkownika nie-root
USER app

# Domyślne polecenie – w realnym projekcie dostosuj do aplikacji
# Tu dla przykładu uruchamiamy prosty serwer HTTP Pythona
CMD ["python", "-m", "http.server", "8000"]
krzysztof@25940 08-best-practices-dockerfile % grep -n -E "^FROM|AS |^USER|HEALTHCHECK|no-cache|chown" Dockerfile.python-good
4:FROM python:3.12-slim AS builder
40:FROM python:3.12-slim AS runtime
65:# Opcjonalnie: HEALTHCHECK (jeśli aplikacja wystawia endpoint "zdrowia")
67:# HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
74:USER app
krzysztof@25940 08-best-practices-dockerfile % grep -n -E "^FROM|npm ci|chown|^USER|HEALTHCHECK" ~/docker-lab09/ksiazka-kucharska/backend/Dockerfile
1:FROM node:22-alpine
5:RUN npm ci --omit=dev && npm cache clean --force
6:COPY --chown=1000:1000 server.js validate.js ./
8:USER 1000:1000
10:HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
```

**Screenshot:**

![Zadanie 11 - dobre praktyki Dockerfile](images/screenshot-14.png)

---

##### Zadanie 12 - Dobre praktyki Docker Compose

**Opis:** Porównano `docker-compose.bad.yaml` i `docker-compose.good.yaml`. Dobre praktyki w wersji poprawnej:

1. **Przypięte tagi obrazów** - np. `postgres:16`, `redis:7-alpine`, `nginx:1.27-alpine` zamiast `latest` lub braku tagu.
2. **Sekrety poza plikiem YAML** - `env_file`/`.env` zamiast haseł wpisanych na stałe (`supersecret`).
3. **Healthchecki i `depends_on` z `condition: service_healthy`** - usługa startuje dopiero, gdy zależność jest gotowa.
4. **Polityka restartu** - `restart: unless-stopped`, a do tego brak `privileged: true` i `network_mode: host`.

W pliku Compose własnego projektu (ostatnie polecenie) są te same elementy oraz sieć `internal: true` dla bazy i cache, profile dla usług pomocniczych i `tmpfs` dla Redisa.

**Użyte polecenia:**

```bash
cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/09-best-practices-docker-compose
cat docker-compose.bad.yaml
cat docker-compose.good.yaml
grep -n -E "image:|internal:|condition:|restart:|healthcheck:|env_file|secrets:|limits:" docker-compose.good.yaml
grep -n -E "internal:|condition: service_healthy|env_file|profiles:|restart:|tmpfs" ~/docker-lab09/ksiazka-kucharska/docker-compose.yaml
```

**Wynik działania:**

```text
krzysztof@25940 ~ % cd ~/Documents/Uczelnia/ASKK/containerized-applications-labs/materials/supporting-materials/examples/09-best-practices-docker-compose
krzysztof@25940 09-best-practices-docker-compose % cat docker-compose.bad.yaml
# Antywzorce docker-compose – NIE NAŚLADUJ TEGO
# Poniżej umyślnie pokazujemy złe praktyki, aby łatwiej je rozpoznać podczas przeglądu kodu.

name: demo-bad-practices

services:
  app:
    image: python:latest  # złe: 'latest' powoduje nieprzewidywalność
    container_name: app   # nazwy kontenerów często lepiej generować automatycznie
    command: python -m http.server 8000
    working_dir: /app
    volumes:
      - ./:/app  # w prod to ryzyko; niepotrzebny bind-mount może mieszać w środowisku
    environment:
      # złe: twardo wpisane sekrety i konfiguracja w YAML
      POSTGRES_PASSWORD: supersecret
      POSTGRES_USER: admin
      POSTGRES_DB: appdb
      TZ: Europe/Warsaw
    ports:
      - "8000:8000"
    # brak healthcheck – orchestrator nie wie, kiedy usługa jest gotowa
    depends_on: [db]  # brak condition: service_healthy – kolejność może być błędna
    networks:
      - default  # brak separacji sieci
    # brak restart policy

  db:
    image: postgres:latest  # złe: 'latest'
    # brak wolumenu danych – po `down -v`/odtworzeniu wszystko znika
    environment:
      POSTGRES_PASSWORD: supersecret  # twardo wpisany sekret
      POSTGRES_USER: admin
      POSTGRES_DB: appdb
    # brak healthcheck
    # złe: tryb uprzywilejowany (często niepotrzebny i niebezpieczny)
    privileged: true
    # nadużycie host networking (omija izolację i może kolidować z portami)
    network_mode: host

  redis:
    image: redis  # brak przypiętego tagu
    # brak trwałości danych (AOF/RDB), brak wolumenu

  nginx:
    image: nginx  # brak tagu
    ports:
      - "8080:80"
    # brak zależności/healthcheck, brak sieci front/back

# brak zdefiniowanych networks i volumes – mieszanie wszystkiego w 'default'
krzysztof@25940 09-best-practices-docker-compose % cat docker-compose.good.yaml
# Compose Spec: dobry, skomentowany przykład dla Python/Django (bez override)
# Uwaga: używaj polecenia `docker compose` (CLI v2).
# Plik demonstruje: przypięte tagi, env_file/.env, healthcheck, depends_on z service_healthy,
# separację sieci, named volumes (dane DB/Redis i statyczne pliki), ujednolicone logowanie,
# restart policy oraz rozsądne domyślne komendy.

name: demo-best-practices-django

x-logging: &default-logging
  driver: json-file
  options:
    max-size: "10m"
    max-file: "3"

x-common-env: &common-env
  TZ: ${TZ:-UTC}
  APP_ENV: ${APP_ENV:-production}

services:
  web:
    # W realnym projekcie zazwyczaj użyjesz `build:` z Dockerfile swojej aplikacji Django.
    # Poniżej używamy publicznego obrazu Pythona z przypiętym tagiem i prostą komendą.
    image: python:3.12-slim
    container_name: demo-django-web
    working_dir: /app
    command: ["python", "-m", "http.server", "${APP_PORT:-8000}"]
    # Dla Django zamiast powyższego byłoby np.:
    # command: ["gunicorn", "weatherproj.wsgi:application", "-b", "0.0.0.0:8000", "-w", "3"]
    env_file:
      - .env
    environment:
      <<: *common-env
      # Uwaga: Nie umieszczaj sekretów w YAML. Użyj pliku .env lub managera sekretów.
      # DJANGO_SETTINGS_MODULE: weatherproj.settings
      # DJANGO_ALLOWED_HOSTS: 127.0.0.1,localhost
    ports:
      - "${APP_PORT:-8000}:8000"
    volumes:
      - app-static:/app/staticfiles
      - app-media:/app/media
    healthcheck:
      # Używamy Pythona zamiast wget/curl (których nie ma w slim) do sprawdzenia HTTP 200
      test: ["CMD-SHELL", "python - <<'PY'\nimport sys, urllib.request\ntry:\n    with urllib.request.urlopen('http://localhost:8000', timeout=2) as r:\n        sys.exit(0 if r.status == 200 else 1)\nexcept Exception:\n    sys.exit(1)\nPY"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 10s
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started
    networks:
      - backend
      - frontend
    restart: unless-stopped
    logging: *default-logging

  db:
    image: postgres:16
    container_name: demo-django-db
    environment:
      POSTGRES_USER: ${POSTGRES_USER:?set in .env}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?set in .env}
      POSTGRES_DB: ${POSTGRES_DB:-appdb}
      <<: *common-env
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB:-appdb}"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 15s
    networks:
      - backend
    restart: unless-stopped
    logging: *default-logging

  redis:
    image: redis:7-alpine
    container_name: demo-django-redis
    command: ["redis-server", "--appendonly", "yes"]
    volumes:
      - redisdata:/data
    networks:
      - backend
    restart: unless-stopped
    logging: *default-logging

  # Opcjonalny reverse-proxy (np. dla statycznych plików lub SSL). Tu tylko demonstracja.
  nginx:
    image: nginx:1.27-alpine
    container_name: demo-django-nginx
    depends_on:
      web:
        condition: service_healthy
    ports:
      - "${WEB_PORT:-8080}:80"
    # W realnym projekcie dodaj własne konfigi nginx (mount pliku conf). Tu pomijamy dla prostoty.
    networks:
      - frontend
    restart: unless-stopped
    logging: *default-logging

networks:
  frontend:
    name: demo-frontend
  backend:
    name: demo-backend

volumes:
  app-static:
    name: demo-app-static
  app-media:
    name: demo-app-media
  pgdata:
    name: demo-pgdata
  redisdata:
    name: demo-redisdata
krzysztof@25940 09-best-practices-docker-compose % grep -n -E "image:|internal:|condition:|restart:|healthcheck:|env_file|secrets:|limits:" docker-compose.good.yaml
3:# Plik demonstruje: przypięte tagi, env_file/.env, healthcheck, depends_on z service_healthy,
23:    image: python:3.12-slim
29:    env_file:
41:    healthcheck:
50:        condition: service_healthy
52:        condition: service_started
56:    restart: unless-stopped
60:    image: postgres:16
69:    healthcheck:
77:    restart: unless-stopped
81:    image: redis:7-alpine
88:    restart: unless-stopped
93:    image: nginx:1.27-alpine
97:        condition: service_healthy
103:    restart: unless-stopped
krzysztof@25940 09-best-practices-docker-compose % grep -n -E "internal:|condition: service_healthy|env_file|profiles:|restart:|tmpfs" ~/docker-lab09/ksiazka-kucharska/docker-compose.yaml
13:        condition: service_healthy
21:    restart: unless-stopped
36:        condition: service_healthy
38:        condition: service_healthy
42:    restart: unless-stopped
60:    restart: unless-stopped
65:    # cache nie musi przetrwać restartu - tmpfs zamiast anonimowego wolumenu z VOLUME /data w obrazie
66:    tmpfs:
75:    restart: unless-stopped
85:        condition: service_healthy
89:    profiles:
101:        condition: service_healthy
105:    profiles:
125:    profiles:
136:    internal: true
```

**Screenshot:**

![Zadanie 12 - dobre praktyki Docker Compose](images/screenshot-15.png)

---

##### Część 3: Sprzątanie końcowe

**Opis:** Najpierw zatrzymano wszystkie działające kontenery (stos z zadania 4) i usunięto wszystkie kontenery. `docker system df` pokazywał wtedy 28 obrazów (6.119GB) i cztery wolumeny (111.6MB): projekt z laboratorium 9 oraz `zad4_pgdata`. Po wykonaniu zadania 10 uruchomiono polecenie z instrukcji `docker system prune -a --volumes -f`. Polecenie zgłosiło odzyskanie 3.712GB: usunęło sieć `zad4_default`, wszystkie lokalne obrazy (w tym `ksiazka-kucharska-api:1.0` i pobrany `krzysztofstasiak/exam-app:v1`) oraz cache budowania. Cztery nazwane wolumeny Compose zostały mimo flagi `--volumes` - końcowy `docker system df` nadal pokazuje `Local Volumes: 4`, 111.6MB, w 100% do odzyskania, a `docker volume ls` pokazał te same nazwy. Obraz na Docker Hub nie został ruszony.

**Użyte polecenia:**

```bash
docker ps
docker stop $(docker ps -q) 2>/dev/null
docker rm $(docker ps -aq) 2>/dev/null
docker ps -a
docker system df
docker volume ls
docker system prune -a --volumes -f
docker system df
docker volume ls
```

**Wynik działania:**

```
krzysztof@25940 ~ % docker ps
CONTAINER ID   IMAGE                COMMAND                  CREATED         STATUS                   PORTS                                         NAMES
858fc74d1b4c   adminer              "entrypoint.sh docke…"   3 minutes ago   Up 3 minutes             0.0.0.0:8080->8080/tcp, [::]:8080->8080/tcp   zad4-adminer-1
19bd20e70522   postgres:16-alpine   "docker-entrypoint.s…"   3 minutes ago   Up 3 minutes (healthy)   0.0.0.0:5432->5432/tcp, [::]:5432->5432/tcp   zad4-db-1
krzysztof@25940 ~ % docker stop $(docker ps -q) 2>/dev/null
858fc74d1b4c
19bd20e70522
krzysztof@25940 ~ % docker rm $(docker ps -aq) 2>/dev/null
858fc74d1b4c
19bd20e70522
krzysztof@25940 ~ % docker ps -a
CONTAINER ID   IMAGE     COMMAND   CREATED   STATUS    PORTS     NAMES
krzysztof@25940 ~ % docker system df
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          28        0         6.119GB   5.239GB (85%)
Containers      0         0         0B        0B
Local Volumes   4         0         111.6MB   111.6MB (100%)
Build Cache     92        0         2.961GB   30.65MB
krzysztof@25940 ~ % docker volume ls
DRIVER    VOLUME NAME
local     ksiazka-kucharska_db-data
local     ksiazka-kucharska_grafana-data
local     ksiazka-kucharska_prometheus-data
local     zad4_pgdata
```


**Screenshot (stan przed prune):**

![Część 3 - stan po zatrzymaniu i usunięciu kontenerów](images/czesc-3.png)

**Wynik `docker system prune -a --volumes -f`**:

```text
krzysztof@25940 ~ % docker system prune -a --volumes -f
Deleted Networks:
zad4_default

Deleted Images:
untagged: hadolint/hadolint:latest
deleted: sha256:32dac94127fd60b7b7e3fbfc65e1383b9b5e25c9bfd7b8536de7a539fe68a12d
deleted: sha256:84179f01a1034d34ea470f1808f055f0a02195ba0e0038d097f8384ae878383f
deleted: sha256:351c4fc066966556d11070d9714c6a470ca62455e752884c43485d9623ea16c5
untagged: krzysztofstasiak/exam-app:v1
deleted: sha256:65910d08acd545406cf25cf4a993cdf13996e779f9a4ac86df3ee921f9fb3b50
untagged: adminer:latest
deleted: sha256:cb8e97bff72b58e911743a0609075446bc0881fb7eca79137d8bc73736840a2b
deleted: sha256:2864400de48b30aa5e96bc6dbdce3b11f604f87dc2a4901cb4c5d6253b91d1a1
deleted: sha256:0c4030d91643ac779884ae28d93f483094c8c4519ab923fe4c91c0721723c2ab
untagged: alpine:latest
deleted: sha256:69447917796609cfd4bc55d0e4989e311549510ca3c5ee4eb768e25dce5f78bc
deleted: sha256:ca854714302d4ae20c984954864dd1e314230ddbf2164d78300429d975f9c306
deleted: sha256:7d6422d8b3eb0fdd35caceccf4d59845f269cd46d316d73ff96f18064300a9da
untagged: greet:latest
deleted: sha256:2f950a624e8b67958f37697b35d8d0bb6b3e665b4129ca1da4ad9fe3111e83cb
deleted: sha256:6ce0c4d7975ff719a383fa4ced34d80c8ff1a49f4d3cb59009ee81b7f141976a
deleted: sha256:77cb81975edf383ec81930784009450d9184146176b780953b8eacb75001db44
untagged: lista-zakupow-api:lab6
deleted: sha256:b207861c1e311bb179d9bea0a9ddb8c46bbbf2b5b7f5d2efd33251fd46bb856b
deleted: sha256:9d432d4e90efb740a1ff2929c35b33503b06fceede8cef2dd945916a652d76bf
deleted: sha256:37c7abdff66518435ee6ae194c93bc9ae4c279bd5a524fcfa992771342316aac
untagged: postgres:16-alpine
deleted: sha256:f2f98726820d0342055351c6e9d36e705f5bfffb3dd53ff556325114b08afb6d
deleted: sha256:ddc1c45d23db7f0702f5a2727e28f24cbb75746f625c8c5083a190e50cf01740
deleted: sha256:ea3124c512aba93a9121b72a39a21d20c58dd9a3f204e2d1d657f62ebf20fc04
untagged: adminer:4.8.1
deleted: sha256:34d37131366c5aa84e1693dbed48593ed6f95fb450b576c1a7a59d3a9c9e8802
deleted: sha256:00e72822486e4ac6751c3538254d5bfe241e5c042e3b04d0dbd12e62740fdab7
untagged: kk-api:przed
deleted: sha256:3c92c4a9af3f7dec5d9cb29c551fbef4ca21661ab23b3b67474704a8137ba731
deleted: sha256:d159f9d830b761eeca0bb4816bb2a5c30b0bf38287e84c36889a717a5748ae28
deleted: sha256:224da4e4ed6ecc15974f366d46a6d77ec85e64e651deba1f06dc78154237fe08
untagged: lista-zakupow:v1
deleted: sha256:55d11a323b74ec43a4f96911a48a7f26cb6256f59534e510d28d65e30629cbc3
deleted: sha256:46f4ebbe7f7d72e756049cdfbb36317df34158f70e6362c2fe2b6d8f8214e11d
deleted: sha256:be8b486e42ee93d0ed10fc091e0d51541e091844e90edbd9579dfc0536b59f87
untagged: nginx:1.27-alpine
deleted: sha256:65645c7bb6a0661892a8b03b89d0743208a18dd2f3f17a54ef4b76fb8e2f2a10
deleted: sha256:63ffc0d1f14e4082b832c6a42e606e9a0384a526f16ddd720af7c1f018f2f7c4
deleted: sha256:efec97e07db5b617892129fb28056b1f5dedabf5bf9a05297ec57cdbb63421c6
untagged: prom/prometheus:v3.1.0
deleted: sha256:6559acbd5d770b15bb3c954629ce190ac3cbbdb2b7f1c30f0385c4e05104e218
deleted: sha256:0ea5254abf85f87901e8cfbd18fd243c59162c338ce0acd86aa2b0153d83dce2
untagged: rhysd/actionlint:latest
deleted: sha256:b1934ee5f1c509618f2508e6eb47ee0d3520686341fec936f3b79331f9315667
deleted: sha256:33ffa3f1ad576165ea9c26f726884defdc411fb1fcb9ccc6a117b2f554ba1723
deleted: sha256:82d5a771fd4c4ed0297bdabeebdd09578aad1a9caa2190cb743dcbae25ca83db
untagged: hello-world:latest
deleted: sha256:1e4c05b897a751332ce85c7e9449da2d93514ea2dea6dbb0e2753c9e949b2bfa
deleted: sha256:5099b89d7666cc2186cad769ddc262ddc7c335b33f5fe79f9ffe50a01282b23e
deleted: sha256:670045644a15cf4c09e24a61b924660c58f45c4c03c2d17d49b774c04c9bb62b
untagged: kk-api:po
deleted: sha256:ca0284acaeda88f0a19ee48abdedfb8f3dfd1e73957e6139844c3fe2532277a2
deleted: sha256:dd05ebf3cfe8f12b51deb81d441b72c10d3b20d6a2d31842ba465c349d7ba70f
deleted: sha256:1448fbb516e9b3b21fbb41468973b32daf9833c030ef656da359f1e44c94e67e
untagged: ksiazka-kucharska-api:1.0
deleted: sha256:7db51cb80e3851034827249482337583ca326e253bf72d6c9f78f972c1b1e538
deleted: sha256:18b0ae391a5811e3c95cf454c7c12a47bbcaf4df842069ad3fde9668be6fa120
deleted: sha256:fb3f84e286c0f33acedc74d72c832c0c3ef3f87462abd8f615f3c8f7625fd6c3
untagged: devopsdockeruh/simple-web-service:latest
deleted: sha256:20282b20abae04beefa9637bb565943330ed5d085a22fcf8c4878abad80be712
untagged: devopsdockeruh/simple-web-service:ubuntu
deleted: sha256:d44e1dce398732e18c7c2bad9416a072f719af33498302b02929d4c112e88d2a
untagged: lista-zakupow:lab8
deleted: sha256:e65e3b28ed265b35882f8a7fea6b79816c4fb6040eca0e9752aedeee9ed375a9
deleted: sha256:a31dac9f72b7bb4fcd892b8c5d3e2532e54251fb8396963f85dd1a8bdff0a5e7
deleted: sha256:fa0bec572e116a96c34c48da333d0742f49c3a6dbae846f714487ed7c0a72b2f
untagged: nginx:alpine
deleted: sha256:7fc0fb4af7bf006aeb31aea88069976060f8f0a0a86b667126742cc17f4e31ae
deleted: sha256:0479a5870f142f22fef1c11983253f4dee7fb63ed3e5483e751950493cd7812d
deleted: sha256:879c104e40df982446299c1061765ae63526696cb2d62564d50a74d5a94305f0
untagged: grafana/grafana:11.4.0
deleted: sha256:d8ea37798ccc41061a62ab080f2676dda6bf7815558499f901bdb0f533a456fb
deleted: sha256:4e07c49573f2a13f25cf92a11f970a2bb2a700eb63cc48f38d62fef62728d530
untagged: lista-zakupow:opt
deleted: sha256:c74294cd81b6afc3743e0e7f97cc7d7f9f1dcf642e1d5f80f95e6255554f06cb
deleted: sha256:0e5c59db0ad5a9045bd3d3e7877b9efd627d42a9051b576390085abcd51fc81f
deleted: sha256:1c6a893625900ee8d7d48ffb7f77030bf7512841d7cdccfc2b2838e55517d5b4
untagged: redis:7-alpine
deleted: sha256:7f7d30b7fdd09467bac58198a1f166dd69789d348d4fe859cccb20e0cf287fbe
deleted: sha256:52d1ea8a654b10f06af3ecda4e9dbcd035c7868b5c49ee7975de917f81de13db
deleted: sha256:71b3387fa10b3bd595456a5ab0dbed3958c6ceff2117852ec9cbd57360025e13
untagged: ubuntu:latest
deleted: sha256:a8417def3fc37c2d8cf513fe69ef871d415a45a27847779fae461c5047710edd
deleted: sha256:342e1ed93443c2aa3cc044a6aea80973526c163f0944115564890a18de7d2ace
deleted: sha256:1919a907d6092d9321855af9a69020b86fc5af67c896a00139a125b12aa644ca
untagged: zad1-python:latest
deleted: sha256:139fe14b6ea8a23dbe789ccb70d46681b54bcaf4ca2860b14fae74ede8cfcbc1
deleted: sha256:2e2f389af590ed3bce25abfd7d490f1f948e6d1ccda3fe3a6ea3c0ced5be3278
deleted: sha256:274b7bd1f21d245de1cae5d37b9a38bdca313a70303ff1b54fc963dd38eda181
untagged: zad5:latest
deleted: sha256:0bb26fa7b7d5f1192dd3ed152ada2a2ada7714e0df6878ef923bd945b8a7a604
deleted: sha256:fa949a0eb049b23e63fb93252794d3b21d64966c74981fac591090dd1a06dc90
deleted: sha256:c149e52a7b0c4ebb7adf8e79ffb3da7a4303fa17437583d92bd71510adecb015
untagged: sha256:20d9dd4ce6cbfcf97b4a4eff6e7f5167d574acf95b99cc985c4311ef9beff7dd
deleted: sha256:20d9dd4ce6cbfcf97b4a4eff6e7f5167d574acf95b99cc985c4311ef9beff7dd
deleted: sha256:ce9abcfba4392e5da1153a11c9b3815bd2a47c7a5e066349eb3d35bf6a683789
deleted: sha256:63726e18575b1760d9c8574fc0b72df753d3a5ac20bcddef70b09bcf390341cc
untagged: aquasec/trivy:latest
deleted: sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36
deleted: sha256:a4bff869dd4bc1594b33a0ace89c28b6ece891ace12dc150eadea325cbc16f4f
deleted: sha256:323dd1c9e157c6776a4559ab20752219839290421da1ce3b4e15d60d6ea6ac15

Deleted build cache objects:
530o9f61rpsl1mi6xcj1n8bnx
eoymjefqwnwfikr3iv4feepu2
v2einbwx1na8789w7dd327psj
j4pdbblp66ojglpp8or1dihcp
pdhewj906gveq6v5okxcwqyog
4i12jvpcfb24bftfhu2spd3im
wm7rir51ivpce4vqhf9pqnmj3
pf5oz2q9m5rh1ff7rc50nvlia
n2dgr7tgxi06jbzqpbbgm2nfi
zqc2gpvgkv9bvy58k7ct715c8
kzli0d6c39m3rwij84bf5h5be
v6lk4ahwa06rj5s510i9as49l
zkgle0fhyetuejc1ngk16u0yb
wjkrtb40xp7bcmxlabfqo090e
kurinal1ux7ui16v59m85p6h8
ll4bux9m7zlgazetqju1af80b
pqnnld3ag7r1rr5skgdfzzevw
qnb81bconuu4cb9tsweazd6xq
3v33qgfh88vyhsoxxj2ftuy9b
jxeb09by6cn6sm3nv7h1x7211
sbexfeqk29g4c7yta45vgdnif
n8szzcsg8xirsdw6aj1c7gsfy
qqna8sq1deklyeh16un5rafc8
usqfyhdclozj9m4gni8stmanu
iwlkg7cj5m16c0rfy5exwdh2h
10lxpm4l2gbmd6p0kvxapabrl
sshu4bg1ls8bvscjrxk8l3ls9
trcxp31qearhh7ve5d8ufff0q
ns6elebgzyw53m2xwrfasd246
cfke8b8hqgeqidyz18fl7qfu2
1s7azpf77h15z4b2pyaxu4nyn
1cm0tzdhh4jdhm5jfjb4rrd4e
pambx7ftm33p1n3o6ojfbj9rp
6sutc1gonklohx2bn30kkpyv4
6dlq0xxy0915xknoxs7pb7usa
wy4r9sapv0hfhwnhzwe6elmly
yjl663oza3qvz9a26ez0gta7r
i8yx2qkvsp4c97sr9r6r9vtkq
miacnwloipjmajgr3iodon9oz
wik6b9ofyukf61gs8680o681o
vgafbgskisii1zmje65wsml89
5voj0xghkqjf3spy85p05xicj
5zy5zss37osrrbhg4ayt0c67s
tbufutguilrfdaf3jbd369r59
rki5lcpmi78rcq9ud98ewvwdb
phdi79nse0lqg9zhizczap23j
khoouru34krf0l5fn8iqdq94s
t8dra7wfqhvjqyh1b8qy8o6kd
tt1c7v2a8hjkydyvudjg5tpt1
c0r161s6cq17c8juolhu49vss
18btx7c4i5rse34woeecs90mz
1h8b443mfjnea1pkrppgfjpz4
ixvt4uytyi1knzhcwwamw62x1
arli8umcpyfug5f74jlcn1dx9
em396cjc4rde89o8mr2aik11v
so595rwtdqmdm4o1g8a66u58u
jdm6vd8pxmwz8w50d0q3rgiwi
1tb7xo3oqzvrwud6nsdjfl0xs
eubmnkd7qlfoqzlaft414vq2s
55b01j2fbjioxmfj2h401j2gx
cnub254twn2d2lm3bphd387uy
vkfiucj19lgulk1fpp6j3df37
pcm2x9ile2j1anyyvqmg1i2fx
x666yog6q1l7egyg2abvkunuh
ui6galuth2upgxl7jaza21lru
2n4btt11uua4s6mly5i4lsbhf
bgxq8egesvm96r71nyipjy9u4
pe7n4jnvkeh4h6r3ixegcqzq5
5eg016q9omwd9omjzqw99ki92
cjy72ap0tpmhpl5ow5xgjy90k
yoe6zw0gixwy0id8d57z78bmu
hao5l0zvtcmwlsrhjau4794sm
sw245uc1x3s67qmbcjyuxqsxw
uuhbrmzm8cs7rjnbdv064hv25
73gymajhcemod4w2k2o5yasc8
r6q1twrmw0c60by760j7iwqnw
avo1bs1shreb22plsjv6r0cow
s33wd4x2z2fa66arlvwdpa4c0
mhedmtjkd405i03mielgbsb60
21owatcyjnmjyiractvga2h8u
ongzcmg4wb6lsrjw7ywei0b5z
ma3nbdfnm4mbwjcfi4hc98ja0
lj1u1gjvkpz0md81puc6ym34h
lmy7s5mdlltrbgkcvksa0o931
s4ib95xxwscq3vya5jina4nlq
2a945sic1pi5zv50qi6sqg26j
d530xf3itf10ne239vrifv01x
rqpdywn83bpcs20rgjrhapoab
65v8qnc4w67ufkiidintpo8le
9m8efyjk9rlquvl4g8vo6bkds
ohviudtvpdbi38igwvnzadrq4
vljgycv1anww9v3qshv2hzn14

Total reclaimed space: 3.712GB
krzysztof@25940 ~ % docker system df
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          0         0         0B        0B
Containers      0         0         0B        0B
Local Volumes   4         0         111.6MB   111.6MB (100%)
Build Cache     0         0         0B        0B
krzysztof@25940 ~ % docker volume ls
DRIVER    VOLUME NAME
local     ksiazka-kucharska_db-data
local     ksiazka-kucharska_grafana-data
local     ksiazka-kucharska_prometheus-data
local     zad4_pgdata
```

**Screenshot (prune i końcowy `docker system df`):**

![Część 3 - docker system prune i stan końcowy](images/czesc-3-prune.png)

---

##### Checklist - co powinienem umieć

| # | Zagadnienie | Sprawdzone? | Gdzie |
|---|-------------|-------------|-------|
| 1 | Uruchamianie kontenerów (`docker run`, `-d`, `-it`, `-p`, `-v`, `-e`) | ☑ | ćw. 1.1, zad. 2, 6, 8, 9 (`-e` w laboratoriach 3 i 9) |
| 2 | Zarządzanie kontenerami (`ps`, `stop`, `rm`, `exec`, `logs`, `inspect`) | ☑ | ćw. 1.1, zad. 2, 6, 9 |
| 3 | Budowanie obrazów (`Dockerfile`, `docker build`, `docker push`) | ☑ | zad. 1, 3, 5, 8, 10 |
| 4 | Instrukcje Dockerfile (`FROM`, `RUN`, `COPY`, `ADD`, `CMD`, `ENTRYPOINT`, `WORKDIR`, `ENV`) | ☑ | zad. 1, 3, 5, ćw. 1.3 (`ENV`) |
| 5 | Wolumeny (`docker volume`, `-v`, bind mounts, trwałość danych) | ☑ | zad. 4, 9 |
| 6 | Sieci (`docker network`, DNS, izolacja, mapowanie portów) | ☑ | zad. 7, ćw. 1.1 |
| 7 | Docker Compose (`docker-compose.yaml`, `up`, `down`, `exec`, `logs`) | ☑ | ćw. 1.2, zad. 4 |
| 8 | Kopiowanie plików (`docker cp`) | ☑ | zad. 2 |
| 9 | Dobre praktyki (Dockerfile, docker-compose, bezpieczeństwo) | ☑ | ćw. 1.3, zad. 11, 12 |
| 10 | Multi-stage builds | ☑ | zad. 11 (`builder`/`runtime`), laboratorium 6 |
| 11 | Healthchecks | ☑ | zad. 4, ćw. 1.3 |
| 12 | Docker Hub (push, pull, tag) | ☑ | zad. 10 |

---

#### 4. Pliki konfiguracyjne

##### Dockerfile (zadanie 1)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY code/ ./code/
CMD ["python", "code/app.py"]
```

##### Dockerfile i greet.sh (zadanie 3)

```dockerfile
FROM ubuntu:22.04
COPY greet.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/greet.sh
ENTRYPOINT ["greet.sh"]
CMD ["Docker"]
```

```bash
#!/bin/bash
echo "Witaj, ${1:-Świecie}! Czas: $(date)"
```

##### docker-compose.yaml (zadanie 4)

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: exam123
      POSTGRES_DB: examdb
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 5

  adminer:
    image: adminer
    ports:
      - "8080:8080"
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:
```

##### Dockerfile (zadanie 5)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY src/app.py ./
ADD data.tar.gz ./extracted/
RUN ls -la /app/ && ls -la /app/extracted/
CMD ["python", "app.py"]
```

##### Dockerfile i app.py (zadanie 8, obraz z zadania 10)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "app.py"]
```

```python
from flask import Flask; app = Flask(__name__)
@app.route("/")
def hello(): return "Exam app!"
app.run(host="0.0.0.0", port=5000)
```

##### docker-compose.yml (ćwiczenie 2.2)

```yaml
services:
  simple-web-service:
    image: devopsdockeruh/simple-web-service
    command: server
    ports:
      - "8182:8080"
```

##### Dockerfile przed i po optymalizacji (ćwiczenie 3.10)

`Dockerfile.przed`:

```dockerfile
FROM node:22
WORKDIR /app
COPY . .
RUN npm install
EXPOSE 3000
CMD ["node", "server.js"]
```

`Dockerfile.po` (Dockerfile backendu projektu z laboratorium 9):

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

---

#### 5. Napotkane problemy i ich rozwiązania

| Problem | Rozwiązanie |
|---------|-------------|
| Obrazy `devopsdockeruh/simple-web-service` są tylko dla `linux/amd64`, a host to Apple Silicon (`linux/arm64`); Docker wypisuje ostrzeżenie o niedopasowanej platformie. | Kontenery działają w emulacji amd64 w Colima, więc ostrzeżenie nie blokuje ćwiczeń (kurs opisuje to w sekcji „Niedopasowana platforma hosta”). Można je wyciszyć flagą `--platform linux/amd64`. |
| Port 8080 z ćwiczenia 1.10 i ćwiczenia 2.2 koliduje z Adminerem z zadania 4 (8080), a 9090 z zadania 6 z Prometheusem z laboratorium 9. | W ćwiczeniach DevOps with Docker użyto portów 8181 i 8182; stos z laboratorium 9 był zatrzymany, więc porty 8080, 9090, 5432, 5001 i 5002 z zadań były wolne. Port 5000 zajmuje macOS (AirPlay), ale zadanie 8 używa portów hosta 5001 i 5002. |
| W ćwiczeniu 1.3 (Secret message) `tail -f` nie kończy się samo. | Śledzenie przerwano klawiszami Ctrl+C (`^C` w logu), a powłokę kontenera zamknięto `exit`; kontener działał dalej do `docker stop`. |
| W powłoce bash kontenera Ubuntu (zadanie 9) echo wpisanego polecenia pokazuje „ż” jako `\305\274`. | To tylko sposób wyświetlania w lokalizacji POSIX; plik `/data/important.txt` ma poprawną treść „Ważne dane”, co potwierdza `cat` w obu kontenerach. |
| Przy pierwszym podejściu do zadania 10 klient Docker nie był zalogowany do Docker Hub (`docker info` bez `Username`). | `docker info` pokazało `Username: krzysztofstasiak` i wykonano `push`, `rmi`, `pull` oraz `run`. |
| `docker system prune -a --volumes -f` usunął obrazy, sieć `zad4_default` i cache budowania (3.712GB), ale nie usunął czterech nazwanych wolumenów Compose (`ksiazka-kucharska_*`, `zad4_pgdata`). Końcowy `docker system df` nadal zgłasza je jako w 100% do odzyskania. | Polecenie z instrukcji wykonano jeden raz, bez dodatkowego `docker volume prune`. Zachowanie zaobserwowano w Dockerze 29.5.2 (Colima). |

---

#### 6. Wnioski

Powtórzenie pokazało, że większość zagadnień kursu sprowadza się do kilku podstawowych mechanizmów: obraz jako niezmienny szablon i wiele kontenerów z jednego obrazu, warstwa zapisu kontenera kontra wolumen, sieci użytkownika z DNS i izolacją oraz mapowanie portów. Ćwiczenie 3.10 na własnym projekcie dało konkretny wynik: przejście z `node:22` z rootem na `node:22-alpine` z `npm ci --omit=dev` i `USER 1000:1000` zmniejszyło obraz z 1.64GB do 249MB na dysku i odebrało procesowi uprawnienia roota. Zadania 3 i 5 dobrze rozdzielają podobne instrukcje: `CMD` to tylko domyślne argumenty, a `ENTRYPOINT` zmienia się jedynie flagą `--entrypoint`; `ADD` rozpakowuje lokalne archiwa, a `COPY` kopiuje pliki bez zmian. Najwięcej uwagi wymagało środowisko Apple Silicon (obrazy tylko amd64) i dobór portów tak, żeby nie kolidowały z usługami systemu i poprzednich laboratoriów. Publikacja na Docker Hub potwierdziła cykl tag - push - usunięcie lokalne - pull - uruchomienie: po pobraniu kontener wypisał `Pobrano z DockerHub!`, a tag `v1` jest na publicznej stronie repozytorium. Końcowe sprzątanie usunęło wszystkie lokalne obrazy (3.712GB), ale nazwane wolumeny Compose zostały mimo flagi `--volumes`. Najciekawsze było ćwiczenie z sekretną wiadomością, w którym trzeba wejść do działającego kontenera i obserwować plik na żywo.

---

#### 7. Bibliografia / źródła

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose - dokumentacja pliku Compose](https://docs.docker.com/reference/compose-file/)
- [DevOps with Docker](https://devopswithdocker.com/)
- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/)
- [Docker Hub](https://hub.docker.com/)
