"use client";

import { useEffect, useRef } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  locale?: "en" | "bn";
};

const commands = [
  { command: "bold", label: "B", title: "Bold" },
  { command: "italic", label: "I", title: "Italic" },
  { command: "underline", label: "U", title: "Underline" },
  { command: "insertUnorderedList", label: "• List", title: "Bullet list" },
  { command: "insertOrderedList", label: "1. List", title: "Numbered list" },
] as const;

export default function RichTextEditor({ value, onChange, placeholder, disabled = false, locale = "en" }: Props) {
  const editor = useRef<HTMLDivElement>(null);
  const isComposing = useRef(false);

  useEffect(() => {
    const element = editor.current;
    // Do not replace the editable DOM while a Bengali/IME composition is in progress.
    if (!element || isComposing.current) return;
    const nextValue = value || "";
    if (element.innerHTML !== nextValue) {
      element.innerHTML = nextValue;
    }
  }, [value]);

  function run(command: string, commandValue?: string) {
    if (!editor.current || disabled) return;
    editor.current.focus();
    document.execCommand(command, false, commandValue);
    onChange(editor.current.innerHTML);
  }

  function addLink() {
    const url = window.prompt("Enter a website URL (https://…), email (mailto:…) or phone (tel:…):");
    if (!url) return;
    run("createLink", url.trim());
  }

  return <div className={"rich-text-editor" + (disabled ? " is-disabled" : "")}>
    <div className="rich-text-toolbar" role="toolbar" aria-label="Text formatting">
      {commands.map((item) => <button
        key={item.command}
        type="button"
        title={item.title}
        aria-label={item.title}
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => run(item.command)}
      >{item.label}</button>)}
      <span className="rich-text-toolbar-divider" />
      <button type="button" disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => run("formatBlock", "h2")}>H2</button>
      <button type="button" disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => run("formatBlock", "h3")}>H3</button>
      <button type="button" disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => run("formatBlock", "p")}>¶</button>
      <button type="button" disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={addLink}>Link</button>
      <button type="button" disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => run("removeFormat")}>Clear</button>
    </div>
    <div
      ref={editor}
      className="rich-text-editor-canvas"
      contentEditable={!disabled}
      suppressContentEditableWarning
      role="textbox"
      aria-multiline="true"
      aria-label="Rich text content"
      data-placeholder={placeholder ?? "Write content…"}
      lang={locale}
      onCompositionStart={() => { isComposing.current = true; }}
      onCompositionEnd={() => {
        isComposing.current = false;
        onChange(editor.current?.innerHTML ?? "");
      }}
      onInput={() => {
        if (!isComposing.current) onChange(editor.current?.innerHTML ?? "");
      }}
      onBlur={() => {
        if (!isComposing.current) onChange(editor.current?.innerHTML ?? "");
      }}
    />
    <div className="rich-text-editor-footer"><span>Formatting is supported in the published content.</span><span>HTML is sanitised on save.</span></div>
  </div>;
}
