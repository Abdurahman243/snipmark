import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  FileText,
  Folder as FolderIcon,
  FolderPlus,
  Plus,
  Search,
  Trash2,
  Download,
  Upload,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Copy,
  Check,
  Eye,
  Edit3,
  FileDown,
} from 'lucide-react';

interface Folder {
  id: string;
  name: string;
}

interface Snippet {
  id: string;
  title: string;
  tag: string;
  folderId: string | null;
  updatedAt: number;
  content: string;
}

const SNIPPETS_KEY = 'snipmark-snippets';
const FOLDERS_KEY = 'snipmark-folders';
const THEME_KEY = 'snipmark-theme';

const DEFAULT_FOLDERS: Folder[] = [
  { id: 'folder-js', name: 'JavaScript' },
  { id: 'folder-react', name: 'React' },
];

const DEFAULT_SNIPPETS: Snippet[] = [
  {
    id: 'snip-welcome',
    title: 'Welcome to SnipMark',
    tag: '',
    folderId: null,
    updatedAt: Date.now(),
    content: [
      '# Welcome to SnipMark',
      '',
      'A fast, clean **Markdown** note & code-snippet manager.',
      '',
      '## Code Example',
      '```tsx',
      'export function greet(name: string) {',
      '  return `Hello, ${name}!`;',
      '}',
      '```',
      '',
      '> Tip: Use the sidebar to create folders, filter notes, or export your backups.',
    ].join('\n'),
  },
];

