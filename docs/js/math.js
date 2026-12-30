// Safe Markdown-lite + KaTeX renderer for IT007 notes, formulas, code blocks, and tables

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderKatexExpr(expr, displayMode) {
  if (typeof window !== 'undefined' && window.katex) {
    try {
      return window.katex.renderToString(expr.trim(), {
        displayMode,
        throwOnError: false,
        strict: false
      });
    } catch {
      return displayMode ? `<div class="math-fallback">${escapeHtml(expr)}</div>` : `<code>${escapeHtml(expr)}</code>`;
    }
  }
  return displayMode ? `<div class="math-fallback">${escapeHtml(expr)}</div>` : `<code>${escapeHtml(expr)}</code>`;
}

export function renderInline(text) {
  if (!text) return '';
  const tokens = [];
  const stash = (html) => {
    const key = `@@TOK${tokens.length}@@`;
    tokens.push(html);
    return key;
  };

  let s = String(text);

  // 1. Protect inline code `...` first so $ inside code isn't treated as math
  s = s.replace(/`([^`]+)`/g, (_, code) => stash(`<code>${escapeHtml(code)}</code>`));

  // 2. Protect display math $$...$$
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => stash(renderKatexExpr(expr, true)));

  // 3. Protect inline math $...$ (non-greedy, not starting/ending with space next to digit currency)
  s = s.replace(/\$([^\n$]+?)\$/g, (_, expr) => stash(renderKatexExpr(expr, false)));

  // 4. Escape remaining HTML
  s = escapeHtml(s);

  // 5. Bold **...** and italic *...*
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // 6. Restore stashed tokens
  s = s.replace(/@@TOK(\d+)@@/g, (_, idx) => tokens[Number(idx)] ?? '');
  return s;
}

export function renderRichText(text) {
  if (!text) return '';
  const lines = String(text).replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block ```...```
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      out.push(`<pre class="code-block" data-lang="${escapeHtml(lang)}"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // Display math block starting on its own line $$...$$
    if (line.trim().startsWith('$$') && line.trim().endsWith('$$') && line.trim().length > 4) {
      const expr = line.trim().slice(2, -2);
      out.push(`<div class="math-block">${renderKatexExpr(expr, true)}</div>`);
      i++;
      continue;
    }

    // Markdown table
    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])) {
      const parseRow = (r) =>
        r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      const headers = parseRow(line);
      i += 2; // skip header & separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
      out.push(`<div class="table-wrap"><table class="md-table">${thead}${tbody}</table></div>`);
      continue;
    }

    // Bullet list (- or •)
    if (/^\s*[-•]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-•]\s+/.test(lines[i])) {
        items.push(`<li>${renderInline(lines[i].replace(/^\s*[-•]\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ul class="rich-list">${items.join('')}</ul>`);
      continue;
    }

    // Numbered list (1. 2.)
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ol class="rich-list">${items.join('')}</ol>`);
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Paragraph (combine consecutive plain lines)
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('|') &&
      !/^\s*[-•]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(lines[i].trim().startsWith('$$') && lines[i].trim().endsWith('$$'))
    ) {
      para.push(renderInline(lines[i]));
      i++;
    }
    out.push(`<p>${para.join('<br>')}</p>`);
  }

  return out.join('');
}

// Normalize student free-text answers (case-insensitive, trim extra spaces, optional accent folding)
export function normalizeText(str, foldAccents = false) {
  let s = String(str ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/['’`]/g, "'");
  if (foldAccents) {
    s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }
  return s;
}

export function matchAccepted(userInput, acceptedList) {
  const normPlain = normalizeText(userInput, false);
  const normFold = normalizeText(userInput, true);
  const normLoose = normFold.replace(/[-,]/g, ' ').replace(/\s+/g, ' ').trim();
  const normCompact = normFold.replace(/[-,\s]/g, '');
  if (!normPlain) return false;
  return acceptedList.some((acc) => {
    const aPlain = normalizeText(acc, false);
    const aFold = normalizeText(acc, true);
    const aLoose = aFold.replace(/[-,]/g, ' ').replace(/\s+/g, ' ').trim();
    const aCompact = aFold.replace(/[-,\s]/g, '');
    return normPlain === aPlain || normFold === aFold || normLoose === aLoose || normCompact === aCompact;
  });
}
