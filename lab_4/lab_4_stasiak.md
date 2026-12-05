### Sprawozdanie z laboratorium nr 4

**Przedmiot:** Aplikacje w środowisku kontenerowym  
**Temat:** Sieci Docker  
**Data wykonania:** 08.11.2026  
**Autor:** Krzysztof Stasiak  
**Numer indeksu:** 25940  
**Grupa:** 235IC_AI

---

#### 1. Cel laboratorium

Celem laboratorium było praktyczne poznanie sieci Docker: domyślna sieć bridge, sieci użytkownika (user-defined bridge), DNS między kontenerami, izolacja sieciowa, mapowanie portów, komunikacja wielowarstwowa, tryby `host` i `none` oraz podstawowa diagnostyka. Ćwiczenia wykonano na macOS (Apple Silicon) z Dockerem w maszynie wirtualnej Colima.

---

#### 2. Wstęp teoretyczny

Kontenery na domyślnej sieci `bridge` mogą komunikować się po adresach IP, ale nie mają automatycznego DNS po nazwach kontenerów. Sieci utworzone przez użytkownika (`docker network create`) mają wbudowany DNS: kontenery rozwiązują się po nazwie i aliasie. Izolacja polega na tym, że kontenery w różnych sieciach nie widzą się nawzajem, dopóki nie zostaną podłączone do wspólnej sieci (`docker network connect`). Mapowanie `-p` publikuje port kontenera na hoście; `--network host` udostępnia stos sieciowy hosta (w Colima: hosta VM Linuksa, nie macOS). `--network none` zostawia tylko loopback.

---

#### 3. Przebieg ćwiczeń

##### Ćwiczenie 1.1 - Eksploracja domyślnej sieci

