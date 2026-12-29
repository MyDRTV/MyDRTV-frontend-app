const configuredUrl = process.env.E2E_API_URL ?? "http://127.0.0.1:3001";
const backend = new URL(configuredUrl);
const localHosts = new Set(["127.0.0.1", "localhost", "[::1]"]);

if (
  backend.protocol !== "http:" ||
  !localHosts.has(backend.hostname) ||
  backend.username ||
  backend.password ||
  (backend.pathname !== "" && backend.pathname !== "/") ||
  backend.search ||
  backend.hash
) {
  throw new Error(
    "E2E_API_URL must be a local HTTP backend URL, for example http://127.0.0.1:3001",
  );
}

export const backendUrl = backend.origin;
