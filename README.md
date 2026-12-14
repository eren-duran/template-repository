# NestJS service template

Starter for a new NestJS HTTP service. Create a repository from this template, then replace the sample module with your own feature.

## Create a repository from this template

On GitHub, open this repository and choose **Use this template** → **Create a new repository**.

After you clone the new repository:

1. Set `name` and `description` in `package.json`.
2. Copy `.env.example` to `.env`.
3. Install and run:

```bash
npm install
npm run start:dev
```

The API listens on `http://localhost:3000`. Copy `.env.example` and set the MongoDB values before starting. On boot, `ModuleManager` from `erdis-toolkit` connects with the same dev / Atlas rule as the other services, then runs migrations whose ids are not already in the `migrations` collection.

| Variable | Local example | Purpose |
| --- | --- | --- |
| `NODE_ENV` | `dev` | `dev`, `development`, and `test` use a direct MongoDB URI. Any other value uses `mongodb+srv` |
| `Mongo_Ip` | `127.0.0.1:27017` | Host, or the Atlas host outside dev |
| `Mongo_User` | `user` | Database user |
| `Mongo_Password` | `password` | Database password |
| `Mongo_Db` | `omni_service` | Database name |

Add the next file under `src/database/migrations` and export it from `migrations.ts`. Applied ids are stored in `migrations`, so a restart skips them.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api` | Hello check |
| GET | `/api/health` | Health check |
| GET | `/api/examples` | List sample items |
| POST | `/api/examples` | Create a sample item (`{ "name": "..." }`) |
| GET | `/api/examples/:id` | Read one sample item |

`src/example` is an in-memory feature you can copy when you add a real module. Generate one with:

```bash
npx nest g module <name>
npx nest g controller <name>
npx nest g service <name>
```

## Scripts

```bash
npm run start:dev    # watch mode
npm run build
npm run start:prod
npm test
npm run test:e2e
npm run lint
```

## Configuration

`src/config/env.validation.ts` checks environment variables at startup. Add new variables there and in `.env.example`.

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `NODE_ENV` | `development` | `development`, `test`, or `production` |

## Docker

```bash
docker build -t nestjs-service .
docker run --rm -p 3000:3000 nestjs-service
```