**Opis:** Lista sieci, inspect `bridge`, dwa kontenery alpine. Ping po IP działa, ping po nazwie `kontener-b` kończy się `bad address` (brak DNS w domyślnej bridge).

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab04 && cd ~/docker-lab04
docker network ls
docker network inspect bridge
docker run -d --name kontener-a alpine sleep 3600
docker run -d --name kontener-b alpine sleep 3600
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' kontener-a
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' kontener-b
docker exec kontener-a ping -c 3 $(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' kontener-b)
docker exec kontener-a ping -c 3 kontener-b
```

**Wynik działania:**

```text
krzysztof@25940 ~ % mkdir -p ~/docker-lab04 && cd ~/docker-lab04
krzysztof@25940 docker-lab04 % docker network ls
NETWORK ID     NAME      DRIVER    SCOPE
db50b74c71e9   bridge    bridge    local
6a20ebbdf42d   host      host      local
3c85e26a4030   none      null      local
krzysztof@25940 docker-lab04 % docker network inspect bridge
[
    {
        "Name": "bridge",
        "Id": "db50b74c71e903ab385c3e2b65f1a3ffbcb4484f75ba32ab7f1df8f470532b2e",
        "Created": "2026-11-08T19:20:28.762182709+01:00",
        "Scope": "local",
        "Driver": "bridge",
        "EnableIPv4": true,
        "EnableIPv6": false,
        "IPAM": {
            "Driver": "default",
            "Options": null,
            "Config": [
                {
                    "Subnet": "172.17.0.0/16",
                    "Gateway": "172.17.0.1"
                }
            ]
        },
        "Internal": false,
        "Attachable": false,
        "Ingress": false,
        "ConfigFrom": {
            "Network": ""
        },
        "ConfigOnly": false,
        "Options": {
            "com.docker.network.bridge.default_bridge": "true",
            "com.docker.network.bridge.enable_icc": "true",
            "com.docker.network.bridge.enable_ip_masquerade": "true",
            "com.docker.network.bridge.host_binding_ipv4": "0.0.0.0",
            "com.docker.network.bridge.name": "docker0",
            "com.docker.network.driver.mtu": "1500"
        },
        "Labels": {},
        "Containers": {},
        "Status": {
            "IPAM": {
                "Subnets": {
                    "172.17.0.0/16": {
                        "IPsInUse": 3,
                        "DynamicIPsAvailable": 65533
                    }
                }
            }
        }
    }
]
krzysztof@25940 docker-lab04 % docker run -d --name kontener-a alpine sleep 3600
Unable to find image 'alpine:latest' locally
latest: Pulling from library/alpine
a1c67c46f05a: Download complete
417332e4182f: Download complete
Digest: sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf
Status: Downloaded newer image for alpine:latest
10e8f0af13c30af2e20c76537360214c7f8e1c8553b0cfb025e3d8d951a79220
krzysztof@25940 docker-lab04 % docker run -d --name kontener-b alpine sleep 3600
2b2e6f8ed4f53087a4265004510027c0b84ebc631c6f0ab7af15b32f23a3e126
krzysztof@25940 docker-lab04 % docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' kontener-a
172.17.0.2
krzysztof@25940 docker-lab04 % docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' kontener-b
172.17.0.3
krzysztof@25940 docker-lab04 % docker exec kontener-a ping -c 3 $(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' kontener-b)
PING 172.17.0.3 (172.17.0.3): 56 data bytes
64 bytes from 172.17.0.3: seq=0 ttl=64 time=0.079 ms
64 bytes from 172.17.0.3: seq=1 ttl=64 time=0.108 ms
64 bytes from 172.17.0.3: seq=2 ttl=64 time=0.154 ms

--- 172.17.0.3 ping statistics ---
3 packets transmitted, 3 packets received, 0% packet loss
round-trip min/avg/max = 0.079/0.113/0.154 ms
krzysztof@25940 docker-lab04 % docker exec kontener-a ping -c 3 kontener-b
ping: bad address 'kontener-b'
```

**Screenshot:**

![Ping po IP działa, po nazwie nie](images/screenshot-01.png)

---

##### Ćwiczenie 1.2 - Interfejsy sieciowe w kontenerze

**Opis:** `ip addr`, `ip route` i `/etc/resolv.conf` w `kontener-a`, potem usunięcie obu kontenerów.

**Użyte polecenia:**

```bash
docker exec kontener-a ip addr
docker exec kontener-a ip route
docker exec kontener-a cat /etc/resolv.conf
docker stop kontener-a kontener-b && docker rm kontener-a kontener-b
```

**Wynik działania:**

```
krzysztof@25940 docker-lab04 % docker exec kontener-a ip addr
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
    inet6 ::1/128 scope host
       valid_lft forever preferred_lft forever
2: eth0@if312: <BROADCAST,MULTICAST,UP,LOWER_UP,M-DOWN> mtu 1500 qdisc noqueue state UP
    link/ether 0e:39:46:d2:fc:9f brd ff:ff:ff:ff:ff:ff
    inet 172.17.0.2/16 brd 172.17.255.255 scope global eth0
       valid_lft forever preferred_lft forever
krzysztof@25940 docker-lab04 % docker exec kontener-a ip route
default via 172.17.0.1 dev eth0
172.17.0.0/16 dev eth0 scope link  src 172.17.0.2
krzysztof@25940 docker-lab04 % docker exec kontener-a cat /etc/resolv.conf
# Generated by Docker Engine.
# This file can be edited; Docker Engine will not make further changes once it
# has been modified.

nameserver 192.168.5.1

# Based on host file: '/etc/resolv.conf' (legacy)
# Overrides: []
krzysztof@25940 docker-lab04 % docker stop kontener-a kontener-b && docker rm kontener-a kontener-b
kontener-a
kontener-b
kontener-a
kontener-b
```

---

##### Ćwiczenie 2.1 - Tworzenie sieci i DNS

**Opis:** Sieć `moja-siec`, kontenery `web` i `app`. Ping i `nslookup` po nazwie `web` działają.

**Użyte polecenia:**

```bash
docker network create moja-siec
docker run -d --name web --network moja-siec nginx:alpine
docker run -d --name app --network moja-siec alpine sleep 3600
docker exec app ping -c 3 web
docker exec app nslookup web
```

**Wynik działania:**

```
krzysztof@25940 docker-lab04 % docker network create moja-siec
97dac6026a7faafc3f56e77223904f0e621e5b62a893654beccbbb2e81c4b11b
krzysztof@25940 docker-lab04 % docker run -d --name web --network moja-siec nginx:alpine
6ca5d6e726e157bdca96b1fe0baf8a282835c0636c3b2ec0ecf952516bbe9538
krzysztof@25940 docker-lab04 % docker run -d --name app --network moja-siec alpine sleep 3600
e32bf97cafb430d76d91786ffc2647d149a97d3ae350eca8a225a58ad1f0aacd
krzysztof@25940 docker-lab04 % docker exec app ping -c 3 web
PING web (172.18.0.2): 56 data bytes
64 bytes from 172.18.0.2: seq=0 ttl=64 time=0.074 ms
64 bytes from 172.18.0.2: seq=1 ttl=64 time=0.113 ms
64 bytes from 172.18.0.2: seq=2 ttl=64 time=0.129 ms

--- web ping statistics ---
3 packets transmitted, 3 packets received, 0% packet loss
round-trip min/avg/max = 0.074/0.105/0.129 ms
krzysztof@25940 docker-lab04 % docker exec app nslookup web
Server:		127.0.0.11
Address:	127.0.0.11:53

Non-authoritative answer:
Name:	web
Address: 172.18.0.2

Non-authoritative answer:
```

**Screenshot:**

![DNS działa w user-defined network](images/screenshot-02.png)

---

##### Ćwiczenie 2.2 - Izolacja sieci

**Opis:** Sieć `inna-siec` i kontener `isolated`. Ping do `web` kończy się `bad address` (izolacja).

**Użyte polecenia:**

```bash
docker network create inna-siec
docker run -d --name isolated --network inna-siec alpine sleep 3600
docker exec isolated ping -c 2 web
```

**Wynik działania:**

```
krzysztof@25940 docker-lab04 % docker network create inna-siec
7020f9ef0d92e6b7eaa205727475f28adb3a7a5ca0cd96d302ba17f6e249d101
krzysztof@25940 docker-lab04 % docker run -d --name isolated --network inna-siec alpine sleep 3600
6df23484d3567821230c971e61dfbe4513506e0b59072740696f625d48c223ec
krzysztof@25940 docker-lab04 % docker exec isolated ping -c 2 web
ping: bad address 'web'
```

**Screenshot:**

![Izolacja - kontener z innej sieci nie widzi web](images/screenshot-03.png)

---

##### Ćwiczenie 2.3 - Podłączanie do wielu sieci

**Opis:** `docker network connect inna-siec app` - `app` pinga `web` i `isolated`. Potem disconnect.

**Użyte polecenia:**

```bash
docker network connect inna-siec app
docker exec app ping -c 2 web
docker exec app ping -c 2 isolated
docker network disconnect inna-siec app
```

**Wynik działania:**

```
krzysztof@25940 docker-lab04 % docker network connect inna-siec app
krzysztof@25940 docker-lab04 % docker exec app ping -c 2 web
PING web (172.18.0.2): 56 data bytes
64 bytes from 172.18.0.2: seq=0 ttl=64 time=0.083 ms
64 bytes from 172.18.0.2: seq=1 ttl=64 time=0.180 ms

--- web ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.083/0.131/0.180 ms
krzysztof@25940 docker-lab04 % docker exec app ping -c 2 isolated
PING isolated (172.19.0.2): 56 data bytes
64 bytes from 172.19.0.2: seq=0 ttl=64 time=0.038 ms
64 bytes from 172.19.0.2: seq=1 ttl=64 time=0.144 ms

--- isolated ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.038/0.091/0.144 ms
krzysztof@25940 docker-lab04 % docker network disconnect inna-siec app
```

---

##### Ćwiczenie 2.4 - Sieć z niestandardową konfiguracją

**Opis:** Sieć `custom-net` z subnetem `172.30.0.0/16` i stałym IP `172.30.0.10`. Na końcu sekcji wykonano sprzątanie z instrukcji: `docker stop $(docker ps -q) && docker rm $(docker ps -aq)` oraz `docker network rm` trzech sieci.

**Użyte polecenia:**

```bash
docker network create \
  --driver bridge \
  --subnet 172.30.0.0/16 \
  --gateway 172.30.0.1 \
  custom-net
docker run -d --name custom-c1 --network custom-net --ip 172.30.0.10 alpine sleep 3600
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' custom-c1
docker stop $(docker ps -q) && docker rm $(docker ps -aq)
docker network rm moja-siec inna-siec custom-net
```

**Wynik działania:**

```
krzysztof@25940 docker-lab04 % docker network create \
>   --driver bridge \
>   --subnet 172.30.0.0/16 \
>   --gateway 172.30.0.1 \
>   custom-net
ea149eb57d831868b590b2e7cc38be6fe393e6c7d44fc0293382c83681f49194
krzysztof@25940 docker-lab04 % docker run -d --name custom-c1 --network custom-net --ip 172.30.0.10 alpine sleep 3600
5edde452a26ea7478995e71babd04cc2511d7ff0658661e89f0f97ad5bd39926
krzysztof@25940 docker-lab04 % docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' custom-c1
172.30.0.10
krzysztof@25940 docker-lab04 % docker stop $(docker ps -q) && docker rm $(docker ps -aq)
5edde452a26e
6df23484d356
e32bf97cafb4
6ca5d6e726e1
5edde452a26e
6df23484d356
e32bf97cafb4
6ca5d6e726e1
krzysztof@25940 docker-lab04 % docker network rm moja-siec inna-siec custom-net
moja-siec
inna-siec
custom-net
```

---

##### Ćwiczenie 3.1 - Różne tryby mapowania

**Opis:** Kontenery nginx: stały port 8080, losowy port, tylko 127.0.0.1:8081, dwa porty 8082/8443. `curl` na 8080 i 8081 zwraca stronę welcome nginx.

**Użyte polecenia:**

```bash
docker run -d --name web1 -p 8080:80 nginx:alpine
docker run -d --name web2 -p 80 nginx:alpine
docker port web2
docker run -d --name web3 -p 127.0.0.1:8081:80 nginx:alpine
docker run -d --name web4 -p 8082:80 -p 8443:443 nginx:alpine
docker ps --format "table {{.Names}}\t{{.Ports}}"
curl http://localhost:8080
curl http://localhost:8081
docker stop web1 web2 web3 web4 && docker rm web1 web2 web3 web4
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab04 % docker run -d --name web1 -p 8080:80 nginx:alpine
53e039e303c038600fbc037e62ac21e88be34b3cb61667976c92e287faa8daaf
krzysztof@25940 docker-lab04 % docker run -d --name web2 -p 80 nginx:alpine
dfe46e21d91cdfb385f9807df7a07745aaa20d1de6d7a1c44e56b99dfbd87cba
krzysztof@25940 docker-lab04 % docker port web2
80/tcp -> 0.0.0.0:32768
80/tcp -> [::]:32768
krzysztof@25940 docker-lab04 % docker run -d --name web3 -p 127.0.0.1:8081:80 nginx:alpine
868771c6ee48fd17087f4954c02fb1aac72ee19564cde6eb7790dc07e39418e1
krzysztof@25940 docker-lab04 % docker run -d --name web4 -p 8082:80 -p 8443:443 nginx:alpine
5e6f4c19f31d3451da192e89f2398548b0d009ce4de494a546ae96dcb5c315b6
krzysztof@25940 docker-lab04 % docker ps --format "table {{.Names}}\t{{.Ports}}"
NAMES     PORTS
web4      0.0.0.0:8082->80/tcp, [::]:8082->80/tcp, 0.0.0.0:8443->443/tcp, [::]:8443->443/tcp
web3      127.0.0.1:8081->80/tcp
web2      0.0.0.0:32768->80/tcp, [::]:32768->80/tcp
web1      0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
krzysztof@25940 docker-lab04 % curl http://localhost:8080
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
krzysztof@25940 docker-lab04 % curl http://localhost:8081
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
krzysztof@25940 docker-lab04 % docker stop web1 web2 web3 web4 && docker rm web1 web2 web3 web4
web1
web2
web3
web4
web1
web2
web3
web4
```

**Screenshot:**

![Kontenery z różnymi mapowaniami portów](images/screenshot-04.png)

---

##### Ćwiczenie 4.1 - Aplikacja webowa + baza danych

**Opis:** Sieć `app-net`, PostgreSQL (`db`) i Adminer na `8080`. `curl` zwrócił HTTP 200. Połączenie w Safari: System PostgreSQL, Server `db`, Username `postgres`, Password `secret`, Database `myapp` - po zalogowaniu widoczny schemat `public`.

**Użyte polecenia:**

```bash
docker network create app-net
docker run -d --name db \
  --network app-net \
  -e POSTGRES_PASSWORD=secret \
  -e POSTGRES_DB=myapp \
  postgres:16-alpine
sleep 5
docker run -d --name adminer \
  --network app-net \
  -p 8080:8080 \
  adminer
sleep 3
curl -s -o /dev/null -w "%{http_code}" http://localhost:8080
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab04 % docker network create app-net
e6659fbb608b5ba4d7f13804fa26c0635f65844e9afaf414dc804972afca0719
krzysztof@25940 docker-lab04 % docker run -d --name db \
>   --network app-net \
>   -e POSTGRES_PASSWORD=secret \
>   -e POSTGRES_DB=myapp \
>   postgres:16-alpine
21e9dfe70a6438bc2dd90c9a733983fb5fc95d4a3eb5784e8cabd880e04c8ef2
krzysztof@25940 docker-lab04 % sleep 5
krzysztof@25940 docker-lab04 % docker run -d --name adminer \
>   --network app-net \
>   -p 8080:8080 \
>   adminer
Unable to find image 'adminer:latest' locally
latest: Pulling from library/adminer
549750bc1550: Pull complete
930468dc0c51: Pull complete
ae20463005ed: Pull complete
594740f7af46: Pull complete
3a824f8b964a: Pull complete
f9367cf32b32: Pull complete
eb2791dcd0fd: Pull complete
45fda7339ffc: Pull complete
4f4fb700ef54: Pull complete
3735556b0ee7: Pull complete
80593b61be37: Pull complete
9178e0fb3363: Pull complete
3e805855ca53: Pull complete
2c0a164903ef: Pull complete
aa941f79e0b9: Pull complete
6e01b6e4dc3b: Pull complete
edae5c777eaf: Download complete
Digest: sha256:3a07decd833c2375ea749aa8018250c1db4859a78bd55354f797bfb591733233
Status: Downloaded newer image for adminer:latest
fb80a29d2b0ceb254c10e5c73cb22bdcf27eea2cc6e43d7739f56ffcfe3fa3df
krzysztof@25940 docker-lab04 % sleep 3
krzysztof@25940 docker-lab04 % curl -s -o /dev/null -w "%{http_code}" http://localhost:8080
200%
```

**Screenshot:**

![Adminer połączony z bazą PostgreSQL](images/screenshot-05.png)

---

##### Ćwiczenie 4.2 - Frontend + Backend + Baza (izolacja)

**Opis:** Sieci `frontend-net` i `backend-net`. `app` widzi `db2`, `cache` i `nginx`; `nginx` nie rozwiązuje `db2` (`bad address`).

**Użyte polecenia:**

```bash
docker network create frontend-net
docker network create backend-net
docker run -d --name db2 \
  --network backend-net \
  -e POSTGRES_PASSWORD=secret \
  postgres:16-alpine
docker run -d --name cache \
  --network backend-net \
  redis:7-alpine
sleep 3
docker run -d --name app \
  --network backend-net \
  alpine sleep 3600
docker network connect frontend-net app
docker run -d --name nginx \
  --network frontend-net \
  -p 80:80 \
  nginx:alpine
docker exec app ping -c 2 db2
docker exec app ping -c 2 cache
docker exec app ping -c 2 nginx
docker exec nginx ping -c 2 db2
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab04 % docker network create frontend-net
b3ac3f264e2b7cbd733494f428887087bca2da10497c1cf73662706aeb024df6
krzysztof@25940 docker-lab04 % docker network create backend-net
f4cb51b65e61c4d5195752bfefb7b01904e82b35f94931e3e06da4110b1e2265
krzysztof@25940 docker-lab04 % docker run -d --name db2 \
>   --network backend-net \
>   -e POSTGRES_PASSWORD=secret \
>   postgres:16-alpine
c77050f9d817b5ea0f042d2c030d7a02a5494a6667845c64ae184bf9c6a88a66
krzysztof@25940 docker-lab04 % docker run -d --name cache \
>   --network backend-net \
>   redis:7-alpine
aa91923e703c6215ce4d59cce8a1fa5c1b55598cbd19ee8993b9d99abb02c8fa
krzysztof@25940 docker-lab04 % sleep 3
krzysztof@25940 docker-lab04 % docker run -d --name app \
>   --network backend-net \
>   alpine sleep 3600
0140efd14a0bfc831044a7f5ffafe25c6a41a2dc2bd3e2d94f1ca32acba6004c
krzysztof@25940 docker-lab04 % docker network connect frontend-net app
krzysztof@25940 docker-lab04 % docker run -d --name nginx \
>   --network frontend-net \
>   -p 80:80 \
>   nginx:alpine
f38db798291c99a8902e53f0c69905fa1439a153c3eac6f442669dd54cdc765c
krzysztof@25940 docker-lab04 % docker exec app ping -c 2 db2
PING db2 (172.20.0.2): 56 data bytes
64 bytes from 172.20.0.2: seq=0 ttl=64 time=0.112 ms
64 bytes from 172.20.0.2: seq=1 ttl=64 time=0.116 ms

--- db2 ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.112/0.114/0.116 ms
krzysztof@25940 docker-lab04 % docker exec app ping -c 2 cache
PING cache (172.20.0.3): 56 data bytes
64 bytes from 172.20.0.3: seq=0 ttl=64 time=0.171 ms
64 bytes from 172.20.0.3: seq=1 ttl=64 time=0.221 ms

--- cache ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.171/0.196/0.221 ms
krzysztof@25940 docker-lab04 % docker exec app ping -c 2 nginx
PING nginx (172.19.0.3): 56 data bytes
64 bytes from 172.19.0.3: seq=0 ttl=64 time=0.054 ms
64 bytes from 172.19.0.3: seq=1 ttl=64 time=0.124 ms

--- nginx ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.054/0.089/0.124 ms
krzysztof@25940 docker-lab04 % docker exec nginx ping -c 2 db2
ping: bad address 'db2'
```

**Screenshot:**

![Nginx nie może pingować bazy danych (izolacja)](images/screenshot-06.png)

---

##### Ćwiczenie 4.3 - Aliasy sieciowe

**Opis:** Kontener `postgres-main` z aliasami `database` i `db`. Ping działa dla aliasów i nazwy kontenera.

**Użyte polecenia:**

```bash
docker network create alias-net
docker run -d --name postgres-main \
  --network alias-net \
  --network-alias database \
  --network-alias db \
  -e POSTGRES_PASSWORD=secret \
  postgres:16-alpine
docker run --rm --network alias-net alpine ping -c 2 database
docker run --rm --network alias-net alpine ping -c 2 db
docker run --rm --network alias-net alpine ping -c 2 postgres-main
```

**Wynik działania:**

```
krzysztof@25940 docker-lab04 % docker network create alias-net
4a6b28fb024dc4e37b22cf29fe2ad40aa7f817b4f1c9c9e5cb2d7d3ed66ba5d4
krzysztof@25940 docker-lab04 % docker run -d --name postgres-main \
>   --network alias-net \
>   --network-alias database \
>   --network-alias db \
>   -e POSTGRES_PASSWORD=secret \
>   postgres:16-alpine
574b62f2b928930818707c347dea7ad5d270ef3bf0139f76f98fe7e1155d40aa
krzysztof@25940 docker-lab04 % docker run --rm --network alias-net alpine ping -c 2 database
PING database (172.21.0.2): 56 data bytes
64 bytes from 172.21.0.2: seq=0 ttl=64 time=0.037 ms
64 bytes from 172.21.0.2: seq=1 ttl=64 time=0.145 ms

--- database ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.037/0.091/0.145 ms
krzysztof@25940 docker-lab04 % docker run --rm --network alias-net alpine ping -c 2 db
PING db (172.21.0.2): 56 data bytes
64 bytes from 172.21.0.2: seq=0 ttl=64 time=0.038 ms
64 bytes from 172.21.0.2: seq=1 ttl=64 time=0.150 ms

--- db ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.038/0.094/0.150 ms
krzysztof@25940 docker-lab04 % docker run --rm --network alias-net alpine ping -c 2 postgres-main
PING postgres-main (172.21.0.2): 56 data bytes
64 bytes from 172.21.0.2: seq=0 ttl=64 time=0.053 ms
64 bytes from 172.21.0.2: seq=1 ttl=64 time=0.121 ms

--- postgres-main ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.053/0.087/0.121 ms
```

---

##### Ćwiczenie 5.1 - Sieć host

**Opis:** Uruchomiono `host-nginx` z `--network host` i wykonano `curl http://localhost:80` zgodnie z instrukcją. Dodatkowo porównano odpowiedź z Maca i z wnętrza VM (`colima ssh`). W tym momencie nadal działał kontener `nginx` z ćw. 4.2 z `-p 80:80`, więc `curl` z Maca nie rozróżnia trybu host od mapowania portu - szczegóły w sekcji problemów.

**Użyte polecenia:**

```bash
docker run -d --name host-nginx --network host nginx:alpine
curl http://localhost:80
docker stop host-nginx && docker rm host-nginx
colima ssh -- curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:80 || true
docker run -d --name host-nginx --network host nginx:alpine
curl -s -o /dev/null -w "host_mac:%{http_code}\n" http://127.0.0.1:80 || echo host_mac:fail
colima ssh -- curl -s -o /dev/null -w "host_vm:%{http_code}\n" http://127.0.0.1:80
docker stop host-nginx && docker rm host-nginx
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab04 % docker run -d --name host-nginx --network host nginx:alpine
b6449d90f2912b13606e57cc7ed6475ee4b6474247fbc727d6e3da7a2d5a6ffa
krzysztof@25940 docker-lab04 % curl http://localhost:80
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
krzysztof@25940 docker-lab04 % docker stop host-nginx && docker rm host-nginx
host-nginx
host-nginx
krzysztof@25940 docker-lab04 % colima ssh -- curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:80 || true
200%                                                                                                                                        krzysztof@25940 docker-lab04 % docker run -d --name host-nginx --network host nginx:alpine
ee31b243683930d5fbbefaa97bb2767883b5ec866f05009ca4453fea53ccd1f4
krzysztof@25940 docker-lab04 % curl -s -o /dev/null -w "host_mac:%{http_code}\n" http://127.0.0.1:80 || echo host_mac:fail
host_mac:200
krzysztof@25940 docker-lab04 % colima ssh -- curl -s -o /dev/null -w "host_vm:%{http_code}\n" http://127.0.0.1:80
host_vm:200
krzysztof@25940 docker-lab04 % docker stop host-nginx && docker rm host-nginx
host-nginx
host-nginx
```

---

##### Ćwiczenie 5.2 - Sieć none

**Opis:** Kontener z `--network none` ma tylko interfejs `lo`. Ping do 8.8.8.8: `Network unreachable`.

**Użyte polecenia:**

```bash
docker run --rm --network none alpine ip addr
docker run --rm --network none alpine ping -c 1 8.8.8.8
```

**Wynik działania:**

```
krzysztof@25940 docker-lab04 % docker run --rm --network none alpine ip addr
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
    inet6 ::1/128 scope host
       valid_lft forever preferred_lft forever
krzysztof@25940 docker-lab04 % docker run --rm --network none alpine ping -c 1 8.8.8.8
ping: sendto: Network unreachable
PING 8.8.8.8 (8.8.8.8): 56 data bytes
```

**Screenshot:**

![Kontener z siecią none - brak interfejsów zewnętrznych](images/screenshot-07.png)

---

##### Ćwiczenie 6.1 - Narzędzia diagnostyczne

**Opis:** Sieć `diag-net`, inspect, `nslookup diag`, `ss -tlnp` w kontenerze nginx, `wget` do `http://diag:80`.

**Użyte polecenia:**

```bash
docker network create diag-net
docker run -d --name diag --network diag-net nginx:alpine
docker network inspect diag-net
docker run --rm --network diag-net alpine nslookup diag
docker exec diag netstat -tlnp 2>/dev/null || docker exec diag ss -tlnp
docker run --rm --network diag-net alpine wget -qO- http://diag:80
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab04 % docker network create diag-net
1c69aadd40d8aefb0c6e74fd680c56370d080ca7c85ce773b7900f84f37aa9c1
krzysztof@25940 docker-lab04 % docker run -d --name diag --network diag-net nginx:alpine
d2b0b6d2df6e6b40fd45b4105118d92bf2422372e39740304fc90f9d0eb3c270
krzysztof@25940 docker-lab04 % docker network inspect diag-net
[
    {
        "Name": "diag-net",
        "Id": "1c69aadd40d8aefb0c6e74fd680c56370d080ca7c85ce773b7900f84f37aa9c1",
        "Created": "2026-11-09T09:56:47.815921063+01:00",
        "Scope": "local",
        "Driver": "bridge",
        "EnableIPv4": true,
        "EnableIPv6": false,
        "IPAM": {
            "Driver": "default",
            "Options": {},
            "Config": [
                {
                    "Subnet": "172.22.0.0/16",
                    "Gateway": "172.22.0.1"
                }
            ]
        },
        "Internal": false,
        "Attachable": false,
        "Ingress": false,
        "ConfigFrom": {
            "Network": ""
        },
        "ConfigOnly": false,
        "Options": {},
        "Labels": {},
        "Containers": {
            "d2b0b6d2df6e6b40fd45b4105118d92bf2422372e39740304fc90f9d0eb3c270": {
                "Name": "diag",
                "EndpointID": "4fbb944dea494a16a104a17a2157248a1041425904c2ddc200192b9388af3590",
                "MacAddress": "0a:ae:1f:88:3d:2d",
                "IPv4Address": "172.22.0.2/16",
                "IPv6Address": ""
            }
        },
        "Status": {
            "IPAM": {
                "Subnets": {
                    "172.22.0.0/16": {
                        "IPsInUse": 4,
                        "DynamicIPsAvailable": 65532
                    }
                }
            }
        }
    }
]
krzysztof@25940 docker-lab04 % docker run --rm --network diag-net alpine nslookup diag
Server:		127.0.0.11
Address:	127.0.0.11:53

Non-authoritative answer:

Non-authoritative answer:
Name:	diag
Address: 172.22.0.2

krzysztof@25940 docker-lab04 % docker exec diag netstat -tlnp 2>/dev/null || docker exec diag ss -tlnp
Active Internet connections (only servers)
Proto Recv-Q Send-Q Local Address           Foreign Address         State       PID/Program name
tcp        0      0 127.0.0.11:40495        0.0.0.0:*               LISTEN      -
tcp        0      0 0.0.0.0:80              0.0.0.0:*               LISTEN      1/nginx: master pro
tcp        0      0 :::80                   :::*                    LISTEN      1/nginx: master pro
krzysztof@25940 docker-lab04 % docker run --rm --network diag-net alpine wget -qO- http://diag:80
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

#### Zadania do samodzielnego wykonania

##### Zadanie 1 - Sieć wewnętrzna (`--internal`)

**Opis:** Sieć `internal-net` z `--internal`. Kontenery `int-a` i `int-b` odpowiadają sobie nawzajem na ping; ping do 8.8.8.8: `Network unreachable`.

**Użyte polecenia:**

```bash
docker network create --internal internal-net
docker run -d --name int-a --network internal-net alpine sleep 3600
docker run -d --name int-b --network internal-net alpine sleep 3600
docker exec int-a ping -c 2 int-b
docker exec int-a ping -c 2 8.8.8.8
```

**Wynik działania:**

```
krzysztof@25940 docker-lab04 % docker network create --internal internal-net
14b8509bb3e547067cecfb218f783f0553cc17f03bf7fc3c0ac35b70e856a35a
krzysztof@25940 docker-lab04 % docker run -d --name int-a --network internal-net alpine sleep 3600
7aad98ba883a7f5548f96e68fba409f5cc5753769380058d488e030250f30265
krzysztof@25940 docker-lab04 % docker run -d --name int-b --network internal-net alpine sleep 3600
c078cb05836fb21646579bf61a4ca4b2cf69f05d92c2a3c3744fffb9af4e3c17
krzysztof@25940 docker-lab04 % docker exec int-a ping -c 2 int-b
PING int-b (172.23.0.3): 56 data bytes
64 bytes from 172.23.0.3: seq=0 ttl=64 time=0.053 ms
64 bytes from 172.23.0.3: seq=1 ttl=64 time=0.151 ms

--- int-b ping statistics ---
2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max = 0.053/0.102/0.151 ms
krzysztof@25940 docker-lab04 % docker exec int-a ping -c 2 8.8.8.8
PING 8.8.8.8 (8.8.8.8): 56 data bytes
ping: sendto: Network unreachable
```

**Screenshot:**

![Sieć internal - komunikacja lokalna OK, brak internetu](images/zadanie-1.png)

---

##### Zadanie 2 - Architektura trójwarstwowa

**Opis:** Sieci `z2-front` / `z2-back`. PostgreSQL tylko w back, aplikacja Python w obu sieciach, Nginx (port hosta 8083) tylko we front z proxy do `z2-app:8000`. `curl localhost:8083` zwraca `OK from backend app`. Obraz `python:3.11-slim` nie zawiera `ping`, więc DNS sprawdzono przez `socket.gethostbyname`. Izolacja: `z2-nginx` nie rozwiązuje `z2-db`.

**Użyte polecenia:**

```bash
mkdir -p ~/docker-lab04/z2-app
cat > ~/docker-lab04/z2-app/app.py << 'EOF'
from http.server import BaseHTTPRequestHandler, HTTPServer
class H(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(b"OK from backend app\n")
    def log_message(self, *args):
        pass
HTTPServer(("0.0.0.0", 8000), H).serve_forever()
EOF
cat > ~/docker-lab04/z2-app/Dockerfile << 'EOF'
FROM python:3.11-slim
WORKDIR /app
COPY app.py .
CMD ["python", "app.py"]
EOF
cat > ~/docker-lab04/z2-nginx.conf << 'EOF'
server {
  listen 80;
  location / {
    proxy_pass http://z2-app:8000;
  }
}
EOF
docker network create z2-front
docker network create z2-back
docker run -d --name z2-db --network z2-back -e POSTGRES_PASSWORD=secret postgres:16-alpine
docker build -t z2-app:v1 ~/docker-lab04/z2-app
docker run -d --name z2-app --network z2-back z2-app:v1
docker network connect z2-front z2-app
docker run -d --name z2-nginx --network z2-front -p 8083:80 -v ~/docker-lab04/z2-nginx.conf:/etc/nginx/conf.d/default.conf:ro nginx:alpine
sleep 2
curl -s http://localhost:8083/
docker exec z2-app ping -c 2 z2-db
docker exec z2-app ping -c 2 z2-nginx
docker exec z2-nginx ping -c 2 z2-db
docker exec z2-app python -c "import socket; print('z2-db', socket.gethostbyname('z2-db')); print('z2-nginx', socket.gethostbyname('z2-nginx'))"
docker exec z2-nginx wget -qO- --timeout=2 http://z2-db:5432/ || true
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab04 % mkdir -p ~/docker-lab04/z2-app
krzysztof@25940 docker-lab04 % cat > ~/docker-lab04/z2-app/app.py << 'EOF'
heredoc> from http.server import BaseHTTPRequestHandler, HTTPServer
heredoc> class H(BaseHTTPRequestHandler):
heredoc>     def do_GET(self):
heredoc>         self.send_response(200)
heredoc>         self.send_header("Content-Type", "text/plain; charset=utf-8")
heredoc>         self.end_headers()
heredoc>         self.wfile.write(b"OK from backend app\n")
heredoc>     def log_message(self, *args):
heredoc>         pass
heredoc> HTTPServer(("0.0.0.0", 8000), H).serve_forever()
heredoc> EOF
krzysztof@25940 docker-lab04 % cat > ~/docker-lab04/z2-app/Dockerfile << 'EOF'
heredoc> FROM python:3.11-slim
heredoc> WORKDIR /app
heredoc> COPY app.py .
heredoc> CMD ["python", "app.py"]
heredoc> EOF
krzysztof@25940 docker-lab04 % cat > ~/docker-lab04/z2-nginx.conf << 'EOF'
heredoc> server {
heredoc>   listen 80;
heredoc>   location / {
heredoc>     proxy_pass http://z2-app:8000;
heredoc>   }
heredoc> }
heredoc> EOF
krzysztof@25940 docker-lab04 % docker network create z2-front
d03494271848ee8e5a3ff9491c243bfb967f128bd62607c935b178b8e13ca29f
krzysztof@25940 docker-lab04 % docker network create z2-back
0312524c4621f2557a7fe4818e0b4cfb7f5f7c7c1e011f95ff7f6646f640ee9f
krzysztof@25940 docker-lab04 % docker run -d --name z2-db --network z2-back -e POSTGRES_PASSWORD=secret postgres:16-alpine
c22bead321a8e91461c58a0032b9de5fde58391b518ab0c318ed6c47ecb62342
krzysztof@25940 docker-lab04 % docker build -t z2-app:v1 ~/docker-lab04/z2-app
[+] Building 0.2s (8/8) FINISHED                                                                                              docker:colima
 => [internal] load build definition from Dockerfile                                                                                   0.0s
 => => transferring dockerfile: 111B                                                                                                   0.0s
 => [internal] load metadata for docker.io/library/python:3.11-slim                                                                    0.0s
 => [internal] load .dockerignore                                                                                                      0.0s
 => => transferring context: 2B                                                                                                        0.0s
 => [1/3] FROM docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => => resolve docker.io/library/python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535              0.0s
 => [internal] load build context                                                                                                      0.0s
 => => transferring context: 425B                                                                                                      0.0s
 => CACHED [2/3] WORKDIR /app                                                                                                          0.0s
 => [3/3] COPY app.py .                                                                                                                0.0s
 => exporting to image                                                                                                                 0.1s
 => => exporting layers                                                                                                                0.0s
 => => exporting manifest sha256:7eae584b4c79ac46ad5f43f1c6617194b9ecb867f7abba0394782ece2c5188b9                                      0.0s
 => => exporting config sha256:33aeb0d198f3d954724963a598b6d81a9ee7ffa90b2fd8fd9bb2fc051daddb56                                        0.0s
 => => exporting attestation manifest sha256:58ed89059d1fc196e8c784d4a13273ff84edc899256269a18ee53281c023bbe2                          0.0s
 => => exporting manifest list sha256:daeb38fb10045c7dd522ed124088894335f56caad03567eb93a7770ed0d19ee4                                 0.0s
 => => naming to docker.io/library/z2-app:v1                                                                                           0.0s
 => => unpacking to docker.io/library/z2-app:v1                                                                                        0.0s
krzysztof@25940 docker-lab04 % docker run -d --name z2-app --network z2-back z2-app:v1
59cd84a924319f82c269f9ad030c32d764125b269cf6deef963197f46086a65c
krzysztof@25940 docker-lab04 % docker network connect z2-front z2-app
krzysztof@25940 docker-lab04 % docker run -d --name z2-nginx --network z2-front -p 8083:80 -v ~/docker-lab04/z2-nginx.conf:/etc/nginx/conf.d/default.conf:ro nginx:alpine
799a9e1face328c3a405af17fe5e6ff1b723db8ca10a147332d52b79848825e2
krzysztof@25940 docker-lab04 % sleep 2
krzysztof@25940 docker-lab04 % curl -s http://localhost:8083/
OK from backend app
krzysztof@25940 docker-lab04 % docker exec z2-app ping -c 2 z2-db
OCI runtime exec failed: exec failed: unable to start container process: exec: "ping": executable file not found in $PATH
krzysztof@25940 docker-lab04 % docker exec z2-app ping -c 2 z2-nginx
OCI runtime exec failed: exec failed: unable to start container process: exec: "ping": executable file not found in $PATH
krzysztof@25940 docker-lab04 % docker exec z2-nginx ping -c 2 z2-db
ping: bad address 'z2-db'
krzysztof@25940 docker-lab04 % docker exec z2-app python -c "import socket; print('z2-db', socket.gethostbyname('z2-db')); print('z2-nginx', socket.gethostbyname('z2-nginx'))"
z2-db 172.25.0.2
z2-nginx 172.24.0.3
krzysztof@25940 docker-lab04 % docker exec z2-nginx wget -qO- --timeout=2 http://z2-db:5432/ || true
wget: bad address 'z2-db:5432'
```

**Screenshot:**

![Architektura 3-warstwowa i izolacja](images/zadanie-2.png)

![Weryfikacja DNS w z2-app (python) i izolacja nginx→db](images/zadanie-2b.png)

---

##### Zadanie 3 - Round-robin DNS

**Opis:** Trzy kontenery z aliasem `api` w sieci `rr-net`. `nslookup api` zwraca trzy adresy; kolejne zapytania zmieniają kolejność rekordów A.

**Użyte polecenia:**

```bash
docker network create rr-net
docker run -d --name rr1 --network rr-net --network-alias api alpine sleep 3600
docker run -d --name rr2 --network rr-net --network-alias api alpine sleep 3600
docker run -d --name rr3 --network rr-net --network-alias api alpine sleep 3600
docker run --rm --network rr-net alpine nslookup api
docker run --rm --network rr-net alpine sh -c "for i in 1 2 3 4 5 6; do nslookup api | grep Address; echo ---; done"
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab04 % docker network create rr-net
b1bb03a3c1c41b5b8b8b6f0cf3cde02c530424a507134ce3d042e2fab16a211b
krzysztof@25940 docker-lab04 % docker run -d --name rr1 --network rr-net --network-alias api alpine sleep 3600
d5afa4f6f312859316ffd3a33a821f77b2b5d9ce526b36e658103e8434fb41b3
krzysztof@25940 docker-lab04 % docker run -d --name rr2 --network rr-net --network-alias api alpine sleep 3600
0c3d2687085585319c6e3ed8cc06eddfa1839ca97385f367788ea9a7d72e6db9
krzysztof@25940 docker-lab04 % docker run -d --name rr3 --network rr-net --network-alias api alpine sleep 3600
3db112119c8583f2c785d433eccf96562f01c09ec47adcc86e1baa23da1d94a9
krzysztof@25940 docker-lab04 % docker run --rm --network rr-net alpine nslookup api
Server:		127.0.0.11
Address:	127.0.0.11:53

Non-authoritative answer:
Name:	api
Address: 172.26.0.4
Name:	api
Address: 172.26.0.2
Name:	api
Address: 172.26.0.3

Non-authoritative answer:

krzysztof@25940 docker-lab04 % docker run --rm --network rr-net alpine sh -c "for i in 1 2 3 4 5 6; do nslookup api | grep Address; echo ---; done"
Address:	127.0.0.11:53
Address: 172.26.0.3
Address: 172.26.0.4
Address: 172.26.0.2
---
Address:	127.0.0.11:53
Address: 172.26.0.4
Address: 172.26.0.3
Address: 172.26.0.2
---
Address:	127.0.0.11:53
Address: 172.26.0.3
Address: 172.26.0.2
Address: 172.26.0.4
---
Address:	127.0.0.11:53
Address: 172.26.0.4
Address: 172.26.0.3
Address: 172.26.0.2
---
Address:	127.0.0.11:53
Address: 172.26.0.4
Address: 172.26.0.3
Address: 172.26.0.2
---
Address:	127.0.0.11:53
Address: 172.26.0.3
Address: 172.26.0.4
Address: 172.26.0.2
---
```

**Screenshot:**

![Round-robin DNS dla aliasu api](images/zadanie-3.png)

---

##### Ćwiczenie 7 - Sprzątanie

**Opis:** Polecenia sprzątające z instrukcji (po zadaniach samodzielnych): stop wszystkich uruchomionych kontenerów, usunięcie wszystkich kontenerów, `docker network prune -f`, `docker system df`. `network prune` usunął sieci użytkownika lab 4. Obrazy oraz nazwane wolumeny (w tym z lab 3) pozostały - instrukcja ich nie usuwa.

**Użyte polecenia:**

```bash
docker ps -a --format "table {{.Names}}\t{{.Status}}"
docker network ls
docker volume ls
docker stop $(docker ps -q) 2>/dev/null
docker rm $(docker ps -aq) 2>/dev/null
docker network prune -f
docker system df
```

**Wynik działania:**

```text
krzysztof@25940 docker-lab04 % docker ps -a --format "table {{.Names}}\t{{.Status}}"
NAMES           STATUS
rr3             Up 15 seconds
rr2             Up 16 seconds
rr1             Up 18 seconds
z2-nginx        Up 57 seconds
z2-app          Up About a minute
z2-db           Up About a minute
int-b           Up About a minute
int-a           Up About a minute
diag            Up About a minute
postgres-main   Up 2 minutes
nginx           Up 2 minutes
app             Up 2 minutes
cache           Up 2 minutes
db2             Up 2 minutes
adminer         Up 5 minutes
db              Up 5 minutes
krzysztof@25940 docker-lab04 % docker network ls
NETWORK ID     NAME           DRIVER    SCOPE
4a6b28fb024d   alias-net      bridge    local
e6659fbb608b   app-net        bridge    local
f4cb51b65e61   backend-net    bridge    local
db50b74c71e9   bridge         bridge    local
1c69aadd40d8   diag-net       bridge    local
b3ac3f264e2b   frontend-net   bridge    local
6a20ebbdf42d   host           host      local
14b8509bb3e5   internal-net   bridge    local
3c85e26a4030   none           null      local
b1bb03a3c1c4   rr-net         bridge    local
0312524c4621   z2-back        bridge    local
d03494271848   z2-front       bridge    local
krzysztof@25940 docker-lab04 % docker volume ls
DRIVER    VOLUME NAME
local     8f89610565467faa4fade94f1a129298ab8cf0ed4d7f1c54edaf2160884cb7f5
local     16f5867eb713166d8b411f2569ab949b179c1efcdf6ebfb37662c7d25209ba80
local     7589d5fcfaf5c7332c594feb099e96f43971685d15953c34b67ef5e675c3bbef
local     3509638bb9367a2e0b855b7c5d0ddae8738652a2e37e77c2893bb64870d3aff8
local     d2dd294304067776ef67a38f1dfeba30477c2a9ec2717cb46104783791c0cbf1
local     moje-dane
local     mongodata
local     mysqldata
local     pgdata
local     pgdata-check
local     pgdata-restored
local     redisdata
local     shared-logs
krzysztof@25940 docker-lab04 % docker stop $(docker ps -q) 2>/dev/null
3db112119c85
0c3d26870855
d5afa4f6f312
799a9e1face3
59cd84a92431
c22bead321a8
c078cb05836f
7aad98ba883a
d2b0b6d2df6e
574b62f2b928
f38db798291c
0140efd14a0b
aa91923e703c
c77050f9d817
fb80a29d2b0c
21e9dfe70a64
krzysztof@25940 docker-lab04 % docker rm $(docker ps -aq) 2>/dev/null
3db112119c85
0c3d26870855
d5afa4f6f312
799a9e1face3
59cd84a92431
c22bead321a8
c078cb05836f
7aad98ba883a
d2b0b6d2df6e
574b62f2b928
f38db798291c
0140efd14a0b
aa91923e703c
c77050f9d817
fb80a29d2b0c
21e9dfe70a64
krzysztof@25940 docker-lab04 % docker network prune -f
Deleted Networks:
app-net
frontend-net
backend-net
alias-net
internal-net
diag-net
z2-front
z2-back
rr-net

krzysztof@25940 docker-lab04 % docker system df
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          37        0         7.44GB    6.363GB (85%)
Containers      0         0         0B        0B
Local Volumes   13        0         809.4MB   809.4MB (100%)
Build Cache     123       0         1.906GB   122.5MB
krzysztof@25940 docker-lab04 %
```

**Screenshot:**

![Wynik czyszczenia sieci](images/screenshot-08.png)

---

#### 4. Pliki konfiguracyjne

Pliki znajdują się również w katalogu `pliki/`.

##### Zadanie 2 - z2-app/app.py

```python
from http.server import BaseHTTPRequestHandler, HTTPServer
class H(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(b"OK from backend app\n")
    def log_message(self, *args):
        pass
HTTPServer(("0.0.0.0", 8000), H).serve_forever()
```

##### Zadanie 2 - z2-app/Dockerfile

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY app.py .
CMD ["python", "app.py"]
```

##### Zadanie 2 - z2-nginx.conf

```nginx
server {
  listen 80;
  location / {
    proxy_pass http://z2-app:8000;
  }
}
```

---

#### 5. Napotkane problemy i ich rozwiązania

| Problem | Rozwiązanie |
|---------|-------------|
| Komentarze w liniach poleceń z instrukcji byłyby argumentami w interaktywnym zsh. | Polecenia wpisano bez komentarzy. |
| Ćw. 5.1: `--network host` w Colima dotyczy sieci VM Linuksa. Jednocześnie kontener `nginx` z ćw. 4.2 publikował `-p 80:80`, więc `curl localhost:80` z Maca nie rozróżnia trybu host od mapowania portu. | Wykonano polecenia z instrukcji bez zmian; dodatkowo `colima ssh -- curl` podczas działania `host-nginx` też zwrócił 200. Ten test nie rozróżnia obu trybów, więc wniosek dla sieci `host` jest ograniczony. |
| Zadanie 2: `python:3.11-slim` nie zawiera polecenia `ping`. | Weryfikacja DNS przez `python -c "socket.gethostbyname(...)"`; izolację nginx→db pokazano przez `ping: bad address`. |

---

#### 6. Wnioski

Domyślna sieć bridge łączy kontenery po IP, ale bez DNS po nazwach. User-defined bridge daje DNS i kontrolowaną izolację: kontenery z różnych sieci nie widzą się, dopóki nie zostaną podłączone do wspólnej. Segmentacja frontend/backend ogranicza dostęp do bazy (nginx nie rozwiązuje `db2` / `z2-db`). Aliasy i kilka kontenerów pod tym samym aliasem (`api`) pokazują round-robin DNS. Mapowanie portów (`-p`, localhost-only, losowy port) działa przewidywalnie. Tryb `none` odcina sieć poza loopbackiem; tryb `host` w Colima trzeba interpretować względem VM, nie macOS. Najciekawsze praktycznie: świadome dzielenie sieci zamiast publikowania wszystkich portów na hosta.

---

#### 7. Bibliografia / źródła

- [Docker Documentation](https://docs.docker.com/)
- [Networking overview](https://docs.docker.com/engine/network/)
- [Bridge networks](https://docs.docker.com/engine/network/drivers/bridge/)
