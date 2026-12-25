"use client";

import { useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api-client";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  locale?: "en" | "bn";
};

type EditorDialog = "link" | "video" | "image" | null;

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

function safeLink(value: string): string {
  const url = value.trim();
  if (!url || url.startsWith("//") || url.includes("\\")) return "";
  if (url.startsWith("/") || url.startsWith("#")) return url;
  try {
    const parsed = new URL(url);
    return ["https:", "mailto:", "tel:"].includes(parsed.protocol) ? url : "";
  } catch {
    return "";
  }
}

function createVideoMarkup(rawUrl: string, title: string): string {
  const value = rawUrl.trim();
  if (!value) throw new Error("Enter a video URL.");

  const safeTitle = escapeHtml(title.trim() || "Embedded video");
  const directVideo = /\.(?:mp4|webm|ogg)(?:$|\?)/i.test(value);

  if (value.startsWith("/") && !value.startsWith("//") && directVideo && !value.includes("\\")) {
    return '<figure><video controls playsinline preload="metadata" src="' + escapeHtml(value) + '"></video><figcaption>' + safeTitle + '</figcaption></figure>';
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("Enter a valid HTTPS video URL.");
  }
  if (parsed.protocol !== "https:") throw new Error("Video links must use HTTPS.");

  const host = parsed.hostname.toLowerCase();
  let embed = "";

  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    if (/^[A-Za-z0-9_-]{6,}$/.test(id)) embed = "https://www.youtube-nocookie.com/embed/" + id;
  } else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)) {
    const id = parsed.searchParams.get("v") || parsed.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{6,})/)?.[1] || "";
    if (/^[A-Za-z0-9_-]{6,}$/.test(id)) embed = "https://www.youtube-nocookie.com/embed/" + id;
  } else if (["vimeo.com", "www.vimeo.com"].includes(host)) {
    const id = parsed.pathname.split("/").filter(Boolean).pop() ?? "";
    if (/^\d+$/.test(id)) embed = "https://player.vimeo.com/video/" + id;
  } else if (directVideo && ["video/mp4", "video/webm", "video/ogg"].some((mime) => value.toLowerCase().includes(mime.split("/")[1]))) {
    return '<figure><video controls playsinline preload="metadata" src="' + escapeHtml(value) + '"></video><figcaption>' + safeTitle + '</figcaption></figure>';
  } else if (directVideo) {
    return '<figure><video controls playsinline preload="metadata" src="' + escapeHtml(value) + '"></video><figcaption>' + safeTitle + '</figcaption></figure>';
  }

  if (!embed) throw new Error("Use a YouTube, Vimeo or direct MP4/WebM/OGG video URL.");
  return '<figure><iframe src="' + embed + '" title="' + safeTitle + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><figcaption>' + safeTitle + '</figcaption></figure>';
}

