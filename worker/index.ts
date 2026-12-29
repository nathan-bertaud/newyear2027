// @ts-ignore généré par `opennextjs-cloudflare build`
import nextHandler from "../.open-next/worker.js";
import { connectToCeremony, type Env } from "./ceremony";

export { Ceremony } from "./ceremony";

export default {
  fetch(request, env, ctx) {
    if (new URL(request.url).pathname === "/ws") return connectToCeremony(request, env);
    return nextHandler.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
