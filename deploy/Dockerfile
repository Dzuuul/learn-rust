# Image runtime saja. Aplikasi di-build di mesin lokal (lihat scripts/deploy.sh)
# karena VPS terlalu kecil untuk meng-compile Next.js.
# Base glibc (bukan alpine) agar cocok dengan modul native hasil build di Linux glibc.
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NODE_OPTIONS=--max-old-space-size=256
COPY --chown=node:node standalone/ ./
COPY --chown=node:node static/ ./.next/static/
COPY --chown=node:node public/ ./public/
USER node
EXPOSE 3000
HEALTHCHECK --interval=60s --timeout=5s --start-period=20s \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server.js"]
