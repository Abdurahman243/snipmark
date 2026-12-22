import CodeBlock from './CodeBlock';

interface MarkdownPreviewProps {
    content: string;
}

function renderBold(text: string) {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return (
                <strong key={i} className="font-bold text-slate-900 dark:text-white">
                    {part.slice(2, -2)}
                </strong>
            );
        }
        return part;
    });
}

export default function MarkdownPreview({ content }: MarkdownPreviewProps) {
    if (!content.trim()) {
        return (
            <p className="italic text-slate-400 dark:text-slate-500">
                Nothing to preview yet. Start typing Markdown on the left!
            </p>
        );
    }

    const fence = '`' + '`' + '`';
    const parts = content.split(new RegExp(`(${fence}[\\s\\S]*?${fence})`, 'g'));

    return (
        <div className="space-y-3 leading-relaxed">
            {parts.map((part, index) => {
                if (part.startsWith(fence) && part.endsWith(fence)) {
                    const inner = part.slice(3, -3);
                    const lines = inner.split('\n');
                    const language = lines[0].trim();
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
                            <h6 key={key} className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                {renderBold(line.slice(7))}
                            </h6>
                        );
                    }
                    if (line.startsWith('##### ')) {
                        return (
                            <h5 key={key} className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                {renderBold(line.slice(6))}
                            </h5>
                        );
                    }
                    if (line.startsWith('#### ')) {
                        return (
                            <h4 key={key} className="text-base font-semibold text-slate-800 dark:text-slate-200">
                                {renderBold(line.slice(5))}
                            </h4>
                        );
                    }
                    if (line.startsWith('### ')) {
                        return (
                            <h3 key={key} className="text-lg font-bold text-slate-800 dark:text-slate-100">
                                {renderBold(line.slice(4))}
                            </h3>
                        );
                    }
                    if (line.startsWith('## ')) {
                        return (
                            <h2 key={key} className="text-xl font-bold text-slate-900 dark:text-white">
                                {renderBold(line.slice(3))}
                            </h2>
                        );
                    }
                    if (line.startsWith('# ')) {
                        return (
                            <h1 key={key} className="text-2xl font-extrabold text-slate-900 dark:text-white">
                                {renderBold(line.slice(2))}
                            </h1>
                        );
                    }

                    if (line.startsWith('> ')) {
                        return (
                            <blockquote
                                key={key}
                                className="border-l-4 border-indigo-500 bg-indigo-50 py-2 pl-4 pr-3 italic text-slate-700 dark:bg-indigo-950/40 dark:text-slate-300"
                            >
                                {renderBold(line.slice(2))}
                            </blockquote>
                        );
                    }

                    if (line.startsWith('- ') || line.startsWith('* ')) {
                        return (
                            <div key={key} className="flex items-start gap-2 pl-2 text-slate-700 dark:text-slate-200">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                                <span>{renderBold(line.slice(2))}</span>
                            </div>
                        );
                    }

                    return (
                        <p key={key} className="text-slate-700 dark:text-slate-200">
                            {renderBold(line)}
                        </p>
                    );
                });
            })}
        </div>
    );
}
