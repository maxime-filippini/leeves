import { User } from "better-auth/*";
import { MaybeUser } from "./lib/auth";

export const SignInOrProfileButton = ({
  maybeUser,
}: {
  maybeUser: MaybeUser;
}) => {
  return maybeUser ? <ProfileButton user={maybeUser} /> : <SignInButton />;
};

export const SignInButton = () => {
  return (
    <a class="btn btn-primary" href="/auth/google" hx-boost="false">
      Sign in
    </a>
  );
};

export const ProfileButton = ({ user }: { user: User }) => {
  return (
    <div class="flex gap-8 items-center">
      <p class="py-2 text-sm">Logged in as {user.email}</p>
      <a class="btn btn-primary" href="/app">
        Access the app
      </a>
      <a class="btn" href="/auth/sign-out" hx-boost="false">
        Sign out
      </a>
    </div>
  );
};

export const TopNav = ({ maybeUser }: { maybeUser: MaybeUser }) => {
  return (
    <div class="w-full flex bg-base-100 border-b py-4 px-8">
      <div class="mx-auto"></div>
      <SignInOrProfileButton maybeUser={maybeUser} />
    </div>
  );
};
