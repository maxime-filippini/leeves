Some notes so I remember how to set up an Elysia + HTMX project.

## App set up

`bun create elysia <app name>`
`git init`
`git commit -m batman --allow-empty`

## Add tailwind

`bun install tailwindcss @tailwindcss/cli`
`mkdir public`
`echo '@import "tailwindcss"' >> public/input.css`
`jq '.scripts.tailwind = "bunx @tailwindcss/cli -i ./public/input.css -o ./public/app.css --watch"' package.json > tmp.$$.json && mv tmp.$$.json package.json`

## Add JSX support

`bun add @elysiajs/html @kitajs/html @kitajs/ts-html-plugin`
`mv src/index.ts src/index.tsx`
`jq '.scripts.dev = "bun run --watch src/index.tsx"' package.json > tmp.$$.json && mv tmp.$$.json package.json`

Add/switch the following flags in `tsconfig.json`:

```
"jsx": "react-jsx",
"jsxImportSource": "@kitajs/html",
"plugins": [{ "name": "@kitajs/ts-html-plugin" }],
```

## First test page

Update `index.tsx` to be:

```tsx
import html from "@elysiajs/html";
import { Elysia } from "elysia";

let IndexPage = () => {
  return <p>Hello World!</p>;
};

const app = new Elysia()
  .use(html())
  .get("/", () => IndexPage())
  .listen(3000);

console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`
);
```

## Setting up the database and Drizzle

`bun add drizzle-orm pg dotenv`
`bun add -D drizzle-kit tsx @types/pg`

Add these commands in your `package.json``

```json
{
    // ...
    "scripts": {
        // ...
        "db:start": "docker-compose -f docker-compose.dev.yaml up -d --build",
        "db:push": "drizzle-kit push",
        "db:generate": "bun --env-file=.env drizzle-kit generate",
        "db:migrate": "drizzle-kit migrate",
        "db:studio": "drizzle-kit studio --port 9998"
    }
}
```


Add the following to `.env`:

- `DATABASE_URL` (the connection string to your database)

Add the following `docker-compose-dev.yaml` at the root of your directory of your project. Replace `<PORT>` with the port you want to use on your machine, and `<db_name>` by the name you want to give your database.

(it is fine for the credentials to be hardcoded here and committed to source control, this is only for our local database)

```docker-compose
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=<db_name>
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=passord
    ports:
      - "<PORT>:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d <db_name>"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

Start by building the image for your database service in detached mode.

`bun run db:start`

Open Docker Desktop and check that the container is running and there is a log saying:

```
LOG:  database system is ready to accept connections
```

Now we can test that drizzle can connect to the database. Add the following at `scripts/test_db.ts`:

```ts
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
const db = drizzle(pool);

async function testConnection() {
  try {
    const result = await db.execute(`SELECT 1+1 AS result`);
    console.log("Connection successful:", result.rows);
  } catch (err) {
    console.error("Connection failed:", err);
  } finally {
    await pool.end();
  }
}

await testConnection();
```

Execute it with `bun ./scripts/test_db.ts`. You should see:

```
Connection successful: [
  {
    result: 2,
  }
]
```

Then, follow the drizzle setup guide [here](https://orm.drizzle.team/docs/get-started/postgresql-new).


## Setting up auth

`bun add better-auth`

Add the `BETTER_AUTH_SECRET` into `.env` (see [https://www.better-auth.com/docs/installation](https://www.better-auth.com/docs/installation))

`echo "BETTER_AUTH_URL=http://localhost:3000" >> .env`

Generate the auth schema. This will create a file `auth-schema.ts` that you can drop in `db`

`bunx @better-auth/cli generate`

Then, export the contents of the auth schema in `schema.ts`.

```ts
export * from "./auth-schema";
```

Generate the migration

`bun run db:generate`

Apply the migration

`bun run db:migrate`

### Setting up Google OAuth

