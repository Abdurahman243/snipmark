import { Plus, Search, Trash2 } from 'lucide-react';
import type { Snippet } from '../types';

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
}

export default function Sidebar({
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
}: Partial<SidebarProps>) {
    const safeSnippets = Array.isArray(snippets) ? snippets : [];
    const safeTags = Array.isArray(allTags) ? allTags : [];

    return (
        <aside className="flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
                <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    SnipMark
                </h1>
                <button
                    onClick={onAdd}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
                >
                    <Plus size={16} />
                    New
                </button>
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
                        return (
                            <div
                                key={snippet.id}
                                onClick={() => onSelect(snippet.id)}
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
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(snippet.id);
                                    }}
                                    title="Delete snippet"
                                    className="ml-2 rounded p-1 text-slate-400 opacity-0 transition-opacity hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 dark:text-slate-100 dark:hover:bg-rose-950/60 dark:hover:text-rose-100"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        );
                    })
                )}
            </div>
        </aside>
    );
}