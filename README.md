# Folio

Write Markdown notes, turn a plan into a checklist and tick off tasks directly in the preview. Folio saves your work in the current browser without an account.

**[Open Folio](https://godofdunno.github.io/Folio/)** · [Run locally](#run-locally)

[![Folio with the welcome note open, a folder sidebar and the Markdown formatting toolbar](./preview.png)](https://godofdunno.github.io/Folio/)

## Try it

1. Open the welcome note and choose **Split** to see the source and preview together.
2. Start a checklist from the template menu. Add a task with `- [ ]` and check it off in the preview.
3. Pin the note or add a tag to find it again. Search across notes, filter by folder or favorite, and restore deleted notes from Trash.

## Keep a copy

Notes stay in this browser profile on this device. Clearing site data can erase them. Choose **Backup** for a JSON copy of your notes and folders, or export one note as Markdown. **Import** replaces current notes and any folders provided in the backup. Save a backup before importing.

## Run locally

Open `index.html` directly or run this command in the repository folder with Python 3.

~~~sh
python -m http.server 8000 --bind 127.0.0.1
~~~

Visit [localhost:8000](http://localhost:8000). Enable JavaScript and local storage. Folio loads Tailwind CSS, Lucide icons and Inter online. The hosted and local versions use separate browser storage.

## Keyboard shortcuts

| Action | Shortcut |
| --- | --- |
| New note | `Alt+N` |
| Focus search | `Ctrl+K` / `⌘+K` |
| Toggle sidebar | `Ctrl+\` / `⌘+\` |
| Toggle Read and Write modes | `Ctrl+E` / `⌘+E` |
| Bold / italic in the editor | `Ctrl+B` / `⌘+B`, `Ctrl+I` / `⌘+I` |
| Show shortcuts | `Ctrl+/` / `⌘+/` |
| Close menus and dialogs | `Esc` |

## Markdown supported in the preview

The built-in renderer supports headings (levels 1–3), paragraphs, unordered and numbered lists, task lists, blockquotes, horizontal rules, fenced code blocks, and inline bold, italic, strikethrough, code, and HTTP(S) links. It is a small built-in renderer, not a complete Markdown implementation.

## Project files

- `index.html` — App structure and external asset references.
- `styles.css` — Layout details, Markdown preview styles, and animations.
- `app.js` — App behavior, Markdown rendering, local storage, and interactions.

## Development

Edit the three project files directly and reload the page in your browser. There is no build or test script configured in the repository.