function formatInlineText(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|<br\s*\/?>|(#{1,7})([^#\n]+?)\2)/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIndex = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (match[2] && match[3]) {
      const level = match[2].length;
      const inlineSizeClasses: Record<number, string> = {
        1: 'text-3xl font-bold text-slate-900 dark:text-white',
        2: 'text-2xl font-semibold text-slate-900 dark:text-white',
        3: 'text-xl font-semibold text-slate-900 dark:text-slate-100',
        4: 'text-lg font-semibold text-slate-800 dark:text-slate-100',
        5: 'text-base font-semibold text-slate-800 dark:text-slate-200',
        6: 'text-xs font-semibold text-slate-600 dark:text-slate-400',
        7: 'uppercase',
      };
      parts.push(
        <span key={`ih-${keyIndex++}`} className={inlineSizeClasses[level]}>
          {match[3]}
        </span>
      );
    } else if (/^<br\s*\/?>$/i.test(token)) {
      parts.push(<br key={`br-${keyIndex++}`} />);
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${keyIndex++}`} className="font-semibold text-slate-900 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`c-${keyIndex++}`}
          className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[0.85em] text-indigo-700 dark:bg-slate-800 dark:text-indigo-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`i-${keyIndex++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

interface CodeBlockProps {
  language: string;
  code: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3.5 py-1.5 text-xs text-slate-400">
        <span className="font-mono uppercase tracking-wide">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed sm:text-sm">
        <code>{code}</code>
      </pre>
    </div>
  );
};

interface MarkdownPreviewProps {
  content: string;
}

const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({ content }) => {
  const blocks = useMemo(() => {
    const lines = content.split(/\r?\n/);
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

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

      const headingMatch = /^(#{1,6})\s+(.*)$/.exec(line);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const text = headingMatch[2];
        const headingClasses: Record<number, string> = {
          1: 'mt-2 mb-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white',
          2: 'mt-5 mb-2.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white',
          3: 'mt-4 mb-2 text-xl font-semibold text-slate-900 dark:text-slate-100',
          4: 'mt-3 mb-1.5 text-lg font-semibold text-slate-800 dark:text-slate-100',
          5: 'mt-3 mb-1 text-base font-semibold text-slate-800 dark:text-slate-200',
          6: 'mt-2 mb-1 text-sm font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400',
        };
        elements.push(
          <div key={`h-${i}`} className={headingClasses[level]}>
            {formatInlineText(text)}
          </div>
        );
        i += 1;
        continue;
      }

      if (line.trim().startsWith('>')) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        elements.push(
          <blockquote
            key={`q-${i}`}
            className="my-3 border-l-4 border-indigo-500 bg-indigo-50/60 px-4 py-2 text-sm text-slate-700 dark:bg-indigo-950/30 dark:text-slate-300"
          >
            {quoteLines.map((ql, idx) => (
              <p key={idx} className={idx > 0 ? 'mt-1' : ''}>
                {formatInlineText(ql)}
              </p>
            ))}
          </blockquote>
        );
        continue;
      }

      if (line.trim() === '') {
        elements.push(<div key={`sp-${i}`} className="h-2.5" />);
        i += 1;
        continue;
      }

      elements.push(
        <p key={`p-${i}`} className="my-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-[15px]">
          {formatInlineText(line)}
        </p>
      );
      i += 1;
    }

    return elements;
  }, [content]);

  return <div className="mx-auto max-w-3xl">{blocks}</div>;
};

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return true;
    }
  });

  const [folders, setFolders] = useState<Folder[]>(() => {
    try {
      const saved = localStorage.getItem(FOLDERS_KEY);
      return saved ? (JSON.parse(saved) as Folder[]) : DEFAULT_FOLDERS;
    } catch {
      return DEFAULT_FOLDERS;
    }
  });

  const [snippets, setSnippets] = useState<Snippet[]>(() => {
    try {
      const saved = localStorage.getItem(SNIPPETS_KEY);
      return saved ? (JSON.parse(saved) as Snippet[]) : DEFAULT_SNIPPETS;
    } catch {
      return DEFAULT_SNIPPETS;
    }
  });

  const [activeId, setActiveId] = useState<string | null>(() => {
    return snippets[0]?.id ?? null;
  });

  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteFolderId, setConfirmDeleteFolderId] = useState<string | null>(null);
  const [addingFolder, setAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'write' | 'preview'>('write');
  const [toast, setToast] = useState<string | null>(null);
  const [moveSource, setMoveSource] = useState<{ type: 'folder' | 'snippet'; id: string } | null>(null);

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const lastTapRef = useRef<{ key: string; time: number } | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2000);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
    } catch {
      // Ignore storage errors
    }
  }, [folders]);

  useEffect(() => {
    try {
      localStorage.setItem(SNIPPETS_KEY, JSON.stringify(snippets));
    } catch {
      // Ignore storage errors
    }
  }, [snippets]);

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

  const uncategorizedSnippets = useMemo(
    () => filteredSnippets.filter((s) => !s.folderId || !folders.some((f) => f.id === s.folderId)),
    [filteredSnippets, folders]
  );

  const toggleFolder = (folderId: string) => {
    setOpenFolders((prev) => ({
      ...prev,
      [folderId]: !(prev[folderId] ?? true),
    }));
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const newFolder: Folder = {
      id: `folder-${Date.now()}`,
      name: trimmed,
    };
    setFolders((prev) => [...prev, newFolder]);
    setOpenFolders((prev) => ({ ...prev, [newFolder.id]: true }));
    setNewFolderName('');
    setAddingFolder(false);
    showToast('Folder created');
  };

  const handleCreateSnippet = (folderId: string | null = null) => {
    const newSnippet: Snippet = {
      id: `snip-${Date.now()}`,
      title: 'Untitled Note',
      tag: '',
      folderId,
      updatedAt: Date.now(),
      content: '# New Note\n\nWrite your thoughts or code here.',
    };
    setSnippets((prev) => [...prev, newSnippet]);
    setActiveId(newSnippet.id);
    if (folderId) {
      setOpenFolders((prev) => ({ ...prev, [folderId]: true }));
    }
    setSidebarOpen(false);
    setMobileTab('write');
  };

  const handleDoubleClickFolder = (folderId: string) => {
    setConfirmDeleteFolderId(null);
    if (!moveSource) {
      setMoveSource({ type: 'folder', id: folderId });
      showToast('Double-click another folder to swap');
      return;
    }

    if (moveSource.type === 'folder' && moveSource.id === folderId) {
      setMoveSource(null);
      showToast('Move cancelled');
      return;
    }

    if (moveSource.type === 'folder') {
      setFolders((prev) => {
        const fromIdx = prev.findIndex((f) => f.id === moveSource.id);
        const toIdx = prev.findIndex((f) => f.id === folderId);
        if (fromIdx === -1 || toIdx === -1) return prev;
        const next = [...prev];
        [next[fromIdx], next[toIdx]] = [next[toIdx], next[fromIdx]];
        return next;
      });
      setMoveSource(null);
      showToast('Folders swapped');
      return;
    }

    if (moveSource.type === 'snippet') {
      setSnippets((prev) =>
        prev.map((s) => (s.id === moveSource.id ? { ...s, folderId } : s))
      );
      setOpenFolders((prev) => ({ ...prev, [folderId]: true }));
      setMoveSource(null);
      showToast('Note moved to folder');
    }
  };

  const handleDoubleClickSnippet = (snippetId: string) => {
    setConfirmDeleteId(null);
    if (!moveSource) {
      setMoveSource({ type: 'snippet', id: snippetId });
      showToast('Double-click another note or folder to move');
      return;
    }

    if (moveSource.type === 'snippet' && moveSource.id === snippetId) {
      setMoveSource(null);
      showToast('Move cancelled');
      return;
    }

    if (moveSource.type === 'snippet') {
      setSnippets((prev) => {
        const fromIdx = prev.findIndex((s) => s.id === moveSource.id);
        const toIdx = prev.findIndex((s) => s.id === snippetId);
        if (fromIdx === -1 || toIdx === -1) return prev;
        const next = [...prev];
        const sourceItem = next[fromIdx];
        const targetItem = next[toIdx];
        next[fromIdx] = { ...targetItem, folderId: sourceItem.folderId };
        next[toIdx] = { ...sourceItem, folderId: targetItem.folderId };
        return next;
      });
      setMoveSource(null);
      showToast('Notes swapped');
      return;
    }

    if (moveSource.type === 'folder') {
      setMoveSource({ type: 'snippet', id: snippetId });
      showToast('Double-click another note or folder to move');
    }
  };

  const triggerIfDoubleTap = (key: string, action: () => void) => {
    const now = Date.now();
    const prev = lastTapRef.current;
    if (prev && prev.key === key && now - prev.time < 400) {
      lastTapRef.current = null;
      action();
    } else {
      lastTapRef.current = { key, time: now };
    }
  };

  const handleUpdateActive = (patch: Partial<Snippet>) => {
    if (!activeId) return;
    setSnippets((prev) =>
      prev.map((s) =>
        s.id === activeId ? { ...s, ...patch, updatedAt: Date.now() } : s
      )
    );
  };

  const handleDeleteSnippet = (id: string) => {
    setSnippets((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (activeId === id) {
        setActiveId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
    if (moveSource?.type === 'snippet' && moveSource.id === id) {
      setMoveSource(null);
    }
    setConfirmDeleteId(null);
    showToast('Deleted');
  };

  const handleDeleteFolder = (folderId: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== folderId));
    setSnippets((prev) =>
      prev.map((s) => (s.folderId === folderId ? { ...s, folderId: null } : s))
    );
    if (moveSource?.type === 'folder' && moveSource.id === folderId) {
      setMoveSource(null);
    }
    setConfirmDeleteFolderId(null);
    showToast('Folder deleted');
  };

  const handleExportJson = () => {
    try {
      const payload = JSON.stringify({ folders, snippets }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `snipmark-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup exported');
    } catch {
      showToast('Export failed');
    }
  };

  const handleExportTxt = () => {
    if (!activeSnippet) return;
    try {
      const blob = new Blob([activeSnippet.content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const safeTitle = (activeSnippet.title || 'note')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeTitle || 'note'}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Downloaded .txt');
    } catch {
      showToast('Download failed');
    }
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          setSnippets(parsed as Snippet[]);
          setActiveId((parsed[0] as Snippet | undefined)?.id ?? null);
          showToast('Imported snippets');
        } else if (parsed && Array.isArray(parsed.snippets)) {
          if (Array.isArray(parsed.folders)) {
            setFolders(parsed.folders as Folder[]);
          }
          setSnippets(parsed.snippets as Snippet[]);
          setActiveId((parsed.snippets[0] as Snippet | undefined)?.id ?? null);
          showToast('Backup restored');
        } else {
          showToast('Invalid backup file');
        }
      } catch {
        showToast('Could not read file');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const renderSnippetRow = (snippet: Snippet) => {
    const isActive = snippet.id === activeId;
    const isMoving = moveSource?.type === 'snippet' && moveSource.id === snippet.id;
    return (
      <div
        key={snippet.id}
        onDoubleClick={(e) => {
          e.stopPropagation();
          handleDoubleClickSnippet(snippet.id);
        }}
        title="Double-click to move or swap"
        className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-sm transition ${isActive
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800/80'
          } ${isMoving ? 'ring-2 ring-amber-400 ring-offset-1 dark:ring-offset-slate-900' : ''}`}
      >
        <button
          type="button"
          onClick={() => {
            setActiveId(snippet.id);
            setSidebarOpen(false);
            triggerIfDoubleTap(`snippet-${snippet.id}`, () =>
              handleDoubleClickSnippet(snippet.id)
            );
          }}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <FileText size={14} className={isActive ? 'text-indigo-100' : 'text-slate-400'} />
          <span className="truncate font-medium">{snippet.title || 'Untitled Note'}</span>
        </button>

        {confirmDeleteId === snippet.id ? (
          <div className="flex items-center gap-1 pl-1">
            <button
              type="button"
              onClick={() => handleDeleteSnippet(snippet.id)}
              className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-semibold text-white"
            >
              Del
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className={`rounded px-1 py-0.5 text-[10px] ${isActive
                  ? 'text-indigo-100 hover:bg-indigo-500'
                  : 'text-slate-500 hover:bg-slate-300 dark:hover:bg-slate-700'
                }`}
            >
              No
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDeleteId(snippet.id)}
            title="Delete note"
            aria-label="Delete note"
            className={`rounded p-1 opacity-0 transition group-hover:opacity-100 ${isActive
                ? 'text-indigo-100 hover:bg-indigo-500'
                : 'text-slate-400 hover:bg-rose-500/10 hover:text-rose-600'
              }`}
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 bg-slate-950/50 backdrop-blur-[1px] md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-slate-200 bg-slate-100 transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <FileText size={16} />
            </div>
            <span className="text-base font-bold tracking-tight">SnipMark</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleDarkMode}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 md:hidden"
              aria-label="Close sidebar"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="space-y-2.5 p-3">
          <div className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleCreateSnippet(null)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus size={14} />
              New Note
            </button>
            <button
              type="button"
              onClick={() => setAddingFolder((prev) => !prev)}
              title="New Folder"
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <FolderPlus size={14} />
            </button>
          </div>

          {addingFolder && (
            <form onSubmit={handleCreateFolder} className="flex gap-1.5 pt-1">
              <input
                type="text"
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name..."
                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Add
              </button>
            </form>
          )}
        </div>

        <nav className="flex-1 space-y-3 overflow-y-auto px-3 pb-4">
          {folders.map((folder) => {
            const isOpen = openFolders[folder.id] ?? true;
            const folderItems = filteredSnippets.filter((s) => s.folderId === folder.id);
            const isMovingFolder = moveSource?.type === 'folder' && moveSource.id === folder.id;

            return (
              <div key={folder.id} className="space-y-1">
                <div
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    handleDoubleClickFolder(folder.id);
                  }}
                  title="Double-click to move or swap"
                  className={`group flex items-center justify-between rounded-md px-1.5 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800/60 ${isMovingFolder ? 'ring-2 ring-amber-400 ring-offset-1 dark:ring-offset-slate-900' : ''
                    }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      toggleFolder(folder.id);
                      triggerIfDoubleTap(`folder-${folder.id}`, () =>
                        handleDoubleClickFolder(folder.id)
                      );
                    }}
                    className="flex flex-1 items-center gap-1.5 text-left"
                  >
                    {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    <FolderIcon size={13} />
                    <span className="truncate">{folder.name}</span>
                  </button>
                  {confirmDeleteFolderId === folder.id ? (
                    <div className="flex items-center gap-1 pl-1">
                      <button
                        type="button"
                        onClick={() => handleDeleteFolder(folder.id)}
                        className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-medium normal-case text-white"
                      >
                        Del
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteFolderId(null)}
                        className="rounded px-1 py-0.5 text-[10px] normal-case text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => handleCreateSnippet(folder.id)}
                        title={`Add note to ${folder.name}`}
                        className="rounded p-0.5 opacity-0 transition hover:bg-slate-300 group-hover:opacity-100 dark:hover:bg-slate-700"
                      >
                        <Plus size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteFolderId(folder.id)}
                        title={`Delete ${folder.name}`}
                        aria-label={`Delete ${folder.name}`}
                        className="rounded p-0.5 text-slate-400 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-600 group-hover:opacity-100"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
                </div>

                {isOpen && (
                  <div className="space-y-0.5 pl-2">
                    {folderItems.length > 0 ? (
                      folderItems.map(renderSnippetRow)
                    ) : (
                      <p className="px-2 py-1 text-[11px] italic text-slate-400">Empty folder</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div className="space-y-1">
            <div
              onDoubleClick={() => {
                if (moveSource?.type === 'snippet') {
                  setSnippets((prev) =>
                    prev.map((s) => (s.id === moveSource.id ? { ...s, folderId: null } : s))
                  );
                  setMoveSource(null);
                  showToast('Note moved to Other Notes');
                }
              }}
              className="px-1.5 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
            >
              Other Notes
            </div>
            <div className="space-y-0.5">
              {uncategorizedSnippets.length > 0 ? (
                uncategorizedSnippets.map(renderSnippetRow)
              ) : (
                <p className="px-2 py-1 text-[11px] italic text-slate-400">No notes found</p>
              )}
            </div>
          </div>
        </nav>

        <div className="flex items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-800">
          <button
            type="button"
            onClick={handleExportJson}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download size={13} />
            Export
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload size={13} />
            Import
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
          >
            <Menu size={18} />
          </button>

          {activeSnippet ? (
            <>
              <input
                type="text"
                value={activeSnippet.title}
                onChange={(e) => handleUpdateActive({ title: e.target.value })}
                placeholder="Note title..."
                className="min-w-0 flex-1 bg-transparent text-base font-semibold outline-none placeholder:text-slate-400"
              />
              <input
                type="text"
                value={activeSnippet.tag}
                onChange={(e) => handleUpdateActive({ tag: e.target.value })}
                placeholder="tag"
                aria-label="Tag"
                className="hidden w-28 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs outline-none placeholder:text-slate-400 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 sm:block"
              />
              <button
                type="button"
                onClick={handleExportTxt}
                title="Download as .txt"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <FileDown size={14} />
                <span className="hidden sm:inline">.txt</span>
              </button>
            </>
          ) : (
            <span className="text-sm text-slate-400">Select or create a note</span>
          )}
        </header>

        {activeSnippet && (
          <div className="flex border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 md:hidden">
            <button
              type="button"
              onClick={() => setMobileTab('write')}
              className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2 text-xs font-medium ${mobileTab === 'write'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500'
                }`}
            >
              <Edit3 size={13} />
              Write
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2 text-xs font-medium ${mobileTab === 'preview'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500'
                }`}
            >
              <Eye size={13} />
              Preview
            </button>
          </div>
        )}

        {activeSnippet ? (
          <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-2">
            <div
              className={`flex flex-col border-slate-200 dark:border-slate-800 md:border-r ${mobileTab === 'write' ? 'flex' : 'hidden md:flex'
                }`}
            >
              <textarea
                value={activeSnippet.content}
                onChange={(e) => handleUpdateActive({ content: e.target.value })}
                placeholder="Write Markdown or paste code snippets..."
                spellCheck={false}
                className="h-full w-full flex-1 resize-none bg-white p-5 font-mono text-sm leading-relaxed text-slate-800 outline-none dark:bg-slate-950 dark:text-slate-200"
              />
            </div>

            <div
              className={`overflow-y-auto bg-slate-50 p-6 dark:bg-slate-900/40 ${mobileTab === 'preview' ? 'block' : 'hidden md:block'
                }`}
            >
              <MarkdownPreview content={activeSnippet.content} />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-slate-400">
            <FileText size={40} className="opacity-40" />
            <p className="text-sm">No note selected</p>
            <button
              type="button"
              onClick={() => handleCreateSnippet(null)}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Create your first note
            </button>
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-lg dark:bg-indigo-600">
          {toast}
        </div>
      )}
    </div>
  );
}