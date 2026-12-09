# Server

To start the server use this commands

```sh
cp .env.example .env
npm install
npm run db:up                 # PostgreSQL on localhost:2000
npm run db:migrate
npm run dev                   # http://localhost:3000/trpc
npm test                      # PGlite integration tests with fake Google
```

then to run client use the following

```sh
npm i
npm run dev
```
