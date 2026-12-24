import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetchById, apiList, contains } from "./apiClient";

function mockResponse(status: number, body: unknown) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("apiFetchById", () => {
  it("returns the record", async () => {
    mockResponse(200, { id: 1 });
    expect(await apiFetchById("/things", 1)).toEqual({ id: 1 });
  });
  it("returns undefined when the record is missing", async () => {
    mockResponse(404, {});
    expect(await apiFetchById("/things", 1)).toBeUndefined();
  });
  it("returns undefined for an invalid id without calling the API", async () => {
    const fetchMock = mockResponse(200, {});
    expect(await apiFetchById("/things", NaN)).toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("throws on other failures", async () => {
    mockResponse(500, {});
    await expect(apiFetchById("/things", 1)).rejects.toBeInstanceOf(ApiError);
  });
});

describe("apiList", () => {
  it("encodes the filter into the URL", async () => {
    const fetchMock = mockResponse(200, []);
    await apiList("/things", { limit: 1 });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/things?filter=%7B%22limit%22%3A1%7D"),
      expect.anything()
    );
  });
});

describe("contains", () => {
  it("escapes regular expression characters", () => {
    expect(contains("email", "a.b*")).toEqual({
      and: [{ email: { neq: null } }, { email: { ilike: "%a\\.b\\*%" } }],
    });
  });
});
