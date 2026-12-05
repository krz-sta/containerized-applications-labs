### Sprawozdanie z laboratorium nr 1

**Przedmiot:** Aplikacje w środowisku kontenerowym  
**Temat:** Pierwsze kroki z Dockerem  
**Data wykonania:** 08.11.2026  
**Autor:** Krzysztof Stasiak  
**Numer indeksu:** 25940  
**Grupa:** 235IC_AI

---

#### 1. Cel laboratorium

Celem laboratorium było poznanie podstaw Dockera: sprawdzenie instalacji, pobieranie i usuwanie obrazów, uruchamianie kontenerów w trybie interaktywnym i w tle, mapowanie portów, zmienne środowiskowe, wykonywanie poleceń w kontenerach, kopiowanie plików, logi, statystyki, inspekcja oraz czyszczenie zasobów.

---

#### 2. Wstęp teoretyczny

Docker to platforma do uruchamiania aplikacji w kontenerach. Obraz to niezmienny szablon złożony z warstw, a kontener to uruchomiona instancja obrazu z własną warstwą zapisywalną. Kontener działa tak długo, jak jego główny proces. Obrazy są pobierane z rejestru, domyślnie z Docker Hub. Ćwiczenia wykonano na macOS (Apple Silicon) z klientem Docker 29.9.2 i silnikiem Docker 29.5.2 działającym w maszynie wirtualnej Colima (Ubuntu 24.04, 2 CPU, 1.914GiB RAM).

---

#### 3. Przebieg ćwiczeń

##### Ćwiczenie 1.1 - Sprawdzenie wersji Docker

**Opis:** Sprawdzenie wersji klienta i serwera Docker oraz informacji o systemie. Klient działa na macOS (darwin/arm64), a silnik Docker w maszynie wirtualnej Colima (linux/arm64).

**Użyte polecenia:**

```bash
# Sprawdź wersję Docker
docker --version

# Szczegółowe informacje
docker version

# Informacje o systemie Docker
docker info
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker --version
Docker version 29.9.2, build a82e528901
krzysztof@25940 lab_1 % docker version
Client: Docker Engine - Community
 Version:           29.9.2
 API version:       1.54 (downgraded from 1.56)
 Go version:        go1.27.3
 Git commit:        a82e528901
 Built:             Tue Oct 20 11:24:07 2026
 OS/Arch:           darwin/arm64
 Context:           colima

Server: Docker Engine - Community
 Engine:
  Version:          29.5.2
  API version:      1.54 (minimum version 1.40)
  Go version:       go1.26.3
  Git commit:       568f755
  Built:            Wed May 20 14:39:25 2026
  OS/Arch:          linux/arm64
  Experimental:     false
 containerd:
  Version:          v2.2.4
  GitCommit:        193637f7ee8ae5f5aa5248f49e7baa3e6164966e
 runc:
  Version:          1.3.5
  GitCommit:        v1.3.5-0-g488fc13e
 docker-init:
  Version:          0.19.0
  GitCommit:        de40ad0
krzysztof@25940 lab_1 % docker info
Client: Docker Engine - Community
 Version:    29.9.2
 Context:    colima
 Debug Mode: false
 Plugins:
  buildx: Docker Buildx (Docker Inc.)
    Version:  v0.38.1
    Path:     /Users/krzysztof/.docker/cli-plugins/docker-buildx
  compose: Docker Compose (Docker Inc.)
    Version:  5.6.1
    Path:     /Users/krzysztof/.docker/cli-plugins/docker-compose

Server:
 Containers: 0
  Running: 0
  Paused: 0
  Stopped: 0
 Images: 0
 Server Version: 29.5.2
 Storage Driver: overlayfs
  driver-type: io.containerd.snapshotter.v1
 Logging Driver: json-file
 Cgroup Driver: cgroupfs
 Cgroup Version: 2
 Plugins:
  Volume: local
  Network: bridge host ipvlan macvlan null overlay
  Log: awslogs fluentd gcplogs gelf journald json-file local splunk syslog
 CDI spec directories:
  /etc/cdi
  /var/run/cdi
 Swarm: inactive
 Runtimes: io.containerd.runc.v2 runc
 Default Runtime: runc
 Init Binary: docker-init
 containerd version: 193637f7ee8ae5f5aa5248f49e7baa3e6164966e
 runc version: v1.3.5-0-g488fc13e
 init version: de40ad0
 Security Options:
  apparmor
  seccomp
   Profile: builtin
  cgroupns
 Kernel Version: 6.8.0-117-generic
 Operating System: Ubuntu 24.04.4 LTS
 OSType: linux
 Architecture: aarch64
 CPUs: 2
 Total Memory: 1.914GiB
 Name: colima
 ID: f43cd575-fe84-4358-b41f-34b3fe6b7e61
 Docker Root Dir: /var/lib/docker
 Debug Mode: false
 Experimental: false
 Insecure Registries:
  ::1/128
  127.0.0.0/8
 Live Restore Enabled: false
 Firewall Backend: iptables
  EnableUserlandProxy: true
  UserlandProxyPath: /usr/bin/docker-proxy
```

**Screenshot:**

![Wynik komendy docker version](images/screenshot-01.png)

---

##### Ćwiczenie 1.2 - Hello World

**Opis:** Uruchomienie pierwszego kontenera. Obraz nie był dostępny lokalnie, więc Docker pobrał go z Docker Hub, utworzył kontener, który wypisał komunikat i zakończył działanie.

**Użyte polecenia:**

```bash
# Uruchom pierwszy kontener
docker run hello-world
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker run hello-world
Unable to find image 'hello-world:latest' locally
latest: Pulling from library/hello-world
58dee6a49ef1: Pull complete
c3bdf82c34d1: Download complete
Digest: sha256:c567b231f65614688711a75f31518a064258a51d442117a3e771a3a8fdba78ef
Status: Downloaded newer image for hello-world:latest

Hello from Docker!
This message shows that your installation appears to be working correctly.

To generate this message, Docker took the following steps:
 1. The Docker client contacted the Docker daemon.
 2. The Docker daemon pulled the "hello-world" image from the Docker Hub.
    (arm64v8)
 3. The Docker daemon created a new container from that image which runs the
    executable that produces the output you are currently reading.
 4. The Docker daemon streamed that output to the Docker client, which sent it
    to your terminal.

To try something more ambitious, you can run an Ubuntu container with:
 $ docker run -it ubuntu bash

Share images, automate workflows, and more with a free Docker ID:
 https://hub.docker.com/

For more examples and ideas, visit:
 https://docs.docker.com/get-started/
```

**Screenshot:**

![Wynik komendy docker run hello-world](images/screenshot-02.png)

---

##### Ćwiczenie 1.3 - Sprawdzenie pobranych obrazów i kontenerów

**Opis:** Wyświetlenie listy obrazów i wszystkich kontenerów, również zatrzymanych.

**Użyte polecenia:**

```bash
# Lista pobranych obrazów
docker images

# Lista wszystkich kontenerów (w tym zatrzymanych)
docker ps -a
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker images
                                                                                                                        i Info →   U  In Use
IMAGE                ID             DISK USAGE   CONTENT SIZE   EXTRA
hello-world:latest   c567b231f656       22.6kB         10.3kB    U
krzysztof@25940 lab_1 % docker ps -a
CONTAINER ID   IMAGE         COMMAND    CREATED         STATUS                     PORTS     NAMES
a1012a66552c   hello-world   "/hello"   5 seconds ago   Exited (0) 4 seconds ago             frosty_cartwright
```

**Pytanie:** Dlaczego kontener `hello-world` ma status `Exited`?

**Odpowiedź:** Kontener działa tylko tak długo, jak jego główny proces. W obrazie `hello-world` tym procesem jest program `/hello`, który wypisuje komunikat i od razu kończy działanie z kodem 0. Dlatego `docker ps -a` pokazuje status `Exited (0) 4 seconds ago`. Kontener nie został usunięty, tylko zatrzymany, więc nadal jest widoczny na liście.

---

##### Ćwiczenie 2.1 - Pobieranie obrazów

**Opis:** Pobranie obrazów ubuntu:22.04, alpine:3.19 i nginx:alpine.

**Użyte polecenia:**

```bash
# Pobierz obraz Ubuntu
docker pull ubuntu:22.04

# Pobierz obraz Alpine (bardzo mały)
docker pull alpine:3.19

# Pobierz obraz Nginx
docker pull nginx:alpine

# Sprawdź listę obrazów
docker images
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker pull ubuntu:22.04
22.04: Pulling from library/ubuntu
771eed73ee82: Pull complete
35ab3e0b7f12: Download complete
Digest: sha256:076e7bf82319619f28dd0aa9c02ab34b055ad37100395b4f49a2ffba04fb5e11
Status: Downloaded newer image for ubuntu:22.04
docker.io/library/ubuntu:22.04
krzysztof@25940 lab_1 % docker pull alpine:3.19
3.19: Pulling from library/alpine
5711127a7748: Pull complete
a9ab4fd7d75c: Download complete
ac150686e4d6: Download complete
Digest: sha256:6baf43584bcb78f2e5847d1de515f23499913ac9f12bdf834811a3145eb11ca1
Status: Downloaded newer image for alpine:3.19
docker.io/library/alpine:3.19
krzysztof@25940 lab_1 % docker pull nginx:alpine
alpine: Pulling from library/nginx
f4a8c3eaf855: Pull complete
b90627b8f429: Pull complete
66eb34db8c04: Pull complete
a6fb6399df14: Pull complete
1b5b466c140b: Pull complete
5faf28e117a4: Pull complete
89c6596257b9: Pull complete
b25486411ab9: Pull complete
8dcd939ce874: Download complete
eeedce541506: Download complete
Digest: sha256:713fc2ebfd92e8217db451477182ee91944b123d2b1ee9fd5a8c6e91ca6c3a11
Status: Downloaded newer image for nginx:alpine
docker.io/library/nginx:alpine
krzysztof@25940 lab_1 % docker images
                                                                                                                        i Info →   U  In Use
IMAGE                ID             DISK USAGE   CONTENT SIZE   EXTRA
alpine:3.19          6baf43584bcb       11.9MB         3.45MB
hello-world:latest   c567b231f656       22.6kB         10.3kB    U
nginx:alpine         713fc2ebfd92       94.1MB         27.2MB
ubuntu:22.04         076e7bf82319        109MB         29.7MB
```

**Screenshot:**

![Lista pobranych obrazów](images/screenshot-03.png)

---

##### Ćwiczenie 2.2 - Porównanie rozmiarów obrazów

**Opis:** Porównanie rozmiarów obrazów przy użyciu formatowania wyniku.

**Użyte polecenia:**

```bash
# Porównaj rozmiary
docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
REPOSITORY    TAG       SIZE
nginx         alpine    94.1MB
ubuntu        22.04     109MB
hello-world   latest    22.6kB
alpine        3.19      11.9MB
```

**Pytanie:** Który obraz jest najmniejszy? Dlaczego?

**Odpowiedź:** Najmniejszy jest `hello-world` (22.6kB), bo zawiera tylko jeden statycznie skompilowany program i nie ma systemu operacyjnego. Spośród obrazów systemowych najmniejszy jest `alpine:3.19` (11.9MB wobec 109MB dla `ubuntu:22.04`). Alpine używa biblioteki musl i BusyBox zamiast pełnych narzędzi GNU i zawiera tylko minimalny zestaw pakietów. `nginx:alpine` (94.1MB) jest zbudowany na Alpine, ale zawiera dodatkowo serwer Nginx z modułami.

---

##### Ćwiczenie 2.3 - Wyszukiwanie obrazów

**Opis:** Wyszukanie obrazów Python w Docker Hub, w tym z filtrem liczby gwiazdek.

**Użyte polecenia:**

```bash
# Wyszukaj obrazy Python na Docker Hub
docker search python --limit 5

# Wyszukaj obrazy z co najmniej 100 gwiazdkami
docker search --filter stars=100 python
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker search python --limit 5
NAME              DESCRIPTION                                     STARS     OFFICIAL
python            Python is an interpreted, interactive, objec…   10546     [OK]
circleci/python   Python is an interpreted, interactive, objec…   117
cimg/python                                                       26
demisto/python    The Demisto base python image                   5
ubuntu/python     A chiselled Ubuntu rock with the Python runt…   34
krzysztof@25940 lab_1 % docker search --filter stars=100 python
NAME              DESCRIPTION                                     STARS     OFFICIAL
python            Python is an interpreted, interactive, objec…   10546     [OK]
circleci/python   Python is an interpreted, interactive, objec…   117
```

---

##### Ćwiczenie 2.4 - Inspekcja obrazu

**Opis:** Odczyt szczegółów obrazu ubuntu:22.04, historii jego warstw oraz samego rozmiaru w bajtach.

**Użyte polecenia:**

