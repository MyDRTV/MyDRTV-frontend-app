import { POST } from "./webProxy";

describe("web API proxy", () => {
  const originalBackendUrl = process.env.MYDRTV_API_URL;

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalBackendUrl === undefined) {
      delete process.env.MYDRTV_API_URL;
    } else {
      process.env.MYDRTV_API_URL = originalBackendUrl;
    }
  });

  it("forwards the Nginx-provided client IP to the backend", async () => {
    process.env.MYDRTV_API_URL = "http://127.0.0.1:3000";
    const fetchMock = jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(JSON.stringify({ message: "Invalid credentials" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }),
      );
    const request = new Request("http://localhost:8081/api/mydrtv/auth/login", {
      method: "POST",
      headers: {
        origin: "http://localhost:8081",
        "sec-fetch-site": "same-origin",
        "content-type": "application/json",
        "x-real-ip": "198.51.100.7",
      },
      body: JSON.stringify({ email: "person@example.test", password: "wrong" }),
    });

    await expect(POST(request)).resolves.toMatchObject({ status: 401 });

    const upstreamHeaders = new Headers(fetchMock.mock.calls[0][1]?.headers);
    expect(upstreamHeaders.get("x-forwarded-for")).toBe("198.51.100.7");
  });
});
