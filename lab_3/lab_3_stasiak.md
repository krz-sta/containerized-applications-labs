### Sprawozdanie z laboratorium nr 3

**Przedmiot:** Aplikacje w środowisku kontenerowym  
**Temat:** Wolumeny i trwałość danych  
**Data wykonania:** 08.11.2026  
**Autor:** Krzysztof Stasiak  
**Numer indeksu:** 25940  
**Grupa:** 235IC_AI

---

#### 1. Cel laboratorium

Celem laboratorium było praktyczne poznanie mechanizmów trwałego przechowywania danych w Docker: wolumenów (named volumes), bind mountów i montowań tmpfs. Ćwiczenia obejmowały pracę z bazami danych PostgreSQL, MySQL i MongoDB na wolumenach, współdzielenie wolumenu między kontenerami, backup i odtwarzanie wolumenów (archiwum tar oraz `pg_dump`) i porządkowanie wolumenów.

---

#### 2. Wstęp teoretyczny

System plików kontenera jest efemeryczny: zapisane w nim dane istnieją tylko do usunięcia kontenera. Docker udostępnia trzy sposoby montowania danych z zewnątrz. Wolumen (named volume) jest zarządzany przez Dockera i przechowywany w jego katalogu (`/var/lib/docker/volumes`), niezależnie od cyklu życia kontenera. Bind mount montuje wskazany katalog lub plik hosta, co jest wygodne przy development (zmiany na hoście widać od razu w kontenerze). tmpfs przechowuje dane wyłącznie w pamięci RAM i znikają one po zatrzymaniu kontenera. Ćwiczenia wykonano na macOS (Apple Silicon, arm64) z Dockerem w maszynie wirtualnej Colima, więc wolumeny fizycznie znajdują się w dysku tej maszyny wirtualnej, a bind mounty z katalogu domowego są udostępniane do niej przez Colimę.

---

#### 3. Przebieg ćwiczeń

##### Ćwiczenie 1.1 - Tworzenie i zarządzanie wolumenami

**Opis:** Utworzenie wolumenu `moje-dane`, wyświetlenie listy wolumenów i jego szczegółów. Dwa wolumeny anonimowe na liście pochodzą z wcześniejszych zajęć i nie były modyfikowane.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab03 && cd ~/docker-lab03
docker volume create moje-dane
docker volume ls
docker volume inspect moje-dane
```

**Wynik działania:**

```
krzysztof@25940 ~ % mkdir -p ~/docker-lab03 && cd ~/docker-lab03
krzysztof@25940 docker-lab03 % docker volume create moje-dane
moje-dane
krzysztof@25940 docker-lab03 % docker volume ls
DRIVER    VOLUME NAME
local     8cb9ea90f741173b3fd71987fb723724c6475571fd7efcfece343b095fe85f1c
local     73d6ac2853bc91ba2d474d2d871003c0e58286087b2f4cdd6f5549e9be36f519
local     moje-dane
krzysztof@25940 docker-lab03 % docker volume inspect moje-dane
[
    {
        "CreatedAt": "2026-11-08T21:35:13+01:00",
        "Driver": "local",
        "Labels": null,
        "Mountpoint": "/var/lib/docker/volumes/moje-dane/_data",
        "Name": "moje-dane",
        "Options": null,
        "Scope": "local"
    }
]
```

**Screenshot:**

![Wynik docker volume inspect moje-dane](images/screenshot-01.png)

---

##### Ćwiczenie 1.2 - Użycie wolumenu z kontenerem

**Opis:** Zapis pliku do wolumenu w kontenerze uruchomionym z `--rm` i odczyt z drugiego, nowego kontenera. Plik przetrwał usunięcie pierwszego kontenera.

**Użyte polecenia:**

```bash
docker run --rm -v moje-dane:/data ubuntu bash -c "echo 'Dane trwałe!' > /data/plik.txt && date >> /data/plik.txt"
docker run --rm -v moje-dane:/data ubuntu cat /data/plik.txt
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % docker run --rm -v moje-dane:/data ubuntu bash -c "echo 'Dane trwałe!' > /data/plik.txt && date >> /data/plik.txt"
Unable to find image 'ubuntu:latest' locally
latest: Pulling from library/ubuntu
6f01cc7d6fb3: Pull complete
afa7f7d582de: Pull complete
d597c14cfeb9: Download complete
Digest: sha256:6a06111c3b0a8600feadb270aec771dc239bf407b25625f93f44ab00e11f4d3c
Status: Downloaded newer image for ubuntu:latest
krzysztof@25940 docker-lab03 % docker run --rm -v moje-dane:/data ubuntu cat /data/plik.txt
Dane trwałe!
Sun Nov  8 20:35:24 UTC 2026
```

---

##### Ćwiczenie 1.3 - Efemeryczność bez wolumenu

**Opis:** Kontener `temp` zapisuje plik w `/tmp` swojego systemu plików. Polecenie `bash -c` kończy się od razu, więc po `docker start temp` kontener ponownie natychmiast się zatrzymał i `docker exec` zwrócił błąd `is not running` (komentarz w instrukcji "OK - kontener istnieje" zakłada inny przebieg). Aby mimo to pokazać, że dane istnieją, dopóki istnieje kontener, odczytano plik z zatrzymanego kontenera przez `docker cp ... -` (strumień tar na stdout). Po `docker rm temp` ten sam odczyt jest już niemożliwy. Dla porównania ponownie odczytano dane z wolumenu `moje-dane`, które nadal istnieją.

**Użyte polecenia:**

```bash
docker run --name temp ubuntu bash -c "echo 'Dane tymczasowe' > /tmp/dane.txt"
docker start temp
docker exec temp cat /tmp/dane.txt
docker ps -a --filter name=temp
docker cp temp:/tmp/dane.txt - | tar -xO
docker rm temp
docker cp temp:/tmp/dane.txt - | tar -xO
docker run --rm -v moje-dane:/data ubuntu cat /data/plik.txt
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % docker run --name temp ubuntu bash -c "echo 'Dane tymczasowe' > /tmp/dane.txt"
krzysztof@25940 docker-lab03 % docker start temp
temp
krzysztof@25940 docker-lab03 % docker exec temp cat /tmp/dane.txt
Error response from daemon: container 815aaf090aa009cd7ff55e85637ae4c1c7520818bdfe29bca6b7a9ec9db2c61b is not running
krzysztof@25940 docker-lab03 % docker ps -a --filter name=temp
CONTAINER ID   IMAGE     COMMAND                  CREATED          STATUS                      PORTS     NAMES
815aaf090aa0   ubuntu    "bash -c 'echo 'Dane…"   13 seconds ago   Exited (0) 11 seconds ago             temp
krzysztof@25940 docker-lab03 % docker cp temp:/tmp/dane.txt - | tar -xO
Dane tymczasowe
krzysztof@25940 docker-lab03 % docker rm temp
temp
krzysztof@25940 docker-lab03 % docker cp temp:/tmp/dane.txt - | tar -xO
Error response from daemon: No such container: temp
krzysztof@25940 docker-lab03 % docker run --rm -v moje-dane:/data ubuntu cat /data/plik.txt
Dane trwałe!
Sun Nov  8 20:35:24 UTC 2026
```

**Screenshot:**

![Dane w wolumenie a dane w systemie plików kontenera](images/screenshot-02.png)

---

##### Ćwiczenie 1.4 - Wolumen tylko do odczytu

**Opis:** Zapis pliku do wolumenu, odczyt przy montowaniu `:ro` oraz próba zapisu przy montowaniu `:ro`, która kończy się błędem `Read-only file system`.

**Użyte polecenia:**

```bash
docker run --rm -v moje-dane:/data ubuntu bash -c "echo 'Ważne dane' > /data/important.txt"
docker run --rm -v moje-dane:/data:ro ubuntu bash -c "cat /data/important.txt"
docker run --rm -v moje-dane:/data:ro ubuntu bash -c "echo 'test' > /data/nowy.txt"
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % docker run --rm -v moje-dane:/data ubuntu bash -c "echo 'Ważne dane' > /data/important.txt"
krzysztof@25940 docker-lab03 % docker run --rm -v moje-dane:/data:ro ubuntu bash -c "cat /data/important.txt"
Ważne dane
krzysztof@25940 docker-lab03 % docker run --rm -v moje-dane:/data:ro ubuntu bash -c "echo 'test' > /data/nowy.txt"
bash: line 1: /data/nowy.txt: Read-only file system
```

---

##### Ćwiczenie 2.1 - Montowanie katalogu z hosta

**Opis:** Katalog `~/docker-lab03/web-content` zamontowany w trybie tylko do odczytu jako katalog strony kontenera Nginx (treść pliku w sekcji 4).

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab03/web-content
echo "<h1>Strona z hosta!</h1>" > ~/docker-lab03/web-content/index.html
docker run -d --name web \
  -p 8080:80 \
  -v ~/docker-lab03/web-content:/usr/share/nginx/html:ro \
  nginx:alpine
curl http://localhost:8080
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % mkdir -p ~/docker-lab03/web-content
krzysztof@25940 docker-lab03 % echo "<h1>Strona z hosta!</h1>" > ~/docker-lab03/web-content/index.html
krzysztof@25940 docker-lab03 % docker run -d --name web \
>   -p 8080:80 \
>   -v ~/docker-lab03/web-content:/usr/share/nginx/html:ro \
>   nginx:alpine
c181180f4a3901602986f9fb1501b55122e3b2f2e5c8837dca584f7bdaf0c648
krzysztof@25940 docker-lab03 % curl http://localhost:8080
<h1>Strona z hosta!</h1>
```