```bash
# Szczegóły obrazu
docker image inspect ubuntu:22.04

# Historia warstw
docker history ubuntu:22.04

# Tylko rozmiar
docker image inspect ubuntu:22.04 --format='{{.Size}}'
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker image inspect ubuntu:22.04
[
    {
        "Id": "sha256:076e7bf82319619f28dd0aa9c02ab34b055ad37100395b4f49a2ffba04fb5e11",
        "RepoTags": [
            "ubuntu:22.04"
        ],
        "RepoDigests": [
            "ubuntu@sha256:076e7bf82319619f28dd0aa9c02ab34b055ad37100395b4f49a2ffba04fb5e11"
        ],
        "Created": "2026-10-25T20:10:53.160139604Z",
        "Config": {
            "Env": [
                "PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
            ],
            "Cmd": [
                "/bin/bash"
            ],
            "Labels": {
                "org.opencontainers.image.version": "22.04"
            }
        },
        "Architecture": "arm64",
        "Variant": "v8",
        "Os": "linux",
        "Size": 27693788,
        "RootFS": {
            "Type": "layers",
            "Layers": [
                "sha256:28453be5ba7182cf839572413996637dd1ffa0fe02db825a6098dd22cf128352"
            ]
        },
        "Metadata": {
            "LastTagTime": "2026-11-08T19:48:26.503115851Z"
        },
        "Descriptor": {
            "mediaType": "application/vnd.oci.image.index.v1+json",
            "digest": "sha256:076e7bf82319619f28dd0aa9c02ab34b055ad37100395b4f49a2ffba04fb5e11",
            "size": 6688
        },
        "Identity": {
            "Pull": [
                {
                    "Repository": "docker.io/library/ubuntu"
                }
            ]
        }
    }
]
krzysztof@25940 lab_1 % docker history ubuntu:22.04
IMAGE          CREATED       CREATED BY                                      SIZE      COMMENT
076e7bf82319   2 weeks ago   /bin/sh -c #(nop)  CMD ["/bin/bash"]            0B
<missing>      2 weeks ago   /bin/sh -c #(nop) ADD file:6efa877f019ce1c16…   79.5MB
<missing>      2 weeks ago   /bin/sh -c #(nop)  LABEL org.opencontainers.…   0B
<missing>      2 weeks ago   /bin/sh -c #(nop)  ARG LAUNCHPAD_BUILD_ARCH     0B
<missing>      2 weeks ago   /bin/sh -c #(nop)  ARG RELEASE                  0B
krzysztof@25940 lab_1 % docker image inspect ubuntu:22.04 --format='{{.Size}}'
27693788
```

---

##### Ćwiczenie 2.5 - Usuwanie obrazów

**Opis:** Usunięcie kontenera hello-world, a następnie obrazu hello-world.

**Użyte polecenia:**

```bash
# Usuń obraz hello-world (najpierw usuń kontener)
docker rm $(docker ps -aq --filter ancestor=hello-world)
docker rmi hello-world

# Sprawdź
docker images
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker rm $(docker ps -aq --filter ancestor=hello-world)
a1012a66552c
krzysztof@25940 lab_1 % docker rmi hello-world
Untagged: hello-world:latest
Deleted: sha256:c567b231f65614688711a75f31518a064258a51d442117a3e771a3a8fdba78ef
krzysztof@25940 lab_1 % docker images
                                                                                                                        i Info →   U  In Use
IMAGE          ID             DISK USAGE   CONTENT SIZE   EXTRA
alpine:3.19    6baf43584bcb       11.9MB         3.45MB
nginx:alpine   713fc2ebfd92       94.1MB         27.2MB
ubuntu:22.04   076e7bf82319        109MB         29.7MB
```

---

##### Ćwiczenie 3.1 - Tryb interaktywny

**Opis:** Uruchomienie kontenera Ubuntu z interaktywną powłoką bash, sprawdzenie systemu, instalacja curl i wyjście z kontenera.

**Użyte polecenia:**

```bash
# Uruchom Ubuntu interaktywnie
docker run -it ubuntu:22.04 bash

# Wewnątrz kontenera:
cat /etc/os-release
whoami
hostname
ls /
pwd

# Zainstaluj pakiet
apt-get update && apt-get install -y curl
curl --version

# Wyjdź z kontenera
exit
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker run -it ubuntu:22.04 bash
root@a28357223662:/# cat /etc/os-release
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
root@a28357223662:/# whoami
root
root@a28357223662:/# hostname
a28357223662
root@a28357223662:/# ls /
bin  boot  dev  etc  home  lib  media  mnt  opt  proc  root  run  sbin  srv  sys  tmp  usr  var
root@a28357223662:/# pwd
/
root@a28357223662:/# apt-get update && apt-get install -y curl
Get:1 http://ports.ubuntu.com/ubuntu-ports jammy InRelease [270 kB]
Get:2 http://ports.ubuntu.com/ubuntu-ports jammy-updates InRelease [128 kB]
Get:3 http://ports.ubuntu.com/ubuntu-ports jammy-backports InRelease [127 kB]
Get:4 http://ports.ubuntu.com/ubuntu-ports jammy-security InRelease [129 kB]
Get:5 http://ports.ubuntu.com/ubuntu-ports jammy/multiverse arm64 Packages [224 kB]
Get:6 http://ports.ubuntu.com/ubuntu-ports jammy/universe arm64 Packages [17.2 MB]
Get:7 http://ports.ubuntu.com/ubuntu-ports jammy/restricted arm64 Packages [24.2 kB]
Get:8 http://ports.ubuntu.com/ubuntu-ports jammy/main arm64 Packages [1758 kB]
Get:9 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 Packages [4628 kB]
Get:10 http://ports.ubuntu.com/ubuntu-ports jammy-updates/universe arm64 Packages [1722 kB]
Get:11 http://ports.ubuntu.com/ubuntu-ports jammy-updates/multiverse arm64 Packages [81.6 kB]
Get:12 http://ports.ubuntu.com/ubuntu-ports jammy-updates/restricted arm64 Packages [8464 kB]
Get:13 http://ports.ubuntu.com/ubuntu-ports jammy-backports/main arm64 Packages [82.5 kB]
Get:14 http://ports.ubuntu.com/ubuntu-ports jammy-backports/universe arm64 Packages [33.7 kB]
Get:15 http://ports.ubuntu.com/ubuntu-ports jammy-security/main arm64 Packages [4291 kB]
Get:16 http://ports.ubuntu.com/ubuntu-ports jammy-security/universe arm64 Packages [1426 kB]
Get:17 http://ports.ubuntu.com/ubuntu-ports jammy-security/multiverse arm64 Packages [75.6 kB]
Get:18 http://ports.ubuntu.com/ubuntu-ports jammy-security/restricted arm64 Packages [8106 kB]
Fetched 48.8 MB in 3s (17.5 MB/s)
Reading package lists... Done
Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
The following additional packages will be installed:
  ca-certificates libbrotli1 libcurl4 libldap-2.5-0 libldap-common libnghttp2-14 libpsl5 librtmp1 libsasl2-2 libsasl2-modules
  libsasl2-modules-db libssh-4 openssl publicsuffix
Suggested packages:
  libsasl2-modules-gssapi-mit | libsasl2-modules-gssapi-heimdal libsasl2-modules-ldap libsasl2-modules-otp libsasl2-modules-sql
The following NEW packages will be installed:
  ca-certificates curl libbrotli1 libcurl4 libldap-2.5-0 libldap-common libnghttp2-14 libpsl5 librtmp1 libsasl2-2 libsasl2-modules
  libsasl2-modules-db libssh-4 openssl publicsuffix
0 upgraded, 15 newly installed, 0 to remove and 3 not upgraded.
Need to get 2943 kB of archives.
After this operation, 6815 kB of additional disk space will be used.
Get:1 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 openssl arm64 3.0.2-0ubuntu1.30 [1160 kB]
Get:2 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 ca-certificates all 20260816ubuntu0.22.04.2 [140 kB]
Get:3 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 libnghttp2-14 arm64 1.43.0-1ubuntu0.4 [76.2 kB]
Get:4 http://ports.ubuntu.com/ubuntu-ports jammy/main arm64 libpsl5 arm64 0.21.0-1.2build2 [58.3 kB]
Get:5 http://ports.ubuntu.com/ubuntu-ports jammy/main arm64 publicsuffix all 20211207.1025-1 [129 kB]
Get:6 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 libbrotli1 arm64 1.0.9-2ubuntu0.1 [314 kB]
Get:7 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 libsasl2-modules-db arm64 2.1.27+dfsg2-3ubuntu1.2 [21.1 kB]
Get:8 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 libsasl2-2 arm64 2.1.27+dfsg2-3ubuntu1.2 [55.6 kB]
Get:9 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 libldap-2.5-0 arm64 2.5.20+dfsg-0ubuntu0.22.04.1 [182 kB]
Get:10 http://ports.ubuntu.com/ubuntu-ports jammy/main arm64 librtmp1 arm64 2.4+20151223.gitfa8646d.1-2build4 [59.2 kB]
Get:11 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 libssh-4 arm64 0.9.6-2ubuntu0.22.04.8 [187 kB]
Get:12 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 libcurl4 arm64 7.81.0-1ubuntu1.30 [287 kB]
Get:13 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 curl arm64 7.81.0-1ubuntu1.30 [190 kB]
Get:14 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 libldap-common all 2.5.20+dfsg-0ubuntu0.22.04.1 [16.4 kB]
Get:15 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 libsasl2-modules arm64 2.1.27+dfsg2-3ubuntu1.2 [68.4 kB]
Fetched 2943 kB in 1s (5868 kB/s)
debconf: delaying package configuration, since apt-utils is not installed
Selecting previously unselected package openssl.
(Reading database ... 4387 files and directories currently installed.)
Preparing to unpack .../00-openssl_3.0.2-0ubuntu1.30_arm64.deb ...
Unpacking openssl (3.0.2-0ubuntu1.30) ...
Selecting previously unselected package ca-certificates.
Preparing to unpack .../01-ca-certificates_20260816ubuntu0.22.04.2_all.deb ...
Unpacking ca-certificates (20260816ubuntu0.22.04.2) ...
Selecting previously unselected package libnghttp2-14:arm64.
Preparing to unpack .../02-libnghttp2-14_1.43.0-1ubuntu0.4_arm64.deb ...
Unpacking libnghttp2-14:arm64 (1.43.0-1ubuntu0.4) ...
Selecting previously unselected package libpsl5:arm64.
Preparing to unpack .../03-libpsl5_0.21.0-1.2build2_arm64.deb ...
Unpacking libpsl5:arm64 (0.21.0-1.2build2) ...
Selecting previously unselected package publicsuffix.
Preparing to unpack .../04-publicsuffix_20211207.1025-1_all.deb ...
Unpacking publicsuffix (20211207.1025-1) ...
Selecting previously unselected package libbrotli1:arm64.
Preparing to unpack .../05-libbrotli1_1.0.9-2ubuntu0.1_arm64.deb ...
Unpacking libbrotli1:arm64 (1.0.9-2ubuntu0.1) ...
Selecting previously unselected package libsasl2-modules-db:arm64.
Preparing to unpack .../06-libsasl2-modules-db_2.1.27+dfsg2-3ubuntu1.2_arm64.deb ...
Unpacking libsasl2-modules-db:arm64 (2.1.27+dfsg2-3ubuntu1.2) ...
Selecting previously unselected package libsasl2-2:arm64.
Preparing to unpack .../07-libsasl2-2_2.1.27+dfsg2-3ubuntu1.2_arm64.deb ...
Unpacking libsasl2-2:arm64 (2.1.27+dfsg2-3ubuntu1.2) ...
Selecting previously unselected package libldap-2.5-0:arm64.
Preparing to unpack .../08-libldap-2.5-0_2.5.20+dfsg-0ubuntu0.22.04.1_arm64.deb ...
Unpacking libldap-2.5-0:arm64 (2.5.20+dfsg-0ubuntu0.22.04.1) ...
Selecting previously unselected package librtmp1:arm64.
Preparing to unpack .../09-librtmp1_2.4+20151223.gitfa8646d.1-2build4_arm64.deb ...
Unpacking librtmp1:arm64 (2.4+20151223.gitfa8646d.1-2build4) ...
Selecting previously unselected package libssh-4:arm64.
Preparing to unpack .../10-libssh-4_0.9.6-2ubuntu0.22.04.8_arm64.deb ...
Unpacking libssh-4:arm64 (0.9.6-2ubuntu0.22.04.8) ...
Selecting previously unselected package libcurl4:arm64.
Preparing to unpack .../11-libcurl4_7.81.0-1ubuntu1.30_arm64.deb ...
Unpacking libcurl4:arm64 (7.81.0-1ubuntu1.30) ...
Selecting previously unselected package curl.
Preparing to unpack .../12-curl_7.81.0-1ubuntu1.30_arm64.deb ...
Unpacking curl (7.81.0-1ubuntu1.30) ...
Selecting previously unselected package libldap-common.
Preparing to unpack .../13-libldap-common_2.5.20+dfsg-0ubuntu0.22.04.1_all.deb ...
Unpacking libldap-common (2.5.20+dfsg-0ubuntu0.22.04.1) ...
Selecting previously unselected package libsasl2-modules:arm64.
Preparing to unpack .../14-libsasl2-modules_2.1.27+dfsg2-3ubuntu1.2_arm64.deb ...
Unpacking libsasl2-modules:arm64 (2.1.27+dfsg2-3ubuntu1.2) ...
Setting up libpsl5:arm64 (0.21.0-1.2build2) ...
Setting up libbrotli1:arm64 (1.0.9-2ubuntu0.1) ...
Setting up libsasl2-modules:arm64 (2.1.27+dfsg2-3ubuntu1.2) ...
Setting up libnghttp2-14:arm64 (1.43.0-1ubuntu0.4) ...
Setting up libldap-common (2.5.20+dfsg-0ubuntu0.22.04.1) ...
Setting up libsasl2-modules-db:arm64 (2.1.27+dfsg2-3ubuntu1.2) ...
Setting up librtmp1:arm64 (2.4+20151223.gitfa8646d.1-2build4) ...
Setting up libsasl2-2:arm64 (2.1.27+dfsg2-3ubuntu1.2) ...
Setting up libssh-4:arm64 (0.9.6-2ubuntu0.22.04.8) ...
Setting up openssl (3.0.2-0ubuntu1.30) ...
Setting up publicsuffix (20211207.1025-1) ...
Setting up libldap-2.5-0:arm64 (2.5.20+dfsg-0ubuntu0.22.04.1) ...
Setting up ca-certificates (20260816ubuntu0.22.04.2) ...
debconf: unable to initialize frontend: Dialog
debconf: (No usable dialog-like program is installed, so the dialog based frontend cannot be used. at /usr/share/perl5/Debconf/FrontEnd/Dialog.pm line 78.)
debconf: falling back to frontend: Readline
debconf: unable to initialize frontend: Readline
debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/aarch64-linux-gnu/perl/5.34.0 /usr/local/share/perl/5.34.0 /usr/lib/aarch64-linux-gnu/perl5/5.34 /usr/share/perl5 /usr/lib/aarch64-linux-gnu/perl-base /usr/lib/aarch64-linux-gnu/perl/5.34 /usr/share/perl/5.34 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
debconf: falling back to frontend: Teletype
Clearing symlinks in /etc/ssl/certs...
done.
Updating certificates in /etc/ssl/certs...
120 added, 0 removed; done.
Setting up libcurl4:arm64 (7.81.0-1ubuntu1.30) ...
Setting up curl (7.81.0-1ubuntu1.30) ...
Processing triggers for libc-bin (2.35-0ubuntu3.15) ...
Processing triggers for ca-certificates (20260816ubuntu0.22.04.2) ...
Updating certificates in /etc/ssl/certs...
0 added, 0 removed; done.
Running hooks in /etc/ca-certificates/update.d...
done.
root@a28357223662:/# curl --version
curl 7.81.0 (aarch64-unknown-linux-gnu) libcurl/7.81.0 OpenSSL/3.0.2 zlib/1.2.11 brotli/1.0.9 zstd/1.4.8 libidn2/2.3.2 libpsl/0.21.0 (+libidn2/2.3.2) libssh/0.9.6/openssl/zlib nghttp2/1.43.0 librtmp/2.3 OpenLDAP/2.5.20
Release-Date: 2022-01-05
Protocols: dict file ftp ftps gopher gophers http https imap imaps ldap ldaps mqtt pop3 pop3s rtmp rtsp scp sftp smb smbs smtp smtps telnet tftp
Features: alt-svc AsynchDNS brotli GSS-API HSTS HTTP2 HTTPS-proxy IDN IPv6 Kerberos Largefile libz NTLM NTLM_WB PSL SPNEGO SSL TLS-SRP UnixSockets zstd
root@a28357223662:/# exit
exit
```

