import { Children } from "@kitajs/html";
import { MaybeUser } from "./lib/auth";
import { TopNav } from "./components";

type LayoutProps = {
  children: Children;
  maybeUser: MaybeUser;
};

export const Layout = ({ children, maybeUser }: LayoutProps) => {
  return (
    <html data-theme="lofi">
      <head>
        <link rel="stylesheet" href="/public/app.css" />
        <script src="https://unpkg.com/htmx.org@2.0.7/dist/htmx.min.js"></script>
      </head>
      <body class="font-mono" hx-boost="true">
        <TopNav maybeUser={maybeUser} />
        <div class="p-8">{children}</div>
      </body>
    </html>
  );
};
