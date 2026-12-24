"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type AssistantSource = {
  id: string;
  title: string;
  url: string;
  content_type: string;
};

type Message = {
  role: "user" | "assistant";
  content: string;
  sources?: AssistantSource[];
};

type AssistantApiResponse = {
  data: {
    answer: string;
    sources: AssistantSource[];
    disclaimer: string;
  };
};

export default function MediationAssistantWidget({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const bn = locale === "bn";
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pending, open]);

  if (
    pathname?.includes("/admin") ||
    pathname?.includes("/client/") ||
    pathname?.includes("/mediator/") ||
    pathname?.includes("/portal") ||
    pathname?.includes("/partner/")
  ) {
    return null;
  }

  const welcome = bn
    ? "স্বাগতম। Mediation সম্পর্কে সাধারণ প্রকাশিত তথ্য জানতে প্রশ্ন করুন।"
    : "Welcome. Ask a general question about LLCA mediation and its published information.";

  const privacyNotice = bn
    ? "ব্যক্তিগত নাম, ফোন, ইমেইল, ঋণ/ব্যাংক হিসাব, কেস নম্বর বা গোপন বিরোধের তথ্য দেবেন না। এটি আইনি পরামর্শ নয়।"
    : "Do not share names, phone numbers, email addresses, loan or bank account details, case references or confidential dispute facts. This is not legal advice.";

  function handleQuestionKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends the question; Shift+Enter keeps the textarea multiline.
    // Do not interrupt Bengali or other IME composition.
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing ||
      event.nativeEvent.keyCode === 229
    ) {
      return;
    }

    event.preventDefault();
    if (!pending && input.trim()) {
      event.currentTarget.form?.requestSubmit();
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();
    if (!question || pending) return;

    const previous = messages.slice(-6);
    setMessages((current) => [...current, { role: "user", content: question }]);
    setInput("");
    setPending(true);

    try {
      const response = await apiRequest<AssistantApiResponse>(
        "/api/v1/public/ai/mediation-assistant",
        {
          method: "POST",
          body: {
            message: question,
            locale,
            history: previous.map(({ role, content }) => ({ role, content })),
          },
        },
      );
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: response.data.answer,
          sources: response.data.sources,
        },
      ]);
    } catch (error) {
      const fallback = error instanceof Error
        ? error.message
        : (bn ? "সাময়িকভাবে উত্তর দেওয়া যাচ্ছে না।" : "The assistant is temporarily unavailable.");
      setMessages((current) => [...current, { role: "assistant", content: fallback }]);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mediation-ai-widget" lang={locale}>
      {open && (
        <section id="mediation-ai-panel" className="mediation-ai-panel" aria-label={bn ? "মধ্যস্থতা সহকারী" : "Mediation assistant"}>
          <header className="mediation-ai-header">
            <div className="mediation-ai-brand">
              <span className="mediation-ai-mark" aria-hidden="true">LL</span>
              <span>
                <strong>{bn ? "মধ্যস্থতা সহকারী" : "Mediation Assistant"}</strong>
                <small>LOBBYING &amp; THE LAW</small>
              </span>
            </div>
            <button type="button" className="mediation-ai-close" onClick={() => setOpen(false)} aria-label={bn ? "বন্ধ করুন" : "Close assistant"}>×</button>
          </header>

          <div className="mediation-ai-messages" aria-live="polite">
            <article className="mediation-ai-message assistant">
              <p>{welcome}</p>
            </article>
            {messages.map((message, index) => (
              <article className={"mediation-ai-message " + message.role} key={`${message.role}-${index}`}>
                <p>{message.content}</p>
                {message.sources && message.sources.length > 0 && (
                  <div className="mediation-ai-sources">
                    <strong>{bn ? "প্রকাশিত তথ্যসূত্র" : "Published sources"}</strong>
                    {message.sources.map((source) => (
                      <a key={source.id} href={source.url}>{source.title} ↗</a>
                    ))}
                  </div>
                )}
              </article>
            ))}
            {pending && (
              <article className="mediation-ai-message assistant typing">
                <span /><span /><span />
                <small>{bn ? "তথ্য খোঁজা হচ্ছে…" : "Checking published information…"}</small>
              </article>
            )}
            <div ref={endRef} />
          </div>

          <div className="mediation-ai-privacy">{privacyNotice}</div>
          <form className="mediation-ai-form" onSubmit={submit}>
            <label className="sr-only" htmlFor="mediation-ai-question">{bn ? "আপনার প্রশ্ন" : "Your question"}</label>
            <textarea
              id="mediation-ai-question"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleQuestionKeyDown}
              placeholder={bn ? "Mediation সম্পর্কে প্রশ্ন লিখুন…" : "Ask about mediation…"}
              maxLength={1200}
              rows={2}
              disabled={pending}
            />
            <button type="submit" disabled={pending || !input.trim()} aria-label={bn ? "প্রশ্ন পাঠান" : "Send question"}>
              {pending ? "…" : "↑"}
            </button>
          </form>
          <footer className="mediation-ai-footer">
            {bn ? "AI-সহায়তা · সাধারণ তথ্য · মানবিক সিদ্ধান্ত" : "AI-assisted · Public information · Human-led decisions"}
          </footer>
        </section>
      )}

      <button
        type="button"
        className={"mediation-ai-launcher" + (open ? " is-open" : "")}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mediation-ai-panel"
      >
        <span className="mediation-ai-launcher-icon" aria-hidden="true">{open ? "×" : "✦"}</span>
        <span>{bn ? "মধ্যস্থতা সহকারী" : "Ask Mediation AI"}</span>
      </button>
    </div>
  );
}