**Screenshot:**

![Sesja interaktywna w kontenerze Ubuntu](images/screenshot-04.png)

**Pytanie:** Co się stanie z zainstalowanym `curl` po wyjściu z kontenera?

**Odpowiedź:** `curl` został zainstalowany w warstwie zapisywalnej tego jednego kontenera (`a28357223662`), a nie w obrazie `ubuntu:22.04`. Po `exit` kontener przechodzi w stan `Exited`, a zmiany zostają w nim do czasu jego usunięcia (w tym laboratorium usunął go `docker rm $(docker ps -aq)` w ćwiczeniu 3.6). Nowy kontener uruchomiony z `ubuntu:22.04` nie ma `curl`. Żeby zachować zmianę na stałe, trzeba zbudować nowy obraz (Dockerfile lub `docker commit`).

---

##### Ćwiczenie 3.2 - Tryb detached (w tle)

**Opis:** Uruchomienie Nginx w tle, sprawdzenie listy kontenerów, logów i szczegółów kontenera.

**Użyte polecenia:**

```bash
# Uruchom Nginx w tle
docker run -d --name moj-nginx nginx:alpine

# Sprawdź działające kontenery
docker ps

# Sprawdź logi
docker logs moj-nginx

# Sprawdź szczegóły
docker inspect moj-nginx
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker run -d --name moj-nginx nginx:alpine
81443b5f4fa170bbeae3ba3f5edbc39cb1b995fd27ff26fc6c2ffb4225e74bf5
krzysztof@25940 lab_1 % docker ps
CONTAINER ID   IMAGE          COMMAND                  CREATED         STATUS        PORTS     NAMES
81443b5f4fa1   nginx:alpine   "/docker-entrypoint.…"   2 seconds ago   Up 1 second   80/tcp    moj-nginx
krzysztof@25940 lab_1 % docker logs moj-nginx
/docker-entrypoint.sh: /docker-entrypoint.d/ is not empty, will attempt to perform configuration
/docker-entrypoint.sh: Looking for shell scripts in /docker-entrypoint.d/
/docker-entrypoint.sh: Launching /docker-entrypoint.d/10-listen-on-ipv6-by-default.sh
10-listen-on-ipv6-by-default.sh: info: Getting the checksum of /etc/nginx/conf.d/default.conf
10-listen-on-ipv6-by-default.sh: info: Enabled listen on IPv6 in /etc/nginx/conf.d/default.conf
/docker-entrypoint.sh: Sourcing /docker-entrypoint.d/15-local-resolvers.envsh
/docker-entrypoint.sh: Launching /docker-entrypoint.d/20-envsubst-on-templates.sh
/docker-entrypoint.sh: Launching /docker-entrypoint.d/30-tune-worker-processes.sh
/docker-entrypoint.sh: Configuration complete; ready for start up
2026/11/08 19:49:40 [notice] 1#1: using the "epoll" event method
2026/11/08 19:49:40 [notice] 1#1: nginx/1.31.8
2026/11/08 19:49:40 [notice] 1#1: built by gcc 15.2.0 (Alpine 15.2.0)
2026/11/08 19:49:40 [notice] 1#1: OS: Linux 6.8.0-117-generic
2026/11/08 19:49:40 [notice] 1#1: getrlimit(RLIMIT_NOFILE): 1024:524288
2026/11/08 19:49:40 [notice] 1#1: start worker processes
2026/11/08 19:49:40 [notice] 1#1: start worker process 30
2026/11/08 19:49:40 [notice] 1#1: start worker process 31
krzysztof@25940 lab_1 % docker inspect moj-nginx
[
    {
        "Id": "81443b5f4fa170bbeae3ba3f5edbc39cb1b995fd27ff26fc6c2ffb4225e74bf5",
        "Created": "2026-11-08T19:49:40.763113718Z",
        "Path": "/docker-entrypoint.sh",
        "Args": [
            "nginx",
            "-g",
            "daemon off;"
        ],
        "State": {
            "Status": "running",
            "Running": true,
            "Paused": false,
            "Restarting": false,
            "OOMKilled": false,
            "Dead": false,
            "Pid": 17276,
            "ExitCode": 0,
            "Error": "",
            "StartedAt": "2026-11-08T19:49:40.79656465Z",
            "FinishedAt": "0001-01-01T00:00:00Z"
        },
        "Image": "sha256:713fc2ebfd92e8217db451477182ee91944b123d2b1ee9fd5a8c6e91ca6c3a11",
        "ResolvConfPath": "/var/lib/docker/containers/81443b5f4fa170bbeae3ba3f5edbc39cb1b995fd27ff26fc6c2ffb4225e74bf5/resolv.conf",
        "HostnamePath": "/var/lib/docker/containers/81443b5f4fa170bbeae3ba3f5edbc39cb1b995fd27ff26fc6c2ffb4225e74bf5/hostname",
        "HostsPath": "/var/lib/docker/containers/81443b5f4fa170bbeae3ba3f5edbc39cb1b995fd27ff26fc6c2ffb4225e74bf5/hosts",
        "LogPath": "/var/lib/docker/containers/81443b5f4fa170bbeae3ba3f5edbc39cb1b995fd27ff26fc6c2ffb4225e74bf5/81443b5f4fa170bbeae3ba3f5edbc39cb1b995fd27ff26fc6c2ffb4225e74bf5-json.log",
        "Name": "/moj-nginx",
        "RestartCount": 0,
        "Driver": "overlayfs",
        "Platform": "linux",
        "MountLabel": "",
        "ProcessLabel": "",
        "AppArmorProfile": "docker-default",
        "ExecIDs": null,
        "HostConfig": {
            "Binds": null,
            "ContainerIDFile": "",
            "LogConfig": {
                "Type": "json-file",
                "Config": {}
            },
            "NetworkMode": "bridge",
            "PortBindings": {},
            "RestartPolicy": {
                "Name": "no",
                "MaximumRetryCount": 0
            },
            "AutoRemove": false,
            "VolumeDriver": "",
            "VolumesFrom": null,
            "ConsoleSize": [
                50,
                140
            ],
            "CapAdd": null,
            "CapDrop": null,
            "CgroupnsMode": "private",
            "Dns": null,
            "DnsOptions": [],
            "DnsSearch": [],
            "ExtraHosts": null,
            "GroupAdd": null,
            "IpcMode": "private",
            "Cgroup": "",
            "Links": null,
            "OomScoreAdj": 0,
            "PidMode": "",
            "Privileged": false,
            "PublishAllPorts": false,
            "ReadonlyRootfs": false,
            "SecurityOpt": null,
            "UTSMode": "",
            "UsernsMode": "",
            "ShmSize": 67108864,
            "Runtime": "runc",
            "Isolation": "",
            "CpuShares": 0,
            "Memory": 0,
            "NanoCpus": 0,
            "CgroupParent": "",
            "BlkioWeight": 0,
            "BlkioWeightDevice": [],
            "BlkioDeviceReadBps": [],
            "BlkioDeviceWriteBps": [],
            "BlkioDeviceReadIOps": [],
            "BlkioDeviceWriteIOps": [],
            "CpuPeriod": 0,
            "CpuQuota": 0,
            "CpuRealtimePeriod": 0,
            "CpuRealtimeRuntime": 0,
            "CpusetCpus": "",
            "CpusetMems": "",
            "Devices": [],
            "DeviceCgroupRules": null,
            "DeviceRequests": null,
            "MemoryReservation": 0,
            "MemorySwap": 0,
            "MemorySwappiness": null,
            "OomKillDisable": null,
            "PidsLimit": null,
            "Ulimits": null,
            "CpuCount": 0,
            "CpuPercent": 0,
            "IOMaximumIOps": 0,
            "IOMaximumBandwidth": 0,
            "MaskedPaths": [
                "/proc/acpi",
                "/proc/asound",
                "/proc/interrupts",
                "/proc/kcore",
                "/proc/keys",
                "/proc/latency_stats",
                "/proc/sched_debug",
                "/proc/scsi",
                "/proc/timer_list",
                "/proc/timer_stats",
                "/sys/devices/virtual/powercap",
                "/sys/firmware"
            ],
            "ReadonlyPaths": [
                "/proc/bus",
                "/proc/fs",
                "/proc/irq",
                "/proc/sys",
                "/proc/sysrq-trigger"
            ]
        },
        "Storage": {
            "RootFS": {
                "Snapshot": {
                    "Name": "overlayfs"
                }
            }
        },
        "Mounts": [],
        "Config": {
            "Hostname": "81443b5f4fa1",
            "Domainname": "",
            "User": "",
            "AttachStdin": false,
            "AttachStdout": false,
            "AttachStderr": false,
            "ExposedPorts": {
                "80/tcp": {}
            },
            "Tty": false,
            "OpenStdin": false,
            "StdinOnce": false,
            "Env": [
                "PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
                "NGINX_VERSION=1.31.8",
                "PKG_RELEASE=1",
                "DYNPKG_RELEASE=1",
                "NJS_VERSION=1.0.2",
                "NJS_RELEASE=1",
                "ACME_VERSION=0.4.1"
            ],
            "Cmd": [
                "nginx",
                "-g",
                "daemon off;"
            ],
            "Image": "nginx:alpine",
            "Volumes": null,
            "WorkingDir": "/",
            "Entrypoint": [
                "/docker-entrypoint.sh"
            ],
            "Labels": {
                "maintainer": "NGINX Docker Maintainers <docker-maint@nginx.com>"
            },
            "StopSignal": "SIGQUIT"
        },
        "NetworkSettings": {
            "SandboxID": "44c1a6a794f11f58e91c516609972024c9b275087c409cfdd014109d09b4cea5",
            "SandboxKey": "/var/run/docker/netns/44c1a6a794f1",
            "Ports": {
                "80/tcp": null
            },
            "Networks": {
                "bridge": {
                    "IPAMConfig": null,
                    "Links": null,
                    "Aliases": null,
                    "DriverOpts": null,
                    "GwPriority": 0,
                    "NetworkID": "db50b74c71e903ab385c3e2b65f1a3ffbcb4484f75ba32ab7f1df8f470532b2e",
                    "EndpointID": "b320980671b76ef02cdb74ebb183442991e5348c6464a1883f86cc4ac48ff517",
                    "Gateway": "172.17.0.1",
                    "IPAddress": "172.17.0.2",
                    "MacAddress": "c6:c7:a5:3d:40:1d",
                    "IPPrefixLen": 16,
                    "IPv6Gateway": "",
                    "GlobalIPv6Address": "",
                    "GlobalIPv6PrefixLen": 0,
                    "DNSNames": null
                }
            }
        },
        "ImageManifestDescriptor": {
            "mediaType": "application/vnd.oci.image.manifest.v1+json",
            "digest": "sha256:5e3f1baf6e6505e8bc2b7ba50c790f94bb189b5e96c0ab2298fc745081c519a3",
            "size": 2497,
            "annotations": {
                "com.docker.official-images.bashbrew.arch": "arm64v8",
                "org.opencontainers.image.base.digest": "sha256:809d5e3288a0d7c1a1652eea79dcdce74e64db2979d83b53021e12525f49bd93",
                "org.opencontainers.image.base.name": "nginx:1.31.8-alpine-slim",
                "org.opencontainers.image.created": "2026-11-05T20:11:38Z",
                "org.opencontainers.image.revision": "6fabb4c960a02a1e576d2789974c45f4cd2aa854",
                "org.opencontainers.image.source": "https://github.com/nginx/docker-nginx.git#6fabb4c960a02a1e576d2789974c45f4cd2aa854:mainline/alpine",
                "org.opencontainers.image.url": "https://hub.docker.com/_/nginx",
                "org.opencontainers.image.version": "1.31.8-alpine"
            },
            "platform": {
                "architecture": "arm64",
                "os": "linux",
                "variant": "v8"
            }
        }
    }
]
```

