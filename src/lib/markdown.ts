import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeSanitize)
  .use(rehypeStringify);

/**
 * Converts Markdown into sanitized HTML on the server.
 * Raw HTML is stripped via rehype-sanitize.
 */
export async function renderSafeMarkdown(markdown: string): Promise<string> {
  if (!markdown || !markdown.trim()) return "";
  const file = await processor.process(markdown);
  return String(file);
}
