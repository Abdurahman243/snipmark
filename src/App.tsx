import { useEffect, useMemo, useRef, useState, type ReactNode, type ChangeEvent } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Check,
  Copy,
  Moon,
  Sun,
  Menu,
  X,
  Download,
  Upload,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileText,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';


interface Snippet {
  id: string;
  title: string;
  tag: string;
  content: string;
  updatedAt: string;
  folderId?: string | null;
}

interface FolderItem {
  id: string;
  name: string;
}

interface SidebarProps {
  snippets: Snippet[];
  folders: FolderItem[];
  activeId: string | null;
  search: string;
  selectedTag: string;
  allTags: string[];
  onSelect: (id: string) => void;
  onAdd: (folderId?: string | null) => void;
  onDelete: (id: string) => void;
  onAddFolder: (name: string) => void;
  onDeleteFolder: (id: string) => void;
  onSearchChange: (value: string) => void;
  onTagChange: (tag: string) => void;
  onExport: () => void;
  onImport: (e: ChangeEvent<HTMLInputElement>) => void;
  onCloseMobile?: () => void;
}

function Sidebar({
  snippets = [],
  folders = [],
  activeId = null,
  search = '',
  selectedTag = 'all',
  allTags = [],
  onSelect = () => { },
  onAdd = () => { },
  onDelete = () => { },
  onAddFolder = () => { },
  onDeleteFolder = () => { },
  onSearchChange = () => { },
  onTagChange = () => { },
  onExport = () => { },
  onImport = () => { },
  onCloseMobile,
}: Partial<SidebarProps>) {
  const safeSnippets = Array.isArray(snippets) ? snippets : [];
  const safeFolders = Array.isArray(folders) ? folders : [];
  const safeTags = Array.isArray(allTags) ? allTags : [];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const newFolderInputRef = useRef<HTMLInputElement | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteFolderId, setConfirmDeleteFolderId] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderId]: !(prev[folderId] ?? true),
    }));
  };

  const handleStartCreateFolder = () => {
    setIsCreatingFolder(true);
    setNewFolderName('');
    setTimeout(() => newFolderInputRef.current?.focus(), 0);
  };

  const handleSubmitFolder = () => {
    const trimmed = newFolderName.trim();
    if (trimmed) {
      onAddFolder(trimmed);
    }
    setNewFolderName('');
    setIsCreatingFolder(false);
  };

  const rootSnippets = safeSnippets.filter((s) => !s.folderId);

  const renderSnippetRow = (snippet: Snippet, indented = false) => {
    const isActive = snippet.id === activeId;
    const isConfirming = confirmDeleteId === snippet.id;
    return (
      <div
        key={snippet.id}
        onClick={() => {
          setConfirmDeleteId(null);
          onSelect(snippet.id);
        }}
        className={`group flex cursor-pointer items-center justify-between rounded-lg py-2 pr-2 transition-colors ${indented ? 'pl-7' : 'pl-2.5'
          } ${isActive
            ? 'bg-indigo-50 text-slate-900 dark:bg-indigo-950/70 dark:text-white'
            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800/70'
          }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <FileText
            size={14}
            className={
              isActive
                ? 'shrink-0 text-indigo-600 dark:text-indigo-300'
                : 'shrink-0 text-slate-400 dark:text-slate-400'
            }
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
              {snippet.title.trim() || 'Untitled'}
            </p>
            {snippet.tag.trim() && (
              <span className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-indigo-600 dark:bg-slate-800 dark:text-indigo-200">
                #{snippet.tag.trim()}
              </span>
            )}
          </div>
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
            title="Delete file"
            className="ml-2 rounded p-1 text-slate-400 opacity-0 transition-opacity hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 dark:text-slate-200 dark:hover:bg-rose-950/60 dark:hover:text-rose-200"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    );
  };

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
          SnipMark
        </h1>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleStartCreateFolder}
            title="New folder"
            aria-label="New folder"
            className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FolderPlus size={16} />
          </button>
          <button
            type="button"
            onClick={() => onAdd(null)}
            title="New file"
            aria-label="New file"
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
          >
            <FilePlus size={16} />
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
            placeholder="Search files..."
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
        {isCreatingFolder && (
          <div className="flex items-center gap-1.5 rounded-lg border border-indigo-400 bg-indigo-50/60 px-2 py-1.5 dark:border-indigo-500 dark:bg-indigo-950/40">
            <Folder size={14} className="shrink-0 text-indigo-600 dark:text-indigo-300" />
            <input
              ref={newFolderInputRef}
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmitFolder();
                if (e.key === 'Escape') {
                  setIsCreatingFolder(false);
                  setNewFolderName('');
                }
              }}
              onBlur={handleSubmitFolder}
              placeholder="Folder name..."
              className="w-full min-w-0 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none dark:text-white dark:placeholder:text-slate-400"
            />
          </div>
        )}

        {safeFolders.map((folder) => {
          const isExpanded = expandedFolders[folder.id] ?? true;
          const folderFiles = safeSnippets.filter((s) => s.folderId === folder.id);
          const isConfirmingFolder = confirmDeleteFolderId === folder.id;

          return (
            <div key={folder.id} className="space-y-0.5">
              <div
                onClick={() => toggleFolder(folder.id)}
                className="group flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70"
              >
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  {isExpanded ? (
                    <ChevronDown size={14} className="shrink-0 text-slate-400" />
                  ) : (
                    <ChevronRight size={14} className="shrink-0 text-slate-400" />
                  )}
                  {isExpanded ? (
                    <FolderOpen size={15} className="shrink-0 text-amber-500 dark:text-amber-400" />
                  ) : (
                    <Folder size={15} className="shrink-0 text-amber-500 dark:text-amber-400" />
                  )}
                  <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {folder.name}
                  </span>
                  <span className="ml-1 text-[11px] text-slate-400">
                    {folderFiles.length}
                  </span>
                </div>

                {isConfirmingFolder ? (
                  <div
                    className="ml-1 flex shrink-0 items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteFolder(folder.id);
                        setConfirmDeleteFolderId(null);
                      }}
                      className="rounded bg-rose-600 px-1.5 py-0.5 text-[11px] font-medium text-white hover:bg-rose-500"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteFolderId(null)}
                      className="rounded bg-slate-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div
                    className="ml-1 flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedFolders((prev) => ({ ...prev, [folder.id]: true }));
                        onAdd(folder.id);
                      }}
                      title={`New file in ${folder.name}`}
                      className="rounded p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteFolderId(folder.id)}
                      title={`Delete ${folder.name}`}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>

              {isExpanded && (
                <div className="space-y-0.5">
                  {folderFiles.length === 0 ? (
                    <p className="py-1 pl-8 text-xs italic text-slate-400">
                      Empty folder
                    </p>
                  ) : (
                    folderFiles.map((snippet) => renderSnippetRow(snippet, true))
                  )}
                </div>
              )}
            </div>
          );
        })}

        {rootSnippets.length > 0 && (
          <div className={safeFolders.length > 0 ? 'mt-2 space-y-0.5 border-t border-slate-100 pt-2 dark:border-slate-800' : 'space-y-0.5'}>
            {rootSnippets.map((snippet) => renderSnippetRow(snippet, false))}
          </div>
        )}

        {safeSnippets.length === 0 && safeFolders.length === 0 && !isCreatingFolder && (
          <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-100">
            No files or folders yet.
          </p>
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

  // Helper to render inline <br>, [h1..h6], <h1>..<h6>, and #word#..######word######
  const renderInline = (text: string, keyPrefix: string): ReactNode[] => {
    const tokenRegex =
      /(<br\s*\/?>|\[h([1-6])\]([\s\S]*?)\[\/h\2\]|<h([1-6])>([\s\S]*?)<\/h\4>|(#{1,6})([^\s#][^#\n]*?)\6)/gi;

    const sizeClasses: Record<string, string> = {
      '1': 'text-2xl font-bold text-slate-900 dark:text-white',
      '2': 'text-lg font-bold text-slate-900 dark:text-white',
      '3': 'text-base font-semibold text-slate-900 dark:text-white',
      '4': 'text-sm font-bold text-slate-900 dark:text-white',
      '5': 'text-sm font-semibold text-slate-800 dark:text-slate-100',
      '6': 'text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200',
    };

    const nodes: ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let i = 0;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(text.slice(lastIndex, match.index));
      }

      const fullMatch = match[0];
      const key = `${keyPrefix}-${i++}`;

      if (/^<br\s*\/?>$/i.test(fullMatch)) {
        nodes.push(<br key={key} />);
      } else if (match[6]) {
        const level = String(match[6].length);
        const innerText = match[7] ?? '';
        nodes.push(
          <span key={key} className={sizeClasses[level] || sizeClasses['3']}>
            {innerText}
          </span>
        );
      } else {
        const level = match[2] || match[4] || '3';
        const innerText = match[3] ?? match[5] ?? '';
        nodes.push(
          <span key={key} className={sizeClasses[level] || sizeClasses['3']}>
            {innerText}
          </span>
        );
      }

      lastIndex = match.index + fullMatch.length;
    }

    if (lastIndex < text.length) {
      nodes.push(text.slice(lastIndex));
    }

    return nodes;
  };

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
          if (line.startsWith('###### ')) {
            return (
              <h6
                key={key}
                className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200"
              >
                {renderInline(line.slice(7), key)}
              </h6>
            );
          }
          if (line.startsWith('##### ')) {
            return (
              <h5
                key={key}
                className="mt-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                {renderInline(line.slice(6), key)}
              </h5>
            );
          }
          if (line.startsWith('#### ')) {
            return (
              <h4
                key={key}
                className="mt-3 text-sm font-bold text-slate-900 dark:text-white"
              >
                {renderInline(line.slice(5), key)}
              </h4>
            );
          }
          if (line.startsWith('### ')) {
            return (
              <h3
                key={key}
                className="mt-3 text-base font-semibold text-slate-900 dark:text-white"
              >
                {renderInline(line.slice(4), key)}
              </h3>
            );
          }
          if (line.startsWith('## ')) {
            return (
              <h2
                key={key}
                className="mt-4 text-lg font-bold text-slate-900 dark:text-white"
              >
                {renderInline(line.slice(3), key)}
              </h2>
            );
          }
          if (line.startsWith('# ')) {
            return (
              <h1
                key={key}
                className="mt-4 text-2xl font-bold text-slate-900 dark:text-white"
              >
                {renderInline(line.slice(2), key)}
              </h1>
            );
          }
          if (line.startsWith('> ')) {
            return (
              <blockquote
                key={key}
                className="border-l-4 border-indigo-400 pl-3 italic text-slate-600 dark:text-slate-100"
              >
                {renderInline(line.slice(2), key)}
              </blockquote>
            );
          }
          return (
            <p key={key} className="text-slate-800 dark:text-slate-50">
              {renderInline(line, key)}
            </p>
          );
        });
      })}
    </div>
  );
}

const STORAGE_KEY = 'snipmark-snippets';
const FOLDERS_KEY = 'snipmark-folders';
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
  const [folders, setFolders] = useState<FolderItem[]>(() => {
    try {
      const saved = localStorage.getItem(FOLDERS_KEY);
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
    try {
      localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
    } catch {
    }
  }, [folders]);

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

  const allTags = useMemo(() => {
    const set = new Set<string>();
    snippets.forEach((s) => {
      if (s.tag.trim()) set.add(s.tag.trim());
    });
    return Array.from(set);
  }, [snippets]);

  const filteredSnippets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snippets.filter((s) => {
      const matchesTag = selectedTag === 'all' || s.tag.trim() === selectedTag;
      const matchesSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q);
      return matchesTag && matchesSearch;
    });
  }, [snippets, search, selectedTag]);

  const activeSnippet = useMemo(
    () => snippets.find((s) => s.id === activeId) ?? null,
    [snippets, activeId]
  );

  const handleAdd = (folderId: string | null = null) => {
    const newSnippet: Snippet = {
      id: Date.now().toString(),
      title: '',
      tag: '',
      content: '',
      updatedAt: new Date().toISOString(),
      folderId,
    };
    setSnippets((prev) => [newSnippet, ...prev]);
    setActiveId(newSnippet.id);
    setSidebarOpen(false);
    setMobileTab('write');
  };

  const handleAddFolder = (name: string) => {
    const newFolder: FolderItem = {
      id: `folder-${Date.now()}`,
      name,
    };
    setFolders((prev) => [...prev, newFolder]);
  };

  const handleDeleteFolder = (folderId: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== folderId));
    setSnippets((prev) =>
      prev.map((s) => (s.folderId === folderId ? { ...s, folderId: null } : s))
    );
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
    const data = JSON.stringify({ folders, snippets }, null, 2);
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

        const incomingSnippets: unknown[] = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.snippets)
            ? parsed.snippets
            : [];

        const incomingFolders: unknown[] = Array.isArray(parsed?.folders)
          ? parsed.folders
          : [];

        const validFolders = incomingFolders.filter(
          (item): item is FolderItem =>
            Boolean(item) &&
            typeof (item as FolderItem).id === 'string' &&
            typeof (item as FolderItem).name === 'string'
        );

        const validSnippets = incomingSnippets.filter(
          (item): item is Snippet =>
            Boolean(item) &&
            typeof (item as Snippet).id === 'string' &&
            typeof (item as Snippet).title === 'string' &&
            typeof (item as Snippet).tag === 'string' &&
            typeof (item as Snippet).content === 'string'
        );

        if (validFolders.length > 0) {
          setFolders((prev) => {
            const existingIds = new Set(prev.map((f) => f.id));
            return [...prev, ...validFolders.filter((f) => !existingIds.has(f.id))];
          });
        }

        if (validSnippets.length > 0) {
          setSnippets((prev) => {
            const existingIds = new Set(prev.map((s) => s.id));
            return [
              ...validSnippets.filter((s) => !existingIds.has(s.id)),
              ...prev,
            ];
          });
          setActiveId(validSnippets[0].id);
        }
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
          folders={folders}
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
          onAddFolder={handleAddFolder}
          onDeleteFolder={handleDeleteFolder}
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