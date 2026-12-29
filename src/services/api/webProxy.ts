import type { LoginResponse } from "@/features/auth/types/authTypes";

const API_PATH = "/api/mydrtv/";
const SESSION_COOKIE = "mydrtv_session";
const SESSION_DURATION = 24 * 60 * 60;

const backendRoutes = {
  GET: /^(?:movies(?:\/[^/]+|\/(?:search-by-title|filter-by-genre)\/[^/]+)?|users\/[^/]+|watchlist|ratings\/[^/]+\/(?:ratings|my-rating))$/,
  POST: /^(?:auth\/(?:login|signup)|watchlist|ratings\/[^/]+\/ratings)$/,
  PATCH: /^(?:users\/[^/]+(?:\/password)?|ratings\/[^/]+)$/,
  DELETE: /^(?:users|watchlist|ratings)\/[^/]+$/,
};

function getBackendUrl(path: string, search: string) {
  const configuredUrl = process.env.MYDRTV_API_URL;
  if (!configuredUrl) return null;

  try {
    const url = new URL(configuredUrl);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;

    url.pathname = `${url.pathname.replace(/\/$/, "")}/${path}`;
    url.search = search;
    return url;
  } catch {
    return null;
  }
}

function readSession(request: Request) {
  const cookie = request.headers.get("cookie")
    ?.split(/;\s*/)
    .find((entry) => entry.startsWith(`${SESSION_COOKIE}=`));
  if (!cookie) return null;

  try {
    const { access_token, user_pk } = JSON.parse(
      decodeURIComponent(cookie.slice(SESSION_COOKIE.length + 1)),
    ) as Partial<LoginResponse>;
    if (typeof access_token === "string" && /^[\w.-]+$/.test(access_token)
      && typeof user_pk === "string" && user_pk) {
      return { access_token, user_pk };
    }
  } catch {
    return null;
  }
  return null;
}

function sessionCookie(url: URL, value = "", maxAge = 0) {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; Path=${API_PATH}; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`;
}

function json(body: unknown, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProtocol = request.headers.get("x-forwarded-proto");
  if (forwardedHost) {
    url.host = forwardedHost;
    if (forwardedProtocol === "http" || forwardedProtocol === "https") {
      url.protocol = `${forwardedProtocol}:`;
    }
  }
  const path = url.pathname.slice(API_PATH.length);
  const method = request.method as keyof typeof backendRoutes;
  const appOrigin = url.origin;
  const fetchSite = request.headers.get("sec-fetch-site");
  const isSameOrigin = request.headers.get("origin") === appOrigin
    && (!fetchSite || fetchSite === "same-origin");

  if (method !== "GET" && !isSameOrigin) {
    return json({ message: "Invalid request origin" }, 403);
  }

  if (method === "POST" && path === "auth/logout") {
    return new Response(null, {
      status: 204,
      headers: { "Set-Cookie": sessionCookie(url), "Cache-Control": "no-store" },
    });
  }

  const session = readSession(request);
  if (method === "GET" && path === "auth/session") {
    return session
      ? json({ user_pk: session.user_pk }, 200)
      : json({ message: "Unauthorized" }, 401);
  }

  if (!backendRoutes[method].test(path)) {
    return json({ message: "Not found" }, 404);
  }

  const isPublic = method === "POST" && (path === "auth/login" || path === "auth/signup");
  if (!isPublic && !session) return json({ message: "Unauthorized" }, 401);

  const backendUrl = getBackendUrl(path, url.search);
  if (!backendUrl) return json({ message: "The backend URL is missing or invalid" }, 503);

  const headers = new Headers({ Accept: "application/json" });
  const clientIp = request.headers.get("x-real-ip");
  if (clientIp) headers.set("X-Forwarded-For", clientIp);
  if (!isPublic && session) headers.set("Authorization", `Bearer ${session.access_token}`);
  const hasBody = method === "POST" || method === "PATCH";
  if (hasBody) {
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
      return json({ message: "Expected application/json" }, 415);
    }
    headers.set("Content-Type", "application/json");
  }

  try {
    const upstream = await fetch(backendUrl, {
      method,
      headers,
      body: hasBody ? await request.text() : undefined,
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });

    if (upstream.status >= 300 && upstream.status < 400) {
      return json({ message: "Unexpected redirect from the backend" }, 502);
    }

    if (path === "auth/login" && upstream.ok) {
      const { access_token, user_pk } = (await upstream.json()) as Partial<LoginResponse>;
      if (typeof access_token !== "string" || typeof user_pk !== "string" || !access_token || !user_pk) {
        return json({ message: "Invalid login response from the backend" }, 502);
      }

      const value = encodeURIComponent(JSON.stringify({ access_token, user_pk }));
      return new Response(null, {
        status: 204,
        headers: {
          "Set-Cookie": sessionCookie(url, value, SESSION_DURATION),
          "Cache-Control": "no-store",
        },
      });
    }

    const responseHeaders = new Headers({ "Cache-Control": "no-store" });
    const contentType = upstream.headers.get("content-type");
    if (contentType?.split(";")[0] === "application/json") {
      responseHeaders.set("Content-Type", "application/json");
    } else {
      responseHeaders.set("Content-Type", "text/plain");
    }
    if (method === "DELETE" && upstream.ok && session && path === `users/${session.user_pk}`) {
      responseHeaders.set("Set-Cookie", sessionCookie(url));
    }

    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return json({ message: "Could not reach the backend" }, 502);
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };

export function OPTIONS() {
  return new Response(null, {
    status: 405,
    headers: { Allow: "GET, POST, PATCH, DELETE" },
  });
}