**Screenshot:**

![docker ps z działającym kontenerem nginx](images/screenshot-05.png)

---

##### Ćwiczenie 3.3 - Mapowanie portów

**Opis:** Ponowne uruchomienie Nginx z mapowaniem portu 8080 hosta na port 80 kontenera i sprawdzenie strony przez curl oraz przeglądarkę.

**Użyte polecenia:**

```bash
# Zatrzymaj poprzedni kontener
docker stop moj-nginx
docker rm moj-nginx

# Uruchom z mapowaniem portów
docker run -d --name moj-nginx -p 8080:80 nginx:alpine

# Sprawdź
docker ps

# Otwórz w przeglądarce: http://localhost:8080
# Lub użyj curl:
curl http://localhost:8080
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker stop moj-nginx
moj-nginx
krzysztof@25940 lab_1 % docker rm moj-nginx
moj-nginx
krzysztof@25940 lab_1 % docker run -d --name moj-nginx -p 8080:80 nginx:alpine
ec09a59e69f6e391a75ed9fd41e0fb6abe908813d26e5669b2b61b651d350928
krzysztof@25940 lab_1 % docker ps
CONTAINER ID   IMAGE          COMMAND                  CREATED         STATUS        PORTS                                     NAMES
ec09a59e69f6   nginx:alpine   "/docker-entrypoint.…"   2 seconds ago   Up 1 second   0.0.0.0:8080->80/tcp, [::]:8080->80/tcp   moj-nginx
krzysztof@25940 lab_1 % curl http://localhost:8080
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
```

**Screenshot:**

![Strona powitalna Nginx w przeglądarce (localhost:8080)](images/screenshot-06.png)

---

##### Ćwiczenie 3.4 - Zmienne środowiskowe

**Opis:** Uruchomienie MySQL 8 ze zmiennymi środowiskowymi, śledzenie logów do momentu gotowości serwera (przerwane Ctrl+C) i wyświetlenie listy baz danych.

**Użyte polecenia:**

```bash
# Uruchom kontener ze zmiennymi środowiskowymi
docker run -d --name moj-mysql \
  -e MYSQL_ROOT_PASSWORD=mojehaslo \
  -e MYSQL_DATABASE=testdb \
  -p 3306:3306 \
  mysql:8

# Sprawdź logi (poczekaj na inicjalizację)
docker logs -f moj-mysql
# Ctrl+C aby przerwać śledzenie logów

# Połącz się z bazą
docker exec -it moj-mysql mysql -u root -pmojehaslo -e "SHOW DATABASES;"
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker run -d --name moj-mysql \
>   -e MYSQL_ROOT_PASSWORD=mojehaslo \
>   -e MYSQL_DATABASE=testdb \
>   -p 3306:3306 \
>   mysql:8
Unable to find image 'mysql:8' locally
8: Pulling from library/mysql
2d4ededc3da6: Pull complete
9c94f276affd: Pull complete
329828f10dd1: Pull complete
dfaca62aae8c: Pull complete
39f554e49ab8: Pull complete
ff8e54aab8e6: Pull complete
213c73fcf04a: Pull complete
078187bddd16: Pull complete
3a3a0894b69f: Pull complete
0237ba2e6837: Pull complete
80a355bf3261: Download complete
8b2161a4249c: Download complete
Digest: sha256:a81d043930e51745522bd5c430961cf8286f0a23f0a9a2a6e0108f7ea71b0902
Status: Downloaded newer image for mysql:8
56a2072d850364fad14432ae1057f1083523eb612193955180f2baa031325ac9
krzysztof@25940 lab_1 % docker logs -f moj-mysql
2026-11-08 19:50:28+00:00 [Note] [Entrypoint]: Entrypoint script for MySQL Server 8.4.13-1.el9 started.
2026-11-08 19:50:28+00:00 [Note] [Entrypoint]: Switching to dedicated user 'mysql'
2026-11-08 19:50:28+00:00 [Note] [Entrypoint]: Entrypoint script for MySQL Server 8.4.13-1.el9 started.
2026-11-08 19:50:29+00:00 [Note] [Entrypoint]: Initializing database files
2026-11-08T19:50:29.096161Z 0 [System] [MY-015017] [Server] MySQL Server Initialization - start.
2026-11-08T19:50:29.096855Z 0 [System] [MY-013169] [Server] /usr/sbin/mysqld (mysqld 8.4.13) initializing of server in progress as process 79
2026-11-08T19:50:29.096856Z 0 [System] [MY-015150] [Server] Server version with update: '8.4.13.0'
2026-11-08T19:50:29.100063Z 1 [System] [MY-013576] [InnoDB] InnoDB initialization has started.
2026-11-08T19:50:29.198635Z 1 [System] [MY-013577] [InnoDB] InnoDB initialization has ended.
2026-11-08T19:50:29.597281Z 6 [Warning] [MY-010453] [Server] root@localhost is created with an empty password ! Please consider switching off the --initialize-insecure option.
2026-11-08T19:50:31.013455Z 0 [System] [MY-015018] [Server] MySQL Server Initialization - end.
2026-11-08 19:50:31+00:00 [Note] [Entrypoint]: Database files initialized
2026-11-08 19:50:31+00:00 [Note] [Entrypoint]: Starting temporary server
2026-11-08T19:50:31.048176Z 0 [System] [MY-015015] [Server] MySQL Server - start.
2026-11-08T19:50:31.194343Z 0 [System] [MY-010116] [Server] /usr/sbin/mysqld (mysqld 8.4.13) starting as process 118
2026-11-08T19:50:31.194346Z 0 [System] [MY-015150] [Server] Server version with update: '8.4.13.0'
2026-11-08T19:50:31.201566Z 1 [System] [MY-013576] [InnoDB] InnoDB initialization has started.
2026-11-08T19:50:31.286952Z 1 [System] [MY-013577] [InnoDB] InnoDB initialization has ended.
2026-11-08T19:50:31.427925Z 0 [Warning] [MY-010068] [Server] CA certificate ca.pem is self signed.
2026-11-08T19:50:31.427951Z 0 [System] [MY-013602] [Server] Channel mysql_main configured to support TLS. Encrypted connections are now supported for this channel.
2026-11-08T19:50:31.429329Z 0 [Warning] [MY-011810] [Server] Insecure configuration for --pid-file: Location '/var/run/mysqld' in the path is accessible to all OS users. Consider choosing a different directory.
2026-11-08T19:50:31.438389Z 0 [System] [MY-011323] [Server] X Plugin ready for connections. Socket: /var/run/mysqld/mysqlx.sock
2026-11-08T19:50:31.438413Z 0 [System] [MY-010931] [Server] /usr/sbin/mysqld: ready for connections. Version: '8.4.13'  socket: '/var/run/mysqld/mysqld.sock'  port: 0  MySQL Community Server - GPL.
2026-11-08 19:50:31+00:00 [Note] [Entrypoint]: Temporary server started.
'/var/lib/mysql/mysql.sock' -> '/var/run/mysqld/mysqld.sock'
2026-11-08 19:50:32+00:00 [Note] [Entrypoint]: Creating database testdb

2026-11-08 19:50:32+00:00 [Note] [Entrypoint]: Stopping temporary server
2026-11-08T19:50:32.196489Z 11 [System] [MY-013172] [Server] Received SHUTDOWN from user root. Shutting down mysqld (Version: 8.4.13).
2026-11-08T19:50:32.929317Z 0 [System] [MY-010910] [Server] /usr/sbin/mysqld: Shutdown complete (mysqld 8.4.13)  MySQL Community Server - GPL.
2026-11-08T19:50:32.929349Z 0 [System] [MY-015016] [Server] MySQL Server - end.
2026-11-08 19:50:33+00:00 [Note] [Entrypoint]: Temporary server stopped

2026-11-08 19:50:33+00:00 [Note] [Entrypoint]: MySQL init process done. Ready for start up.

2026-11-08T19:50:33.230194Z 0 [System] [MY-015015] [Server] MySQL Server - start.
2026-11-08T19:50:33.391358Z 0 [System] [MY-010116] [Server] /usr/sbin/mysqld (mysqld 8.4.13) starting as process 1
2026-11-08T19:50:33.391361Z 0 [System] [MY-015150] [Server] Server version with update: '8.4.13.0'
2026-11-08T19:50:33.394337Z 1 [System] [MY-013576] [InnoDB] InnoDB initialization has started.
2026-11-08T19:50:33.473085Z 1 [System] [MY-013577] [InnoDB] InnoDB initialization has ended.
2026-11-08T19:50:33.553308Z 0 [Warning] [MY-010068] [Server] CA certificate ca.pem is self signed.
2026-11-08T19:50:33.553328Z 0 [System] [MY-013602] [Server] Channel mysql_main configured to support TLS. Encrypted connections are now supported for this channel.
2026-11-08T19:50:33.554547Z 0 [Warning] [MY-011810] [Server] Insecure configuration for --pid-file: Location '/var/run/mysqld' in the path is accessible to all OS users. Consider choosing a different directory.
2026-11-08T19:50:33.562836Z 0 [System] [MY-011323] [Server] X Plugin ready for connections. Bind-address: '::' port: 33060, socket: /var/run/mysqld/mysqlx.sock
2026-11-08T19:50:33.562991Z 0 [System] [MY-010931] [Server] /usr/sbin/mysqld: ready for connections. Version: '8.4.13'  socket: '/var/run/mysqld/mysqld.sock'  port: 3306  MySQL Community Server - GPL.
^C%                                                                                                                                         krzysztof@25940 lab_1 % docker exec -it moj-mysql mysql -u root -pmojehaslo -e "SHOW DATABASES;"
mysql: [Warning] Using a password on the command line interface can be insecure.
+--------------------+
| Database           |
+--------------------+
| information_schema |
| mysql              |
| performance_schema |
| sys                |
| testdb             |
+--------------------+
```

**Screenshot:**

![Lista baz danych MySQL w kontenerze](images/screenshot-07.png)

---

##### Ćwiczenie 3.5 - Automatyczne usuwanie kontenera

**Opis:** Uruchomienie kontenerów z opcją --rm. Polecenie grep nie zwróciło żadnego wiersza, co potwierdza, że kontener został usunięty.