export default function RichTextEditor({ value, onChange, placeholder, disabled = false, locale = "en" }: Props) {
  const editor = useRef<HTMLDivElement>(null);
  const savedRange = useRef<Range | null>(null);
  const isComposing = useRef(false);
  const [dialog, setDialog] = useState<EditorDialog>(null);
  const [dialogUrl, setDialogUrl] = useState("");
  const [dialogTitle, setDialogTitle] = useState("");
  const [dialogBusy, setDialogBusy] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [imageAlt, setImageAlt] = useState("");
  const [dialogError, setDialogError] = useState("");
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);
  const [blockLabel, setBlockLabel] = useState("Paragraph");
  const bn = locale === "bn";

  useEffect(() => {
    const element = editor.current;
    if (!element || isComposing.current) return;
    const nextValue = value || "";
    if (element.innerHTML !== nextValue) element.innerHTML = nextValue;
    }, [value]);

  const plainText = (value || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/&(?:amp|lt|gt|quot|#39);/gi, " ").trim();
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;

  function rememberSelection() {
    const selection = window.getSelection();
    if (!editor.current || !selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (editor.current.contains(range.commonAncestorContainer)) {
      savedRange.current = range.cloneRange();
    }
  }

  function restoreSelection() {
    editor.current?.focus();
    const selection = window.getSelection();
    if (!selection || !savedRange.current) return;
    selection.removeAllRanges();
    selection.addRange(savedRange.current);
  }

  function sync() {
    const html = editor.current?.innerHTML ?? "";
    onChange(html);
    rememberSelection();
  }

  function run(command: string, commandValue?: string) {
    if (!editor.current || disabled) return;
    setBlockMenuOpen(false);
    restoreSelection();
    document.execCommand(command, false, commandValue);
    sync();
  }

  function insertHtml(html: string) {
    if (!editor.current || disabled) return;
    restoreSelection();
    document.execCommand("insertHTML", false, html);
    sync();
  }

  function openDialog(kind: Exclude<EditorDialog, null>) {
    rememberSelection();
    setBlockMenuOpen(false);
    setDialogError("");
    setDialogUrl("");
    setDialogTitle("");
    setImageFile(null);
    setVideoFile(null);
    setDialog(kind);
  }

  function closeDialog() {
    if (dialogBusy) return;
    setDialog(null);
    setDialogUrl("");
    setDialogTitle("");
    setImageFile(null);
    setVideoFile(null);
    setDialogError("");
  }

  function insertLink() {
    const url = safeLink(dialogUrl);
    if (!url) {
      setDialogError("Enter a valid HTTPS, mailto, tel or local link.");
      return;
    }
    restoreSelection();
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && editor.current?.contains(selection.anchorNode)) {
      document.execCommand("createLink", false, url);
    } else {
      insertHtml('<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(dialogTitle.trim() || url) + '</a>');
    }
    sync();
    closeDialog();
  }

  function insertVideoUrl() {
    try {
      const markup = createVideoMarkup(dialogUrl, dialogTitle);
      insertHtml(markup);
      closeDialog();
    } catch (caught) {
      setDialogError(caught instanceof Error ? caught.message : "The video URL could not be inserted.");
    }
  }

  async function uploadEditorMedia(file: File, kind: "image" | "video"): Promise<string> {
    const body = new FormData();
    body.set("file", file);
    body.set("kind", kind);
    const result = await apiRequest<{ data: { url: string } }>("/api/v1/admin/cms/media", {
      method: "POST",
      csrf: true,
      body,
    });
    if (!result.data?.url) throw new Error("The server did not return a media URL.");
    return result.data.url;
  }

  async function insertImage() {
    if (!imageFile || dialogBusy) return;
    setDialogError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(imageFile.type)) {
      setDialogError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (imageFile.size > 8 * 1024 * 1024) {
      setDialogError("The image must be 8 MB or smaller.");
      return;
    }

    setDialogBusy(true);
    try {
      const url = await uploadEditorMedia(imageFile, "image");
      const alt = imageAlt.trim() || imageFile.name.replace(/\.[^.]+$/, "");
      insertHtml('<figure><img src="' + escapeHtml(url) + '" alt="' + escapeHtml(alt) + '" loading="lazy"><figcaption>' + escapeHtml(alt) + '</figcaption></figure>');
      closeDialog();
    } catch (caught) {
      setDialogError(caught instanceof Error ? caught.message : "The image could not be uploaded.");
    } finally {
      setDialogBusy(false);
    }
  }

  async function insertVideoFile() {
    if (!videoFile || dialogBusy) return;
    setDialogError("");
    if (!["video/mp4", "video/webm", "video/ogg", "application/ogg"].includes(videoFile.type)) {
      setDialogError("Choose an MP4, WebM or OGG video file.");
      return;
    }
    if (videoFile.size > 100 * 1024 * 1024) {
      setDialogError("The video file must be 100 MB or smaller.");
      return;
    }

    setDialogBusy(true);
    try {
      const url = await uploadEditorMedia(videoFile, "video");
      const title = escapeHtml(dialogTitle.trim() || videoFile.name.replace(/\.[^.]+$/, ""));
      insertHtml('<figure><video controls playsinline preload="metadata" src="' + escapeHtml(url) + '"></video><figcaption>' + title + '</figcaption></figure>');
      closeDialog();
    } catch (caught) {
      setDialogError(caught instanceof Error ? caught.message : "The video could not be uploaded.");
    } finally {
      setDialogBusy(false);
    }
  }

  const toolbarButton = (
    label: string,
    title: string,
    action: () => void,
    extraClass = "",
  ) => (
    <button
      className={"rich-text-tool-button " + extraClass}
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onMouseDown={(event) => { event.preventDefault(); rememberSelection(); }}
      onClick={action}
    >
      {label}
    </button>
  );

  return (
    <div className={"rich-text-editor" + (disabled ? " is-disabled" : "")}>
      <div className="rich-text-editor-topbar">
        <div className="rich-text-editor-heading">
          <strong>{bn ? "কনটেন্ট এডিটর" : "Content editor"}</strong>
          <span>{bn ? "ফরম্যাট, মিডিয়া ও লেআউট" : "Formatting, media & layout"}</span>
        </div>
        <span className="rich-text-editor-mode">{bn ? "সমৃদ্ধ টেক্সট" : "RICH TEXT"}</span>
      </div>

      <div className="rich-text-toolbar" role="toolbar" aria-label={bn ? "কনটেন্ট ফরম্যাটিং" : "Content formatting"}>
        <div
          className="rich-text-toolbar-group rich-text-block-menu"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setBlockMenuOpen(false);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setBlockMenuOpen(false);
          }}
        >
          <button
            type="button"
            className="rich-text-tool-button rich-text-block-trigger"
            aria-label={bn ? "লেখার ধরন নির্বাচন করুন" : "Choose text style"}
            aria-haspopup="menu"
            aria-expanded={blockMenuOpen}
            disabled={disabled}
            onMouseDown={rememberSelection}
            onClick={() => setBlockMenuOpen((open) => !open)}
          >
            <span>{blockLabel}</span>
            <span className={"rich-text-block-chevron" + (blockMenuOpen ? " is-open" : "")}>⌄</span>
          </button>
          {blockMenuOpen && (
            <div className="rich-text-block-options" role="menu" aria-label={bn ? "লেখার ধরন" : "Text style"}>
              {[
                { value: "p", label: "Paragraph" },
                { value: "h2", label: "Heading 2" },
                { value: "h3", label: "Heading 3" },
                { value: "h4", label: "Heading 4" },
                { value: "blockquote", label: "Quote" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="menuitem"
                  className="rich-text-block-option"
                  onMouseDown={(event) => { event.preventDefault(); rememberSelection(); }}
                  onClick={() => {
                    run("formatBlock", option.value);
                    setBlockLabel(option.label);
                    setBlockMenuOpen(false);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <span className="rich-text-toolbar-divider" />
        <div className="rich-text-toolbar-group">
          {toolbarButton("B", "Bold", () => run("bold"), "is-emphasis")}
          {toolbarButton("I", "Italic", () => run("italic"), "is-italic")}
          {toolbarButton("U", "Underline", () => run("underline"), "is-underline")}
          {toolbarButton("S", "Strikethrough", () => run("strikeThrough"), "is-strike")}
        </div>
        <span className="rich-text-toolbar-divider" />
        <div className="rich-text-toolbar-group">
          {toolbarButton("• List", "Bulleted list", () => run("insertUnorderedList"))}
          {toolbarButton("1. List", "Numbered list", () => run("insertOrderedList"))}
          {toolbarButton("❝", "Block quote", () => run("formatBlock", "blockquote"))}
        </div>
        <span className="rich-text-toolbar-divider" />
        <div className="rich-text-toolbar-group">
          {toolbarButton("Left", "Align left", () => run("justifyLeft"))}
          {toolbarButton("Centre", "Align centre", () => run("justifyCenter"))}
          {toolbarButton("Right", "Align right", () => run("justifyRight"))}
          {toolbarButton("Justify", "Justify text", () => run("justifyFull"))}
        </div>
        <span className="rich-text-toolbar-divider" />
        <div className="rich-text-toolbar-group">
          {toolbarButton("Link", "Insert or edit link", () => openDialog("link"))}
          {toolbarButton("Image", "Upload and insert image", () => openDialog("image"), "is-media")}
          {toolbarButton("Video", "Embed a video", () => openDialog("video"), "is-media")}
        </div>
        <span className="rich-text-toolbar-divider" />
        <div className="rich-text-toolbar-group">
          {toolbarButton("↶", "Undo", () => run("undo"))}
          {toolbarButton("↷", "Redo", () => run("redo"))}
          {toolbarButton("Clear", "Clear formatting", () => run("removeFormat"))}
        </div>
      </div>

      {dialog && (
        <div className="rich-text-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !dialogBusy) closeDialog(); }}>
          <section
            className="rich-text-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rich-text-dialog-title"
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.target instanceof HTMLInputElement)) event.preventDefault();
              if (event.key === "Escape" && !dialogBusy) closeDialog();
            }}
          >
            <div className="rich-text-dialog-head">
              <div>
                <span>{bn ? "মিডিয়া ও লিংক" : "EDITOR INSERT"}</span>
                <h3 id="rich-text-dialog-title">
                  {dialog === "image" ? (bn ? "ছবি যুক্ত করুন" : "Insert image")
                    : dialog === "video" ? (bn ? "ভিডিও যুক্ত করুন" : "Embed video")
                    : (bn ? "লিংক যুক্ত করুন" : "Insert link")}
                </h3>
              </div>
              <button type="button" onClick={closeDialog} disabled={dialogBusy} aria-label="Close dialog">×</button>
            </div>

            {dialogError && <p className="rich-text-dialog-error" role="alert">{dialogError}</p>}
            {dialog === "image" ? (
              <div className="rich-text-dialog-form">
                <label>
                  {bn ? "ছবি নির্বাচন করুন" : "Choose image"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} />
                </label>
                <label>
                  {bn ? "ছবির বিকল্প লেখা / ক্যাপশন" : "Alternative text / caption"}
                  <input value={imageAlt} maxLength={180} onChange={(event) => setImageAlt(event.target.value)} placeholder="Describe the image" />
                </label>
                <p>{bn ? "JPG, PNG বা WebP · সর্বোচ্চ ৮ MB" : "JPG, PNG or WebP · maximum 8 MB"}</p>
                <div className="rich-text-dialog-actions">
                  <button type="button" className="button button-outline button-small" onClick={closeDialog} disabled={dialogBusy}>{bn ? "বাতিল" : "Cancel"}</button>
                  <button type="button" className="button button-small" onClick={() => void insertImage()} disabled={!imageFile || dialogBusy}>{dialogBusy ? (bn ? "আপলোড হচ্ছে…" : "Uploading…") : (bn ? "ছবি আপলোড ও যুক্ত করুন" : "Upload & insert image")}</button>
                </div>
              </div>
            ) : dialog === "video" ? (
              <div className="rich-text-dialog-form">
                <label>
                  {bn ? "ভিডিও ফাইল নির্বাচন করুন" : "Choose video file"}
                  <input type="file" accept="video/mp4,video/webm,video/ogg,application/ogg,.mp4,.webm,.ogg,.ogv" onChange={(event) => setVideoFile(event.target.files?.[0] ?? null)} />
                </label>
                <label>
                  {bn ? "ভিডিও শিরোনাম / ক্যাপশন" : "Video title / caption"}
                  <input value={dialogTitle} maxLength={180} onChange={(event) => setDialogTitle(event.target.value)} placeholder="Video title" />
                </label>
                <p>{bn ? "MP4, WebM বা OGG · সর্বোচ্চ ১০০ MB" : "MP4, WebM or OGG · maximum 100 MB"}</p>
                <div className="rich-text-dialog-actions">
                  <button type="button" className="button button-outline button-small" onClick={closeDialog} disabled={dialogBusy}>{bn ? "বাতিল" : "Cancel"}</button>
                  <button type="button" className="button button-small" onClick={() => void insertVideoFile()} disabled={!videoFile || dialogBusy}>{dialogBusy ? (bn ? "আপলোড হচ্ছে…" : "Uploading…") : (bn ? "ভিডিও আপলোড ও যুক্ত করুন" : "Upload & insert video")}</button>
                </div>
                <div className="rich-text-dialog-separator"><span>{bn ? "অথবা অনলাইন ভিডিও URL" : "Or embed an online video URL"}</span></div>
                <label>
                  {bn ? "YouTube / Vimeo / ভিডিও URL" : "YouTube / Vimeo / video URL"}
                  <input type="url" inputMode="url" value={dialogUrl} onChange={(event) => setDialogUrl(event.target.value)} placeholder="https://youtu.be/… or https://vimeo.com/…" />
                </label>
                <div className="rich-text-dialog-actions">
                  <button type="button" className="button button-small" onClick={insertVideoUrl} disabled={!dialogUrl.trim() || dialogBusy}>{bn ? "URL যুক্ত করুন" : "Insert video URL"}</button>
                </div>
              </div>
            ) : (
              <div className="rich-text-dialog-form">
                <label>
                  {bn ? "লিংক URL" : "Link URL"}
                  <input type="text" value={dialogUrl} onChange={(event) => setDialogUrl(event.target.value)} placeholder="https://…" />
                </label>
                <label>
                  {bn ? "লিংকের লেখা (নির্বাচিত লেখা না থাকলে)" : "Link text (when no text is selected)"}
                  <input value={dialogTitle} maxLength={180} onChange={(event) => setDialogTitle(event.target.value)} placeholder="Read more" />
                </label>
                <div className="rich-text-dialog-actions">
                  <button type="button" className="button button-outline button-small" onClick={closeDialog}>{bn ? "বাতিল" : "Cancel"}</button>
                  <button type="button" className="button button-small" onClick={insertLink}>{bn ? "লিংক যুক্ত করুন" : "Insert link"}</button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      <div
        ref={editor}
        className="rich-text-editor-canvas"
        contentEditable={!disabled}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={bn ? "সমৃদ্ধ কনটেন্ট এডিটর" : "Rich content editor"}
        data-placeholder={placeholder ?? (bn ? "এখানে কনটেন্ট লিখুন…" : "Start writing your content…")}
        lang={locale}
        onCompositionStart={() => { isComposing.current = true; }}
        onCompositionEnd={() => {
          isComposing.current = false;
          sync();
        }}
        onInput={() => {
          if (!isComposing.current) sync();
        }}
        onMouseDown={() => setBlockMenuOpen(false)}
        onKeyUp={rememberSelection}
        onMouseUp={rememberSelection}
        onBlur={() => {
          if (!isComposing.current) sync();
        }}
      />

      <div className="rich-text-editor-footer">
        <span>{wordCount.toLocaleString(bn ? "bn-BD" : "en-GB")} {bn ? "শব্দ" : "words"} · HTML content</span>
        <span>{bn ? "ছবি ও ভিডিও embed সমর্থিত। সংরক্ষণের সময় নিরাপদ HTML যাচাই হয়।" : "Images and video embeds supported · HTML is sanitised on save."}</span>
      </div>
    </div>
  );
}
