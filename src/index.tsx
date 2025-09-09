import { Elysia } from "elysia";
import html from "@elysiajs/html";
import staticPlugin from "@elysiajs/static";
import { openapi } from "@elysiajs/openapi";
import { cors } from "@elysiajs/cors";

import { auth } from "./lib/auth";
import { ProfileButton, SignInButton } from "./components";
import { IndexPage, PageOnlyForLoggedInUsers } from "./pages";

const betterAuth = new Elysia({ name: "better-auth" })
  .mount(auth.handler)
  .macro({
    authenticated: {
      async resolve({ status, request: { headers } }) {
        const session = await auth.api.getSession({
          headers,
        });
        if (!session) return status(401);
        return {
          user: session.user,
          session: session.session,
        };
      },
    },
    maybeAuthenticated: {
      async resolve({ request: { headers } }) {
        const session = await auth.api.getSession({
          headers,
        });
        return { maybeUser: session?.user };
      },
    },
  });

const auth_ = new Elysia({ name: "auth", prefix: "/auth" })
  .get("/google", async ({ request, redirect }) => {
    const response = await auth.api.signInSocial({
      body: { provider: "google", callbackURL: "/" },
      headers: request.headers,
    });
    if (response.url) {
      return redirect(response.url);
    } else {
      throw "something happened idk";
    }
  })
  .get("/sign-out", async ({ request, redirect }) => {
    const _result = await auth.api.signOut({ headers: request.headers });
    return redirect("/");
  })
  .get("/whoami", async ({ request }) => {
    const result = await auth.api.getSession({
      headers: request.headers,
    });

    if (!result) return <SignInButton />;
    return <ProfileButton user={result.user} />;
  });

const authenticatedRoutes = new Elysia().use(betterAuth).get(
  "/profile",
  ({ user }) => {
    return <PageOnlyForLoggedInUsers user={user} />;
  },
  {
    authenticated: true,
  }
);

const app = new Elysia()
  .use(html())
  .use(openapi())
  .use(staticPlugin())
  .use(
    cors({
      origin: /localhost:3000$/,
      credentials: true,
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    })
  )
  .use(betterAuth)
  .use(auth_)
  .use(authenticatedRoutes)
  .mount(auth.handler)
  .get(
    "/",
    ({ maybeUser }) => {
      return <IndexPage maybeUser={maybeUser} />;
    },
    {
      maybeAuthenticated: true,
    }
  )

  .listen(3000);

console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`
);
