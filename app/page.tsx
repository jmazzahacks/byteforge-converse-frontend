"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ConverseClient,
  ConverseAPIError,
  type Message,
} from "@jmazzahacks/byteforge-converse-api-js";

type DemoMessage = {
  role: "user" | "assistant" | "system";
  content: string;
  ts: number;
};

const FALLBACK_API_URL = "http://localhost:5252";

export default function DemoPage() {
  const apiUrl =
    process.env.NEXT_PUBLIC_CONVERSE_API_URL ?? FALLBACK_API_URL;

  const client = useMemo(
    () => new ConverseClient({ baseUrl: apiUrl }),
    [apiUrl],
  );

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DemoMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const startConversation = async () => {
    setError(null);
    try {
      // The backend wires this up via core; here we just demo the call.
      const created = await client.createConversation({
        user_id: "demo-user",
        title: `Demo session ${new Date().toLocaleString()}`,
      });
      setConversationId(created.id);
      setMessages([
        {
          role: "system",
          content: `Conversation ${created.id} created.`,
          ts: Date.now(),
        },
      ]);
    } catch (e) {
      setError(formatError(e));
    }
  };

  const send = async () => {
    if (!conversationId || !draft.trim() || pending) return;
    const userMsg: DemoMessage = {
      role: "user",
      content: draft.trim(),
      ts: Date.now(),
    };
    setMessages((m) => [...m, userMsg]);
    setDraft("");
    setPending(true);
    setError(null);
    try {
      const reply = await client.chat(conversationId, userMsg.content);
      // Backend chat endpoint currently returns 501 with a message — we
      // surface the raw payload so the demo is honest about backend state.
      const assistantContent = pickReplyText(reply);
      setMessages((m) => [
        ...m,
        { role: "assistant", content: assistantContent, ts: Date.now() },
      ]);
    } catch (e) {
      setError(formatError(e));
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="mx-auto flex h-screen max-w-2xl flex-col p-4">
      <header className="mb-4">
        <h1 className="text-2xl font-semibold">ByteforgeConverse — Demo</h1>
        <p className="text-sm opacity-70">
          Backend: <code>{apiUrl}</code>
          {conversationId && (
            <>
              {" · "}Conversation: <code>{conversationId}</code>
            </>
          )}
        </p>
      </header>

      {!conversationId ? (
        <div className="flex flex-1 items-center justify-center">
          <button
            onClick={startConversation}
            className="rounded-md bg-black px-4 py-2 text-white hover:opacity-90 dark:bg-white dark:text-black"
          >
            Start conversation
          </button>
        </div>
      ) : (
        <>
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto rounded-md border border-black/10 dark:border-white/10 p-4 space-y-3"
          >
            {messages.map((m) => (
              <MessageRow key={m.ts} message={m} />
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
            className="mt-4 flex gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Say something…"
              className="flex-1 rounded-md border border-black/20 bg-white px-3 py-2 dark:border-white/20 dark:bg-black/40"
              disabled={pending}
            />
            <button
              type="submit"
              disabled={pending || !draft.trim()}
              className="rounded-md bg-black px-4 py-2 text-white disabled:opacity-50 dark:bg-white dark:text-black"
            >
              {pending ? "…" : "Send"}
            </button>
          </form>
        </>
      )}

      {error && (
        <p className="mt-3 rounded-md border border-red-400/40 bg-red-50/60 p-2 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      )}
    </main>
  );
}

function MessageRow({ message }: { message: DemoMessage }) {
  const alignment =
    message.role === "user"
      ? "justify-end"
      : message.role === "assistant"
        ? "justify-start"
        : "justify-center";
  const bubble =
    message.role === "user"
      ? "bg-black text-white dark:bg-white dark:text-black"
      : message.role === "assistant"
        ? "bg-black/5 dark:bg-white/10"
        : "text-xs opacity-60";
  return (
    <div className={`flex ${alignment}`}>
      <div
        className={`max-w-[80%] whitespace-pre-wrap rounded-md px-3 py-2 ${bubble}`}
      >
        {message.content}
      </div>
    </div>
  );
}

function pickReplyText(reply: unknown): string {
  if (reply && typeof reply === "object" && "message" in reply) {
    const m = (reply as { message?: unknown }).message;
    if (typeof m === "string") return m;
  }
  if (isMessage(reply)) return reply.content;
  return JSON.stringify(reply, null, 2);
}

function isMessage(v: unknown): v is Message {
  return (
    !!v &&
    typeof v === "object" &&
    "role" in v &&
    "content" in v &&
    typeof (v as Message).content === "string"
  );
}

function formatError(e: unknown): string {
  if (e instanceof ConverseAPIError) return `${e.status} ${e.detail}`;
  if (e instanceof Error) return e.message;
  return String(e);
}
