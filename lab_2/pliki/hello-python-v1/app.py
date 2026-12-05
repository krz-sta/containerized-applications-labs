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
