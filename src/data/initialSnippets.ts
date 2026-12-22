import type { Snippet } from "../types";

export const INITIAL_SNIPPETS: Snippet[] = [
    {
        id: '1',
        title: 'React useState Hook',
        tag: 'react',
        updatedAt: 'Nov 30, 2026',
        content: `# React useState Hook

A simple state counter in a functional component.

\`\`\`tsx
const [count, setCount] = useState<number>(0);
const increment = () => setCount((prev) => prev + 1);
\`\`\`

> **Note:** Always use the \`prev => prev + 1\` callback when updating state from its previous value.`
    },
    {
        id: '2',
        title: 'Fetch JSON Pattern',
        tag: 'typescript',
        updatedAt: 'Nov 30, 2026',
        content: `# Fetch JSON Pattern

Clean async pattern for fetching typed data.

\`\`\`ts
async function loadData<T>(url: string): Promise<T> {
  const res = await fetch(url);
  return res.json();
}
\`\`\``
    }
];