**Użyte polecenia:**

```bash
# Kontener usunie się po zakończeniu
docker run --rm ubuntu:22.04 echo "Ten kontener się sam usunie"

# Sprawdź - nie powinno go być
docker ps -a | grep "sam usunie"

# Interaktywny z auto-usuwaniem
docker run --rm -it alpine:3.19 sh -c "echo 'Alpine Linux'; cat /etc/os-release"
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker run --rm ubuntu:22.04 echo "Ten kontener się sam usunie"
Ten kontener się sam usunie
krzysztof@25940 lab_1 % docker ps -a | grep "sam usunie"
krzysztof@25940 lab_1 % docker run --rm -it alpine:3.19 sh -c "echo 'Alpine Linux'; cat /etc/os-release"
Alpine Linux
NAME="Alpine Linux"
ID=alpine
VERSION_ID=3.19.9
PRETTY_NAME="Alpine Linux v3.19"
HOME_URL="https://alpinelinux.org/"
BUG_REPORT_URL="https://gitlab.alpinelinux.org/alpine/aports/-/issues"
```

---

##### Ćwiczenie 3.6 - Nadawanie nazw kontenerom

**Opis:** Uruchomienie kontenera bez nazwy (nazwa losowa: amazing_goldstine) i z nazwą web-server, a następnie sprzątanie. Pierwsza próba z komentarzami po docker ps zakończyła się błędem (opis w sekcji 5), dlatego ćwiczenie powtórzono bez komentarzy.

**Użyte polecenia:**

```bash
# Bez nazwy - Docker generuje losową
docker run -d nginx:alpine
docker ps  # zobacz losową nazwę

# Z nazwą
docker run -d --name web-server nginx:alpine
docker ps  # zobacz nazwę "web-server"

# Sprzątanie
docker stop $(docker ps -q)
docker rm $(docker ps -aq)

# Powtórzenie po błędzie (bez komentarzy):
docker run -d nginx:alpine
docker ps
docker run -d --name web-server nginx:alpine
docker ps
docker stop $(docker ps -q)
docker rm $(docker ps -aq)
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker run -d nginx:alpine
26cdf13591d65ecc7024bd5955f8f0f3c06960eb08cbda148418e1246d602976
krzysztof@25940 lab_1 % docker ps  # zobacz losową nazwę
docker: 'docker ps' accepts no arguments

Usage:  docker ps [OPTIONS]

Run 'docker ps --help' for more information
krzysztof@25940 lab_1 % docker run -d --name web-server nginx:alpine
4a6c9aa481f16d454ce28439ccf47144e28a6613325a365cd4e197ee267304f8
krzysztof@25940 lab_1 % docker ps  # zobacz nazwę "web-server"
docker: 'docker ps' accepts no arguments

Usage:  docker ps [OPTIONS]

Run 'docker ps --help' for more information
krzysztof@25940 lab_1 % docker stop $(docker ps -q)
4a6c9aa481f1
26cdf13591d6
56a2072d8503
ec09a59e69f6
krzysztof@25940 lab_1 % docker rm $(docker ps -aq)
4a6c9aa481f1
26cdf13591d6
56a2072d8503
ec09a59e69f6
a28357223662
krzysztof@25940 lab_1 % docker run -d nginx:alpine
f12688eec5adbae78ae86da28243062060fa3b92ba8804c95ad93c1316fe6429
krzysztof@25940 lab_1 % docker ps
CONTAINER ID   IMAGE          COMMAND                  CREATED        STATUS        PORTS     NAMES
f12688eec5ad   nginx:alpine   "/docker-entrypoint.…"   1 second ago   Up 1 second   80/tcp    amazing_goldstine
krzysztof@25940 lab_1 % docker run -d --name web-server nginx:alpine
8e20c2f012d6dc2f43d01feb66652e351c1c6e11df569418fe8768480d5640da
krzysztof@25940 lab_1 % docker ps
CONTAINER ID   IMAGE          COMMAND                  CREATED         STATUS         PORTS     NAMES
8e20c2f012d6   nginx:alpine   "/docker-entrypoint.…"   1 second ago    Up 1 second    80/tcp    web-server
f12688eec5ad   nginx:alpine   "/docker-entrypoint.…"   4 seconds ago   Up 4 seconds   80/tcp    amazing_goldstine
krzysztof@25940 lab_1 % docker stop $(docker ps -q)
8e20c2f012d6
f12688eec5ad
krzysztof@25940 lab_1 % docker rm $(docker ps -aq)
8e20c2f012d6
f12688eec5ad
```

---

##### Ćwiczenie 4.1 - Start, stop, restart

**Opis:** Zatrzymanie, ponowne uruchomienie i restart kontenera test-nginx oraz sprawdzenie strony przez curl.

**Użyte polecenia:**

```bash
# Uruchom kontener
docker run -d --name test-nginx -p 8080:80 nginx:alpine

# Zatrzymaj
docker stop test-nginx

# Sprawdź status
docker ps -a

# Uruchom ponownie
docker start test-nginx

# Restart
docker restart test-nginx

# Sprawdź
curl http://localhost:8080
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker run -d --name test-nginx -p 8080:80 nginx:alpine
bb46fdcf2659ac144a89120516658a5ea88719b98c511ddbc07878eb2b9d17d8
krzysztof@25940 lab_1 % docker stop test-nginx
test-nginx
krzysztof@25940 lab_1 % docker ps -a
CONTAINER ID   IMAGE          COMMAND                  CREATED         STATUS                    PORTS     NAMES
bb46fdcf2659   nginx:alpine   "/docker-entrypoint.…"   2 seconds ago   Exited (0) 1 second ago             test-nginx
krzysztof@25940 lab_1 % docker start test-nginx
test-nginx
krzysztof@25940 lab_1 % docker restart test-nginx
test-nginx
krzysztof@25940 lab_1 % curl http://localhost:8080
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
```

---

##### Ćwiczenie 4.2 - Wykonywanie komend w kontenerze (exec)

**Opis:** Wykonanie polecenia w działającym kontenerze, sesja interaktywna przez docker exec -it, instalacja procps i podgląd procesów z wewnątrz oraz z zewnątrz (docker top).

**Użyte polecenia:**

```bash
# Uruchom kontener
docker run -d --name moj-ubuntu ubuntu:22.04 sleep 3600

# Wykonaj komendę
docker exec moj-ubuntu cat /etc/os-release

# Interaktywna sesja
docker exec -it moj-ubuntu bash

# Wewnątrz:
apt-get update && apt-get install -y procps
ps aux
exit

# Sprawdź procesy z zewnątrz
docker top moj-ubuntu
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker run -d --name moj-ubuntu ubuntu:22.04 sleep 3600
44229dd157bce27b304d2d5be889a3ef5bfd9e67abc16aa90bd863094e421349
krzysztof@25940 lab_1 % docker exec moj-ubuntu cat /etc/os-release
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
krzysztof@25940 lab_1 % docker exec -it moj-ubuntu bash
root@44229dd157bc:/# apt-get update && apt-get install -y procps
Get:1 http://ports.ubuntu.com/ubuntu-ports jammy InRelease [270 kB]
Get:2 http://ports.ubuntu.com/ubuntu-ports jammy-updates InRelease [128 kB]
Get:3 http://ports.ubuntu.com/ubuntu-ports jammy-backports InRelease [127 kB]
Get:4 http://ports.ubuntu.com/ubuntu-ports jammy-security InRelease [129 kB]
Get:5 http://ports.ubuntu.com/ubuntu-ports jammy/main arm64 Packages [1758 kB]
Get:6 http://ports.ubuntu.com/ubuntu-ports jammy/restricted arm64 Packages [24.2 kB]
Get:7 http://ports.ubuntu.com/ubuntu-ports jammy/universe arm64 Packages [17.2 MB]
Get:8 http://ports.ubuntu.com/ubuntu-ports jammy/multiverse arm64 Packages [224 kB]
Get:9 http://ports.ubuntu.com/ubuntu-ports jammy-updates/main arm64 Packages [4628 kB]
Get:10 http://ports.ubuntu.com/ubuntu-ports jammy-updates/restricted arm64 Packages [8464 kB]
Get:11 http://ports.ubuntu.com/ubuntu-ports jammy-updates/multiverse arm64 Packages [81.6 kB]
Get:12 http://ports.ubuntu.com/ubuntu-ports jammy-updates/universe arm64 Packages [1722 kB]
Get:13 http://ports.ubuntu.com/ubuntu-ports jammy-backports/main arm64 Packages [82.5 kB]
Get:14 http://ports.ubuntu.com/ubuntu-ports jammy-backports/universe arm64 Packages [33.7 kB]
Get:15 http://ports.ubuntu.com/ubuntu-ports jammy-security/multiverse arm64 Packages [75.6 kB]
Get:16 http://ports.ubuntu.com/ubuntu-ports jammy-security/universe arm64 Packages [1426 kB]
Get:17 http://ports.ubuntu.com/ubuntu-ports jammy-security/main arm64 Packages [4291 kB]
Get:18 http://ports.ubuntu.com/ubuntu-ports jammy-security/restricted arm64 Packages [8106 kB]
Fetched 48.8 MB in 3s (18.8 MB/s)
Reading package lists... Done
Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
procps is already the newest version (2:3.3.17-6ubuntu2.1).
0 upgraded, 0 newly installed, 0 to remove and 3 not upgraded.
root@44229dd157bc:/# ps aux
USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
root           1  0.0  0.0   2224  1112 ?        Ss   19:51   0:00 sleep 3600
root          13  0.1  0.1   4140  3336 pts/0    Ss   19:51   0:00 bash
root         226  0.0  0.1   6460  2468 pts/0    R+   19:51   0:00 ps aux
root@44229dd157bc:/# exit
exit
krzysztof@25940 lab_1 % docker top moj-ubuntu
UID                 PID                 PPID                C                   STIME               TTY                 TIME                CMD
root                18817               18794               0                   20:51               ?                   00:00:00            sleep 3600
```

**Screenshot:**

![Wynik docker exec i docker top](images/screenshot-08.png)

---

##### Ćwiczenie 4.3 - Kopiowanie plików (docker cp)

**Opis:** Kopiowanie pliku z hosta do kontenera i z kontenera na hosta. Pierwsza wersja polecenia echo w zsh otworzyła prompt dquote> (opis w sekcji 5), poprawiono ją apostrofami.

**Użyte polecenia:**

```bash
# Utwórz plik na hoście
echo "Witaj z hosta!" > plik-z-hosta.txt   # w zsh: prompt dquote>, przerwane Ctrl+C
echo 'Witaj z hosta!' > plik-z-hosta.txt

# Skopiuj do kontenera
docker cp plik-z-hosta.txt moj-ubuntu:/tmp/

# Sprawdź w kontenerze
docker exec moj-ubuntu cat /tmp/plik-z-hosta.txt

# Utwórz plik w kontenerze
docker exec moj-ubuntu bash -c "echo 'Witaj z kontenera' > /tmp/plik-z-kontenera.txt"

# Skopiuj z kontenera na hosta
docker cp moj-ubuntu:/tmp/plik-z-kontenera.txt ./

# Sprawdź na hoście
cat plik-z-kontenera.txt
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % echo "Witaj z hosta!" > plik-z-hosta.txt
dquote>
krzysztof@25940 lab_1 % echo 'Witaj z hosta!' > plik-z-hosta.txt
krzysztof@25940 lab_1 % docker cp plik-z-hosta.txt moj-ubuntu:/tmp/
Successfully copied 15B (transferred 2.05kB) to moj-ubuntu:/tmp/
krzysztof@25940 lab_1 % docker exec moj-ubuntu cat /tmp/plik-z-hosta.txt
Witaj z hosta!
krzysztof@25940 lab_1 % docker exec moj-ubuntu bash -c "echo 'Witaj z kontenera' > /tmp/plik-z-kontenera.txt"
krzysztof@25940 lab_1 % docker cp moj-ubuntu:/tmp/plik-z-kontenera.txt ./
Successfully copied 18B (transferred 2.05kB) to /Users/krzysztof/Documents/Uczelnia/ASKK/containerized-applications-labs/lab_1/./
krzysztof@25940 lab_1 % cat plik-z-kontenera.txt
Witaj z kontenera
```

**Screenshot:**

![Kopiowanie plików między hostem a kontenerem](images/screenshot-09.png)

---

##### Ćwiczenie 4.4 - Logi kontenerów

**Opis:** Kontener generujący wpis co 2 sekundy, odczyt wszystkich logów, ostatnich 5 linii, śledzenie na żywo (przerwane Ctrl+C) i logi ze znacznikami czasu.

**Użyte polecenia:**

