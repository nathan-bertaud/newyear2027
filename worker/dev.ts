import { connectToCeremony, type Env } from "./ceremony";

export { Ceremony } from "./ceremony";

export default {
  fetch: (request, env) => connectToCeremony(request, env),
} satisfies ExportedHandler<Env>;
