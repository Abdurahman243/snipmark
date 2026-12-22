import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
    language: string;
    code: string;
}

export default function CodeBlock({ language, code }: CodeBlockProps) {
    const [copied, setCopied] = useState<boolean>(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="my-4 overflow-hidden rounded-lg border border-slate-700 bg-slate-900 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-800/80 px-4 py-2 text-xs text-slate-400">
                <span className="font-mono uppercase">{language || 'code'}</span>
                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 rounded px-2 py-1 text-slate-300 hover:bg-slate-700 hover:text-white"
                >
                    {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-emerald-300">
                <code>{code}</code>
            </pre>
        </div>
    );
}