```bash
# Uruchom kontener generujący logi
docker run -d --name logger ubuntu:22.04 \
  bash -c "while true; do echo \"Log: \$(date)\"; sleep 2; done"

# Wszystkie logi
docker logs logger

# Ostatnie 5 linii
docker logs --tail 5 logger

# Śledzenie na żywo
docker logs -f logger
# Ctrl+C aby przerwać

# Z timestampami
docker logs -t --tail 3 logger
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker run -d --name logger ubuntu:22.04 \
>   bash -c "while true; do echo \"Log: \$(date)\"; sleep 2; done"
8b66c3e7603ead9f50b82a6779ae29959ad894c59b5a23259816a90af4441393
krzysztof@25940 lab_1 % docker logs logger
Log: Sun Nov  8 19:52:43 UTC 2026
Log: Sun Nov  8 19:52:45 UTC 2026
Log: Sun Nov  8 19:52:47 UTC 2026
Log: Sun Nov  8 19:52:49 UTC 2026
Log: Sun Nov  8 19:52:51 UTC 2026
krzysztof@25940 lab_1 % docker logs --tail 5 logger
Log: Sun Nov  8 19:52:45 UTC 2026
Log: Sun Nov  8 19:52:47 UTC 2026
Log: Sun Nov  8 19:52:49 UTC 2026
Log: Sun Nov  8 19:52:51 UTC 2026
Log: Sun Nov  8 19:52:53 UTC 2026
krzysztof@25940 lab_1 % docker logs -f logger
Log: Sun Nov  8 19:52:43 UTC 2026
Log: Sun Nov  8 19:52:45 UTC 2026
Log: Sun Nov  8 19:52:47 UTC 2026
Log: Sun Nov  8 19:52:49 UTC 2026
Log: Sun Nov  8 19:52:51 UTC 2026
Log: Sun Nov  8 19:52:53 UTC 2026
Log: Sun Nov  8 19:52:55 UTC 2026
Log: Sun Nov  8 19:52:57 UTC 2026
Log: Sun Nov  8 19:52:59 UTC 2026
Log: Sun Nov  8 19:53:01 UTC 2026
Log: Sun Nov  8 19:53:03 UTC 2026
^C%                                                                                                                                         krzysztof@25940 lab_1 % docker logs -t --tail 3 logger
2026-11-08T19:53:01.969115395Z Log: Sun Nov  8 19:53:01 UTC 2026
2026-11-08T19:53:03.977237523Z Log: Sun Nov  8 19:53:03 UTC 2026
2026-11-08T19:53:05.984843368Z Log: Sun Nov  8 19:53:05 UTC 2026
```

---

##### Ćwiczenie 4.5 - Statystyki zasobów

**Opis:** Uruchomienie web1 i web2 oraz podgląd statystyk na żywo (przerwany Ctrl+C), jednorazowy snapshot i snapshot z formatowaniem.

**Użyte polecenia:**

```bash
# Uruchom kilka kontenerów
docker run -d --name web1 nginx:alpine
docker run -d --name web2 nginx:alpine

# Statystyki na żywo
docker stats
# Ctrl+C aby przerwać (widoczne jako ^C)

# Jednorazowy snapshot
docker stats --no-stream

# Formatowanie
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker run -d --name web1 nginx:alpine
58380ebf4abae46f05c9eb9e6695ebbf0bb28fe4785548f0dd9c12f92b367db4
krzysztof@25940 lab_1 % docker run -d --name web2 nginx:alpine
0308b4005fc011a4e554b02f310ee0292ababf5c284276c0ffefcc27e1dc43cf
krzysztof@25940 lab_1 %
```

*Ostatni zapisany widok docker stats:*

```
CONTAINER ID   NAME         CPU %     MEM USAGE / LIMIT     MEM %     NET I/O           BLOCK I/O        PIDS
0308b4005fc0   web2         0.00%     3.199MiB / 1.914GiB   0.16%     628B / 126B       0B / 12.3kB      3
58380ebf4aba   web1         0.00%     3.18MiB / 1.914GiB    0.16%     782B / 126B       0B / 12.3kB      3
8b66c3e7603e   logger       0.27%     820KiB / 1.914GiB     0.04%     978B / 126B       94.2kB / 0B      2
44229dd157bc   moj-ubuntu   0.00%     5.973MiB / 1.914GiB   0.30%     49.5MB / 198kB    3.14MB / 129MB   1
bb46fdcf2659   test-nginx   0.00%     3.121MiB / 1.914GiB   0.16%     2.19kB / 1.68kB   4.1kB / 4.1kB    3
^C%                                                                                                                                         krzysztof@25940 lab_1 % docker stats --no-stream
CONTAINER ID   NAME         CPU %     MEM USAGE / LIMIT     MEM %     NET I/O           BLOCK I/O        PIDS
0308b4005fc0   web2         0.00%     3.199MiB / 1.914GiB   0.16%     698B / 126B       0B / 12.3kB      3
58380ebf4aba   web1         0.00%     3.18MiB / 1.914GiB    0.16%     782B / 126B       0B / 12.3kB      3
8b66c3e7603e   logger       0.00%     824KiB / 1.914GiB     0.04%     978B / 126B       94.2kB / 0B      2
44229dd157bc   moj-ubuntu   0.00%     5.973MiB / 1.914GiB   0.30%     49.5MB / 198kB    3.14MB / 129MB   1
bb46fdcf2659   test-nginx   0.00%     3.121MiB / 1.914GiB   0.16%     2.19kB / 1.68kB   4.1kB / 4.1kB    3
krzysztof@25940 lab_1 % docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"
NAME         CPU %     MEM USAGE / LIMIT
web2         0.00%     3.199MiB / 1.914GiB
web1         0.00%     3.18MiB / 1.914GiB
logger       0.00%     816KiB / 1.914GiB
moj-ubuntu   0.00%     5.973MiB / 1.914GiB
test-nginx   0.00%     3.121MiB / 1.914GiB
krzysztof@25940 lab_1 %
```

**Screenshot:**

![Wynik docker stats](images/screenshot-10.png)

---

##### Ćwiczenie 5.1 - docker inspect

**Opis:** Pełna inspekcja kontenera oraz odczyt wybranych pól: adresu IP (172.17.0.7), stanu, mapowania portów i zmiennych środowiskowych.

**Użyte polecenia:**

```bash
# Uruchom kontener
docker run -d --name inspect-test -p 9090:80 nginx:alpine

# Pełna inspekcja
docker inspect inspect-test

# Adres IP
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' inspect-test

# Stan kontenera
docker inspect -f '{{.State.Status}}' inspect-test

# Mapowanie portów
docker inspect -f '{{json .NetworkSettings.Ports}}' inspect-test

# Zmienne środowiskowe
docker inspect -f '{{json .Config.Env}}' inspect-test
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker run -d --name inspect-test -p 9090:80 nginx:alpine
c10f7b0bcb3fac0d0db2782ccd74d760a33f633e27060d6c0e4f6f3a5eb13582
krzysztof@25940 lab_1 % docker inspect inspect-test
[
    {
        "Id": "c10f7b0bcb3fac0d0db2782ccd74d760a33f633e27060d6c0e4f6f3a5eb13582",
        "Created": "2026-11-08T19:53:55.236193387Z",
        "Path": "/docker-entrypoint.sh",
        "Args": [
            "nginx",
            "-g",
            "daemon off;"
        ],
        "State": {
            "Status": "running",
            "Running": true,
            "Paused": false,
            "Restarting": false,
            "OOMKilled": false,
            "Dead": false,
            "Pid": 19432,
            "ExitCode": 0,
            "Error": "",
            "StartedAt": "2026-11-08T19:53:55.273585341Z",
            "FinishedAt": "0001-01-01T00:00:00Z"
        },
        "Image": "sha256:713fc2ebfd92e8217db451477182ee91944b123d2b1ee9fd5a8c6e91ca6c3a11",
        "ResolvConfPath": "/var/lib/docker/containers/c10f7b0bcb3fac0d0db2782ccd74d760a33f633e27060d6c0e4f6f3a5eb13582/resolv.conf",
        "HostnamePath": "/var/lib/docker/containers/c10f7b0bcb3fac0d0db2782ccd74d760a33f633e27060d6c0e4f6f3a5eb13582/hostname",
        "HostsPath": "/var/lib/docker/containers/c10f7b0bcb3fac0d0db2782ccd74d760a33f633e27060d6c0e4f6f3a5eb13582/hosts",
        "LogPath": "/var/lib/docker/containers/c10f7b0bcb3fac0d0db2782ccd74d760a33f633e27060d6c0e4f6f3a5eb13582/c10f7b0bcb3fac0d0db2782ccd74d760a33f633e27060d6c0e4f6f3a5eb13582-json.log",
        "Name": "/inspect-test",
        "RestartCount": 0,
        "Driver": "overlayfs",
        "Platform": "linux",
        "MountLabel": "",
        "ProcessLabel": "",
        "AppArmorProfile": "docker-default",
        "ExecIDs": null,
        "HostConfig": {
            "Binds": null,
            "ContainerIDFile": "",
            "LogConfig": {
                "Type": "json-file",
                "Config": {}
            },
            "NetworkMode": "bridge",
            "PortBindings": {
                "80/tcp": [
                    {
                        "HostIp": "",
                        "HostPort": "9090"
                    }
                ]
            },
            "RestartPolicy": {
                "Name": "no",
                "MaximumRetryCount": 0
            },
            "AutoRemove": false,
            "VolumeDriver": "",
            "VolumesFrom": null,
            "ConsoleSize": [
                50,
                140
            ],
            "CapAdd": null,
            "CapDrop": null,
            "CgroupnsMode": "private",
            "Dns": null,
            "DnsOptions": [],
            "DnsSearch": [],
            "ExtraHosts": null,
            "GroupAdd": null,
            "IpcMode": "private",
            "Cgroup": "",
            "Links": null,
            "OomScoreAdj": 0,
            "PidMode": "",
            "Privileged": false,
            "PublishAllPorts": false,
            "ReadonlyRootfs": false,
            "SecurityOpt": null,
            "UTSMode": "",
            "UsernsMode": "",
            "ShmSize": 67108864,
            "Runtime": "runc",
            "Isolation": "",
            "CpuShares": 0,
            "Memory": 0,
            "NanoCpus": 0,
            "CgroupParent": "",
            "BlkioWeight": 0,
            "BlkioWeightDevice": [],
            "BlkioDeviceReadBps": [],
            "BlkioDeviceWriteBps": [],
            "BlkioDeviceReadIOps": [],
            "BlkioDeviceWriteIOps": [],
            "CpuPeriod": 0,
            "CpuQuota": 0,
            "CpuRealtimePeriod": 0,
            "CpuRealtimeRuntime": 0,
            "CpusetCpus": "",
            "CpusetMems": "",
            "Devices": [],
            "DeviceCgroupRules": null,
            "DeviceRequests": null,
            "MemoryReservation": 0,
            "MemorySwap": 0,
            "MemorySwappiness": null,
            "OomKillDisable": null,
            "PidsLimit": null,
            "Ulimits": null,
            "CpuCount": 0,
            "CpuPercent": 0,
            "IOMaximumIOps": 0,
            "IOMaximumBandwidth": 0,
            "MaskedPaths": [
                "/proc/acpi",
                "/proc/asound",
                "/proc/interrupts",
                "/proc/kcore",
                "/proc/keys",
                "/proc/latency_stats",
                "/proc/sched_debug",
                "/proc/scsi",
                "/proc/timer_list",
                "/proc/timer_stats",
                "/sys/devices/virtual/powercap",
                "/sys/firmware"
            ],
            "ReadonlyPaths": [
                "/proc/bus",
                "/proc/fs",
                "/proc/irq",
                "/proc/sys",
                "/proc/sysrq-trigger"
            ]
        },
        "Storage": {
            "RootFS": {
                "Snapshot": {
                    "Name": "overlayfs"
                }
            }
        },
        "Mounts": [],
        "Config": {
            "Hostname": "c10f7b0bcb3f",
            "Domainname": "",
            "User": "",
            "AttachStdin": false,
            "AttachStdout": false,
            "AttachStderr": false,
            "ExposedPorts": {
                "80/tcp": {}
            },
            "Tty": false,
            "OpenStdin": false,
            "StdinOnce": false,
            "Env": [
                "PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
                "NGINX_VERSION=1.31.8",
                "PKG_RELEASE=1",
                "DYNPKG_RELEASE=1",
                "NJS_VERSION=1.0.2",
                "NJS_RELEASE=1",
                "ACME_VERSION=0.4.1"
            ],
            "Cmd": [
                "nginx",
                "-g",
                "daemon off;"
            ],
            "Image": "nginx:alpine",
            "Volumes": null,
            "WorkingDir": "/",
            "Entrypoint": [
                "/docker-entrypoint.sh"
            ],
            "Labels": {
                "maintainer": "NGINX Docker Maintainers <docker-maint@nginx.com>"
            },
            "StopSignal": "SIGQUIT"
        },
        "NetworkSettings": {
            "SandboxID": "0a06e59fdb0968de376009e342f56b40cf6c062b27aea11514288bff474f8ce1",
            "SandboxKey": "/var/run/docker/netns/0a06e59fdb09",
            "Ports": {
                "80/tcp": [
                    {
                        "HostIp": "0.0.0.0",
                        "HostPort": "9090"
                    },
                    {
                        "HostIp": "::",
                        "HostPort": "9090"
                    }
                ]
            },
            "Networks": {
                "bridge": {
                    "IPAMConfig": null,
                    "Links": null,
                    "Aliases": null,
                    "DriverOpts": null,
                    "GwPriority": 0,
                    "NetworkID": "db50b74c71e903ab385c3e2b65f1a3ffbcb4484f75ba32ab7f1df8f470532b2e",
                    "EndpointID": "f44def9d69c08e551e87997364c54017d3692723b1d72339483b5959ef11ca03",
                    "Gateway": "172.17.0.1",
                    "IPAddress": "172.17.0.7",
                    "MacAddress": "fa:62:89:9f:52:08",
                    "IPPrefixLen": 16,
                    "IPv6Gateway": "",
                    "GlobalIPv6Address": "",
                    "GlobalIPv6PrefixLen": 0,
                    "DNSNames": null
                }
            }
        },
        "ImageManifestDescriptor": {
            "mediaType": "application/vnd.oci.image.manifest.v1+json",
            "digest": "sha256:5e3f1baf6e6505e8bc2b7ba50c790f94bb189b5e96c0ab2298fc745081c519a3",
            "size": 2497,
            "annotations": {
                "com.docker.official-images.bashbrew.arch": "arm64v8",
                "org.opencontainers.image.base.digest": "sha256:809d5e3288a0d7c1a1652eea79dcdce74e64db2979d83b53021e12525f49bd93",
                "org.opencontainers.image.base.name": "nginx:1.31.8-alpine-slim",
                "org.opencontainers.image.created": "2026-11-05T20:11:38Z",
                "org.opencontainers.image.revision": "6fabb4c960a02a1e576d2789974c45f4cd2aa854",
                "org.opencontainers.image.source": "https://github.com/nginx/docker-nginx.git#6fabb4c960a02a1e576d2789974c45f4cd2aa854:mainline/alpine",
                "org.opencontainers.image.url": "https://hub.docker.com/_/nginx",
                "org.opencontainers.image.version": "1.31.8-alpine"
            },
            "platform": {
                "architecture": "arm64",
                "os": "linux",
                "variant": "v8"
            }
        }
    }
]
krzysztof@25940 lab_1 % docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' inspect-test
172.17.0.7
krzysztof@25940 lab_1 % docker inspect -f '{{.State.Status}}' inspect-test
running
krzysztof@25940 lab_1 % docker inspect -f '{{json .NetworkSettings.Ports}}' inspect-test
{"80/tcp":[{"HostIp":"0.0.0.0","HostPort":"9090"},{"HostIp":"::","HostPort":"9090"}]}
krzysztof@25940 lab_1 % docker inspect -f '{{json .Config.Env}}' inspect-test
["PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin","NGINX_VERSION=1.31.8","PKG_RELEASE=1","DYNPKG_RELEASE=1","NJS_VERSION=1.0.2","NJS_RELEASE=1","ACME_VERSION=0.4.1"]
```

