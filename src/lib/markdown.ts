// Tiny, safe Markdown subset -> HTML. No raw HTML passthrough, everything
// escaped first. Supports: ## / ### headings, - and 1. lists, **bold**,
// *italic*, `code`, [links](url), standalone images, > quotes, paragraphs.

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inline(s: string): string {
  let out = escapeHtml(s);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  out = out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer nofollow">$1</a>'
  );
  out = out.replace(
    /\[([^\]]+)\]\((\/[^\s)]*)\)/g,
    '<a href="$2">$1</a>'
  );
  return out;
}

export function renderMarkdown(md: string): string {
  const lines = (md ?? "").replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let para: string[] = [];

  const flushPara = () => {
    if (para.length) {
      html.push(`<p>${inline(para.join(" "))}</p>`);
      para = [];
    }
  };
  const flushList = () => {
    if (listType) {
      html.push(`</${listType}>`);
      listType = null;
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushPara();
      flushList();
      continue;
    }
    const image = /^!\[([^\]]*)\]\(([^\s)]+)\)$/.exec(line.trim());
    if (image) {
      const [, alt, src] = image;
      let safe = /^\/api\/media\/[A-Za-z0-9/_%.\-]+$/.test(src);
      try {
        const url = new URL(src);
        safe = ["https:", "http:"].includes(url.protocol) && !url.username && !url.password;
      } catch { /* Local media paths are checked above. */ }
      if (safe) {
        flushPara();
        flushList();
        html.push(`<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async" style="max-width:100%;height:auto" /></figure>`);
        continue;
      }
    }
    const h = /^(#{2,4})\s+(.*)$/.exec(line);
    if (h) {
      flushPara();
      flushList();
      const level = h[1].length;
      html.push(`<h${level}>${inline(h[2])}</h${level}>`);
      continue;
    }
    const quote = /^>\s?(.*)$/.exec(line);
    if (quote) {
      flushPara();
      flushList();
      html.push(`<blockquote>${inline(quote[1])}</blockquote>`);
      continue;
    }
    const ul = /^[-*]\s+(.*)$/.exec(line);
    const ol = /^\d+\.\s+(.*)$/.exec(line);
    if (ul || ol) {
      flushPara();
      const t = ul ? "ul" : "ol";
      if (listType !== t) {
        flushList();
        listType = t;
        html.push(`<${t}>`);
      }
      html.push(`<li>${inline((ul ?? ol)![1])}</li>`);
      continue;
    }
    para.push(line.trim());
  }
  flushPara();
  flushList();
  return html.join("\n");
}
