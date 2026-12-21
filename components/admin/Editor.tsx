'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface EditorProps {
  name: string;
  initialHtml: string;
  placeholder?: string;
}

/**
 * Lightweight block editor:
 *  - "Write" tab: contentEditable surface with a formatting toolbar
 *  - "HTML" tab: raw source for power users
 * Both tabs stay in sync and submit through a single hidden input.
 */
export default function Editor({ name, initialHtml, placeholder = 'Start writing your story…' }: EditorProps) {
  const [mode, setMode] = useState<'write' | 'html'>('write');
  const [html, setHtml] = useState(initialHtml || '');
  const areaRef = useRef<HTMLDivElement>(null);

  // When the editable surface mounts (first render or returning from HTML mode),
  // load the latest HTML imperatively so React never fights the caret.
  useEffect(() => {
    if (mode === 'write' && areaRef.current) {
      areaRef.current.innerHTML = html;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const syncFromArea = () => {
    if (areaRef.current) setHtml(areaRef.current.innerHTML);
  };

  const exec = (command: string, value?: string) => {
    areaRef.current?.focus();
    document.execCommand(command, false, value);
    syncFromArea();
  };

  const formatBlock = (tag: string) => exec('formatBlock', `<${tag}>`);

  const addLink = () => {
    const url = window.prompt('Link URL (https://…)');
    if (url) exec('createLink', url);
  };

  const addImage = () => {
    const url = window.prompt('Image URL (https://…)');
    if (url) exec('insertImage', url);
  };

  const switchToHtml = () => {
    syncFromArea();
    setMode('html');
  };

  return (
    <div>
      <input type="hidden" name={name} value={html} />
      <div className="tabs">
        <button type="button" className={cn('tab', mode === 'write' && 'is-active')} onClick={() => setMode('write')}>
          Write
        </button>
        <button type="button" className={cn('tab', mode === 'html' && 'is-active')} onClick={switchToHtml}>
          HTML
        </button>
      </div>

      <div className="editor">
        {mode === 'write' ? (
          <>
            <div className="editor-toolbar" role="toolbar" aria-label="Formatting">
              <button type="button" title="Bold" onMouseDown={(e) => { e.preventDefault(); exec('bold'); }}><strong>B</strong></button>
              <button type="button" title="Italic" onMouseDown={(e) => { e.preventDefault(); exec('italic'); }}><em>I</em></button>
              <span className="sep" />
              <button type="button" title="Heading 2" onMouseDown={(e) => { e.preventDefault(); formatBlock('h2'); }}>H2</button>
              <button type="button" title="Heading 3" onMouseDown={(e) => { e.preventDefault(); formatBlock('h3'); }}>H3</button>
              <button type="button" title="Paragraph" onMouseDown={(e) => { e.preventDefault(); formatBlock('p'); }}>¶</button>
              <button type="button" title="Quote" onMouseDown={(e) => { e.preventDefault(); formatBlock('blockquote'); }}>❝</button>
              <span className="sep" />
              <button type="button" title="Bulleted list" onMouseDown={(e) => { e.preventDefault(); exec('insertUnorderedList'); }}>• List</button>
              <button type="button" title="Numbered list" onMouseDown={(e) => { e.preventDefault(); exec('insertOrderedList'); }}>1. List</button>
              <span className="sep" />
              <button type="button" title="Link" onMouseDown={(e) => { e.preventDefault(); addLink(); }}>Link</button>
              <button type="button" title="Image" onMouseDown={(e) => { e.preventDefault(); addImage(); }}>Image</button>
              <button type="button" title="Clear formatting" onMouseDown={(e) => { e.preventDefault(); exec('removeFormat'); }}>Clear</button>
            </div>
            <div
              ref={areaRef}
              className="editor-area"
              contentEditable
              suppressContentEditableWarning
              data-placeholder={placeholder}
              onInput={syncFromArea}
              onBlur={syncFromArea}
              style={{ minHeight: 420 }}
            />
          </>
        ) : (
          <textarea
            className="editor-code"
            value={html}
            spellCheck={false}
            onChange={(e) => setHtml(e.target.value)}
            aria-label="HTML source"
          />
        )}
      </div>
      <p className="hint">
        {mode === 'write'
          ? 'Use H2 for section headings. Paragraphs 2 and 5 automatically get an in-article AdSense slot on the live site.'
          : 'Paste or edit raw HTML. Scripts, iframes and inline event handlers are stripped on save.'}
      </p>
    </div>
  );
}