**Screenshot:**

![Strona serwowana z zamontowanego katalogu hosta](images/screenshot-03.png)

---

##### Ćwiczenie 2.2 - Hot-reload z bind mount

**Opis:** Zmiana pliku na hoście jest od razu widoczna w kontenerze, bez restartu.

**Użyte polecenia:**

```bash
echo "<h1>Zaktualizowana strona!</h1><p>Zmiana widoczna natychmiast.</p>" > ~/docker-lab03/web-content/index.html
curl http://localhost:8080
docker stop web && docker rm web
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % echo "<h1>Zaktualizowana strona!</h1><p>Zmiana widoczna natychmiast.</p>" > ~/docker-lab03/web-content/index.html
krzysztof@25940 docker-lab03 % curl http://localhost:8080
<h1>Zaktualizowana strona!</h1><p>Zmiana widoczna natychmiast.</p>
krzysztof@25940 docker-lab03 % docker stop web && docker rm web
web
web
```

---

##### Ćwiczenie 2.3 - Bind mount dla development

**Opis:** Utworzenie aplikacji Flask z `debug=True`, zbudowanie obrazu `dev-app` i uruchomienie z bind mountem. Odstępstwa od instrukcji:

- port hosta 5004 zamiast 5000, ponieważ port 5000 w macOS zajmuje usługa ControlCenter (odbiornik AirPlay),
- `sed -i ''` zamiast `sed -i`, ponieważ sed w macOS jest w wersji BSD.

Pierwsza próba, zgodnie z instrukcją, montowała pojedynczy plik (`-v $(pwd)/app.py:/app/app.py`). Po zmianie pliku curl nadal zwracał "Wersja 1". `sed -i` nie modyfikuje pliku w miejscu, tylko zapisuje nowy plik i podmienia go (zmiana numeru i-węzła z 1674620 na 1674776, sprawdzone poza zapisem terminala), a bind mount pojedynczego pliku pozostaje powiązany ze starym i-węzłem. Druga próba montowała cały katalog (`-v $(pwd):/app`). Wtedy zmiana z "Wersja 2" na "Wersja 3" była widoczna po 2 sekundach, a `docker logs` pokazuje komunikat `Detected change in '/app/app.py', reloading`.

Obraz zbudowano bez `--progress=plain`, dlatego wynik `docker build` to końcowy widok postępu BuildKit zapisany w historii terminala. Brak znaku nowej linii na końcu odpowiedzi Flask powoduje, że zsh wypisuje znak `%` i kolejny prompt w tej samej linii.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab03/python-dev && cd ~/docker-lab03/python-dev
cat > app.py << 'EOF'
from flask import Flask
app = Flask(__name__)

@app.route('/')
def hello():
    return "<h1>Wersja 1 — development</h1>"

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
EOF
cat > requirements.txt << 'EOF'
flask==3.0.0
EOF
cat > Dockerfile << 'EOF'
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "app.py"]
EOF
docker build -t dev-app .
docker run -d --name dev \
  -p 5004:5000 \
  -v $(pwd)/app.py:/app/app.py \
  dev-app
curl http://localhost:5004
sed -i '' 's/Wersja 1/Wersja 2/' app.py
sleep 2 && curl http://localhost:5004
docker stop dev && docker rm dev
docker run -d --name dev \
  -p 5004:5000 \
  -v $(pwd):/app \
  dev-app
curl http://localhost:5004
sed -i '' 's/Wersja 2/Wersja 3/' app.py
sleep 2 && curl http://localhost:5004
docker logs dev
docker stop dev && docker rm dev
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab03 % mkdir -p ~/docker-lab03/python-dev && cd ~/docker-lab03/python-dev
krzysztof@25940 python-dev % cat > app.py << 'EOF'
heredoc> from flask import Flask
heredoc> app = Flask(__name__)
heredoc>
heredoc> @app.route('/')
heredoc> def hello():
heredoc>     return "<h1>Wersja 1 — development</h1>"
heredoc>
heredoc> if __name__ == '__main__':
heredoc>     app.run(host='0.0.0.0', port=5000, debug=True)
heredoc> EOF
krzysztof@25940 python-dev % cat > requirements.txt << 'EOF'
heredoc> flask==3.0.0
heredoc> EOF
krzysztof@25940 python-dev % cat > Dockerfile << 'EOF'
heredoc> FROM python:3.11-slim
heredoc> WORKDIR /app
heredoc> COPY requirements.txt .
heredoc> RUN pip install --no-cache-dir -r requirements.txt
heredoc> COPY . .
heredoc> CMD ["python", "app.py"]
heredoc> EOF
krzysztof@25940 python-dev % docker build -t dev-app .
[+] Building 0.2s (10/10) FINISHED                                                                                            docker:colima
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 183B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/5] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 480B                                                                                                      0.0s
 => CACHED [2/5] WORKDIR /app                                                                                                          0.0s
 => CACHED [3/5] COPY requirements.txt .                                                                                               0.0s
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt                                                                    0.0s
 => [5/5] COPY . .                                                                                                                     0.0s
 => exporting to image                                                                                                                 0.1s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:2238fa1d73666bd1575fc1ad9dbe6c43c2327a7064b10668d23720c27bb0170e                                      0.0s
 => => exporting config sha256:37b8fc7e2c86d8d623648817f3747f0e864965fc0e36d93be1f5d2756af2fd6a                                        0.0s
 => => exporting attestation manifest sha256:015868d26e72a9da387340f3e880d4d65a0858f121a1a6e36a0f6587e71f85f9                          0.0s
 => => exporting manifest list sha256:190004c4745223cc8b517c1801b4ae4c24523b7a1fc81d620e16455d6e4e7b68                                 0.0s
 => => naming to docker.io/library/dev-app:latest                                                                                      0.0s
 => => unpacking to docker.io/library/dev-app:latest                                                                                   0.0s
krzysztof@25940 python-dev % docker run -d --name dev \
>   -p 5004:5000 \
>   -v $(pwd)/app.py:/app/app.py \
>   dev-app
918eaad07855707004208cf7a8a68bfef49b1a864ee1d5f5ee3d07c0205cca6f
krzysztof@25940 python-dev % curl http://localhost:5004
<h1>Wersja 1 — development</h1>%                                                                                                            krzysztof@25940 python-dev % sed -i '' 's/Wersja 1/Wersja 2/' app.py
krzysztof@25940 python-dev % sleep 2 && curl http://localhost:5004
<h1>Wersja 1 — development</h1>%                                                                                                            krzysztof@25940 python-dev % docker stop dev && docker rm dev
dev
dev
krzysztof@25940 python-dev % docker run -d --name dev \
>   -p 5004:5000 \
>   -v $(pwd):/app \
>   dev-app
7239ef61bfa42be835af7e61e8d71833f85f55df0cad72d5674da61879f2ba67
krzysztof@25940 python-dev % curl http://localhost:5004
<h1>Wersja 2 — development</h1>%                                                                                                            krzysztof@25940 python-dev % sed -i '' 's/Wersja 2/Wersja 3/' app.py
krzysztof@25940 python-dev % sleep 2 && curl http://localhost:5004
<h1>Wersja 3 — development</h1>%                                                                                                            krzysztof@25940 python-dev % docker logs dev
 * Serving Flask app 'app'
 * Debug mode: on
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on all addresses (0.0.0.0)
 * Running on http://127.0.0.1:5000
 * Running on http://172.17.0.9:5000
