(function () {
  'use strict';

  const STORAGE_KEY = 'folio_notes_app_v1';

  const COLOR_DOTS = {
    default: '',
    amber: 'bg-amber-400',
    sage: 'bg-emerald-400',
    sky: 'bg-sky-400',
    rose: 'bg-rose-400',
    violet: 'bg-violet-400'
  };

  const TEMPLATES = {
    meeting: {
      title: 'Meeting Notes',
      folderId: 'work',
      color: 'sky',
      tags: ['meeting'],
      content: `## Overview\n- **Date:** ${new Date().toLocaleDateString()}\n- **Attendees:** \n\n## Agenda\n1. Status updates\n2. Key decisions\n3. Next steps\n\n## Action Items\n- [ ] Share recap with team\n- [ ] Follow up on open blockers\n`
    },
    daily: {
      title: `Daily Plan — ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
      folderId: 'personal',
      color: 'amber',
      tags: ['daily'],
      content: `## Top 3 Priorities\n- [ ] \n- [ ] \n- [ ] \n\n## Notes\n- \n\n## Reflection\n> What went well today?\n`
    },
    project: {
      title: 'Project Brief',
      folderId: 'work',
      color: 'violet',
      tags: ['project'],
      content: `## Goal\nBriefly describe what this project delivers.\n\n## Milestones\n- [ ] Define scope\n- [ ] Build prototype\n- [ ] Review and ship\n`
    },
    checklist: {
      title: 'Checklist',
      folderId: 'personal',
      color: 'sage',
      tags: ['checklist'],
      content: `- [ ] First task\n- [ ] Second task\n- [ ] Third task\n`
    }
  };

  function createSeedData() {
    const now = Date.now();
    const hour = 3600 * 1000;
    const day = 24 * hour;
    return {
      folders: [
        { id: 'personal', name: 'Personal' },
        { id: 'work', name: 'Work' },
        { id: 'ideas', name: 'Ideas' }
      ],
      notes: [
        {
          id: 'note-welcome',
          title: 'Welcome to Folio',
          content: `A quiet space to write, think, and check things off.\n\n## Getting started\n- [x] Write in plain Markdown with **bold**, *italic*, and \`code\`\n- [ ] Switch to **Read** or **Split** mode to click checkboxes directly\n- [ ] Press \`Ctrl/⌘ + \\\` to hide the sidebar for distraction-free writing\n- [ ] Use the template icon in the sidebar for Meeting Notes or Daily Plans\n\n> Everything stays saved locally in your browser.`,
          folderId: 'personal',
          tags: ['guide'],
          color: 'sky',
          pinned: true,
          favorite: true,
          archived: false,
          trashed: false,
          createdAt: now - 2 * day,
          updatedAt: now - 15 * 60 * 1000
        },
        {
          id: 'note-q1-plan',
          title: 'Product Launch Checklist',
          content: `## Readiness\n- [x] Finalize landing page copy\n- [x] Run contrast audit\n- [ ] Verify mobile navigation\n- [ ] Publish release notes\n\n\`\`\`js\nconst release = { version: "1.4.0", status: "ready" };\n\`\`\``,
          folderId: 'work',
          tags: ['launch'],
          color: 'violet',
          pinned: true,
          favorite: false,
          archived: false,
          trashed: false,
          createdAt: now - 4 * day,
          updatedAt: now - 3 * hour
        },
        {
          id: 'note-weekend',
          title: 'Weekend Errands',
          content: `- [ ] Pick up coffee beans and oat milk\n- [ ] Drop off dry cleaning\n- [x] Water balcony plants\n\n## Reading\n- *The Design of Everyday Things* — Chapter 4`,
          folderId: 'personal',
          tags: ['errands'],
          color: 'sage',
          pinned: false,
          favorite: true,
          archived: false,
          trashed: false,
          createdAt: now - 5 * day,
          updatedAt: now - 1 * day
        },
        {
          id: 'note-ideas',
          title: 'Side Project Ideas',
          content: `- **Focus Timer:** Pomodoro intervals paired with quiet rain audio.\n- **Recipe Scaler:** Paste ingredients and scale servings cleanly.\n- **Quote Vault:** Capture book highlights with author tags.`,
          folderId: 'ideas',
          tags: ['ideas'],
          color: 'amber',
          pinned: false,
          favorite: false,
          archived: false,
          trashed: false,
          createdAt: now - 7 * day,
          updatedAt: now - 2 * day
        },
        {
          id: 'note-archived-trip',
          title: 'Trip Packing List',
          content: `- [x] Passport & chargers\n- [x] Rain jacket\n- [x] Travel adapter`,
          folderId: 'personal',
          tags: ['travel'],
          color: 'default',
          pinned: false,
          favorite: false,
          archived: true,
          trashed: false,
          createdAt: now - 20 * day,
          updatedAt: now - 14 * day
        }
      ],
      ui: {
        theme: 'light',
        view: 'all',
        selectedTag: null,
        searchQuery: '',
        sortBy: 'updated',
        editorMode: 'edit',
        sidebarCollapsed: false,
        filtersOpen: false,
        selectedNoteId: 'note-welcome'
      }
    };
  }

  function loadState() {
    const defaults = createSeedData();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.notes) && Array.isArray(parsed.folders)) {
          return {
            folders: parsed.folders,
            notes: parsed.notes,
            ui: Object.assign(defaults.ui, parsed.ui || {})
          };
        }
      }
    } catch (err) {
      // Fallback to seed data
    }
    return defaults;
  }

  let state = loadState();
  let confirmCallback = null;
  let saveTimer = null;

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage restrictions
    }
  }

  const els = {
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    toggleSidebarBtn: document.getElementById('toggleSidebarBtn'),
    closeSidebarBtn: document.getElementById('closeSidebarBtn'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    newNoteBtn: document.getElementById('newNoteBtn'),
    emptyNewNoteBtn: document.getElementById('emptyNewNoteBtn'),
    templateMenuBtn: document.getElementById('templateMenuBtn'),
    templateDropdown: document.getElementById('templateDropdown'),
    visibleCountBadge: document.getElementById('visibleCountBadge'),

    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    viewSelect: document.getElementById('viewSelect'),
    sortSelect: document.getElementById('sortSelect'),
    toggleFiltersBtn: document.getElementById('toggleFiltersBtn'),
    filtersDrawer: document.getElementById('filtersDrawer'),
    foldersNav: document.getElementById('foldersNav'),
    tagsNav: document.getElementById('tagsNav'),
    clearTagFilterBtn: document.getElementById('clearTagFilterBtn'),
    addFolderBtn: document.getElementById('addFolderBtn'),
    activeFilterBar: document.getElementById('activeFilterBar'),
    activeTagLabel: document.getElementById('activeTagLabel'),
    emptyTrashBtn: document.getElementById('emptyTrashBtn'),
    notesList: document.getElementById('notesList'),

    exportBackupBtn: document.getElementById('exportBackupBtn'),
    importBackupBtn: document.getElementById('importBackupBtn'),
    importFileInput: document.getElementById('importFileInput'),
    shortcutsBtn: document.getElementById('shortcutsBtn'),

    emptyEditorState: document.getElementById('emptyEditorState'),
    activeEditor: document.getElementById('activeEditor'),
    editorHeaderActions: document.getElementById('editorHeaderActions'),
    trashBanner: document.getElementById('trashBanner'),
    restoreNoteBtn: document.getElementById('restoreNoteBtn'),
    deleteForeverBtn: document.getElementById('deleteForeverBtn'),
    noteFolderSelect: document.getElementById('noteFolderSelect'),
    pinNoteBtn: document.getElementById('pinNoteBtn'),
    favNoteBtn: document.getElementById('favNoteBtn'),
    moreActionsBtn: document.getElementById('moreActionsBtn'),
    moreActionsMenu: document.getElementById('moreActionsMenu'),
    colorPalette: document.getElementById('colorPalette'),
    copyNoteBtn: document.getElementById('copyNoteBtn'),
    exportMdBtn: document.getElementById('exportMdBtn'),
    duplicateNoteBtn: document.getElementById('duplicateNoteBtn'),
    archiveNoteBtn: document.getElementById('archiveNoteBtn'),
    archiveBtnLabel: document.getElementById('archiveBtnLabel'),
    trashNoteBtn: document.getElementById('trashNoteBtn'),

    noteTitleInput: document.getElementById('noteTitleInput'),
    noteTagsContainer: document.getElementById('noteTagsContainer'),
    tagInput: document.getElementById('tagInput'),
    formattingToolbar: document.getElementById('formattingToolbar'),
    editColumn: document.getElementById('editColumn'),
    editInner: document.getElementById('editInner'),
    previewColumn: document.getElementById('previewColumn'),
    previewTitleHeading: document.getElementById('previewTitleHeading'),
    noteContentInput: document.getElementById('noteContentInput'),
    markdownPreview: document.getElementById('markdownPreview'),
    saveStatus: document.getElementById('saveStatus'),
    wordCountStat: document.getElementById('wordCountStat'),
    taskProgressStat: document.getElementById('taskProgressStat'),
    timestampStat: document.getElementById('timestampStat'),

    folderModal: document.getElementById('folderModal'),
    folderForm: document.getElementById('folderForm'),
    folderNameInput: document.getElementById('folderNameInput'),
    closeFolderModalBtn: document.getElementById('closeFolderModalBtn'),
    cancelFolderBtn: document.getElementById('cancelFolderBtn'),

    confirmModal: document.getElementById('confirmModal'),
    confirmTitle: document.getElementById('confirmTitle'),
    confirmMessage: document.getElementById('confirmMessage'),
    confirmCancelBtn: document.getElementById('confirmCancelBtn'),
    confirmOkBtn: document.getElementById('confirmOkBtn'),

    shortcutsModal: document.getElementById('shortcutsModal'),
    closeShortcutsBtn: document.getElementById('closeShortcutsBtn'),
    toastContainer: document.getElementById('toastContainer')
  };

  // Helpers
  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function countWords(text) {
    const cleaned = (text || '').trim();
    return cleaned ? cleaned.split(/\s+/).filter(Boolean).length : 0;
  }

  function getTaskStats(content) {
    const lines = (content || '').split('\n');
    let total = 0;
    let done = 0;
    for (const line of lines) {
      if (/^\s*[-*]\s+\[( |x|X)\]\s+/.test(line)) {
        total++;
        if (/^\s*[-*]\s+\[(x|X)\]\s+/.test(line)) done++;
      }
    }
    return { total, done };
  }

  function formatRelativeTime(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 45) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return `${diffDay}d`;
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function stripMarkdownForPreview(text) {
    return (text || '')
      .replace(/```[\s\S]*?```/g, '[code]')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^\s*[-*]\s+\[[ xX]\]\s+/gm, '')
      .replace(/[*_`~>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-enter pointer-events-auto px-3 py-2 rounded-lg shadow-md text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900';
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.18s ease';
      setTimeout(() => toast.remove(), 200);
    }, 2200);
  }

  function openConfirm(title, message, onConfirm) {
    els.confirmTitle.textContent = title;
    els.confirmMessage.textContent = message;
    confirmCallback = onConfirm;
    els.confirmModal.classList.remove('hidden');
  }

  function closeConfirm() {
    els.confirmModal.classList.add('hidden');
    confirmCallback = null;
  }

  function renderInlineMarkdown(text) {
    let html = escapeHtml(text);
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
    html = html.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    return html;
  }

  function renderMarkdown(content) {
    if (!content || !content.trim()) {
      return '<p class="text-zinc-400 italic">Empty note.</p>';
    }
    const lines = content.split('\n');
    let html = '';
    let inCodeBlock = false;
    let codeLines = [];
    let listType = null;

    function closeList() {
      if (listType) {
        html += `</${listType}>`;
        listType = null;
      }
    }

    lines.forEach((rawLine, idx) => {
      if (rawLine.trim().startsWith('```')) {
        closeList();
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeLines = [];
        } else {
          html += `<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`;
          inCodeBlock = false;
        }
        return;
      }
      if (inCodeBlock) {
        codeLines.push(rawLine);
        return;
      }

      const taskMatch = rawLine.match(/^\s*[-*]\s+\[( |x|X)\]\s+(.*)$/);
      if (taskMatch) {
        closeList();
        const checked = taskMatch[1].toLowerCase() === 'x';
        html += `<label class="task-row" data-task-line="${idx}">
          <input type="checkbox" data-task-line="${idx}" ${checked ? 'checked' : ''} />
          <span class="${checked ? 'task-done' : ''}">${renderInlineMarkdown(taskMatch[2])}</span>
        </label>`;
        return;
      }

      const hMatch = rawLine.match(/^(#{1,3})\s+(.*)$/);
      if (hMatch) {
        closeList();
        const lvl = hMatch[1].length;
        html += `<h${lvl}>${renderInlineMarkdown(hMatch[2])}</h${lvl}>`;
        return;
      }

      if (/^\s*([-*_])\1{2,}\s*$/.test(rawLine)) {
        closeList();
        html += '<hr />';
        return;
      }

      const bqMatch = rawLine.match(/^>\s?(.*)$/);
      if (bqMatch) {
        closeList();
        html += `<blockquote>${renderInlineMarkdown(bqMatch[1])}</blockquote>`;
        return;
      }

      const ulMatch = rawLine.match(/^\s*[-*]\s+(.*)$/);
      if (ulMatch) {
        if (listType !== 'ul') {
          closeList();
          html += '<ul>';
          listType = 'ul';
        }
        html += `<li>${renderInlineMarkdown(ulMatch[1])}</li>`;
        return;
      }

      const olMatch = rawLine.match(/^\s*\d+\.\s+(.*)$/);
      if (olMatch) {
        if (listType !== 'ol') {
          closeList();
          html += '<ol>';
          listType = 'ol';
        }
        html += `<li>${renderInlineMarkdown(olMatch[1])}</li>`;
        return;
      }

      if (!rawLine.trim()) {
        closeList();
        return;
      }

      closeList();
      html += `<p>${renderInlineMarkdown(rawLine)}</p>`;
    });

    if (inCodeBlock) {
      html += `<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`;
    }
    closeList();
    return html;
  }

  // Filtering & Sorting
  function getFilteredNotes() {
    const view = state.ui.view;
    const tag = state.ui.selectedTag;
    const q = (state.ui.searchQuery || '').trim().toLowerCase();

    let list = state.notes.filter(n => {
      if (view === 'trash') return n.trashed;
      if (n.trashed) return false;
      if (view === 'archive') return n.archived;
      if (n.archived) return false;
      if (view === 'pinned') return n.pinned;
      if (view === 'favorites') return n.favorite;
      if (view === 'checklists') return getTaskStats(n.content).total > 0;
      if (view.startsWith('folder:')) return n.folderId === view.slice(7);
      return true;
    });

    if (tag) {
      list = list.filter(n => (n.tags || []).includes(tag));
    }

    if (q) {
      list = list.filter(n => {
        const inTitle = (n.title || '').toLowerCase().includes(q);
        const inBody = (n.content || '').toLowerCase().includes(q);
        const inTags = (n.tags || []).some(t => t.toLowerCase().includes(q.replace(/^#/, '')));
        return inTitle || inBody || inTags;
      });
    }

    const sortBy = state.ui.sortBy;
    list.sort((a, b) => {
      if (view !== 'trash' && a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (sortBy === 'title') return (a.title || 'Untitled').localeCompare(b.title || 'Untitled');
      if (sortBy === 'created') return b.createdAt - a.createdAt;
      if (sortBy === 'words') return countWords(b.content) - countWords(a.content);
      return b.updatedAt - a.updatedAt;
    });

    return list;
  }

  function getSelectedNote() {
    return state.notes.find(n => n.id === state.ui.selectedNoteId) || null;
  }

  function getFolderName(folderId) {
    const f = state.folders.find(x => x.id === folderId);
    return f ? f.name : 'Unfiled';
  }

  // Sidebar & Theme
  function applyTheme() {
    document.documentElement.classList.toggle('dark', state.ui.theme === 'dark');
  }

  function syncSidebarVisibility() {
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      els.sidebar.classList.remove('md:hidden');
      if (state.ui.mobileSidebarOpen) {
        els.sidebar.classList.remove('-translate-x-full');
        els.sidebarBackdrop.classList.remove('hidden');
      } else {
        els.sidebar.classList.add('-translate-x-full');
        els.sidebarBackdrop.classList.add('hidden');
      }
    } else {
      els.sidebarBackdrop.classList.add('hidden');
      els.sidebar.classList.remove('-translate-x-full');
      els.sidebar.classList.toggle('md:hidden', !!state.ui.sidebarCollapsed);
    }
  }

  function closeAllDropdowns() {
    els.templateDropdown.classList.add('hidden');
    els.moreActionsMenu.classList.add('hidden');
  }

  // Render Sidebar Controls & Filters
  function renderSidebarFilters() {
    const activeNotes = state.notes.filter(n => !n.trashed && !n.archived);
    const counts = {
      all: activeNotes.length,
      pinned: activeNotes.filter(n => n.pinned).length,
      favorites: activeNotes.filter(n => n.favorite).length,
      checklists: activeNotes.filter(n => getTaskStats(n.content).total > 0).length,
      archive: state.notes.filter(n => !n.trashed && n.archived).length,
      trash: state.notes.filter(n => n.trashed).length
    };

    const options = [
      { value: 'all', label: `All Notes (${counts.all})` },
      { value: 'pinned', label: `Pinned (${counts.pinned})` },
      { value: 'favorites', label: `Favorites (${counts.favorites})` },
      { value: 'checklists', label: `Checklists (${counts.checklists})` },
      ...state.folders.map(f => ({
        value: `folder:${f.id}`,
        label: `${f.name} (${activeNotes.filter(n => n.folderId === f.id).length})`
      })),
      { value: 'archive', label: `Archive (${counts.archive})` },
      { value: 'trash', label: `Trash (${counts.trash})` }
    ];

    els.viewSelect.innerHTML = options
      .map(o => `<option value="${escapeHtml(o.value)}" ${state.ui.view === o.value ? 'selected' : ''}>${escapeHtml(o.label)}</option>`)
      .join('');

    // Collapsible drawer
    els.filtersDrawer.classList.toggle('hidden', !state.ui.filtersOpen);
    els.toggleFiltersBtn.classList.toggle('text-zinc-900', !!state.ui.filtersOpen);
    els.toggleFiltersBtn.classList.toggle('dark:text-zinc-100', !!state.ui.filtersOpen);

    // Folders list inside drawer
    els.foldersNav.innerHTML = state.folders.map(f => {
      const viewId = `folder:${f.id}`;
      const active = state.ui.view === viewId;
      const cnt = activeNotes.filter(n => n.folderId === f.id).length;
      return `<div class="group flex items-center justify-between rounded-md px-2 py-1 text-xs ${active ? 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-medium' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/40 dark:hover:bg-zinc-800/50'}">
        <button type="button" data-view="${viewId}" class="flex-1 text-left truncate">${escapeHtml(f.name)} <span class="text-zinc-400 ml-1">${cnt}</span></button>
        ${state.folders.length > 1 ? `<button type="button" data-delete-folder="${f.id}" title="Delete folder" class="opacity-0 group-hover:opacity-100 p-0.5 text-zinc-400 hover:text-rose-500 transition"><i data-lucide="x" class="w-3 h-3"></i></button>` : ''}
      </div>`;
    }).join('');

    // Tags inside drawer
    const tagCounts = {};
    activeNotes.forEach(n => (n.tags || []).forEach(t => { tagCounts[t] = (tagCounts[t] || 0) + 1; }));
    const sortedTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);
    els.clearTagFilterBtn.classList.toggle('hidden', !state.ui.selectedTag);

    if (sortedTags.length === 0) {
      els.tagsNav.innerHTML = '<span class="text-[11px] text-zinc-400">No tags</span>';
    } else {
      els.tagsNav.innerHTML = sortedTags.map(([tag]) => {
        const active = state.ui.selectedTag === tag;
        return `<button type="button" data-tag="${escapeHtml(tag)}" class="px-2 py-0.5 rounded-md text-[11px] transition ${active ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium' : 'bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'}">#${escapeHtml(tag)}</button>`;
      }).join('');
    }
  }

  // Render Notes List
  function renderNotesList() {
    const filtered = getFilteredNotes();
    els.visibleCountBadge.textContent = filtered.length;
    els.searchInput.value = state.ui.searchQuery;
    els.clearSearchBtn.classList.toggle('hidden', !state.ui.searchQuery);
    els.sortSelect.value = state.ui.sortBy;

    const showTrashAction = state.ui.view === 'trash' && filtered.length > 0;
    const showTagPill = !!state.ui.selectedTag;
    els.activeFilterBar.classList.toggle('hidden', !(showTrashAction || showTagPill));
    els.emptyTrashBtn.classList.toggle('hidden', !showTrashAction);
    els.activeTagLabel.innerHTML = showTagPill
      ? `Tag: <span class="text-zinc-800 dark:text-zinc-200 font-medium">#${escapeHtml(state.ui.selectedTag)}</span> <button type="button" id="inlineClearTag" class="ml-1 underline hover:text-zinc-900 dark:hover:text-zinc-100">clear</button>`
      : '';

    if (filtered.length > 0 && !filtered.some(n => n.id === state.ui.selectedNoteId)) {
      state.ui.selectedNoteId = filtered[0].id;
    } else if (filtered.length === 0) {
      state.ui.selectedNoteId = null;
    }

    if (filtered.length === 0) {
      els.notesList.innerHTML = `<div class="py-16 px-4 text-center text-xs text-zinc-400">No notes here</div>`;
      return;
    }

    els.notesList.innerHTML = filtered.map(n => {
      const isSelected = n.id === state.ui.selectedNoteId;
      const preview = stripMarkdownForPreview(n.content) || 'No content';
      const tasks = getTaskStats(n.content);
      const dotClass = COLOR_DOTS[n.color || 'default'];

      return `<article data-note-id="${n.id}" class="cursor-pointer rounded-lg px-3 py-2.5 transition ${isSelected ? 'bg-white dark:bg-zinc-800/90 shadow-sm ring-1 ring-zinc-200/80 dark:ring-zinc-700/80' : 'hover:bg-zinc-200/45 dark:hover:bg-zinc-800/40'}">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            ${dotClass ? `<span class="w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}"></span>` : ''}
            <h3 class="text-[13px] font-medium truncate ${isSelected ? 'text-zinc-950 dark:text-white' : 'text-zinc-800 dark:text-zinc-200'}">${escapeHtml(n.title || 'Untitled')}</h3>
          </div>
          <span class="text-[11px] text-zinc-400 shrink-0 tabular-nums">${formatRelativeTime(n.updatedAt)}</span>
        </div>
        <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">${escapeHtml(preview)}</p>
        ${(n.pinned || n.favorite || tasks.total > 0) ? `<div class="mt-1.5 flex items-center gap-2 text-[10px] text-zinc-400">
          ${n.pinned ? '<span class="flex items-center gap-0.5"><i data-lucide="pin" class="w-2.5 h-2.5"></i>Pinned</span>' : ''}
          ${n.favorite ? '<span class="flex items-center gap-0.5"><i data-lucide="star" class="w-2.5 h-2.5 fill-current"></i>Starred</span>' : ''}
          ${tasks.total > 0 ? `<span class="tabular-nums">${tasks.done}/${tasks.total} done</span>` : ''}
        </div>` : ''}
      </article>`;
    }).join('');
  }

  // Render Editor
  function renderEditor() {
    const note = getSelectedNote();
    if (!note) {
      els.emptyEditorState.classList.remove('hidden');
      els.activeEditor.classList.add('hidden');
      els.editorHeaderActions.classList.add('hidden');
      els.noteFolderSelect.classList.add('hidden');
      return;
    }

    els.emptyEditorState.classList.add('hidden');
    els.activeEditor.classList.remove('hidden');
    els.editorHeaderActions.classList.remove('hidden');
    els.noteFolderSelect.classList.remove('hidden');

    els.noteFolderSelect.innerHTML = state.folders
      .map(f => `<option value="${f.id}" ${f.id === note.folderId ? 'selected' : ''}>${escapeHtml(f.name)}</option>`)
      .join('');

    // Pin & Fav subtle states
    els.pinNoteBtn.classList.toggle('text-zinc-900', !!note.pinned);
    els.pinNoteBtn.classList.toggle('dark:text-zinc-100', !!note.pinned);
    els.pinNoteBtn.classList.toggle('text-zinc-400', !note.pinned);

    els.favNoteBtn.classList.toggle('text-amber-500', !!note.favorite);
    els.favNoteBtn.classList.toggle('text-zinc-400', !note.favorite);

    els.archiveBtnLabel.textContent = note.archived ? 'Unarchive' : 'Archive';
    els.trashBanner.classList.toggle('hidden', !note.trashed);

    els.noteTitleInput.disabled = !!note.trashed;
    els.noteContentInput.disabled = !!note.trashed;
    els.tagInput.disabled = !!note.trashed;

    if (els.noteTitleInput.value !== note.title) els.noteTitleInput.value = note.title || '';
    if (els.noteContentInput.value !== note.content) els.noteContentInput.value = note.content || '';

    els.noteTagsContainer.innerHTML = (note.tags || []).map(tag => `
      <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400">
        #${escapeHtml(tag)}
        ${!note.trashed ? `<button type="button" data-remove-tag="${escapeHtml(tag)}" class="hover:text-zinc-900 dark:hover:text-zinc-100">&times;</button>` : ''}
      </span>
    `).join('');

    // Editor Mode
    const mode = window.innerWidth < 640 && state.ui.editorMode === 'split' ? 'edit' : state.ui.editorMode;
    document.querySelectorAll('.mode-btn').forEach(btn => {
      const active = btn.dataset.mode === mode;
      btn.className = `mode-btn ${btn.dataset.mode === 'split' ? 'hidden sm:inline-block' : ''} px-2 py-1 rounded-md transition ${active ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'}`;
    });

    if (mode === 'edit') {
      els.editColumn.classList.remove('hidden');
      els.previewColumn.classList.add('hidden');
      els.editInner.classList.add('max-w-2xl', 'mx-auto');
    } else if (mode === 'preview') {
      els.editColumn.classList.add('hidden');
      els.previewColumn.classList.remove('hidden');
      els.previewColumn.classList.remove('border-l');
      els.previewTitleHeading.classList.remove('hidden');
      els.previewTitleHeading.textContent = note.title || 'Untitled';
    } else {
      els.editColumn.classList.remove('hidden');
      els.previewColumn.classList.remove('hidden');
      els.previewColumn.classList.add('border-l');
      els.editInner.classList.remove('max-w-2xl', 'mx-auto');
      els.previewTitleHeading.classList.add('hidden');
    }

    els.markdownPreview.innerHTML = renderMarkdown(note.content);
    renderEditorStats(note);
  }

  function renderEditorStats(note) {
    const words = countWords(note.content);
    const tasks = getTaskStats(note.content);
    els.wordCountStat.textContent = `${words} ${words === 1 ? 'word' : 'words'}`;
    if (tasks.total > 0) {
      els.taskProgressStat.classList.remove('hidden');
      els.taskProgressStat.textContent = `${tasks.done}/${tasks.total} tasks`;
    } else {
      els.taskProgressStat.classList.add('hidden');
    }
    els.timestampStat.textContent = `Edited ${formatRelativeTime(note.updatedAt)}`;
  }

  function renderAll() {
    applyTheme();
    syncSidebarVisibility();
    renderSidebarFilters();
    renderNotesList();
    renderEditor();
    if (window.lucide) lucide.createIcons();
  }

  // Actions
  function createNote(templateKey = null) {
    const now = Date.now();
    const tpl = templateKey ? TEMPLATES[templateKey] : null;
    let defaultFolderId = state.folders[0] ? state.folders[0].id : 'personal';
    if (state.ui.view.startsWith('folder:')) {
      defaultFolderId = state.ui.view.slice(7);
    } else if (tpl && state.folders.some(f => f.id === tpl.folderId)) {
      defaultFolderId = tpl.folderId;
    }

    const newNote = {
      id: uid('note'),
      title: tpl ? tpl.title : '',
      content: tpl ? tpl.content : '',
      folderId: defaultFolderId,
      tags: tpl ? [...tpl.tags] : (state.ui.selectedTag ? [state.ui.selectedTag] : []),
      color: tpl ? tpl.color : 'default',
      pinned: state.ui.view === 'pinned',
      favorite: state.ui.view === 'favorites',
      archived: false,
      trashed: false,
      createdAt: now,
      updatedAt: now
    };

    state.notes.unshift(newNote);
    if (state.ui.view === 'trash' || state.ui.view === 'archive') state.ui.view = 'all';
    state.ui.selectedNoteId = newNote.id;
    state.ui.mobileSidebarOpen = false;
    if (state.ui.editorMode === 'preview') state.ui.editorMode = 'edit';
    persistState();
    closeAllDropdowns();
    renderAll();
    els.noteTitleInput.focus();
  }

  function updateCurrentNote(patch, rerenderList = true) {
    const note = getSelectedNote();
    if (!note || note.trashed) return;
    Object.assign(note, patch, { updatedAt: Date.now() });

    els.saveStatus.textContent = 'Saving...';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      persistState();
      els.saveStatus.textContent = 'Saved';
    }, 220);

    if (rerenderList) {
      renderSidebarFilters();
      renderNotesList();
      if (window.lucide) lucide.createIcons();
    }
    els.markdownPreview.innerHTML = renderMarkdown(note.content);
    renderEditorStats(note);
  }

  function applyFormatting(type) {
    const note = getSelectedNote();
    if (!note || note.trashed) return;
    const ta = els.noteContentInput;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const val = ta.value;
    const selected = val.slice(start, end);

    let replacement = selected;
    let cursorOffset = 0;

    switch (type) {
      case 'bold': replacement = `**${selected || 'bold'}**`; cursorOffset = selected ? replacement.length : 2; break;
      case 'italic': replacement = `*${selected || 'italic'}*`; cursorOffset = selected ? replacement.length : 1; break;
      case 'strike': replacement = `~~${selected || 'strike'}~~`; cursorOffset = selected ? replacement.length : 2; break;
      case 'h2': replacement = `\n## ${selected || 'Heading'}\n`; cursorOffset = replacement.length - 1; break;
      case 'ul': replacement = selected ? selected.split('\n').map(l => `- ${l}`).join('\n') : `\n- `; cursorOffset = replacement.length; break;
      case 'ol': replacement = selected ? selected.split('\n').map((l, i) => `${i + 1}. ${l}`).join('\n') : `\n1. `; cursorOffset = replacement.length; break;
      case 'task': replacement = selected ? selected.split('\n').map(l => `- [ ] ${l}`).join('\n') : `\n- [ ] `; cursorOffset = replacement.length; break;
      case 'quote': replacement = selected ? selected.split('\n').map(l => `> ${l}`).join('\n') : `\n> `; cursorOffset = replacement.length; break;
      case 'code': replacement = `\`${selected || 'code'}\``; cursorOffset = selected ? replacement.length : 1; break;
      case 'codeblock': replacement = `\n\`\`\`\n${selected || ''}\n\`\`\`\n`; cursorOffset = replacement.length - 5; break;
      case 'hr': replacement = `\n---\n`; cursorOffset = replacement.length; break;
      case 'timestamp': replacement = new Date().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }); cursorOffset = replacement.length; break;
    }

    ta.value = val.slice(0, start) + replacement + val.slice(end);
    ta.focus();
    ta.setSelectionRange(start + cursorOffset, start + cursorOffset);
    updateCurrentNote({ content: ta.value }, true);
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast('Copied'))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const tmp = document.createElement('textarea');
    tmp.value = text;
    tmp.style.position = 'fixed';
    tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.select();
    try {
      document.execCommand('copy');
      showToast('Copied');
    } catch (e) {
      showToast('Copy failed');
    }
    tmp.remove();
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Event Listeners
  els.themeToggleBtn.addEventListener('click', () => {
    state.ui.theme = state.ui.theme === 'dark' ? 'light' : 'dark';
    persistState();
    applyTheme();
  });

  els.toggleSidebarBtn.addEventListener('click', () => {
    if (window.innerWidth < 768) {
      state.ui.mobileSidebarOpen = !state.ui.mobileSidebarOpen;
    } else {
      state.ui.sidebarCollapsed = !state.ui.sidebarCollapsed;
      persistState();
    }
    syncSidebarVisibility();
  });

  els.closeSidebarBtn.addEventListener('click', () => {
    state.ui.mobileSidebarOpen = false;
    syncSidebarVisibility();
  });

  els.sidebarBackdrop.addEventListener('click', () => {
    state.ui.mobileSidebarOpen = false;
    syncSidebarVisibility();
  });

  els.newNoteBtn.addEventListener('click', () => createNote(null));
  els.emptyNewNoteBtn.addEventListener('click', () => createNote(null));

  els.templateMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const wasHidden = els.templateDropdown.classList.contains('hidden');
    closeAllDropdowns();
    if (wasHidden) els.templateDropdown.classList.remove('hidden');
  });

  els.templateDropdown.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-template]');
    if (btn) createNote(btn.dataset.template);
  });

  els.viewSelect.addEventListener('change', (e) => {
    state.ui.view = e.target.value;
    persistState();
    renderAll();
  });

  els.toggleFiltersBtn.addEventListener('click', () => {
    state.ui.filtersOpen = !state.ui.filtersOpen;
    persistState();
    renderSidebarFilters();
    if (window.lucide) lucide.createIcons();
  });

  els.filtersDrawer.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-delete-folder]');
    if (delBtn) {
      e.stopPropagation();
      const folderId = delBtn.dataset.deleteFolder;
      const folder = state.folders.find(f => f.id === folderId);
      if (!folder) return;
      openConfirm(
        `Delete "${folder.name}"?`,
        'Notes in this folder will move to your first remaining folder.',
        () => {
          state.folders = state.folders.filter(f => f.id !== folderId);
          const fallbackId = state.folders[0].id;
          state.notes.forEach(n => { if (n.folderId === folderId) n.folderId = fallbackId; });
          if (state.ui.view === `folder:${folderId}`) state.ui.view = 'all';
          persistState();
          renderAll();
          showToast('Folder deleted');
        }
      );
      return;
    }

    const viewBtn = e.target.closest('[data-view]');
    if (viewBtn) {
      state.ui.view = viewBtn.dataset.view;
      persistState();
      renderAll();
      return;
    }

    const tagBtn = e.target.closest('[data-tag]');
    if (tagBtn) {
      const clicked = tagBtn.dataset.tag;
      state.ui.selectedTag = state.ui.selectedTag === clicked ? null : clicked;
      persistState();
      renderAll();
    }
  });

  els.clearTagFilterBtn.addEventListener('click', () => {
    state.ui.selectedTag = null;
    persistState();
    renderAll();
  });

  els.activeFilterBar.addEventListener('click', (e) => {
    if (e.target.id === 'inlineClearTag') {
      state.ui.selectedTag = null;
      persistState();
      renderAll();
    }
  });

  els.addFolderBtn.addEventListener('click', () => {
    els.folderNameInput.value = '';
    els.folderModal.classList.remove('hidden');
    setTimeout(() => els.folderNameInput.focus(), 40);
  });

  function closeFolderModal() { els.folderModal.classList.add('hidden'); }
  els.closeFolderModalBtn.addEventListener('click', closeFolderModal);
  els.cancelFolderBtn.addEventListener('click', closeFolderModal);

  els.folderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = els.folderNameInput.value.trim();
    if (!name) return;
    if (state.folders.some(f => f.name.toLowerCase() === name.toLowerCase())) {
      showToast('Folder already exists');
      return;
    }
    const folder = { id: uid('folder'), name };
    state.folders.push(folder);
    state.ui.view = `folder:${folder.id}`;
    persistState();
    closeFolderModal();
    renderAll();
    showToast(`Created "${name}"`);
  });

  els.confirmCancelBtn.addEventListener('click', closeConfirm);
  els.confirmOkBtn.addEventListener('click', () => {
    const fn = confirmCallback;
    closeConfirm();
    if (fn) fn();
  });

  els.shortcutsBtn.addEventListener('click', () => els.shortcutsModal.classList.remove('hidden'));
  els.closeShortcutsBtn.addEventListener('click', () => els.shortcutsModal.classList.add('hidden'));

  els.exportBackupBtn.addEventListener('click', () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), folders: state.folders, notes: state.notes }, null, 2);
    downloadFile(`folio-backup-${new Date().toISOString().slice(0, 10)}.json`, payload, 'application/json');
    showToast('Backup saved');
  });

  els.importBackupBtn.addEventListener('click', () => els.importFileInput.click());
  els.importFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.notes) || !Array.isArray(parsed.folders)) throw new Error('Invalid');
        state.folders = parsed.folders.length ? parsed.folders : state.folders;
        state.notes = parsed.notes;
        state.ui.view = 'all';
        state.ui.selectedTag = null;
        state.ui.selectedNoteId = state.notes[0] ? state.notes[0].id : null;
        persistState();
        renderAll();
        showToast(`Imported ${state.notes.length} notes`);
      } catch (err) {
        showToast('Invalid JSON backup');
      }
      els.importFileInput.value = '';
    };
    reader.readAsText(file);
  });

  els.searchInput.addEventListener('input', (e) => {
    state.ui.searchQuery = e.target.value;
    renderNotesList();
    renderEditor();
    if (window.lucide) lucide.createIcons();
  });

  els.clearSearchBtn.addEventListener('click', () => {
    state.ui.searchQuery = '';
    els.searchInput.focus();
    renderNotesList();
    renderEditor();
    if (window.lucide) lucide.createIcons();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.ui.sortBy = e.target.value;
    persistState();
    renderNotesList();
    if (window.lucide) lucide.createIcons();
  });

  els.emptyTrashBtn.addEventListener('click', () => {
    const count = state.notes.filter(n => n.trashed).length;
    if (!count) return;
    openConfirm('Empty Trash?', `Permanently delete ${count} ${count === 1 ? 'note' : 'notes'}?`, () => {
      state.notes = state.notes.filter(n => !n.trashed);
      persistState();
      renderAll();
      showToast('Trash emptied');
    });
  });

  els.notesList.addEventListener('click', (e) => {
    const card = e.target.closest('[data-note-id]');
    if (!card) return;
    state.ui.selectedNoteId = card.dataset.noteId;
    state.ui.mobileSidebarOpen = false;
    persistState();
    syncSidebarVisibility();
    renderNotesList();
    renderEditor();
    if (window.lucide) lucide.createIcons();
  });

  els.noteFolderSelect.addEventListener('change', (e) => {
    updateCurrentNote({ folderId: e.target.value }, true);
    showToast(`Moved to ${getFolderName(e.target.value)}`);
  });

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.ui.editorMode = btn.dataset.mode;
      persistState();
      renderEditor();
    });
  });

  els.pinNoteBtn.addEventListener('click', () => {
    const note = getSelectedNote();
    if (!note || note.trashed) return;
    updateCurrentNote({ pinned: !note.pinned }, true);
    renderEditor();
  });

  els.favNoteBtn.addEventListener('click', () => {
    const note = getSelectedNote();
    if (!note || note.trashed) return;
    updateCurrentNote({ favorite: !note.favorite }, true);
    renderEditor();
  });

  els.moreActionsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const wasHidden = els.moreActionsMenu.classList.contains('hidden');
    closeAllDropdowns();
    if (wasHidden) els.moreActionsMenu.classList.remove('hidden');
  });

  els.colorPalette.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-color]');
    if (!btn) return;
    updateCurrentNote({ color: btn.dataset.color }, true);
    closeAllDropdowns();
  });

  els.copyNoteBtn.addEventListener('click', () => {
    const note = getSelectedNote();
    if (!note) return;
    copyTextToClipboard(`# ${note.title || 'Untitled'}\n\n${note.content || ''}`);
    closeAllDropdowns();
  });

  els.exportMdBtn.addEventListener('click', () => {
    const note = getSelectedNote();
    if (!note) return;
    const slug = (note.title || 'untitled').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'note';
    downloadFile(`${slug}.md`, `# ${note.title || 'Untitled'}\n\n${note.content || ''}`, 'text/markdown;charset=utf-8');
    closeAllDropdowns();
    showToast(`Exported ${slug}.md`);
  });

  els.duplicateNoteBtn.addEventListener('click', () => {
    const note = getSelectedNote();
    if (!note) return;
    const now = Date.now();
    const copy = {
      ...note,
      id: uid('note'),
      title: `${note.title || 'Untitled'} (Copy)`,
      tags: [...(note.tags || [])],
      pinned: false,
      trashed: false,
      archived: false,
      createdAt: now,
      updatedAt: now
    };
    state.notes.unshift(copy);
    state.ui.selectedNoteId = copy.id;
    if (state.ui.view === 'trash' || state.ui.view === 'archive') state.ui.view = 'all';
    persistState();
    closeAllDropdowns();
    renderAll();
    showToast('Duplicated');
  });

  els.archiveNoteBtn.addEventListener('click', () => {
    const note = getSelectedNote();
    if (!note || note.trashed) return;
    note.archived = !note.archived;
    note.pinned = false;
    note.updatedAt = Date.now();
    persistState();
    closeAllDropdowns();
    renderAll();
    showToast(note.archived ? 'Archived' : 'Unarchived');
  });

  els.trashNoteBtn.addEventListener('click', () => {
    const note = getSelectedNote();
    if (!note) return;
    note.trashed = true;
    note.pinned = false;
    note.updatedAt = Date.now();
    persistState();
    closeAllDropdowns();
    renderAll();
    showToast('Moved to Trash');
  });

  els.restoreNoteBtn.addEventListener('click', () => {
    const note = getSelectedNote();
    if (!note) return;
    note.trashed = false;
    note.updatedAt = Date.now();
    persistState();
    renderAll();
    showToast('Restored');
  });

  els.deleteForeverBtn.addEventListener('click', () => {
    const note = getSelectedNote();
    if (!note) return;
    openConfirm('Delete permanently?', `"${note.title || 'Untitled'}" cannot be recovered.`, () => {
      state.notes = state.notes.filter(n => n.id !== note.id);
      persistState();
      renderAll();
      showToast('Deleted');
    });
  });

  els.noteTitleInput.addEventListener('input', (e) => updateCurrentNote({ title: e.target.value }, true));
  els.noteContentInput.addEventListener('input', (e) => updateCurrentNote({ content: e.target.value }, true));

  function addTagFromInput() {
    const note = getSelectedNote();
    if (!note || note.trashed) return;
    const cleaned = els.tagInput.value.trim().toLowerCase().replace(/^#/, '').replace(/[^a-z0-9-_]/g, '');
    els.tagInput.value = '';
    if (!cleaned) return;
    const tags = note.tags || [];
    if (!tags.includes(cleaned)) {
      updateCurrentNote({ tags: [...tags, cleaned] }, true);
      renderEditor();
    }
  }

  els.tagInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTagFromInput();
    }
  });
  els.tagInput.addEventListener('blur', addTagFromInput);

  els.noteTagsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-tag]');
    if (!btn) return;
    const note = getSelectedNote();
    if (!note || note.trashed) return;
    updateCurrentNote({ tags: (note.tags || []).filter(t => t !== btn.dataset.removeTag) }, true);
    renderEditor();
  });

  els.formattingToolbar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fmt]');
    if (btn) applyFormatting(btn.dataset.fmt);
  });

  els.markdownPreview.addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"][data-task-line]');
    if (!cb) return;
    const note = getSelectedNote();
    if (!note || note.trashed) { cb.checked = !cb.checked; return; }
    const lineIdx = Number(cb.dataset.taskLine);
    const lines = (note.content || '').split('\n');
    if (lines[lineIdx] !== undefined) {
      lines[lineIdx] = cb.checked
        ? lines[lineIdx].replace(/\[ \]/, '[x]')
        : lines[lineIdx].replace(/\[[xX]\]/, '[ ]');
      const updated = lines.join('\n');
      els.noteContentInput.value = updated;
      updateCurrentNote({ content: updated }, true);
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#templateMenuBtn') && !e.target.closest('#templateDropdown')) {
      els.templateDropdown.classList.add('hidden');
    }
    if (!e.target.closest('#moreActionsBtn') && !e.target.closest('#moreActionsMenu')) {
      els.moreActionsMenu.classList.add('hidden');
    }
  });

  document.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'Escape') {
      closeAllDropdowns();
      closeFolderModal();
      closeConfirm();
      els.shortcutsModal.classList.add('hidden');
      state.ui.mobileSidebarOpen = false;
      syncSidebarVisibility();
      return;
    }
    if (mod && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (window.innerWidth < 768) {
        state.ui.mobileSidebarOpen = true;
      } else {
        state.ui.sidebarCollapsed = false;
      }
      syncSidebarVisibility();
      els.searchInput.focus();
      els.searchInput.select();
      return;
    }
    if (mod && e.key === '\\') {
      e.preventDefault();
      state.ui.sidebarCollapsed = !state.ui.sidebarCollapsed;
      persistState();
      syncSidebarVisibility();
      return;
    }
    if (e.altKey && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      createNote(null);
      return;
    }
    if (mod && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      state.ui.editorMode = state.ui.editorMode === 'preview' ? 'edit' : 'preview';
      persistState();
      renderEditor();
      return;
    }
    if (mod && e.key === '/') {
      e.preventDefault();
      els.shortcutsModal.classList.toggle('hidden');
      return;
    }
    if (document.activeElement === els.noteContentInput && mod) {
      if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        applyFormatting('bold');
      } else if (e.key.toLowerCase() === 'i') {
        e.preventDefault();
        applyFormatting('italic');
      }
    }
  });

  window.addEventListener('resize', () => {
    syncSidebarVisibility();
    renderEditor();
  });

  renderAll();
})();
