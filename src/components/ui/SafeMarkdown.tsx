import type { ReactNode } from 'react';

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-[#F4F4F5] px-1 py-0.5 font-mono text-[11px] text-[#6366F1] dark:bg-[#27272A] dark:text-[#22D3EE]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#09090B] dark:text-[#F4F4F5]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

export function SafeMarkdown({ content }: { content: string }) {
  if (!content.trim()) {
    return <p className="text-xs italic text-[#71717A] dark:text-[#A1A1AA]">No description provided.</p>;
  }

  const lines = content.split('\n');
  const nodes: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      nodes.push(
        <pre
          key={`code-${i}`}
          className="my-2 overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#09090B] p-2.5 font-mono text-[11px] leading-relaxed text-[#E4E4E7] dark:border-[#27272A]"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      i++;
      continue;
    }

    if (line.startsWith('### ')) {
      nodes.push(
        <h4 key={i} className="mt-3 mb-1 text-xs font-bold text-[#09090B] dark:text-[#F4F4F5]">
          {renderInline(line.slice(4))}
        </h4>,
      );
    } else if (line.startsWith('## ')) {
      nodes.push(
        <h3 key={i} className="mt-3 mb-1 text-sm font-bold text-[#09090B] dark:text-[#F4F4F5]">
          {renderInline(line.slice(3))}
        </h3>,
      );
    } else if (line.startsWith('# ')) {
      nodes.push(
        <h2 key={i} className="mt-2 mb-1 text-base font-bold text-[#09090B] dark:text-[#F4F4F5]">
          {renderInline(line.slice(2))}
        </h2>,
      );
    } else if (line.trim().startsWith('- [x] ') || line.trim().startsWith('- [ ] ')) {
      const checked = line.trim().startsWith('- [x] ');
      nodes.push(
        <div key={i} className="my-1 flex items-start gap-2 text-xs text-[#3F3F46] dark:text-[#D4D4D8]">
          <span
            className={`mt-0.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border text-[9px] ${
              checked
                ? 'border-[#10B981] bg-[#10B981] text-white'
                : 'border-[#71717A]'
            }`}
          >
            {checked ? '✓' : ''}
          </span>
          <span className={checked ? 'line-through opacity-70' : ''}>
            {renderInline(line.trim().slice(6))}
          </span>
        </div>,
      );
    } else if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      nodes.push(
        <div key={i} className="my-1 flex items-start gap-2 text-xs text-[#3F3F46] dark:text-[#D4D4D8]">
          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#6366F1]" />
          <span>{renderInline(line.trim().slice(2))}</span>
        </div>,
      );
    } else if (line.trim() === '') {
      nodes.push(<div key={i} className="h-1.5" />);
    } else {
      nodes.push(
        <p key={i} className="my-1 text-xs leading-relaxed text-[#3F3F46] dark:text-[#D4D4D8]">
          {renderInline(line)}
        </p>,
      );
    }

    i++;
  }

  return <div className="space-y-0.5">{nodes}</div>;
}