Press CTRL+C to quit
 * Restarting with stat
 * Debugger is active!
 * Debugger PIN: 711-517-797
172.17.0.1 - - [08/Nov/2026 20:37:25] "GET / HTTP/1.1" 200 -
 * Detected change in '/app/app.py', reloading
 * Restarting with stat
 * Debugger is active!
 * Debugger PIN: 711-517-797
172.17.0.1 - - [08/Nov/2026 20:37:29] "GET / HTTP/1.1" 200 -
krzysztof@25940 python-dev % docker stop dev && docker rm dev
dev
dev
```

**Screenshot:**

![Hot-reload - zmiana kodu widoczna bez restartu kontenera](images/screenshot-04.png)

---

##### Ćwiczenie 3.1 - PostgreSQL z trwałymi danymi (część 1)

**Opis:** Uruchomienie PostgreSQL 16 z wolumenem `pgdata`, utworzenie tabeli `studenci` i dodanie dwóch rekordów.

**Użyte polecenia:**

```bash
cd ~/docker-lab03
docker volume create pgdata
docker run -d --name postgres \
  -e POSTGRES_PASSWORD=secret \
  -e POSTGRES_DB=studenci \
  -v pgdata:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:16-alpine
sleep 5
docker exec -it postgres psql -U postgres -d studenci -c "
CREATE TABLE studenci (
    id SERIAL PRIMARY KEY,
    imie VARCHAR(50),
    nazwisko VARCHAR(50),
    nr_indeksu VARCHAR(10)
);
INSERT INTO studenci (imie, nazwisko, nr_indeksu) VALUES
    ('Jan', 'Kowalski', '123456'),
    ('Anna', 'Nowak', '654321');
SELECT * FROM studenci;
"
```

**Wynik działania:**

```
krzysztof@25940 python-dev % cd ~/docker-lab03
krzysztof@25940 docker-lab03 % docker volume create pgdata
pgdata
krzysztof@25940 docker-lab03 % docker run -d --name postgres \
>   -e POSTGRES_PASSWORD=secret \
>   -e POSTGRES_DB=studenci \
>   -v pgdata:/var/lib/postgresql/data \
>   -p 5432:5432 \
>   postgres:16-alpine
d8a1eedc97b61c872402ebfb2c04f7031b026b3791f281bdb7626681437244c5
krzysztof@25940 docker-lab03 % sleep 5
krzysztof@25940 docker-lab03 % docker exec -it postgres psql -U postgres -d studenci -c "
dquote> CREATE TABLE studenci (
dquote>     id SERIAL PRIMARY KEY,
dquote>     imie VARCHAR(50),
dquote>     nazwisko VARCHAR(50),
dquote>     nr_indeksu VARCHAR(10)
dquote> );
dquote> INSERT INTO studenci (imie, nazwisko, nr_indeksu) VALUES
dquote>     ('Jan', 'Kowalski', '123456'),
dquote>     ('Anna', 'Nowak', '654321');
dquote> SELECT * FROM studenci;
dquote> "
CREATE TABLE
INSERT 0 2
 id | imie | nazwisko | nr_indeksu
----+------+----------+------------
  1 | Jan  | Kowalski | 123456
  2 | Anna | Nowak    | 654321
(2 rows)
```

**Screenshot:**

![Tabela studenci w PostgreSQL](images/screenshot-05.png)

---

##### Ćwiczenie 3.1 - PostgreSQL z trwałymi danymi (część 2)

**Opis:** Usunięcie kontenera `postgres` i uruchomienie nowego kontenera `postgres-new` z tym samym wolumenem (bez `POSTGRES_DB`, baza już istnieje w wolumenie). Dane są zachowane.

**Użyte polecenia:**

```bash
docker stop postgres && docker rm postgres
docker run -d --name postgres-new \
  -e POSTGRES_PASSWORD=secret \
  -v pgdata:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:16-alpine
sleep 3
docker exec -it postgres-new psql -U postgres -d studenci -c "SELECT * FROM studenci;"
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % docker stop postgres && docker rm postgres
postgres
postgres
krzysztof@25940 docker-lab03 % docker run -d --name postgres-new \
>   -e POSTGRES_PASSWORD=secret \
>   -v pgdata:/var/lib/postgresql/data \
>   -p 5432:5432 \
>   postgres:16-alpine
b1ee54ba3eb4c9b4078ad19b81e5d4b3d45c22ab851383f4d220964ca52fd460
krzysztof@25940 docker-lab03 % sleep 3
krzysztof@25940 docker-lab03 % docker exec -it postgres-new psql -U postgres -d studenci -c "SELECT * FROM studenci;"
 id | imie | nazwisko | nr_indeksu
----+------+----------+------------
  1 | Jan  | Kowalski | 123456
  2 | Anna | Nowak    | 654321
(2 rows)
```

**Screenshot:**

![Dane zachowane po usunięciu i ponownym uruchomieniu kontenera](images/screenshot-06.png)

---

##### Ćwiczenie 3.2 - MySQL z wolumenem

**Opis:** Uruchomienie MySQL 8 z wolumenem `mysqldata`, utworzenie tabeli `produkty` w bazie `sklep`. Komentarz z instrukcji przy `sleep 15` pominięto, bo w interaktywnym zsh zostałby przekazany jako argumenty. 15 sekund wystarczyło na inicjalizację.

**Użyte polecenia:**

```bash
docker volume create mysqldata
docker run -d --name mysql \
  -e MYSQL_ROOT_PASSWORD=secret \
  -e MYSQL_DATABASE=sklep \
  -v mysqldata:/var/lib/mysql \
  -p 3306:3306 \
  mysql:8
sleep 15
docker exec -it mysql mysql -u root -psecret -e "
USE sklep;
CREATE TABLE produkty (id INT AUTO_INCREMENT PRIMARY KEY, nazwa VARCHAR(100), cena DECIMAL(10,2));
INSERT INTO produkty (nazwa, cena) VALUES ('Laptop', 3999.99), ('Mysz', 49.99);
SELECT * FROM produkty;
"
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % docker volume create mysqldata
mysqldata
krzysztof@25940 docker-lab03 % docker run -d --name mysql \
>   -e MYSQL_ROOT_PASSWORD=secret \
>   -e MYSQL_DATABASE=sklep \
>   -v mysqldata:/var/lib/mysql \
>   -p 3306:3306 \
>   mysql:8
14a5f2fe8060ff225900343360964c8e1dd4de6c8c9bda2d2d6ae28f1fe158a3
krzysztof@25940 docker-lab03 % sleep 15
krzysztof@25940 docker-lab03 % docker exec -it mysql mysql -u root -psecret -e "
dquote> USE sklep;
dquote> CREATE TABLE produkty (id INT AUTO_INCREMENT PRIMARY KEY, nazwa VARCHAR(100), cena DECIMAL(10,2));
dquote> INSERT INTO produkty (nazwa, cena) VALUES ('Laptop', 3999.99), ('Mysz', 49.99);
dquote> SELECT * FROM produkty;
dquote> "
mysql: [Warning] Using a password on the command line interface can be insecure.
+----+--------+---------+
| id | nazwa  | cena    |
+----+--------+---------+
|  1 | Laptop | 3999.99 |
|  2 | Mysz   |   49.99 |
+----+--------+---------+
```

---

##### Ćwiczenie 3.3 - MongoDB z wolumenem

**Opis:** Uruchomienie MongoDB 7 z wolumenem `mongodata`. Polecenie z instrukcji wypisało tylko `switched to db testdb;` i nie dodało dokumentów (sprawdzenie `countDocuments()` zwróciło 0). W `mongosh --eval` polecenie powłoki `use` pobrało resztę skryptu jako swój argument, więc `insertMany` i `find` nie zostały wykonane. Minimalna poprawka: zamiast `use testdb;` użyto `db = db.getSiblingDB('testdb');`, reszta skryptu bez zmian. Po poprawce dodano i wyświetlono dwa dokumenty.

**Użyte polecenia:**

```bash
docker volume create mongodata
docker run -d --name mongo \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=secret \
  -v mongodata:/data/db \
  -p 27017:27017 \
  mongo:7
