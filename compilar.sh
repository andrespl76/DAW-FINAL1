#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
(cd frontend && npm ci --no-fund --no-audit && npm test && npm run build)
if command -v mvn >/dev/null; then
  mvn clean package
else
  sh ./mvnw clean package
fi
printf '%s\n' 'Listo. Ejecuta java -jar target/campus.jar o añade --spring.profiles.active=demo.'