**Screenshot:**

![Adres IP kontenera z docker inspect](images/screenshot-11.png)

---

##### Ćwiczenie 5.2 - docker diff

**Opis:** Modyfikacja systemu plików kontenera i sprawdzenie zmian względem obrazu.

**Użyte polecenia:**

```bash
# Uruchom kontener i zmodyfikuj go
docker run -it --name diff-test ubuntu:22.04 bash

# Wewnątrz kontenera:
touch /nowy-plik.txt
echo "test" > /tmp/dane.txt
rm /etc/issue
exit

# Sprawdź zmiany
docker diff diff-test
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker run -it --name diff-test ubuntu:22.04 bash
root@cb39f5ef90aa:/# touch /nowy-plik.txt
root@cb39f5ef90aa:/# echo "test" > /tmp/dane.txt
root@cb39f5ef90aa:/# rm /etc/issue
root@cb39f5ef90aa:/# exit
exit
krzysztof@25940 lab_1 % docker diff diff-test
A /nowy-plik.txt
C /tmp
A /tmp/dane.txt
C /etc
D /etc/issue
C /root
A /root/.bash_history
```

**Pytanie:** Co oznaczają litery A, C, D w wyniku `docker diff`?

**Odpowiedź:** `A` (added) oznacza plik lub katalog dodany, `C` (changed) zmieniony, a `D` (deleted) usunięty względem obrazu. W wyniku: `A /nowy-plik.txt` i `A /tmp/dane.txt` to nowe pliki, `D /etc/issue` to usunięty plik, a `C /tmp` i `C /etc` to katalogi zmienione przez te operacje. Dodatkowo bash zapisał historię poleceń (`A /root/.bash_history`, `C /root`).

---

##### Ćwiczenie 5.3 - docker port

**Opis:** Uruchomienie kontenera z dwoma mapowaniami portów i ich odczyt.

**Użyte polecenia:**

```bash
docker run -d --name port-test -p 8081:80 -p 8443:443 nginx:alpine

# Sprawdź mapowanie portów
docker port port-test
docker port port-test 80
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker run -d --name port-test -p 8081:80 -p 8443:443 nginx:alpine
885ecf0f8ade3c1528153b1901f31cb49beab62ce2f079c27bfad327dd756ecf
krzysztof@25940 lab_1 % docker port port-test
80/tcp -> 0.0.0.0:8081
80/tcp -> [::]:8081
443/tcp -> 0.0.0.0:8443
443/tcp -> [::]:8443
krzysztof@25940 lab_1 % docker port port-test 80
0.0.0.0:8081
[::]:8081
```

---

##### Ćwiczenie 6.1 - Usuwanie kontenerów i obrazów

**Opis:** Zatrzymanie i usunięcie kontenerów, sprawdzenie zajętości dysku przed i po czyszczeniu.

**Użyte polecenia:**

```bash
# Zatrzymaj wszystkie kontenery
docker stop $(docker ps -q)

# Usuń wszystkie zatrzymane kontenery
docker container prune -f

# Sprawdź zajętość dysku
docker system df

# Usuń nieużywane obrazy
docker image prune -f

# Usuń WSZYSTKO nieużywane
docker system prune -f

# Sprawdź ponownie
docker system df
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker stop $(docker ps -q)
885ecf0f8ade
c10f7b0bcb3f
0308b4005fc0
58380ebf4aba
8b66c3e7603e
44229dd157bc
bb46fdcf2659
krzysztof@25940 lab_1 % docker container prune -f
Deleted Containers:
885ecf0f8ade3c1528153b1901f31cb49beab62ce2f079c27bfad327dd756ecf
cb39f5ef90aab83d57cd5eb7d4e37bd3b1d6be148937b39a898403bee7438e28
c10f7b0bcb3fac0d0db2782ccd74d760a33f633e27060d6c0e4f6f3a5eb13582
0308b4005fc011a4e554b02f310ee0292ababf5c284276c0ffefcc27e1dc43cf
58380ebf4abae46f05c9eb9e6695ebbf0bb28fe4785548f0dd9c12f92b367db4
8b66c3e7603ead9f50b82a6779ae29959ad894c59b5a23259816a90af4441393
44229dd157bce27b304d2d5be889a3ef5bfd9e67abc16aa90bd863094e421349
bb46fdcf2659ac144a89120516658a5ea88719b98c511ddbc07878eb2b9d17d8

Total reclaimed space: 81.6MB
krzysztof@25940 lab_1 % docker system df
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          4         0         1.328GB   1.328GB (99%)
Containers      0         0         0B        0B
Local Volumes   1         0         204.9MB   204.9MB (100%)
Build Cache     0         0         0B        0B
krzysztof@25940 lab_1 % docker image prune -f
Total reclaimed space: 0B
krzysztof@25940 lab_1 % docker system prune -f
Total reclaimed space: 0B
krzysztof@25940 lab_1 % docker system df
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          4         0         1.328GB   1.328GB (99%)
Containers      0         0         0B        0B
Local Volumes   1         0         204.9MB   204.9MB (100%)
Build Cache     0         0         0B        0B
```

**Screenshot:**

![docker system df przed i po czyszczeniu](images/screenshot-12.png)

---

#### Zadania do samodzielnego wykonania

##### Zadanie 1 - Serwer HTTP

**Opis:** Uruchomienie Apache (`httpd:alpine`) z portem 8888 hosta zmapowanym na port 80 kontenera. Strona „It works!” została sprawdzona przez curl i w przeglądarce.

**Użyte polecenia:**

```bash
docker run -d --name apache -p 8888:80 httpd:alpine
docker ps
curl http://localhost:8888
```

**Wynik działania:**

```
krzysztof@25940 lab_1 % docker run -d --name apache -p 8888:80 httpd:alpine
Unable to find image 'httpd:alpine' locally
alpine: Pulling from library/httpd
7d46b8fc5400: Pull complete
4f4fb700ef54: Pull complete
453dacf5a5cb: Pull complete
ba84677eef9b: Pull complete
a6b9ced579b9: Pull complete
4867980fdf5c: Pull complete
121ab3655ff6: Download complete
091d59dc4b03: Download complete
Digest: sha256:d72968666c0a6961b07036d85fc053bc3cf640583cb1ff8360e1617818f164dc
Status: Downloaded newer image for httpd:alpine
fcc72409c8ac1f81ed87fa1388c23403a569fe0b229b7ca4a10ee7e8528267fe
krzysztof@25940 lab_1 % docker ps
CONTAINER ID   IMAGE          COMMAND              CREATED        STATUS        PORTS                                     NAMES
fcc72409c8ac   httpd:alpine   "httpd-foreground"   1 second ago   Up 1 second   0.0.0.0:8888->80/tcp, [::]:8888->80/tcp   apache
krzysztof@25940 lab_1 % curl http://localhost:8888
<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01//EN" "http://www.w3.org/TR/html4/strict.dtd">
<html>
<head>
<title>It works! Apache httpd</title>
</head>
<body>
<p>It works!</p>
</body>
</html>
```

**Screenshot:**

![Apache httpd w przeglądarce (localhost:8888)](images/zadanie-1.png)

---

##### Zadanie 2 - Baza PostgreSQL

**Opis:** Uruchomienie PostgreSQL 16 z hasłem `student123` i bazą `uczelnia`, połączenie przez psql, utworzenie tabeli `studenci`, dodanie wiersza i odczyt.

**Użyte polecenia:**

```bash
docker run -d --name pg -e POSTGRES_PASSWORD=student123 -e POSTGRES_DB=uczelnia postgres:16-alpine
docker logs pg | tail -3
docker exec -it pg psql -U postgres -d uczelnia

-- w psql:
CREATE TABLE studenci (id SERIAL PRIMARY KEY, imie VARCHAR(50), indeks INT);
INSERT INTO studenci (imie, indeks) VALUES ('Krzysztof', 25940);
SELECT * FROM studenci;
\dt
\q
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker run -d --name pg -e POSTGRES_PASSWORD=student123 -e POSTGRES_DB=uczelnia postgres:16-alpine
Unable to find image 'postgres:16-alpine' locally
16-alpine: Pulling from library/postgres
82263ad88433: Pull complete
183351605181: Pull complete
9c37259cdb63: Pull complete
3cec7a2c578f: Pull complete
80649b351453: Pull complete
426c361672cc: Pull complete
564e21d853ad: Pull complete
f8fb8a00265d: Pull complete
87f4620f68e9: Pull complete
ef6a52aae75a: Pull complete
5cf33c31b69d: Download complete
484b4da841fb: Download complete
Digest: sha256:aa6cb33cf4c19c765cefcf48d96176258800870a9a1e930ad126200f9d825139
Status: Downloaded newer image for postgres:16-alpine
cf673b8b965c2574219eb1641f1a3a2df4202c8bc2f515e5e72ddae79c8b1428
krzysztof@25940 lab_1 % docker logs pg | tail -3
sh: locale: not found
2026-11-08 19:55:45.531 UTC [34] WARNING:  no usable system locales were found
initdb: warning: enabling "trust" authentication for local connections
initdb: hint: You can change this by editing pg_hba.conf or using the option -A, or --auth-local and --auth-host, the next time you run initdb.
2026-11-08 19:55:46.060 UTC [1] LOG:  starting PostgreSQL 16.15 on aarch64-unknown-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit
2026-11-08 19:55:46.060 UTC [1] LOG:  listening on IPv4 address "0.0.0.0", port 5432
2026-11-08 19:55:46.060 UTC [1] LOG:  listening on IPv6 address "::", port 5432
2026-11-08 19:55:46.063 UTC [1] LOG:  listening on Unix socket "/var/run/postgresql/.s.PGSQL.5432"
2026-11-08 19:55:46.065 UTC [56] LOG:  database system was shut down at 2026-11-08 19:55:45 UTC
2026-11-08 19:55:46.067 UTC [1] LOG:  database system is ready to accept connections

PostgreSQL init process complete; ready for start up.

krzysztof@25940 lab_1 % docker exec -it pg psql -U postgres -d uczelnia
psql (16.15)
Type "help" for help.

uczelnia=# CREATE TABLE studenci (id SERIAL PRIMARY KEY, imie VARCHAR(50), indeks INT);
CREATE TABLE
uczelnia=# INSERT INTO studenci (imie, indeks) VALUES ('Krzysztof', 25940);
INSERT 0 1
uczelnia=# SELECT * FROM studenci;
 id |   imie    | indeks
----+-----------+--------
  1 | Krzysztof |  25940
(1 row)

uczelnia=# \dt
          List of relations
 Schema |   Name   | Type  |  Owner
--------+----------+-------+----------
 public | studenci | table | postgres
(1 row)

uczelnia=# \q
```

