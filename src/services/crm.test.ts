import { afterEach, expect, it, vi } from "vitest";
import { getContactsByIds, requireCrmRecords } from "./crm";

afterEach(() => vi.unstubAllGlobals());

it("rejects a link to a missing contact", async () => {
  vi.stubGlobal("fetch", async (url: string) =>
    url.includes("/contacts/")
      ? new Response("{}", { status: 404 })
      : new Response('{"id":1}')
  );
  await expect(requireCrmRecords({ companyId: 1, contactId: 9 })).rejects.toThrow(
    "Contact not found"
  );
  await expect(requireCrmRecords({ companyId: 1 })).resolves.toBeUndefined();
});

it("fetches large id lists in batches", async () => {
  const fetchMock = vi.fn(async () => new Response('[{"id":1}]'));
  vi.stubGlobal("fetch", fetchMock);
  const ids = Array.from({ length: 250 }, (_, i) => i + 1);
  expect(await getContactsByIds(ids)).toHaveLength(3);
  expect(fetchMock).toHaveBeenCalledTimes(3);
});
