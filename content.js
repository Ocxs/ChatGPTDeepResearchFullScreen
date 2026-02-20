(() => {
  const ROOT_ID = 'cdrfs-root';
  const TOC_ID = 'cdrfs-toc';
  const TOOLBAR_ID = 'cdrfs-toolbar';
  const PROCESSED_CLASS = 'cdrfs-enhanced';

  const getReportContainer = () => {
    const article = document.querySelector('main article');
    if (article) return article;

    const proseBlocks = [...document.querySelectorAll('main .prose')];
    if (proseBlocks.length) return proseBlocks[proseBlocks.length - 1];

    const assistantTurns = [...document.querySelectorAll('[data-message-author-role="assistant"]')];
    if (assistantTurns.length) return assistantTurns[assistantTurns.length - 1];

    return null;
  };

  const slugify = (text) => text.toLowerCase().trim().replace(/[^\w\u4e00-\u9fa5\s-]/g, '').replace(/\s+/g, '-').slice(0, 50);

  const ensureHeadingIds = (headings) => {
    const seen = new Map();
    headings.forEach((heading, idx) => {
      if (!heading.id) {
        const base = slugify(heading.textContent || `section-${idx + 1}`) || `section-${idx + 1}`;
        const next = (seen.get(base) || 0) + 1;
        seen.set(base, next);
        heading.id = next > 1 ? `${base}-${next}` : base;
      }
    });
  };

  const buildToc = (container) => {
    const headings = [...container.querySelectorAll('h1, h2, h3')].filter((heading) => heading.textContent.trim().length > 0);
    if (!headings.length) return;

    ensureHeadingIds(headings);

    const existing = document.getElementById(TOC_ID);
    if (existing) existing.remove();

    const toc = document.createElement('aside');
    toc.id = TOC_ID;
    toc.innerHTML = '<h2>目录</h2>';

    const list = document.createElement('ul');
    headings.forEach((heading) => {
      const item = document.createElement('li');
      item.className = `lvl-${heading.tagName.toLowerCase()}`;
      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent.trim();
      link.addEventListener('click', (event) => {
        event.preventDefault();
        heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      item.appendChild(link);
      list.appendChild(item);
    });

    toc.appendChild(list);
    document.body.appendChild(toc);
    setupActiveSection(headings, toc);
  };

  const setupActiveSection = (headings, toc) => {
    const links = [...toc.querySelectorAll('a')];
    const updateActive = () => {
      let activeId = headings[0]?.id;
      for (const heading of headings) {
        const rect = heading.getBoundingClientRect();
        if (rect.top <= 160) activeId = heading.id;
      }

      links.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
      });
    };

    document.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
  };

  const downloadHtml = () => {
    const clone = document.documentElement.cloneNode(true);
    clone.querySelectorAll(`#${TOC_ID}, #${TOOLBAR_ID}, script`).forEach((el) => el.remove());
    const html = '<!doctype html>\n' + clone.outerHTML;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    a.href = URL.createObjectURL(blob);
    a.download = `deepresearch-${timestamp}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const buildToolbar = () => {
    const existing = document.getElementById(TOOLBAR_ID);
    if (existing) return;

    const toolbar = document.createElement('div');
    toolbar.id = TOOLBAR_ID;

    const title = document.createElement('span');
    title.textContent = 'DeepResearch Full Screen';

    const pdfBtn = document.createElement('button');
    pdfBtn.textContent = '下载 PDF';
    pdfBtn.addEventListener('click', () => window.print());

    const htmlBtn = document.createElement('button');
    htmlBtn.textContent = '下载 HTML';
    htmlBtn.addEventListener('click', downloadHtml);

    toolbar.append(title, pdfBtn, htmlBtn);
    document.body.appendChild(toolbar);
  };

  const tuneTables = (container) => {
    container.querySelectorAll('table').forEach((table) => {
      table.classList.add('cdrfs-table');
      const wrapper = document.createElement('div');
      wrapper.className = 'cdrfs-table-wrap';
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  };

  const applyLayout = () => {
    const container = getReportContainer();
    if (!container || container.classList.contains(PROCESSED_CLASS)) return;

    document.documentElement.classList.add(ROOT_ID);
    document.body.classList.add(ROOT_ID);
    container.classList.add(PROCESSED_CLASS);

    tuneTables(container);
    buildToc(container);
    buildToolbar();
  };

  const observer = new MutationObserver(() => applyLayout());
  observer.observe(document.body, { childList: true, subtree: true });
  applyLayout();
})();
