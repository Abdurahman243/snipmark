import { useEffect, useMemo, useRef, useState, type ReactNode, type ChangeEvent } from 'react';
import { Plus, Search, Trash2, Check, Copy, Moon, Sun, Menu, X, Download, Upload } from 'lucide-react';


interface Snippet {
  id: string;
  title: string;
  tag: string;
  content: string;
  updatedAt: string;
}

interface SidebarProps {
  snippets: Snippet[];
  activeId: string | null;
  search: string;
  selectedTag: string;
  allTags: string[];
  onSelect: (id: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
  onSearchChange: (value: string) => void;
  onTagChange: (tag: string) => void;
  onExport: () => void;
  onImport: (e: ChangeEvent<HTMLInputElement>) => void;
  onCloseMobile?: () => void;
}

function Sidebar({
  snippets = [],
  activeId = null,
  search = '',
  selectedTag = 'all',
  allTags = [],
  onSelect = () => { },
  onAdd = () => { },
  onDelete = () => { },
  onSearchChange = () => { },
  onTagChange = () => { },
  onExport = () => { },
  onImport = () => { },
  onCloseMobile,
}: Partial<SidebarProps>) {
  const safeSnippets = Array.isArray(snippets) ? snippets : [];
  const safeTags = Array.isArray(allTags) ? allTags : [];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
          SnipMark
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
          >
            <Plus size={16} />
            New
          </button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3 border-b border-slate-200 p-3 dark:border-slate-800">
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-100"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search snippets..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-colors focus:border-indigo-500 focus:bg-white focus:placeholder:text-transparent dark:border-slate-700 dark:bg-slate-800/90 dark:text-white dark:placeholder:text-slate-100 dark:focus:bg-slate-800"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['all', ...safeTags].map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                onClick={() => onTagChange(tag)}
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
                  }`}
              >
                {tag === 'all' ? 'all' : `#${tag}`}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {safeSnippets.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-100">
            No snippets found.
          </p>
        ) : (
          safeSnippets.map((snippet) => {
            const isActive = snippet.id === activeId;
            const isConfirming = confirmDeleteId === snippet.id;
            return (
              <div
                key={snippet.id}
                onClick={() => {
                  setConfirmDeleteId(null);
                  onSelect(snippet.id);
                }}
                className={`group flex cursor-pointer items-start justify-between rounded-lg p-3 transition-colors ${isActive
                    ? 'bg-indigo-50 text-slate-900 dark:bg-indigo-950/70 dark:text-white'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800/70'
                  }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {snippet.title.trim() || 'Untitled'}
                  </p>
                  {snippet.tag.trim() && (
                    <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-indigo-600 dark:bg-slate-800 dark:text-indigo-100">
                      #{snippet.tag.trim()}
                    </span>
                  )}
                </div>
                {isConfirming ? (
                  <div
                    className="ml-2 flex shrink-0 items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(snippet.id);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded bg-rose-600 px-2 py-0.5 text-xs font-medium text-white transition-colors hover:bg-rose-500"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDeleteId(snippet.id);
                    }}
                    title="Delete snippet"
                    className="ml-2 rounded p-1 text-slate-400 opacity-0 transition-opacity hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 dark:text-slate-100 dark:hover:bg-rose-950/60 dark:hover:text-rose-100"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={onExport}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Download size={14} />
          Export
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Upload size={14} />
          Import
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={onImport}
          className="hidden"
        />
      </div>
    </aside>
  );
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const highlightedNodes = useMemo<ReactNode[]>(() => {
    const tokenRegex =
      /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|let|var|function|return|if|else|for|while|switch|case|break|import|from|export|default|interface|type|async|await|new|try|catch|throw|class|extends|implements|def|class|elif|None|True|False)\b|\b\d+(?:\.\d+)?\b)/g;

    const keywords = new Set([
      'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for',
      'while', 'switch', 'case', 'break', 'import', 'from', 'export',
      'default', 'interface', 'type', 'async', 'await', 'new', 'try',
      'catch', 'throw', 'class', 'extends', 'implements', 'def', 'elif',
      'None', 'True', 'False',
    ]);

    const nodes: ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(code)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(code.slice(lastIndex, match.index));
      }

      const token = match[0];
      const key = `${match.index}-${token.slice(0, 8)}`;

      if (
        token.startsWith('//') ||
        token.startsWith('/*') ||
        (language.toLowerCase() === 'python' && token.startsWith('#'))
      ) {
        nodes.push(
          <span key={key} className="italic text-slate-400">
            {token}
          </span>
        );
      } else if (
        token.startsWith('"') ||
        token.startsWith("'") ||
        token.startsWith('`')
      ) {
        nodes.push(
          <span key={key} className="text-amber-300">
            {token}
          </span>
        );
      } else if (keywords.has(token)) {
        nodes.push(
          <span key={key} className="font-medium text-teal-300">
            {token}
          </span>
        );
      } else if (/^\d/.test(token)) {
        nodes.push(
          <span key={key} className="text-violet-300">
            {token}
          </span>
        );
      } else {
        nodes.push(token);
      }

      lastIndex = match.index + token.length;
    }

    if (lastIndex < code.length) {
      nodes.push(code.slice(lastIndex));
    }

    return nodes;
  }, [code, language]);

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-xs text-slate-200">
        <span className="text-teal-300">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-slate-200 hover:bg-slate-800"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-xs leading-relaxed text-slate-100">
        <code>{highlightedNodes}</code>
      </pre>
    </div>
  );
}

