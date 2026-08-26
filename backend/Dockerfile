FROM oven/bun:1-alpine

WORKDIR /myapp

COPY package.json bun.lock ./

RUN bun install --frozen-lockfile

COPY . .

RUN bun run prisma:generate

EXPOSE 3000

CMD ["sh", "-c", "bunx --bun prisma migrate deploy && bun start"]

