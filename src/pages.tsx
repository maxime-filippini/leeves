import { User } from "better-auth/*";
import { MaybeUser } from "./lib/auth";
import { Layout } from "./layouts";

export const IndexPage = ({ maybeUser }: { maybeUser: MaybeUser }) => {
  return (
    <Layout maybeUser={maybeUser}>
      <p>Welcome!</p>
    </Layout>
  );
};

export const PageOnlyForLoggedInUsers = ({ user }: { user: User }) => {
  return (
    <Layout maybeUser={user}>
      <p>Hello {user.name}!</p>;
    </Layout>
  );
};