sleep 5
docker exec -it mongo mongosh -u admin -p secret --eval "
use testdb;
db.users.insertMany([
    {name: 'Jan', age: 25},
    {name: 'Anna', age: 30}
]);
db.users.find().pretty();
"
docker exec -it mongo mongosh -u admin -p secret --quiet --eval "db.getSiblingDB('testdb').users.countDocuments()"
docker exec -it mongo mongosh -u admin -p secret --eval "
db = db.getSiblingDB('testdb');
db.users.insertMany([
    {name: 'Jan', age: 25},
    {name: 'Anna', age: 30}
]);
db.users.find().pretty();
"
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab03 % docker volume create mongodata
mongodata
krzysztof@25940 docker-lab03 % docker run -d --name mongo \
>   -e MONGO_INITDB_ROOT_USERNAME=admin \
>   -e MONGO_INITDB_ROOT_PASSWORD=secret \
>   -v mongodata:/data/db \
>   -p 27017:27017 \
>   mongo:7
Unable to find image 'mongo:7' locally
7: Pulling from library/mongo
235f996274b7: Pull complete
53ff66f996f2: Pull complete
6cf8446071d2: Pull complete
5a2f494adbe3: Pull complete
468debf69ee9: Pull complete
17fe8025a9eb: Pull complete
bb371a8e9e66: Pull complete
3002c75f5580: Download complete
123428bb562c: Download complete
Digest: sha256:8bb4442761a63a8dda452744082cdac9644b429807eb977b42324a63cef59ca4
Status: Downloaded newer image for mongo:7
b68343cd4a1d2c155b2ba07d1eff92ba5226bc6a270225444919e4aa69c1160d
krzysztof@25940 docker-lab03 % sleep 5
krzysztof@25940 docker-lab03 % docker exec -it mongo mongosh -u admin -p secret --eval "
dquote> use testdb;
dquote> db.users.insertMany([
dquote>     {name: 'Jan', age: 25},
dquote>     {name: 'Anna', age: 30}
dquote> ]);
dquote> db.users.find().pretty();
dquote> "
switched to db testdb;
krzysztof@25940 docker-lab03 % docker exec -it mongo mongosh -u admin -p secret --quiet --eval "db.getSiblingDB('testdb').users.countDocuments()"
0
krzysztof@25940 docker-lab03 % docker exec -it mongo mongosh -u admin -p secret --eval "
dquote> db = db.getSiblingDB('testdb');
dquote> db.users.insertMany([
dquote>     {name: 'Jan', age: 25},
dquote>     {name: 'Anna', age: 30}
dquote> ]);
dquote> db.users.find().pretty();
dquote> "
[
  { _id: ObjectId('6af0de100df65919cf15e590'), name: 'Jan', age: 25 },
  { _id: ObjectId('6af0de100df65919cf15e591'), name: 'Anna', age: 30 }
]
```

---

##### Ćwiczenie 4.1 - Writer-Reader pattern

**Opis:** Kontener `writer` co 3 sekundy dopisuje linię do pliku w wolumenie `shared-logs`, a kontenery czytające montują ten wolumen w trybie `:ro`. Komentarze z instrukcji pominięto.

Śledzenie `tail -f` przerwano klawiszami Ctrl+C. Pierwsze naciśnięcie nie zakończyło polecenia: `tail` działa w kontenerze jako proces o PID 1, a taki proces w Linuksie ignoruje SIGINT, jeśli nie obsługuje go jawnie. Po trzecim Ctrl+C klient `docker` zakończył się komunikatem `got 3 SIGTERM/SIGINTs, forcefully exiting`, ale sam kontener (nazwa nadana automatycznie: `crazy_curie`) nadal działał, co pokazuje `docker ps`. Zatrzymano go poleceniem `docker stop` (po upływie 10 s Docker wysyła SIGKILL, stąd czas ok. 10 s); dzięki `--rm` został też usunięty.

**Użyte polecenia:**

```bash
docker volume create shared-logs
docker run -d --name writer \
  -v shared-logs:/logs \
  ubuntu bash -c "while true; do echo \"\$(date): Log entry\" >> /logs/app.log; sleep 3; done"
docker run --rm -v shared-logs:/logs:ro ubuntu tail -5 /logs/app.log
docker run --rm -v shared-logs:/logs:ro ubuntu tail -f /logs/app.log
docker ps --filter ancestor=ubuntu
docker stop crazy_curie
docker ps --filter ancestor=ubuntu
docker stop writer && docker rm writer
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab03 % docker volume create shared-logs
shared-logs
krzysztof@25940 docker-lab03 % docker run -d --name writer \
>   -v shared-logs:/logs \
>   ubuntu bash -c "while true; do echo \"\$(date): Log entry\" >> /logs/app.log; sleep 3; done"
3035732fddbffdc8038b202efd2c91675d164fbc94448f425f708fe6226be4cd
krzysztof@25940 docker-lab03 % docker run --rm -v shared-logs:/logs:ro ubuntu tail -5 /logs/app.log
Sun Nov  8 20:39:54 UTC 2026: Log entry
Sun Nov  8 20:39:57 UTC 2026: Log entry
Sun Nov  8 20:40:00 UTC 2026: Log entry
Sun Nov  8 20:40:03 UTC 2026: Log entry
krzysztof@25940 docker-lab03 % docker run --rm -v shared-logs:/logs:ro ubuntu tail -f /logs/app.log
Sun Nov  8 20:39:54 UTC 2026: Log entry
Sun Nov  8 20:39:57 UTC 2026: Log entry
Sun Nov  8 20:40:00 UTC 2026: Log entry
Sun Nov  8 20:40:03 UTC 2026: Log entry
Sun Nov  8 20:40:06 UTC 2026: Log entry
Sun Nov  8 20:40:09 UTC 2026: Log entry
Sun Nov  8 20:40:12 UTC 2026: Log entry
Sun Nov  8 20:40:15 UTC 2026: Log entry
Sun Nov  8 20:40:18 UTC 2026: Log entry
Sun Nov  8 20:40:21 UTC 2026: Log entry
^CSun Nov  8 20:40:24 UTC 2026: Log entry
Sun Nov  8 20:40:27 UTC 2026: Log entry
Sun Nov  8 20:40:30 UTC 2026: Log entry
Sun Nov  8 20:40:33 UTC 2026: Log entry
Sun Nov  8 20:40:36 UTC 2026: Log entry
Sun Nov  8 20:40:39 UTC 2026: Log entry
Sun Nov  8 20:40:42 UTC 2026: Log entry
^CSun Nov  8 20:40:45 UTC 2026: Log entry
^C
got 3 SIGTERM/SIGINTs, forcefully exiting
krzysztof@25940 docker-lab03 % docker ps --filter ancestor=ubuntu
CONTAINER ID   IMAGE     COMMAND                  CREATED              STATUS              PORTS     NAMES
1ad5a788ca73   ubuntu    "tail -f /logs/app.l…"   50 seconds ago       Up 49 seconds                 crazy_curie
3035732fddbf   ubuntu    "bash -c 'while true…"   About a minute ago   Up About a minute             writer
krzysztof@25940 docker-lab03 % docker stop crazy_curie
crazy_curie
krzysztof@25940 docker-lab03 % docker ps --filter ancestor=ubuntu
CONTAINER ID   IMAGE     COMMAND                  CREATED              STATUS              PORTS     NAMES
3035732fddbf   ubuntu    "bash -c 'while true…"   About a minute ago   Up About a minute             writer
krzysztof@25940 docker-lab03 % docker stop writer && docker rm writer
writer
writer
```

**Screenshot:**

![Współdzielenie danych między kontenerami](images/screenshot-07.png)

---

##### Ćwiczenie 5.1 - Backup wolumenu

**Opis:** Sprawdzenie danych i archiwizacja wolumenu `pgdata` do pliku `pgdata-backup.tar.gz`. Odstępstwo od instrukcji: przed archiwizacją zatrzymano kontener `postgres-new` (`docker stop`), żeby wykonać spójny backup "na zimno". Kopiowanie plików działającej bazy może dać archiwum w niespójnym stanie.

**Użyte polecenia:**

```bash
docker exec -it postgres-new psql -U postgres -d studenci -c "SELECT * FROM studenci;"
docker stop postgres-new
docker run --rm \
  -v pgdata:/source:ro \
  -v $(pwd):/backup \
  ubuntu tar czf /backup/pgdata-backup.tar.gz -C /source .
