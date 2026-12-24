import { expect, it } from "vitest";
import { getFormId } from "./formId";

it("reads a number, and treats blank or missing as no record", () => {
  const form = new FormData();
  form.set("companyId", "7");
  form.set("contactId", "");
  expect(getFormId(form, "companyId")).toBe(7);
  expect(getFormId(form, "contactId")).toBeUndefined();
  expect(getFormId(form, "other")).toBeUndefined();
});
