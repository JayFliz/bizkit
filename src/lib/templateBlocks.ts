export type Block = {
  type: "heading" | "text" | "button" | "image" | "divider";
  content?: string;
  url?: string;
  alt?: string;
};

/**
 * The API only accepts an object for template content, so blocks are saved as
 * `{ blocks: [...] }`. Seeded templates hold a bare array.
 */
export function toTemplateContent(blocks: Block[]): { blocks: Block[] } {
  return { blocks };
}

export function fromTemplateContent(content: unknown): Block[] {
  if (Array.isArray(content)) return content as Block[];
  if (typeof content === "object" && content !== null && "blocks" in content) {
    return Array.isArray(content.blocks) ? (content.blocks as Block[]) : [];
  }
  return [];
}