ls -lh pgdata-backup.tar.gz
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % docker exec -it postgres-new psql -U postgres -d studenci -c "SELECT * FROM studenci;"
 id | imie | nazwisko | nr_indeksu
----+------+----------+------------
  1 | Jan  | Kowalski | 123456
  2 | Anna | Nowak    | 654321
(2 rows)

krzysztof@25940 docker-lab03 % docker stop postgres-new
postgres-new
krzysztof@25940 docker-lab03 % docker run --rm \
>   -v pgdata:/source:ro \
>   -v $(pwd):/backup \
>   ubuntu tar czf /backup/pgdata-backup.tar.gz -C /source .
krzysztof@25940 docker-lab03 % ls -lh pgdata-backup.tar.gz
-rw-r--r--  1 krzysztof  staff   6,5M  8 lis 21:41 pgdata-backup.tar.gz
```

---

##### Ćwiczenie 5.2 - Restore wolumenu

**Opis:** Odtworzenie archiwum do nowego wolumenu `pgdata-restored` i uruchomienie na nim kontenera `postgres-restored`. Kontener `postgres-new` był już zatrzymany po ćw. 5.1, więc `docker stop` tylko potwierdził nazwę, a `docker rm` go usunął.

**Użyte polecenia:**

```bash
docker volume create pgdata-restored
docker run --rm \
  -v pgdata-restored:/target \
  -v $(pwd):/backup:ro \
  ubuntu tar xzf /backup/pgdata-backup.tar.gz -C /target
docker stop postgres-new && docker rm postgres-new
docker run -d --name postgres-restored \
  -e POSTGRES_PASSWORD=secret \
  -v pgdata-restored:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:16-alpine
sleep 3
docker exec -it postgres-restored psql -U postgres -d studenci -c "SELECT * FROM studenci;"
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % docker volume create pgdata-restored
pgdata-restored
krzysztof@25940 docker-lab03 % docker run --rm \
>   -v pgdata-restored:/target \
>   -v $(pwd):/backup:ro \
>   ubuntu tar xzf /backup/pgdata-backup.tar.gz -C /target
krzysztof@25940 docker-lab03 % docker stop postgres-new && docker rm postgres-new
postgres-new
postgres-new
krzysztof@25940 docker-lab03 % docker run -d --name postgres-restored \
>   -e POSTGRES_PASSWORD=secret \
>   -v pgdata-restored:/var/lib/postgresql/data \
>   -p 5432:5432 \
>   postgres:16-alpine
fbcc5abc05273b3be8761eebb7abc73a078d3633cae66c74f53e838daab29a9c
krzysztof@25940 docker-lab03 % sleep 3
krzysztof@25940 docker-lab03 % docker exec -it postgres-restored psql -U postgres -d studenci -c "SELECT * FROM studenci;"
 id | imie | nazwisko | nr_indeksu
----+------+----------+------------
  1 | Jan  | Kowalski | 123456
  2 | Anna | Nowak    | 654321
(2 rows)
```

**Screenshot:**

![Dane przywrócone z backupu](images/screenshot-08.png)

---

##### Ćwiczenie 5.3 - Backup bazy danych (pg_dump)

**Opis:** Backup logiczny bazy `studenci` do pliku SQL i odtworzenie go w nowej bazie `studenci_copy`. Pełna treść zrzutu jest też w `pliki/studenci_backup.sql`.

**Użyte polecenia:**

```bash
docker exec postgres-restored pg_dump -U postgres studenci > studenci_backup.sql
cat studenci_backup.sql
docker exec -i postgres-restored psql -U postgres -c "CREATE DATABASE studenci_copy;"
docker exec -i postgres-restored psql -U postgres studenci_copy < studenci_backup.sql
docker exec postgres-restored psql -U postgres -d studenci_copy -c "SELECT * FROM studenci;"
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab03 % docker exec postgres-restored pg_dump -U postgres studenci > studenci_backup.sql
krzysztof@25940 docker-lab03 % cat studenci_backup.sql
--
-- PostgreSQL database dump
--

\restrict LvHE1s9sBOWkHUauuhz9BUZsDocj14FcDL1YRBSSZVOmiSyUahF9YPK1THYxwHB

-- Dumped from database version 16.15
-- Dumped by pg_dump version 16.15

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: studenci; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.studenci (
    id integer NOT NULL,
    imie character varying(50),
    nazwisko character varying(50),
    nr_indeksu character varying(10)
);


ALTER TABLE public.studenci OWNER TO postgres;

--
-- Name: studenci_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.studenci_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.studenci_id_seq OWNER TO postgres;

--
-- Name: studenci_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.studenci_id_seq OWNED BY public.studenci.id;


--
-- Name: studenci id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.studenci ALTER COLUMN id SET DEFAULT nextval('public.studenci_id_seq'::regclass);


--
-- Data for Name: studenci; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.studenci (id, imie, nazwisko, nr_indeksu) FROM stdin;
1	Jan	Kowalski	123456
2	Anna	Nowak	654321
\.


--
-- Name: studenci_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.studenci_id_seq', 2, true);


--
-- Name: studenci studenci_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.studenci
    ADD CONSTRAINT studenci_pkey PRIMARY KEY (id);


--
-- PostgreSQL database dump complete
--

\unrestrict LvHE1s9sBOWkHUauuhz9BUZsDocj14FcDL1YRBSSZVOmiSyUahF9YPK1THYxwHB

krzysztof@25940 docker-lab03 % docker exec -i postgres-restored psql -U postgres -c "CREATE DATABASE studenci_copy;"
CREATE DATABASE
krzysztof@25940 docker-lab03 % docker exec -i postgres-restored psql -U postgres studenci_copy < studenci_backup.sql
SET
SET
SET
SET
SET
 set_config
------------

(1 row)

SET
SET
SET
SET
SET
SET
CREATE TABLE
ALTER TABLE
CREATE SEQUENCE
ALTER SEQUENCE
ALTER SEQUENCE
ALTER TABLE
COPY 2
 setval
--------
      2
(1 row)

ALTER TABLE
krzysztof@25940 docker-lab03 % docker exec postgres-restored psql -U postgres -d studenci_copy -c "SELECT * FROM studenci;"
 id | imie | nazwisko | nr_indeksu
----+------+----------+------------
  1 | Jan  | Kowalski | 123456
  2 | Anna | Nowak    | 654321
(2 rows)
```

---

##### Ćwiczenie 6.1 - Dane w pamięci RAM

**Opis:** Montowanie tmpfs o rozmiarze 100 MB. `df` pokazuje system plików typu `tmpfs`, dane znikają razem z kontenerem.

**Użyte polecenia:**

```bash
docker run --rm \
  --tmpfs /tmp:size=100m \
  ubuntu bash -c "
    echo 'Dane wrażliwe: hasło123' > /tmp/secret.txt
    cat /tmp/secret.txt
    df -h /tmp
  "
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % docker run --rm \
>   --tmpfs /tmp:size=100m \
>   ubuntu bash -c "
dquote>     echo 'Dane wrażliwe: hasło123' > /tmp/secret.txt
dquote>     cat /tmp/secret.txt
dquote>     df -h /tmp
dquote>   "
Dane wrażliwe: hasło123
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           100M  4.0K  100M   1% /tmp
```

---

##### Ćwiczenie 6.2 - Porównanie wydajności

**Opis:** Zapis 50 MB na tmpfs i na wolumen. Oba wyniki są podobne (3.5 GB/s i 3.7 GB/s), bo `dd` bez `oflag=direct` lub `conv=fsync` zapisuje do pamięci podręcznej stron jądra, a nie bezpośrednio na dysk. Przy tak małym zapisie test nie pokazuje różnicy między RAM a dyskiem, a pojedynczy pomiar może się różnić między uruchomieniami.

**Użyte polecenia:**

```bash
docker run --rm --tmpfs /data:size=100m ubuntu bash -c "
  time dd if=/dev/zero of=/data/testfile bs=1M count=50 2>&1
