import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Folder as FolderIcon,
  FolderPlus,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

/**
 * Data model for a single SnipMark note/snippet.
 */
export interface Snippet {
  id: string;
  title: string;
  tag: string;
  content: string;
  folderId?: string | null;
}

/**
 * Data model for a sidebar folder.
 */
export interface Folder {
  id: string;
  name: string;
}

const SNIPPETS_STORAGE_KEY = 'snipmark-snippets';
const FOLDERS_STORAGE_KEY = 'snipmark-folders';
const THEME_STORAGE_KEY = 'snipmark-dark-mode';

const DEFAULT_FOLDERS: Folder[] = [
  { id: 'folder-react', name: 'React' },
  { id: 'folder-notes', name: 'Notes' },
];

const DEFAULT_SNIPPETS: Snippet[] = [
  {
    id: 'snippet-welcome',
    title: 'Welcome to SnipMark',
    tag: 'guide',
    folderId: 'folder-notes',
    content: `# Welcome to SnipMark
Write Markdown notes and code snippets on the left, and preview them live on the right.

## Inline Sizing & Line Breaks
You can make a #word# bigger or ######tiny###### inside a sentence<br>and use [h3]medium[/h3] tags too.

> **Tip:** Click **Download Note** to save the rendered preview as a \`.txt\` file so you can open it in any note app.

\`\`\`tsx
const greeting = 'Hello SnipMark!';
console.log(greeting);
\`\`\``,
  },
];

/**
 * Escapes HTML special characters to prevent XSS in inline formatting.
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Converts inline formatting tokens into safe HTML:
 * - <br> line breaks
 * - [h1]...[h6] and <h1>...<h6> inline sizing
 * - #word# .. ######word###### inline sizing
 * - **bold**, `code`, and #tags
 */