**Screenshot:**

![Tabela studenci w bazie uczelnia](images/zadanie-2.png)

---

##### Zadanie 3 - Eksploracja kontenera

**Opis:** Interaktywny kontener `python:3.11-slim`: sprawdzenie wersji Pythona, instalacja `requests` przez pip i prosty skrypt, który wypisuje wersje i wykonuje zapytanie HTTP do example.com.

**Użyte polecenia:**

```bash
docker run -it --name python-test python:3.11-slim bash

# wewnątrz kontenera:
python --version
pip install requests
cat > skrypt.py << 'EOF'
import sys
import requests

print('Python', sys.version.split()[0])
print('requests', requests.__version__)
r = requests.get('https://example.com', timeout=10)
print('Status:', r.status_code)
print('Długość odpowiedzi:', len(r.text))
EOF
python skrypt.py
exit
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker run -it --name python-test python:3.11-slim bash
Unable to find image 'python:3.11-slim' locally
3.11-slim: Pulling from library/python
fcbeeb45cd1c: Pull complete
657dd0432839: Pull complete
acd43e9bebc3: Pull complete
e8ca77f52ccd: Pull complete
0dc1c450a339: Download complete
c564c1dcb578: Download complete
Digest: sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
Status: Downloaded newer image for python:3.11-slim
root@2551b65e04aa:/# python --version
Python 3.11.18
root@2551b65e04aa:/# pip install requests
Collecting requests
  Downloading requests-2.34.2-py3-none-any.whl.metadata (4.8 kB)
Collecting charset_normalizer<4,>=2 (from requests)
  Downloading charset_normalizer-3.5.2-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl.metadata (46 kB)
     ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 46.4/46.4 kB 1.0 MB/s eta 0:00:00
Collecting idna<4,>=2.5 (from requests)
  Downloading idna-3.20-py3-none-any.whl.metadata (7.2 kB)
Collecting urllib3<3,>=1.26 (from requests)
  Downloading urllib3-2.8.0-py3-none-any.whl.metadata (7.4 kB)
Collecting certifi>=2023.5.7 (from requests)
  Downloading certifi-2026.10.23-py3-none-any.whl.metadata (2.5 kB)
Downloading requests-2.34.2-py3-none-any.whl (73 kB)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 73.1/73.1 kB 5.6 MB/s eta 0:00:00
Downloading certifi-2026.10.23-py3-none-any.whl (135 kB)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 135.1/135.1 kB 8.1 MB/s eta 0:00:00
Downloading charset_normalizer-3.5.2-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl (259 kB)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 259.3/259.3 kB 27.0 MB/s eta 0:00:00
Downloading idna-3.20-py3-none-any.whl (69 kB)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 69.6/69.6 kB 12.4 MB/s eta 0:00:00
Downloading urllib3-2.8.0-py3-none-any.whl (135 kB)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 135.7/135.7 kB 22.5 MB/s eta 0:00:00
Installing collected packages: urllib3, idna, charset_normalizer, certifi, requests
Successfully installed certifi-2026.10.23 charset_normalizer-3.5.2 idna-3.20 requests-2.34.2 urllib3-2.8.0
WARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv

[notice] A new release of pip is available: 24.0 -> 26.3
[notice] To update, run: pip install --upgrade pip
root@2551b65e04aa:/# cat > skrypt.py << 'EOF'
> import sys
> import requests
>
> print('Python', sys.version.split()[0])
> print('requests', requests.__version__)
> r = requests.get('https://example.com', timeout=10)
> print('Status:', r.status_code)
> print('Długość odpowiedzi:', len(r.text))
> EOF
root@2551b65e04aa:/# python skrypt.py
Python 3.11.18
requests 2.34.2
Status: 200
Długość odpowiedzi: 577
root@2551b65e04aa:/# exit
exit
```

**Screenshot:**

![Python, requests i skrypt w kontenerze python:3.11-slim](images/zadanie-3.png)

---

##### Zadanie 4 - Porównanie obrazów

**Opis:** Pobranie trzech wariantów obrazu Python i porównanie rozmiarów oraz zawartości: systemu bazowego, wersji Pythona, liczby programów w /usr/bin i rozmiaru katalogu /usr.

**Użyte polecenia:**

```bash
docker pull python:3.11
docker pull python:3.11-slim
docker pull python:3.11-alpine
docker images python
docker run --rm python:3.11 sh -c 'grep PRETTY_NAME /etc/os-release; python --version; ls /usr/bin | wc -l; du -sh /usr 2>/dev/null'
docker run --rm python:3.11-slim sh -c 'grep PRETTY_NAME /etc/os-release; python --version; ls /usr/bin | wc -l; du -sh /usr 2>/dev/null'
docker run --rm python:3.11-alpine sh -c 'grep PRETTY_NAME /etc/os-release; python --version; ls /usr/bin | wc -l; du -sh /usr 2>/dev/null'
```

**Wynik działania:**

```text
krzysztof@25940 lab_1 % docker pull python:3.11
3.11: Pulling from library/python
23b69c48ce5c: Pull complete
3b0dbabaf609: Pull complete
ec7287c5b5ce: Pull complete
643984007396: Pull complete
3e65e2c52342: Pull complete
c03650137170: Pull complete
2541682c342d: Pull complete
e33fe461ea16: Download complete
fbf6e4e55711: Download complete
Digest: sha256:731670a425deabbc48d39f0ee3115cfa665b2a4002c19939ad3e88b2832b4549
Status: Downloaded newer image for python:3.11
docker.io/library/python:3.11
krzysztof@25940 lab_1 % docker pull python:3.11-slim
3.11-slim: Pulling from library/python
Digest: sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
Status: Image is up to date for python:3.11-slim
docker.io/library/python:3.11-slim
krzysztof@25940 lab_1 % docker pull python:3.11-alpine
3.11-alpine: Pulling from library/python
3b52fca883a2: Pull complete
04f886017a72: Pull complete
c5e19b133b4a: Pull complete
420896e57c6e: Download complete
b718e17e6fa4: Download complete
Digest: sha256:bb1d70c1df30d8ee1e05214dbe82d6cdfd29833c1f47ce917f20991aca93acaa
Status: Downloaded newer image for python:3.11-alpine
docker.io/library/python:3.11-alpine
krzysztof@25940 lab_1 % docker images python
                                                                                                                        i Info →   U  In Use
IMAGE                ID             DISK USAGE   CONTENT SIZE   EXTRA
python:3.11          731670a425de       1.62GB          417MB
python:3.11-alpine   bb1d70c1df30       89.5MB         21.6MB
python:3.11-slim     07d4824036af        215MB         48.1MB    U
krzysztof@25940 lab_1 % docker run --rm python:3.11 sh -c 'grep PRETTY_NAME /etc/os-release; python --version; ls /usr/bin | wc -l; du -sh /usr 2>/dev/null'
PRETTY_NAME="Debian GNU/Linux 13 (trixie)"
Python 3.11.18
655
1.1G	/usr
krzysztof@25940 lab_1 % docker run --rm python:3.11-slim sh -c 'grep PRETTY_NAME /etc/os-release; python --version; ls /usr/bin | wc -l; du -sh /usr 2>/dev/null'
PRETTY_NAME="Debian GNU/Linux 13 (trixie)"
Python 3.11.18
259
148M	/usr
krzysztof@25940 lab_1 % docker run --rm python:3.11-alpine sh -c 'grep PRETTY_NAME /etc/os-release; python --version; ls /usr/bin | wc -l; du -sh /usr 2>/dev/null'
PRETTY_NAME="Alpine Linux v3.24"
Python 3.11.18
144
61.3M	/usr
krzysztof@25940 lab_1 %
```

**Screenshot:**

![Rozmiary obrazów python](images/zadanie-4.png)

**Screenshot:**

![Zawartość obrazów python](images/zadanie-4-zawartosc.png)

| Obraz | Rozmiar (DISK USAGE) | System | Python | Programy w /usr/bin | /usr |
|---|---|---|---|---|---|
| python:3.11 | 1.62GB | Debian 13 (trixie) | 3.11.18 | 655 | 1.1G |
| python:3.11-slim | 215MB | Debian 13 (trixie) | 3.11.18 | 259 | 148M |
| python:3.11-alpine | 89.5MB | Alpine Linux v3.24 | 3.11.18 | 144 | 61.3M |

Wszystkie trzy obrazy mają tę samą wersję Pythona. Pełny obraz zawiera kompilatory i biblioteki deweloperskie (przydatne przy budowaniu pakietów z kodu źródłowego), slim to Debian bez tych dodatków, a alpine jest najmniejszy dzięki musl i BusyBox, ale część pakietów pip może wymagać na nim kompilacji.

---

#### 4. Pliki konfiguracyjne

W tym laboratorium nie tworzono plików Dockerfile ani docker-compose.yaml. Powstały dwa pliki tekstowe z ćwiczenia 4.3:

##### plik-z-hosta.txt

```
Witaj z hosta!
```

##### plik-z-kontenera.txt

```
Witaj z kontenera
```

---

#### 5. Napotkane problemy i ich rozwiązania

| Problem | Rozwiązanie |
|---------|-------------|
| Ćw. 3.6: `docker ps  # zobacz losową nazwę` zwróciło błąd `docker: 'docker ps' accepts no arguments`. W interaktywnym zsh komentarze są domyślnie wyłączone (brak opcji `interactivecomments`), więc `#` i dalsze słowa trafiły do docker jako argumenty. | Ćwiczenie powtórzono, wpisując `docker ps` bez komentarza. Wynik powtórzenia jest w sekcji 3.6. |
| Ćw. 4.3: `echo "Witaj z hosta!" > plik-z-hosta.txt` w zsh otworzyło prompt `dquote>`, bo `!` w cudzysłowie podwójnym jest interpretowany przez rozwijanie historii. | Przerwano Ctrl+C i użyto apostrofów: `echo 'Witaj z hosta!' > plik-z-hosta.txt`. Treść pliku jest taka sama. |
| Ćw. 6.1: `docker image prune -f` i `docker system prune -f` zwolniły 0B, a `docker system df` po czyszczeniu pokazał nadal 4 obrazy (1.328GB) i 1 wolumen (204.9MB). | To zachowanie zgodne z dokumentacją: bez `-a` usuwane są tylko obrazy dangling (bez tagu), a bez `--volumes` wolumeny nie są usuwane. Wolumen to anonimowy wolumen danych MySQL z ćw. 3.4. Zgodnie z instrukcją nie usuwano ich innymi poleceniami. |
| `docker exec ... mysql -pmojehaslo` wypisał ostrzeżenie o haśle w linii poleceń. | Ostrzeżenie informacyjne, polecenie z instrukcji zadziałało. W praktyce lepiej podawać hasło interaktywnie (`-p` bez wartości). |

---

#### 6. Wnioski

Laboratorium pokazało różnicę między obrazem a kontenerem: zmiany w kontenerze (curl w ćw. 3.1, pliki w ćw. 5.2) zostają w jego warstwie zapisywalnej i nie trafiają do obrazu. Kontener żyje tak długo, jak jego główny proces, co widać na `hello-world` (`Exited (0)`) oraz na kontenerze `sleep 3600`. Mapowanie portów (`-p`) pozwala korzystać z usług w kontenerach z hosta, a zmienne środowiskowe konfigurują obrazy takie jak MySQL i PostgreSQL bez zmiany obrazu. Rozmiar obrazu zależy głównie od systemu bazowego: wariant alpine jest kilkanaście razy mniejszy od pełnego obrazu Python. Polecenia `prune` bez dodatkowych opcji usuwają tylko nieużywane kontenery i obrazy bez tagów, więc do pełnego czyszczenia potrzebne są `-a` i `--volumes`. Praktyczną trudnością były różnice powłoki zsh (komentarze, znak `!`) w stosunku do przykładów pisanych pod bash.

---

#### 7. Bibliografia / źródła

- [Docker Documentation](https://docs.docker.com/)
- [docker system prune - Docker Docs](https://docs.docker.com/reference/cli/docker/system/prune/)
- [Docker Hub](https://hub.docker.com/)
