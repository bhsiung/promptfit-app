import { trpc } from "@/lib/trpc";
import { httpBatchLink } from "@trpc/client";
import { hydrateRoot } from "react-dom/client";
import { Router } from "wouter";
import superjson from "superjson";
import App from "./App";
import "./index.css";

const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: "/api/trpc",
      transformer: superjson,
      fetch(input, init) {
        return globalThis.fetch(input, {
          ...(init ?? {}),
          credentials: "include",
        });
      },
    }),
  ],
});

hydrateRoot(
  document.getElementById("root")!,
  <Router>
    <App trpcClient={trpcClient} />
  </Router>
);