function renderInlineMarkdown(rawLine: string): string {
  let html = escapeHtml(rawLine);

  // Restore explicit <br> tags (case-insensitive)
  html = html.replace(/&lt;br\s*\/?&gt;/gi, '<br />');

  // Restore explicit [h1]..[h6] and <h1>..<h6> tags
  for (let level = 6; level >= 1; level--) {
    const sizeClasses: Record<number, string> = {
      1: 'text-3xl font-bold',
      2: 'text-2xl font-bold',
      3: 'text-xl font-semibold',
      4: 'text-lg font-semibold',
      5: 'text-base font-semibold',
      6: 'text-xs font-semibold uppercase tracking-wide',
    };
    const cls = sizeClasses[level];

    const bracketRegex = new RegExp(
      `\\[h${level}\\]([\\s\\S]*?)\\[/h${level}\\]`,
      'gi'
    );
    html = html.replace(
      bracketRegex,
      `<span class="${cls}">$1</span>`
    );

    const htmlTagRegex = new RegExp(
      `&lt;h${level}&gt;([\\s\\S]*?)&lt;/h${level}&gt;`,
      'gi'
    );
    html = html.replace(
      htmlTagRegex,
      `<span class="${cls}">$1</span>`
    );

    // Inline #word# .. ######word###### sizing
    const hashInlineRegex = new RegExp(
      `(?<!\\S)# {0}${level === 1 ? '' : ''}`.replace('# {0}', '#'.repeat(level)) +
      `([^#\\n]+?)` +
      `#`.repeat(level) +
      `(?!\\w)`,
      'g'
    );
    html = html.replace(
      hashInlineRegex,
      `<span class="${cls}">$1</span>`
    );
  }

  // Inline code (`code`)
  html = html.replace(
    /`([^`\n]+)`/g,
    '<code class="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-xs text-rose-600 dark:bg-slate-800 dark:text-rose-300">$1</code>'
  );

  // Bold (**text**)
  html = html.replace(
    /\*\*([^*\n]+)\*\*/g,
    '<strong class="font-semibold text-slate-900 dark:text-white">$1</strong>'
  );

  return html;
}

/**
 * Code block component with copy-to-clipboard feedback.
 */
function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-slate-400">
        <span className="font-mono uppercase tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-2.5 py-1 text-slate-200 transition-colors hover:bg-slate-700"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100 sm:text-sm">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/**
 * Live Markdown preview supporting h1-h6 headings, blockquotes, fenced code blocks,
 * inline sizing, and <br> breaks.
 */
function MarkdownPreview({ content }: { content: string }) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const language = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      elements.push(
        <CodeBlock key={`code-${i}`} language={language} code={codeLines.join('\n')} />
      );
      i += 1;
      continue;
    }

    // Headings h6 down to h1
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const headingClasses: Record<number, string> = {
        1: 'mt-2 mb-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white',
        2: 'mt-5 mb-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white',
        3: 'mt-4 mb-2 text-xl font-semibold text-slate-900 dark:text-white',
        4: 'mt-4 mb-2 text-lg font-semibold text-slate-800 dark:text-slate-100',
        5: 'mt-3 mb-1.5 text-base font-semibold text-slate-800 dark:text-slate-100',
        6: 'mt-3 mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400',
      };
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      elements.push(
        <Tag
          key={`h-${i}`}
          className={headingClasses[level]}
          dangerouslySetInnerHTML={{ __html: renderInlineMarkdown(text) }}
        />
      );
      i += 1;
      continue;
    }

    // Blockquote
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      elements.push(
        <blockquote
          key={`bq-${i}`}
          className="my-3 rounded-r-lg border-l-4 border-indigo-500 bg-indigo-50/70 px-4 py-2.5 text-sm text-slate-700 dark:bg-indigo-950/40 dark:text-slate-200"
          dangerouslySetInnerHTML={{
            __html: quoteLines.map(renderInlineMarkdown).join('<br />'),
          }}
        />
      );
      continue;
    }

    // Empty line spacer
    if (line.trim() === '') {
      elements.push(<div key={`sp-${i}`} className="h-3" />);
      i += 1;
      continue;
    }

    // Standard paragraph
    elements.push(
      <p
        key={`p-${i}`}
        className="my-1.5 text-sm leading-7 text-slate-700 dark:text-slate-200 sm:text-base"
        dangerouslySetInnerHTML={{ __html: renderInlineMarkdown(line) }}
      />
    );
    i += 1;
  }

  return <article className="mx-auto max-w-3xl">{elements}</article>;
}

export default function App() {
  // Persistent dark mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved !== null) return saved === 'true';
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  // Persistent folders state
  const [folders, setFolders] = useState<Folder[]>(() => {
    try {
      const saved = localStorage.getItem(FOLDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Folder[]) : DEFAULT_FOLDERS;
    } catch {
      return DEFAULT_FOLDERS;
    }
  });

  // Persistent snippets state
  const [snippets, setSnippets] = useState<Snippet[]>(() => {
    try {
      const saved = localStorage.getItem(SNIPPETS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Snippet[]) : DEFAULT_SNIPPETS;
    } catch {
      return DEFAULT_SNIPPETS;
    }
  });

  const [activeId, setActiveId] = useState<string | null>(() => {
    return snippets[0]?.id ?? null;
  });
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'write' | 'preview'>('write');
  const [previewDownloaded, setPreviewDownloaded] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  // Auto-save snippets
  useEffect(() => {
    try {
      localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(snippets));
    } catch {
      // Ignore storage errors
    }
  }, [snippets]);

  // Auto-save folders
  useEffect(() => {
    try {
      localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(folders));
    } catch {
      // Ignore storage errors
    }
  }, [folders]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const activeSnippet = useMemo(
    () => snippets.find((s) => s.id === activeId) ?? null,
    [snippets, activeId]
  );

  const filteredSnippets = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return snippets;
    return snippets.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q)
    );
  }, [snippets, search]);

  const handleCreateSnippet = (folderId: string | null = null) => {
    const newSnippet: Snippet = {
      id: `snippet-${Date.now()}`,
      title: 'Untitled Note',
      tag: 'notes',
      content: '# Untitled Note\n\nStart writing...',
      folderId,
    };
    setSnippets((prev) => [newSnippet, ...prev]);
    setActiveId(newSnippet.id);
    setSidebarOpen(false);
    setMobileTab('write');
  };

  const handleUpdateSnippet = (patch: Partial<Snippet>) => {
    if (!activeSnippet) return;
    setSnippets((prev) =>
      prev.map((item) => (item.id === activeSnippet.id ? { ...item, ...patch } : item))
    );
  };

  const handleDeleteSnippet = (id: string) => {
    setSnippets((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id ?? null);
      }
      return next;
    });
    setConfirmDeleteId(null);
  };

  const handleCreateFolder = () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const created: Folder = {
      id: `folder-${Date.now()}`,
      name: trimmed,
    };
    setFolders((prev) => [...prev, created]);
    setNewFolderName('');
    setShowNewFolder(false);
  };

  const handleExport = () => {
    const data = JSON.stringify({ folders, snippets }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `snipmark-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPreview = () => {
    if (!activeSnippet || !previewRef.current) return;

    const safeTitle =
      (activeSnippet.title.trim() || 'snipmark-note')
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'snipmark-note';

    // Convert the rendered preview into clean plain text so note apps open it easily
    const plainText = (previewRef.current.innerText || activeSnippet.content).trim();

    try {
      const blob = new Blob([plainText], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // .txt lets Windows/macOS show "Open with..." for note apps instead of defaulting to code editors
      a.download = `${safeTitle}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      setPreviewDownloaded(true);
      setTimeout(() => setPreviewDownloaded(false), 2000);
    } catch {
      setPreviewDownloaded(false);
    }
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as {
          folders?: Folder[];
          snippets?: Snippet[];
        };
        if (Array.isArray(parsed.folders)) {
          setFolders(parsed.folders);
        }
        if (Array.isArray(parsed.snippets)) {
          setSnippets(parsed.snippets);
          setActiveId(parsed.snippets[0]?.id ?? null);
        }
      } catch {
        // Invalid JSON backup ignored safely
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const renderSnippetRow = (snippet: Snippet) => {
    const isActive = snippet.id === activeId;
    const isConfirming = confirmDeleteId === snippet.id;

    return (
      <div
        key={snippet.id}
        className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors ${isActive
            ? 'bg-indigo-600 text-white'
            : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
      >
        <button
          type="button"
          onClick={() => {
            setActiveId(snippet.id);
            setSidebarOpen(false);
          }}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <FileText size={15} className="shrink-0 opacity-80" />
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{snippet.title || 'Untitled Note'}</div>
            {snippet.tag && (
              <div
                className={`truncate text-[11px] ${isActive ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'
                  }`}
              >
                #{snippet.tag}
              </div>
            )}
          </div>
        </button>

        {isConfirming ? (
          <div className="ml-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleDeleteSnippet(snippet.id)}
              className="rounded bg-rose-600 px-1.5 py-0.5 text-[11px] font-medium text-white hover:bg-rose-700"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="rounded bg-slate-500/30 px-1.5 py-0.5 text-[11px] hover:bg-slate-500/50"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDeleteId(snippet.id)}
            title="Delete note"
            className={`ml-1 rounded p-1 opacity-0 transition-opacity group-hover:opacity-100 ${isActive
                ? 'hover:bg-indigo-500 text-white'
                : 'hover:bg-slate-300/70 text-slate-500 dark:hover:bg-slate-700 dark:text-slate-400'
              }`}
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-slate-50 transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              S
            </span>
            <span className="text-base font-bold tracking-tight">SnipMark</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowNewFolder((prev) => !prev)}
              title="New folder"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <FolderPlus size={17} />
            </button>
            <button
              type="button"
              onClick={() => handleCreateSnippet(null)}
              title="New note"
              className="rounded-lg bg-indigo-600 p-1.5 text-white hover:bg-indigo-700"
            >
              <Plus size={17} />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 md:hidden"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="p-3">
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes or #tags..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-9 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          {showNewFolder && (
            <div className="mt-2 flex gap-1.5">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
                placeholder="Folder name..."
                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="button"
                onClick={handleCreateFolder}
                className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Add
              </button>
            </div>
          )}
        </div>

        {/* Folders & Notes List */}
        <div className="flex-1 space-y-3 overflow-y-auto px-3 pb-3">
          {folders.map((folder) => {
            const folderSnippets = filteredSnippets.filter((s) => s.folderId === folder.id);
            const isCollapsed = !!collapsedFolders[folder.id];

            return (
              <div key={folder.id}>
                <div className="flex items-center justify-between px-1 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedFolders((prev) => ({
                        ...prev,
                        [folder.id]: !prev[folder.id],
                      }))
                    }
                    className="flex items-center gap-1.5 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                    <FolderIcon size={14} />
                    <span>{folder.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCreateSnippet(folder.id)}
                    title={`New note in ${folder.name}`}
                    className="rounded p-0.5 hover:bg-slate-200 dark:hover:bg-slate-800"
                  >
                    <Plus size={13} />
                  </button>
                </div>
                {!isCollapsed && (
                  <div className="mt-1 space-y-0.5">
                    {folderSnippets.length > 0 ? (
                      folderSnippets.map(renderSnippetRow)
                    ) : (
                      <div className="px-3 py-1.5 text-xs text-slate-400">Empty folder</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Unfiled Notes */}
          <div>
            <div className="px-1 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Notes
            </div>
            <div className="mt-1 space-y-0.5">
              {filteredSnippets.filter((s) => !s.folderId).map(renderSnippetRow)}
            </div>
          </div>
        </div>

        {/* Backup Footer */}
        <div className="flex items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-800">
          <button
            type="button"
            onClick={handleExport}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download size={14} />
            <span>Export</span>
          </button>
          <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
            <Upload size={14} />
            <span>Import</span>
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </aside>

      {/* Main Content */}
      {activeSnippet ? (
        <main className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
              >
                <Menu size={18} />
              </button>
              <input
                type="text"
                value={activeSnippet.title}
                onChange={(e) => handleUpdateSnippet({ title: e.target.value })}
                placeholder="Note title..."
                className="min-w-0 flex-1 bg-transparent text-base font-semibold outline-none sm:text-lg"
              />
              <input
                type="text"
                value={activeSnippet.tag}
                onChange={(e) => handleUpdateSnippet({ tag: e.target.value })}
                placeholder="tag"
                className="hidden w-28 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 sm:block"
              />
            </div>

            <div className="flex items-center gap-2">
              {/* Mobile Write/Preview Switcher */}
              <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800 md:hidden">
                <button
                  type="button"
                  onClick={() => setMobileTab('write')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${mobileTab === 'write'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                    }`}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('preview')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${mobileTab === 'preview'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                    }`}
                >
                  Preview
                </button>
              </div>

              <button
                type="button"
                onClick={handleDownloadPreview}
                title="Download preview as a plain-text note (.txt)"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {previewDownloaded ? <Check size={16} /> : <Download size={16} />}
                <span className="hidden sm:inline">
                  {previewDownloaded ? 'Saved!' : 'Download Note'}
                </span>
              </button>

              <button
                type="button"
                onClick={toggleDarkMode}
                title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </header>

          {/* Split Editor & Preview */}
          <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-2">
            <div
              className={`h-full border-b border-slate-200 dark:border-slate-800 md:border-r md:border-b-0 ${mobileTab === 'write' ? 'block' : 'hidden md:block'
                }`}
            >
              <textarea
                ref={editorRef}
                value={activeSnippet.content}
                onChange={(e) => handleUpdateSnippet({ content: e.target.value })}
                placeholder="Write Markdown or code here..."
                className="h-full w-full resize-none bg-white p-4 font-mono text-sm leading-relaxed text-slate-800 outline-none dark:bg-slate-950 dark:text-slate-100 sm:p-6"
              />
            </div>

            <div
              ref={previewRef}
              className={`h-full overflow-y-auto bg-slate-50 p-4 text-slate-800 transition-colors dark:bg-slate-900 dark:text-slate-50 sm:p-6 md:block ${mobileTab === 'preview' ? 'block' : 'hidden'
                }`}
            >
              <MarkdownPreview content={activeSnippet.content} />
            </div>
          </div>
        </main>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">No note selected.</p>
          <button
            type="button"
            onClick={() => handleCreateSnippet(null)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={16} />
            <span>Create Note</span>
          </button>
        </div>
      )}
    </div>
  );
}