"
docker run --rm -v test-perf:/data ubuntu bash -c "
  time dd if=/dev/zero of=/data/testfile bs=1M count=50 2>&1
"
docker volume rm test-perf
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % docker run --rm --tmpfs /data:size=100m ubuntu bash -c "
dquote>   time dd if=/dev/zero of=/data/testfile bs=1M count=50 2>&1
dquote> "
50+0 records in
50+0 records out
52428800 bytes (52 MB, 50 MiB) copied, 0.015571 s, 3.5 GB/s

real	0m0.018s
user	0m0.001s
sys	0m0.013s
krzysztof@25940 docker-lab03 % docker run --rm -v test-perf:/data ubuntu bash -c "
dquote>   time dd if=/dev/zero of=/data/testfile bs=1M count=50 2>&1
dquote> "
50+0 records in
50+0 records out
52428800 bytes (52 MB, 50 MiB) copied, 0.0146927 s, 3.7 GB/s

real	0m0.024s
user	0m0.001s
sys	0m0.020s
krzysztof@25940 docker-lab03 % docker volume rm test-perf
test-perf
```

---

##### Ćwiczenie 7.1 - Czyszczenie

**Opis:** Lista wolumenów, następnie polecenia sprzątające z instrukcji: zatrzymanie wszystkich uruchomionych kontenerów (`docker stop $(docker ps -q)`), usunięcie wszystkich kontenerów (`docker rm $(docker ps -aq)`) oraz `docker volume prune -f`. Na koniec ponowna lista wolumenów i `docker system df`. `volume prune -f` usunął wolumeny anonimowe (łącznie 253.2MB); nazwane wolumeny pozostały (w tej wersji Dockera domyślne `prune` bez `-a` nie usuwa wolumenów nazwanych).

**Użyte polecenia:**

```bash
docker volume ls
docker stop $(docker ps -q) 2>/dev/null
docker rm $(docker ps -aq) 2>/dev/null
docker volume prune -f
docker volume ls
docker system df
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab03 % docker volume ls
DRIVER    VOLUME NAME
local     8cb9ea90f741173b3fd71987fb723724c6475571fd7efcfece343b095fe85f1c
local     73d6ac2853bc91ba2d474d2d871003c0e58286087b2f4cdd6f5549e9be36f519
local     ae4d384ed3c16cc1140288d60bff5e34a68f8c68a88fb56559e0c47b715e8776
local     moje-dane
local     mongodata
local     mysqldata
local     pgdata
local     pgdata-check
local     pgdata-restored
local     redisdata
local     shared-logs
krzysztof@25940 docker-lab03 % docker stop $(docker ps -q) 2>/dev/null
80cc26baf355
1062f3210d53
3f3e314798ec
4de0e3d1bf2b
39abc44b1840
b8f13a1ec8e2
34c86a108342
b7dbff5478cc
609f3470629f
86bf2a323977
c742f8158df7
cf673b8b965c
fcc72409c8ac
krzysztof@25940 docker-lab03 % docker rm $(docker ps -aq) 2>/dev/null
80cc26baf355
1062f3210d53
3f3e314798ec
4de0e3d1bf2b
39abc44b1840
b8f13a1ec8e2
34c86a108342
b7dbff5478cc
609f3470629f
86bf2a323977
c742f8158df7
452ddcfd7e10
2551b65e04aa
cf673b8b965c
fcc72409c8ac
krzysztof@25940 docker-lab03 % docker volume prune -f
Deleted Volumes:
73d6ac2853bc91ba2d474d2d871003c0e58286087b2f4cdd6f5549e9be36f519
8cb9ea90f741173b3fd71987fb723724c6475571fd7efcfece343b095fe85f1c
ae4d384ed3c16cc1140288d60bff5e34a68f8c68a88fb56559e0c47b715e8776

Total reclaimed space: 253.2MB
krzysztof@25940 docker-lab03 % docker volume ls
DRIVER    VOLUME NAME
local     moje-dane
local     mongodata
local     mysqldata
local     pgdata
local     pgdata-check
local     pgdata-restored
local     redisdata
local     shared-logs
krzysztof@25940 docker-lab03 % docker system df
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          34        0         7.294GB   6.217GB (85%)
Containers      0         0         0B        0B
Local Volumes   8         0         640MB     640MB (100%)
Build Cache     119       0         1.906GB   122.5MB
krzysztof@25940 docker-lab03 % 
```

**Screenshot:**

![Wynik czyszczenia wolumenów](images/screenshot-09.png)

---

#### Zadania do samodzielnego wykonania

##### Zadanie 1 - Redis z trwałymi danymi

**Opis:** Redis 7 z wolumenem `redisdata` i włączonym AOF (`--appendonly yes`), port hosta 6380 (bez kolizji z innymi usługami). Dodano trzy klucze, zatrzymano i uruchomiono kontener ponownie, a następnie usunięto kontener i uruchomiono nowy (`redis-lab3-new`) na tym samym wolumenie. W obu przypadkach klucze są dostępne, a w wolumenie widać pliki AOF i `dump.rdb`.

**Użyte polecenia:**

```bash
docker volume create redisdata
docker run -d --name redis-lab3 -v redisdata:/data -p 6380:6379 redis:7-alpine redis-server --appendonly yes
sleep 2
docker exec redis-lab3 redis-cli SET student "Krzysztof Stasiak"
docker exec redis-lab3 redis-cli SET indeks 25940
docker exec redis-lab3 redis-cli SET grupa 235IC_AI
docker exec redis-lab3 redis-cli KEYS "*"
docker stop redis-lab3
docker start redis-lab3
sleep 2
docker exec redis-lab3 redis-cli MGET student indeks grupa
docker rm -f redis-lab3
docker run -d --name redis-lab3-new -v redisdata:/data redis:7-alpine redis-server --appendonly yes
sleep 2
docker exec redis-lab3-new redis-cli MGET student indeks grupa
docker exec redis-lab3-new ls -la /data /data/appendonlydir
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab03 % docker volume create redisdata
redisdata
krzysztof@25940 docker-lab03 % docker run -d --name redis-lab3 -v redisdata:/data -p 6380:6379 redis:7-alpine redis-server --appendonly yes
Unable to find image 'redis:7-alpine' locally
7-alpine: Pulling from library/redis
26089ff12bb1: Pull complete
4f4fb700ef54: Pull complete
df2ee3040b9d: Pull complete
52065688f15a: Pull complete
3d2c1277d137: Pull complete
683caac6471e: Pull complete
9bebcabfc362: Pull complete
fcaae6385eba: Download complete
8cc114bc1d9c: Download complete
Digest: sha256:c5d34a98396a4775e223c74e929162c35c5a2182901ba26b50ade939941ce14b
Status: Downloaded newer image for redis:7-alpine
a84432bf8e0f0539768b13c2dd952f20261934febfdcec0c696c850470da4ed1
krzysztof@25940 docker-lab03 % sleep 2
krzysztof@25940 docker-lab03 % docker exec redis-lab3 redis-cli SET student "Krzysztof Stasiak"
OK
krzysztof@25940 docker-lab03 % docker exec redis-lab3 redis-cli SET indeks 25940
OK
krzysztof@25940 docker-lab03 % docker exec redis-lab3 redis-cli SET grupa 235IC_AI
OK
krzysztof@25940 docker-lab03 % docker exec redis-lab3 redis-cli KEYS "*"
grupa
indeks
student
krzysztof@25940 docker-lab03 % docker stop redis-lab3
redis-lab3
krzysztof@25940 docker-lab03 % docker start redis-lab3
redis-lab3
krzysztof@25940 docker-lab03 % sleep 2
krzysztof@25940 docker-lab03 % docker exec redis-lab3 redis-cli MGET student indeks grupa
Krzysztof Stasiak
25940
235IC_AI
krzysztof@25940 docker-lab03 % docker rm -f redis-lab3
redis-lab3
krzysztof@25940 docker-lab03 % docker run -d --name redis-lab3-new -v redisdata:/data redis:7-alpine redis-server --appendonly yes
3e88ce31cade23beb9a224a63c8052c0cdc599f3079a25c0d2b9e0a3dfcb24f5
krzysztof@25940 docker-lab03 % sleep 2
krzysztof@25940 docker-lab03 % docker exec redis-lab3-new redis-cli MGET student indeks grupa
Krzysztof Stasiak
25940
235IC_AI
krzysztof@25940 docker-lab03 % docker exec redis-lab3-new ls -la /data /data/appendonlydir
/data:
total 16
drwxr-xr-x    3 redis    redis         4096 Nov  8 20:42 .
drwxr-xr-x    1 root     root          4096 Nov  8 20:42 ..
drwx------    2 redis    redis         4096 Nov  8 20:42 appendonlydir
-rw-------    1 redis    redis          148 Nov  8 20:42 dump.rdb

