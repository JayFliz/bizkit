import { expect, it } from "vitest";
import { calculateInvoiceTotal } from "./invoiceTotal";

it("sums quantity times unit price", () => {
  expect(
    calculateInvoiceTotal([
      { quantity: 2, unitPrice: 50 },
      { quantity: 1, unitPrice: 25 },
    ])
  ).toBe(125);
});
it("is zero without line items", () => {
  expect(calculateInvoiceTotal()).toBe(0);
});
