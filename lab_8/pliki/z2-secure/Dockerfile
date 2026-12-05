FROM python:3.11-alpine AS builder
WORKDIR /build
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM python:3.11-alpine
RUN addgroup -S app && adduser -S -G app app \
 && apk add --no-cache wget
WORKDIR /app
COPY --from=builder /install /usr/local
COPY --chown=app:app app.py .
USER app
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:5000/ || exit 1
CMD ["python", "app.py"]
