# ChatGPT DeepResearch Full Screen

Chrome extension (Manifest V3) to improve ChatGPT DeepResearch reading experience:

- Full-screen report layout with better spacing/typography.
- Always-visible table of contents (目录) with active section highlighting.
- Better table readability (`table-layout: fixed`, word wrap) to avoid horizontal clipping.
- One-click export:
  - 下载 PDF: opens browser print dialog (save as PDF).
  - 下载 HTML: downloads current page snapshot as HTML.

## Install (Developer Mode)

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder.
5. Open a DeepResearch result page on `chatgpt.com`.

## Notes

- TOC is always shown on the left; no hover needed.
- Extension runs only on `https://chatgpt.com/*`.