function MarkdownPreview({ content }: { content: string }) {
  if (!content.trim()) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-300">
        Preview will appear here...
      </p>
    );
  }

  const fence = '`' + '`' + '`';
  const parts = content.split(new RegExp(`(${fence}[\\s\\S]*?${fence})`, 'g'));

  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-800 dark:text-slate-50">
      {parts.map((part, index) => {
        if (part.startsWith(fence) && part.endsWith(fence)) {
          const inner = part.slice(3, -3);
          const lines = inner.split('\n');
          const language = (lines[0] || '').trim();
          const code = lines.slice(1).join('\n');
          return <CodeBlock key={index} language={language} code={code} />;
        }

        return part.split('\n').map((line, lineIdx) => {
          const key = `${index}-${lineIdx}`;
          if (!line.trim()) {
            return <div key={key} className="h-2" />;
          }
          if (line.startsWith('## ')) {
            return (
              <h2
                key={key}
                className="mt-4 text-lg font-bold text-slate-900 dark:text-white"
              >
                {line.slice(3)}
              </h2>
            );
          }
          if (line.startsWith('# ')) {
            return (
              <h1
                key={key}
                className="mt-4 text-2xl font-bold text-slate-900 dark:text-white"
              >
                {line.slice(2)}
              </h1>
            );
          }
          if (line.startsWith('> ')) {
            return (
              <blockquote
                key={key}
                className="border-l-4 border-indigo-400 pl-3 italic text-slate-600 dark:text-slate-100"
              >
                {line.slice(2)}
              </blockquote>
            );
          }
          return (
            <p key={key} className="text-slate-800 dark:text-slate-50">
              {line}
            </p>
          );
        });
      })}
    </div>
  );
}

const STORAGE_KEY = 'snipmark-snippets';
const THEME_KEY = 'snipmark-theme';