/data/appendonlydir:
total 20
drwx------    2 redis    redis         4096 Nov  8 20:42 .
drwxr-xr-x    3 redis    redis         4096 Nov  8 20:42 ..
-rw-------    1 redis    redis           89 Nov  8 20:42 appendonly.aof.1.base.rdb
-rw-------    1 redis    redis          147 Nov  8 20:42 appendonly.aof.1.incr.aof
-rw-------    1 redis    redis           88 Nov  8 20:42 appendonly.aof.manifest
```

**Screenshot:**

![Klucze Redis zachowane po restarcie i po wymianie kontenera](images/zadanie-1.png)

---

##### Zadanie 2 - Serwer plików

**Opis:** Nginx (`fileserver`, port 8081) serwuje katalog `~/docker-lab03/files` zamontowany w trybie `:ro`. Żeby wyświetlać listę plików, przy starcie kontenera włączono w domyślnej konfiguracji `autoindex on` (sed w kontenerze, plik hosta nie jest modyfikowany). Po dodaniu `plik2.txt` na hoście plik od razu był dostępny przez HTTP i widoczny na liście w przeglądarce Safari.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab03/files
echo "Plik testowy 1 - Krzysztof Stasiak 25940" > ~/docker-lab03/files/plik1.txt
docker run -d --name fileserver -p 8081:80 -v ~/docker-lab03/files:/usr/share/nginx/html:ro nginx:alpine sh -c "sed -i 's|index  index.html index.htm;|index index.html index.htm; autoindex on;|' /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"
sleep 2
curl -s http://localhost:8081/
curl -s http://localhost:8081/plik1.txt
echo "Plik testowy 2 dodany na hoscie" > ~/docker-lab03/files/plik2.txt
curl -s http://localhost:8081/plik2.txt
curl -s http://localhost:8081/
```

**Wynik działania:**

```
krzysztof@25940 docker-lab03 % mkdir -p ~/docker-lab03/files
krzysztof@25940 docker-lab03 % echo "Plik testowy 1 - Krzysztof Stasiak 25940" > ~/docker-lab03/files/plik1.txt
krzysztof@25940 docker-lab03 % docker run -d --name fileserver -p 8081:80 -v ~/docker-lab03/files:/usr/share/nginx/html:ro nginx:alpine sh -c "sed -i 's|index  index.html index.htm;|index index.html index.htm; autoindex on;|' /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"
c7eb0e61ebe76fdff88a0f590154dd2f50da3e6452a2426ed8ff598a8c16ab24
krzysztof@25940 docker-lab03 % sleep 2
krzysztof@25940 docker-lab03 % curl -s http://localhost:8081/
<html>
<head><title>Index of /</title></head>
<body>
<h1>Index of /</h1><hr><pre><a href="../">../</a>
<a href="plik1.txt">plik1.txt</a>                                          08-Nov-2026 20:43                  41
</pre><hr></body>
</html>
krzysztof@25940 docker-lab03 % curl -s http://localhost:8081/plik1.txt
Plik testowy 1 - Krzysztof Stasiak 25940
krzysztof@25940 docker-lab03 % echo "Plik testowy 2 dodany na hoscie" > ~/docker-lab03/files/plik2.txt
krzysztof@25940 docker-lab03 % curl -s http://localhost:8081/plik2.txt
Plik testowy 2 dodany na hoscie
krzysztof@25940 docker-lab03 % curl -s http://localhost:8081/
<html>
<head><title>Index of /</title></head>
<body>
<h1>Index of /</h1><hr><pre><a href="../">../</a>
<a href="plik1.txt">plik1.txt</a>                                          08-Nov-2026 20:43                  41
<a href="plik2.txt">plik2.txt</a>                                          08-Nov-2026 20:43                  32
</pre><hr></body>
</html>
```

**Screenshot:**

![Lista plików z katalogu hosta w przeglądarce](images/zadanie-2.png)

![Dodawanie plików na hoście i odczyt przez curl](images/zadanie-2-terminal.png)

---

##### Zadanie 3 - Automatyczny backup

**Opis:** Skrypt `backup.sh` (treść w sekcji 4) przyjmuje nazwę wolumenu i opcjonalnie katalog docelowy (domyślnie `./backups`), sprawdza argumenty i istnienie wolumenu, a następnie tworzy archiwum `<wolumen>-backup-RRRRMMDD-GGMMSS.tar.gz`. Testy:

- brak argumentu (kod wyjścia 1),
- nieistniejący wolumen (kod 2),
- dwa uruchomienia dla `pgdata-restored`, które dają dwa pliki z różnymi znacznikami czasu.

Podobnie jak w ćw. 5.1, na czas backupu zatrzymano kontener bazy. Poprawność archiwum sprawdzono przez odtworzenie najnowszego backupu do wolumenu `pgdata-check` i uruchomienie na nim PostgreSQL. Tabela `studenci` zawiera oba rekordy.

**Użyte polecenia:**

