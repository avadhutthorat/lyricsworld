// @vitest-environment node
import worker from "./worker";

const site = "https://avadhutthorat.github.io";
const env = { ALLOWED_ORIGINS: `${site},http://localhost:3000`, MUSIXMATCH_API_KEY: "secret-key" };
const call = (path, { origin = site, method = "GET", extra } = {}) =>
  worker.fetch(new Request(`https://proxy.test${path}`, { method, headers: origin ? { Origin: origin } : {} }), { ...env, ...extra });
const upstream = (status_code, body = {}) =>
  vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({ message: { header: { status_code }, body } }));

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

it("maps each route to one Musixmatch call and adds the key", async () => {
  const fetch = upstream(200);
  for (const path of ["/tracks/top", "/tracks/search?q=a%26apikey%3Dx", "/tracks/7", "/tracks/7/lyrics"]) {
    const res = await call(path);
    expect(res.status).toBe(200);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe(site);
    expect(await res.text()).not.toContain("secret-key");
  }
  const urls = fetch.mock.calls.map(([url]) => new URL(url));
  expect(urls.map(u => u.pathname.split("/").pop())).toEqual(["chart.tracks.get", "track.search", "track.get", "track.lyrics.get"]);
  expect(urls.every(u => u.searchParams.getAll("apikey").join() === "secret-key")).toBe(true);
  expect(urls[1].searchParams.get("q_track")).toBe("a&apikey=x");
});

it("rejects other origins, methods and paths without calling Musixmatch", async () => {
  const fetch = upstream(200);
  expect((await call("/tracks/top", { origin: "https://evil.test" })).status).toBe(403);
  expect((await call("/tracks/top", { origin: null })).status).toBe(403);
  expect((await call("/tracks/top", { method: "POST" })).status).toBe(405);
  for (const path of ["/", "/tracks/abc", "/tracks/search", "/https://evil.test"]) expect((await call(path)).status).toBe(404);
  const limited = { RATE_LIMITER: { limit: async () => ({ success: false }) } };
  expect((await call("/tracks/top", { extra: limited })).status).toBe(429);
  expect(fetch).not.toHaveBeenCalled();
});

it("turns Musixmatch errors into HTTP errors", async () => {
  upstream(401, []);
  expect((await call("/tracks/top")).status).toBe(502);
  upstream(404, []);
  expect((await call("/tracks/7")).status).toBe(404);
  vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("down"));
  expect((await call("/tracks/top")).status).toBe(502);
});
