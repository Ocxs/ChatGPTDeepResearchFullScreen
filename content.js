(() => {
  const CLASS_ROOT = 'drfs-enhanced';
  const TOC_ID = 'drfs-toc';
  const ACTIONS_ID = 'drfs-actions';
  const STYLE_MARK = 'data-drfs-initialized';

  if (document.documentElement.hasAttribute(STYLE_MARK)) {
    return;
  }
  document.documentElement.setAttribute(STYLE_MARK, 'true');

  const debounce = (fn, wait = 150) => {
    let timer = null;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  };

  const slugify = (text) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[\s\u3000]+/g, '-')
      .replace(/[^\w\-\u4e00-\u9fa5]/g, '')
      .replace(/\-+/g, '-')
      .replace(/^[-]+|[-]+$/g, '');

  const getMainContainer = () => {
    return (
      document.querySelector('main') ||
      document.querySelector('[data-testid="conversation-turns"]') ||
      document.body
    );
  };

  const getArticleContainer = () => {
    return (
      document.querySelector('article') ||
      document.querySelector('.markdown') ||
      document.querySelector('[data-message-author-role="assistant"] .markdown') ||
      document.querySelector('main')
    );
  };

  const ensureHeadingIds = (headings) => {
    const used = new Set();
    headings.forEach((heading, index) => {
      if (!heading.id) {
        const base = slugify(heading.textContent || `section-${index + 1}`) || `section-${index + 1}`;
        let id = base;
        let n = 1;
        while (used.has(id) || document.getElementById(id)) {
          id = `${base}-${n++}`;
        }
        heading.id = id;
      }
      used.add(heading.id);
    });
  };

  const createTOC = (headings) => {
    const old = document.getElementById(TOC_ID);
    if (old) {
      old.remove();
    }

    const toc = document.createElement('aside');
    toc.id = TOC_ID;
    toc.innerHTML = '<h2>目录</h2>';

    const list = document.createElement('ul');

    headings.forEach((heading) => {
      const li = document.createElement('li');
      li.className = `level-${heading.tagName.toLowerCase()}`;

      const a = document.createElement('a');
      a.href = `#${heading.id}`;
      a.textContent = heading.textContent.trim();
      a.addEventListener('click', (e) => {
        e.preventDefault();
        heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', `#${heading.id}`);
      });

      li.appendChild(a);
      list.appendChild(li);
    });

    toc.appendChild(list);
    document.body.appendChild(toc);
  };

  const createActions = () => {
    const old = document.getElementById(ACTIONS_ID);
    if (old) {
      old.remove();
    }

    const wrap = document.createElement('div');
    wrap.id = ACTIONS_ID;

    const mkButton = (label, title, onClick) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.title = title;
      button.addEventListener('click', onClick);
      return button;
    };

    const downloadHtml = () => {
      const content = getArticleContainer();
      if (!content) {
        return;
      }

      const cloned = content.cloneNode(true);
      cloned.querySelectorAll('button, script').forEach((el) => el.remove());

      const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${document.title}</title>
<style>
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'PingFang SC','Microsoft YaHei',sans-serif;max-width:1100px;margin:40px auto;padding:0 20px;line-height:1.7;color:#111827}
  table{border-collapse:collapse;width:100%;table-layout:fixed}
  th,td{border:1px solid #e5e7eb;padding:10px;vertical-align:top;word-break:break-word}
  h1,h2,h3{line-height:1.3}
</style>
</head>
<body>${cloned.innerHTML}</body>
</html>`;

      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(document.title || 'deepresearch').replace(/[\\/:*?"<>|]/g, '_')}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    const exportPdf = () => {
      window.print();
    };

    wrap.appendChild(mkButton('下载 HTML', '下载当前报告为 HTML', downloadHtml));
    wrap.appendChild(mkButton('导出 PDF', '调用浏览器打印另存为 PDF', exportPdf));
    document.body.appendChild(wrap);
  };

  const enhanceTables = (root) => {
    root.querySelectorAll('table').forEach((table) => {
      table.classList.add('drfs-table');
    });
  };

  const applyLayoutClass = () => {
    document.documentElement.classList.add(CLASS_ROOT);
    document.body.classList.add(CLASS_ROOT);
    const main = getMainContainer();
    if (main) {
      main.classList.add(CLASS_ROOT);
    }
  };

  const rebuild = () => {
    applyLayoutClass();

    const article = getArticleContainer();
    if (!article) {
      return;
    }

    enhanceTables(article);

    const headings = [...article.querySelectorAll('h1, h2, h3')].filter((h) => h.textContent.trim());
    if (headings.length < 2) {
      const toc = document.getElementById(TOC_ID);
      if (toc) toc.remove();
    } else {
      ensureHeadingIds(headings);
      createTOC(headings);
    }

    createActions();
  };

  const run = debounce(rebuild, 200);

  const observer = new MutationObserver(run);
  observer.observe(document.body, { childList: true, subtree: true });

  window.addEventListener('resize', run);
  rebuild();
})();
