# Folio

Folio is a lightweight, browser-based notes and checklist app. Write notes in Markdown, organize them with folders and tags, and switch between writing, split, and reading views. Your notes are saved in your browser; no account or server is required.

## Features

- Write and preview Markdown in Write, Split, and Read modes.
- Organize notes with folders, tags, colors, favorites, and pins.
- Search notes and filter by folder, tag, pinned status, favorites, checklists, archive, or trash.
- Sort notes by recent edits, creation date, title, or content length.
- Create notes from meeting, daily plan, project brief, and checklist templates.
- Track checklist progress and toggle task checkboxes in the preview.
- Archive, restore, duplicate, or permanently delete notes.
- Switch between light and dark themes; use the responsive layout on smaller screens.
- Export and import a JSON backup, export an individual note as Markdown, or copy its Markdown to the clipboard.
- Use keyboard shortcuts for common actions.

## Getting started

No installation, build step, or package manager is needed. Open `index.html` in a modern browser with JavaScript and `localStorage` enabled.

For a local web server, Python 3 can serve the project directory:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>.

Folio loads Tailwind CSS, Lucide icons, and the Inter font from public CDNs, so an internet connection is needed to load those assets. The app itself is static and has no backend.

## Using Folio

On first launch, Folio creates sample notes and folders. Later visits load the saved browser data.

- Select **New note** to start writing, or choose a template from the template menu.
- Enter a title and Markdown content. Use the toolbar to insert common formatting and list syntax.
- Add tags in the editor and use the sidebar to filter or organize notes.
- Choose **Write**, **Split**, or **Read** to change the editor view. In Read and Split views, checklist items can be toggled directly in the preview.
- Use the note actions menu to copy or download a note, duplicate it, archive it, or move it to Trash.
- Use **Backup** and **Import** in the sidebar to save or restore notes and folders as JSON. Importing replaces the current notes and replaces the folders when the backup contains folders. A backup is recommended before importing.

Notes and settings are stored in the browser's `localStorage` under the key `folio_notes_app_v1`. They remain in that browser profile on that device and are not synced to an account. Clearing the browser's site data can remove them; use **Backup** to keep a separate copy.

## Markdown supported in the preview

The built-in renderer supports headings (levels 1–3), paragraphs, unordered and numbered lists, task lists, blockquotes, horizontal rules, fenced code blocks, and inline bold, italic, strikethrough, code, and HTTP(S) links. It is a small built-in renderer, not a complete Markdown implementation.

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

## Project files

- `index.html` — App structure and external asset references.
- `styles.css` — Layout details, Markdown preview styles, and animations.
- `app.js` — App behavior, Markdown rendering, local storage, and interactions.

## Development

Edit the three project files directly and reload the page in your browser. There is no build or test script configured in the repository.
