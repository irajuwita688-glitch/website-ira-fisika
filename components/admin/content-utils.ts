import type { ArticleBlock } from "@/lib/articles";
import type { ContentBlock } from "@/lib/materials";

/**
 * Editor sederhana berbasis teks untuk admin.
 *
 * Aturan penulisan:
 * - `## Judul`            → sub-bab / heading bagian
 * - `- poin`              → butir daftar
 * - baris kosong          → pemisah paragraf
 * - teks biasa            → paragraf
 */

export function parseCommaList(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(",")
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean),
    ),
  ).slice(0, 10);
}

export function parseLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

/* ----------------------------- Materi ----------------------------- */

export function materialContentToText(blocks: ContentBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    if (block.type === "paragraph") {
      parts.push(block.text.trim());
    } else if (block.type === "heading") {
      parts.push(`## ${block.text.trim()}`);
    } else if (block.type === "list") {
      parts.push(block.items.map((item) => `- ${item.trim()}`).join("\n"));
    } else if (block.type === "callout") {
      parts.push(`${block.title.trim()}: ${block.text.trim()}`);
    }
  }
  return parts.filter(Boolean).join("\n\n");
}

export function textToMaterialContent(input: string): ContentBlock[] {
  const lines = input.replace(/\r\n/g, "\n").split("\n");
  const blocks: ContentBlock[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    const text = paragraph.join(" ").trim();
    if (text) blocks.push({ type: "paragraph", text });
    paragraph = [];
  };

  let index = 0;
  while (index < lines.length) {
    const line = lines[index].trim();

    if (!line) {
      flushParagraph();
      index += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      flushParagraph();
      const text = line.slice(3).trim();
      if (text) blocks.push({ type: "heading", text });
      index += 1;
      continue;
    }

    if (line.startsWith("- ")) {
      flushParagraph();
      const items: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith("- ")) {
        const item = lines[index].trim().slice(2).trim();
        if (item) items.push(item);
        index += 1;
      }
      if (items.length > 0) blocks.push({ type: "list", items });
      continue;
    }

    paragraph.push(line);
    index += 1;
  }

  flushParagraph();
  return blocks;
}

/* ----------------------------- Artikel ----------------------------- */

export function articleContentToText(blocks: ArticleBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    const chunk: string[] = [];
    if (block.heading) chunk.push(`## ${block.heading.trim()}`);
    for (const paragraph of block.paragraphs) {
      if (paragraph.trim()) chunk.push(paragraph.trim());
    }
    if (block.bullets && block.bullets.length > 0) {
      chunk.push(block.bullets.map((item) => `- ${item.trim()}`).join("\n"));
    }
    if (chunk.length > 0) parts.push(chunk.join("\n\n"));
  }
  return parts.join("\n\n");
}

export function textToArticleContent(input: string): ArticleBlock[] {
  const lines = input.replace(/\r\n/g, "\n").split("\n");
  const blocks: ArticleBlock[] = [];
  let current: ArticleBlock | null = null;
  let paragraph: string[] = [];

  const ensureCurrent = (): ArticleBlock => {
    if (!current) {
      current = { paragraphs: [] };
      blocks.push(current);
    }
    return current;
  };

  const flushParagraph = () => {
    const text = paragraph.join(" ").trim();
    if (text) ensureCurrent().paragraphs.push(text);
    paragraph = [];
  };

  let index = 0;
  while (index < lines.length) {
    const line = lines[index].trim();

    if (!line) {
      flushParagraph();
      index += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      flushParagraph();
      const heading = line.slice(3).trim();
      current = { ...(heading ? { heading } : {}), paragraphs: [] };
      blocks.push(current);
      index += 1;
      continue;
    }

    if (line.startsWith("- ")) {
      flushParagraph();
      const target = ensureCurrent();
      const bullets = [...(target.bullets ?? [])];
      while (index < lines.length && lines[index].trim().startsWith("- ")) {
        const item = lines[index].trim().slice(2).trim();
        if (item) bullets.push(item);
        index += 1;
      }
      target.bullets = bullets;
      continue;
    }

    paragraph.push(line);
    index += 1;
  }

  flushParagraph();
  return blocks.filter(
    (block) =>
      block.paragraphs.length > 0 || (block.bullets?.length ?? 0) > 0,
  );
}