export default function App() {
  const [snippets, setSnippets] = useState<Snippet[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeId, setActiveId] = useState<string | null>(snippets[0]?.id ?? null);
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'write' | 'preview'>('write');
  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets));
    } catch {
    }
  }, [snippets]);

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
    }
  }, [darkMode]);

  const activeSnippet = snippets.find((s) => s.id === activeId) ?? null;

  const allTags = Array.from(
    new Set(snippets.map((s) => s.tag.trim()).filter(Boolean))
  );

  const filteredSnippets = snippets.filter((s) => {
    const matchesSearch =
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.content.toLowerCase().includes(search.toLowerCase());
    const matchesTag = selectedTag === 'all' || s.tag === selectedTag;
    return matchesSearch && matchesTag;
  });

  const handleAdd = () => {
    const newSnippet: Snippet = {
      id: Date.now().toString(),
      title: '',
      tag: '',
      content: '',
      updatedAt: new Date().toISOString(),
    };
    setSnippets((prev) => [newSnippet, ...prev]);
    setActiveId(newSnippet.id);
    setSidebarOpen(false);
    setMobileTab('write');
  };

  const handleDelete = (id: string) => {
    setSnippets((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (activeId === id) setActiveId(next[0]?.id ?? null);
      return next;
    });
  };

  const handleUpdate = (field: 'title' | 'tag' | 'content', value: string) => {
    setSnippets((prev) =>
      prev.map((s) =>
        s.id === activeId
          ? { ...s, [field]: value, updatedAt: new Date().toISOString() }
          : s
      )
    );
  };

  const handleExport = () => {
    const data = JSON.stringify(snippets, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `snipmark-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) return;

        const valid = parsed.filter(
          (item): item is Snippet =>
            item &&
            typeof item.id === 'string' &&
            typeof item.title === 'string' &&
            typeof item.tag === 'string' &&
            typeof item.content === 'string'
        );

        if (valid.length === 0) return;

        setSnippets((prev) => {
          const existingIds = new Set(prev.map((s) => s.id));
          const merged = [
            ...valid.filter((s) => !existingIds.has(s.id)),
            ...prev,
          ];
          return merged;
        });
        setActiveId(valid[0].id);
      } catch {
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="relative flex h-dvh overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <Sidebar
          snippets={filteredSnippets}
          activeId={activeId}
          search={search}
          selectedTag={selectedTag}
          allTags={allTags}
          onSelect={(id) => {
            setActiveId(id);
            setSidebarOpen(false);
          }}
          onAdd={handleAdd}
          onDelete={handleDelete}
          onSearchChange={setSearch}
          onTagChange={setSelectedTag}
          onExport={handleExport}
          onImport={handleImport}
          onCloseMobile={() => setSidebarOpen(false)}
        />
      </div>

      {activeSnippet ? (
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <header className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-3 sm:px-6 sm:py-4 md:flex-nowrap md:gap-3 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open snippets sidebar"
              className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-slate-100 md:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Menu size={18} />
            </button>
            <div className="flex min-w-0 flex-1 items-center rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 transition-all focus-within:border-indigo-500 focus-within:bg-slate-100/90 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:focus-within:border-indigo-400 dark:focus-within:bg-slate-800 dark:focus-within:ring-indigo-400/20">
              <input
                type="text"
                value={activeSnippet.title}
                onChange={(e) => handleUpdate('title', e.target.value)}
                placeholder="Give your snippet a title..."
                className="w-full min-w-0 bg-transparent text-base font-bold tracking-tight text-slate-900 placeholder:font-medium placeholder:text-slate-400 outline-none focus:placeholder:text-transparent sm:text-lg dark:text-white dark:placeholder:text-slate-300"
              />
            </div>
            <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 transition-colors focus-within:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:focus-within:bg-slate-800">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-200">#</span>
              <input
                type="text"
                value={activeSnippet.tag}
                onChange={(e) => handleUpdate('tag', e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    editorRef.current?.focus();
                  }
                }}
                placeholder="tag"
                className="w-20 bg-transparent text-sm font-medium text-indigo-600 placeholder:text-slate-400 outline-none focus:placeholder:text-transparent sm:w-28 dark:text-indigo-200 dark:placeholder:text-slate-200"
              />
            </div>
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </header>

          <div className="flex border-b border-slate-200 bg-white md:hidden dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setMobileTab('write')}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${mobileTab === 'write'
                  ? 'border-b-2 border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-300'
                  : 'text-slate-500 dark:text-slate-400'
                }`}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${mobileTab === 'preview'
                  ? 'border-b-2 border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-300'
                  : 'text-slate-500 dark:text-slate-400'
                }`}
            >
              Preview
            </button>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden md:grid-cols-2">
            <textarea
              ref={editorRef}
              value={activeSnippet.content}
              onChange={(e) => handleUpdate('content', e.target.value)}
              placeholder="Write Markdown here..."
              className={`h-full w-full resize-none border-r border-slate-200 bg-white p-4 font-mono text-sm outline-none transition-colors focus:placeholder:text-transparent sm:p-6 md:block dark:border-slate-800 dark:bg-slate-800/90 dark:text-white dark:placeholder:text-slate-300 ${mobileTab === 'write' ? 'block' : 'hidden'
                }`}
            />
            <div
              className={`h-full overflow-y-auto bg-slate-50 p-4 text-slate-800 transition-colors sm:p-6 md:block dark:bg-slate-900 dark:text-slate-50 ${mobileTab === 'preview' ? 'block' : 'hidden'
                }`}
            >
              <MarkdownPreview content={activeSnippet.content} />
            </div>
          </div>
        </main>
      ) : (
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6 sm:py-4 md:justify-end dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open snippets sidebar"
              className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-slate-100 md:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Menu size={18} />
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </header>
          <div className="flex flex-1 items-center justify-center p-4 text-center text-slate-400 dark:text-slate-200">
            Tap <strong className="mx-1 text-indigo-600 dark:text-indigo-300">+ New</strong> in the menu to create your first snippet!
          </div>
        </main>
      )}
    </div>
  );
}