```bash
cat > backup.sh << 'EOF'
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
EOF
chmod +x backup.sh
cat backup.sh
./backup.sh; echo "exit=$?"
./backup.sh nie-ma-takiego; echo "exit=$?"
docker stop postgres-restored
./backup.sh pgdata-restored
sleep 2
./backup.sh pgdata-restored
ls -lh backups/
docker start postgres-restored
tar tzf "$(ls -t backups/*.tar.gz | head -1)" | grep -c .
docker volume create pgdata-check
docker run --rm -v pgdata-check:/target -v $(pwd)/backups:/backup:ro ubuntu tar xzf "/backup/$(ls -t backups | head -1)" -C /target
docker run -d --name postgres-check -e POSTGRES_PASSWORD=secret -v pgdata-check:/var/lib/postgresql/data postgres:16-alpine
sleep 3
docker exec postgres-check psql -U postgres -d studenci -c "SELECT * FROM studenci;"
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab03 % cat > backup.sh << 'EOF'
heredoc> #!/bin/bash
heredoc> # Uzycie: ./backup.sh <nazwa_wolumenu> [katalog_docelowy]
heredoc> set -euo pipefail
heredoc>
heredoc> VOLUME="${1:-}"
heredoc> DEST="${2:-$(pwd)/backups}"
heredoc>
heredoc> if [ -z "$VOLUME" ]; then
heredoc>   echo "Uzycie: $0 <nazwa_wolumenu> [katalog_docelowy]" >&2
heredoc>   exit 1
heredoc> fi
heredoc>
heredoc> if ! docker volume inspect "$VOLUME" > /dev/null 2>&1; then
heredoc>   echo "Blad: wolumen '$VOLUME' nie istnieje" >&2
heredoc>   exit 2
heredoc> fi
heredoc>
heredoc> mkdir -p "$DEST"
heredoc> TIMESTAMP=$(date +%Y%m%d-%H%M%S)
heredoc> FILE="${VOLUME}-backup-${TIMESTAMP}.tar.gz"
heredoc>
heredoc> docker run --rm \
heredoc>   -v "$VOLUME":/source:ro \
heredoc>   -v "$DEST":/backup \
heredoc>   ubuntu tar czf "/backup/$FILE" -C /source .
heredoc>
heredoc> echo "Backup utworzony: $DEST/$FILE"
heredoc> ls -lh "$DEST/$FILE"
heredoc> EOF
krzysztof@25940 docker-lab03 % chmod +x backup.sh
krzysztof@25940 docker-lab03 % cat backup.sh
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
krzysztof@25940 docker-lab03 % ./backup.sh; echo "exit=$?"
Uzycie: ./backup.sh <nazwa_wolumenu> [katalog_docelowy]
exit=1
krzysztof@25940 docker-lab03 % ./backup.sh nie-ma-takiego; echo "exit=$?"
Blad: wolumen 'nie-ma-takiego' nie istnieje
exit=2
krzysztof@25940 docker-lab03 % docker stop postgres-restored
postgres-restored
krzysztof@25940 docker-lab03 % ./backup.sh pgdata-restored
Backup utworzony: /Users/krzysztof/docker-lab03/backups/pgdata-restored-backup-20261108-214400.tar.gz
-rw-r--r--  1 krzysztof  staff   8,5M  8 lis 21:44 /Users/krzysztof/docker-lab03/backups/pgdata-restored-backup-20261108-214400.tar.gz
krzysztof@25940 docker-lab03 % sleep 2
krzysztof@25940 docker-lab03 % ./backup.sh pgdata-restored
Backup utworzony: /Users/krzysztof/docker-lab03/backups/pgdata-restored-backup-20261108-214404.tar.gz
-rw-r--r--  1 krzysztof  staff   8,5M  8 lis 21:44 /Users/krzysztof/docker-lab03/backups/pgdata-restored-backup-20261108-214404.tar.gz
krzysztof@25940 docker-lab03 % ls -lh backups/
total 34800
-rw-r--r--  1 krzysztof  staff   8,5M  8 lis 21:44 pgdata-restored-backup-20261108-214400.tar.gz
-rw-r--r--  1 krzysztof  staff   8,5M  8 lis 21:44 pgdata-restored-backup-20261108-214404.tar.gz
krzysztof@25940 docker-lab03 % docker start postgres-restored
postgres-restored
krzysztof@25940 docker-lab03 % tar tzf "$(ls -t backups/*.tar.gz | head -1)" | grep -c .
1604
krzysztof@25940 docker-lab03 % docker volume create pgdata-check
pgdata-check
krzysztof@25940 docker-lab03 % docker run --rm -v pgdata-check:/target -v $(pwd)/backups:/backup:ro ubuntu tar xzf "/backup/$(ls -t backups | head -1)" -C /target
krzysztof@25940 docker-lab03 % docker run -d --name postgres-check -e POSTGRES_PASSWORD=secret -v pgdata-check:/var/lib/postgresql/data postgres:16-alpine
bbc83f2084555dd58c67ea3669d3375f7823ed7d2d2aacc81e110994207a72bc
krzysztof@25940 docker-lab03 % sleep 3
krzysztof@25940 docker-lab03 % docker exec postgres-check psql -U postgres -d studenci -c "SELECT * FROM studenci;"
 id | imie | nazwisko | nr_indeksu
----+------+----------+------------
  1 | Jan  | Kowalski | 123456
  2 | Anna | Nowak    | 654321
(2 rows)
```

**Screenshot:**

![Działanie skryptu backup.sh i weryfikacja odtworzenia](images/zadanie-3.png)

---

#### 4. Pliki konfiguracyjne

Pliki znajdują się również w katalogu `pliki/`.

##### python-dev - Dockerfile

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "app.py"]
```

##### python-dev - app.py

Stan po ćw. 2.3 (po dwóch zmianach przez `sed`, pierwotnie "Wersja 1").

```python
from flask import Flask
app = Flask(__name__)

@app.route('/')
def hello():
    return "<h1>Wersja 3 — development</h1>"

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
```

##### python-dev - requirements.txt

```
flask==3.0.0
```

##### web-content - index.html

Stan po ćw. 2.2.

```html
<h1>Zaktualizowana strona!</h1><p>Zmiana widoczna natychmiast.</p>
```

##### Zadanie 3 - backup.sh

```bash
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
```

##### Zadanie 2 - pliki serwowane przez Nginx

```
$ cat files/plik1.txt
Plik testowy 1 - Krzysztof Stasiak 25940
$ cat files/plik2.txt
Plik testowy 2 dodany na hoscie
```

---

#### 5. Napotkane problemy i ich rozwiązania

| Problem | Rozwiązanie |
|---------|-------------|
| Ćw. 1.3: po `docker start temp` kontener od razu kończy działanie, więc `docker exec` zwraca `is not running`. | Odczyt pliku z zatrzymanego kontenera przez `docker cp temp:/tmp/dane.txt - \| tar -xO`, a po `docker rm` pokazanie, że odczyt jest już niemożliwy. |
| Ćw. 2.3: port 5000 zajęty przez macOS ControlCenter. | Użyto `-p 5004:5000`. |
| Ćw. 2.3: `sed -i` w składni GNU nie działa z BSD sed w macOS. | `sed -i ''`. |
| Ćw. 2.3: bind mount pojedynczego pliku nie widzi zmiany wykonanej przez `sed -i`, bo sed tworzy nowy plik (nowy i-węzeł). | Montowanie całego katalogu `-v $(pwd):/app`. Flask wykrył zmianę i przeładował aplikację. |
| Ćw. 3.3: `use testdb;` w `mongosh --eval` pochłonął resztę skryptu, dokumenty nie zostały dodane. | `db = db.getSiblingDB('testdb');` zamiast `use`. |
| Ćw. 4.1: Ctrl+C nie przerywa `tail -f`, bo `tail` jako PID 1 w kontenerze ignoruje SIGINT. Po trzecim Ctrl+C klient docker się zakończył, ale kontener działał dalej. | Kontener zatrzymano przez `docker stop`. Alternatywnie można użyć `docker run -it` lub `--init`. |
| Ćw. 5.1: archiwizacja plików działającej bazy może dać niespójny backup. | Przed backupem zatrzymano kontener bazy (backup "na zimno"). Dla działającej bazy lepszy jest `pg_dump` (ćw. 5.3). |
| Komentarze w liniach poleceń z instrukcji w interaktywnym zsh byłyby przekazane jako argumenty. | Polecenia wpisano bez komentarzy. |

---

#### 6. Wnioski

Dane zapisane w systemie plików kontenera giną razem z kontenerem, a dane w wolumenie przetrwały zarówno usunięcie kontenera (`--rm`, `docker rm`), jak i podłączenie wolumenu do nowego kontenera, co pokazały PostgreSQL, Redis i odtworzenie backupu. Bind mount jest wygodny w development, ale montowanie pojedynczego pliku jest zawodne, bo edytory i `sed -i` zapisują nowy plik, więc bezpieczniej montować katalog. Montowanie `:ro` skutecznie blokuje zapis i dobrze nadaje się do współdzielenia danych tylko do odczytu (wzorzec writer-reader). Backup wolumenu przez archiwum tar jest prosty i daje pełną kopię katalogu danych, ale dla bazy wymaga jej zatrzymania, a `pg_dump` daje przenośny backup logiczny bez zatrzymywania serwera. Najciekawszym problemem było zachowanie sygnałów w kontenerze: proces o PID 1 ignoruje SIGINT, co tłumaczy, dlaczego Ctrl+C nie zatrzymał `tail -f`. Test tmpfs pokazał, że prosty pomiar `dd` bez synchronizacji mierzy głównie pamięć podręczną.

---

#### 7. Bibliografia / źródła

- [Docker Documentation](https://docs.docker.com/)
- [Volumes](https://docs.docker.com/engine/storage/volumes/)
- [Bind mounts](https://docs.docker.com/engine/storage/bind-mounts/)
- [tmpfs mounts](https://docs.docker.com/engine/storage/tmpfs/)
- [PostgreSQL - pg_dump](https://www.postgresql.org/docs/16/app-pgdump.html)
- [Redis persistence](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)
