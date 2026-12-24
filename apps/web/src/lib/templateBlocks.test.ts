import { expect, it } from "vitest";
import type { Block } from "@/types/marketing";
import { fromTemplateContent, toTemplateContent } from "./templateBlocks";

const blocks: Block[] = [{ type: "text", content: "hi" }];

it("reads back what it writes", () => {
  expect(fromTemplateContent(toTemplateContent(blocks))).toEqual(blocks);
});
it("reads the bare array used by seeded templates", () => {
  expect(fromTemplateContent(blocks)).toEqual(blocks);
});
it("treats unrecognised content as empty", () => {
  expect(fromTemplateContent(null)).toEqual([]);
  expect(fromTemplateContent({ blocks: "x" })).toEqual([]);
});
