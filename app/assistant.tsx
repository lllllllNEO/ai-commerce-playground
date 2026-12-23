"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ChevronDown, Minus } from "lucide-react";
import "./assistant.css";

const key = "volt.chat.v1";
type Message = { text: string; sent: number };

function Robot() {
  return <svg className="volt-bot art" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24 6v8M5 22v9m38-9v9" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
    <circle cx="24" cy="6" r="3.5" fill="currentColor"/>
    <rect x="7" y="12" width="34" height="29" rx="11" fill="currentColor"/>
    <rect x="11" y="17" width="26" height="16" rx="7" fill="#10231e"/>
    <g fill="#89f4c0" className="eyes">
      <rect x="17" y="22" width="4" height="6" rx="2"/>
      <rect x="27" y="22" width="4" height="6" rx="2"/>
    </g>
  </svg>;
}

export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) setMessages(saved.filter(m => typeof m?.text === "string" && Number.isFinite(m.sent)));
    } catch { /* Keep in-memory history when storage is blocked. */ }
  }, []);

  useEffect(() => {
    if (!typing) return;
    const timer = window.setTimeout(() => setTyping(false), 1100);
    return () => window.clearTimeout(timer);
  }, [typing]);

  useEffect(() => {
    if (open) input.current?.focus({preventScroll:true});
  }, [open]);

  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [open, messages, typing]);

  function minimize() {
    setOpen(false);
    trigger.current?.focus({preventScroll:true});
  }

  function send() {
    const text = draft.trim();
    if (!text || typing) return;
    const next = [...messages, { text, sent: Date.now() }];
    setMessages(next);
    setDraft("");
    setTyping(true);
    input.current?.focus();
    try { sessionStorage.setItem(key, JSON.stringify(next)); } catch { /* Storage unavailable. */ }
  }

  return <aside className="volt-chat" aria-label="Volt Assistant" onKeyDown={e => {
    if (open && e.key === "Escape") minimize();
  }}>
    <section id="volt-panel" aria-label="Assistant chat" inert={!open} aria-hidden={!open} className={open ? "expanded" : ""}>
      <div className="chat-head">
        <Robot/>
        <div><b>Volt Assistant</b><p>UI preview · AI offline</p></div>
        <button aria-label="Minimize chat" onClick={minimize}><Minus/></button>
      </div>
      <div role="log" aria-label="Conversation" className="chat-log" ref={log}>
        <div className="bubble">Hi! I’m Volt. Try sending a message to preview the chat. Nothing leaves this tab.</div>
        {messages.map(({text,sent},index) => <div className="exchange" key={sent}>
          <div className="bubble mine" dir="auto">{text}</div>
          {typing && index === messages.length - 1
            ? <div className="bubble dots" role="status" aria-label="Typing"><span/><span/><span/></div>
            : <div className="bubble">Demo reply · I can’t answer questions or change your store yet.</div>}
        </div>)}
      </div>
      <form onSubmit={e => {e.preventDefault(); send();}}>
        <input ref={input} dir="auto" aria-label="Message Volt" placeholder="Message Volt…" autoComplete="off" maxLength={2000}
          value={draft} onChange={e=>setDraft(e.target.value)}/>
        <button aria-label="Send message" disabled={!draft.trim() || typing}><ArrowUp/></button>
      </form>
    </section>
    <button ref={trigger} className="launcher" aria-expanded={open} aria-controls="volt-panel"
      aria-label={open ? "Hide assistant" : "Open assistant"} onClick={()=>open ? minimize() : setOpen(true)}>
      {open ? <ChevronDown/> : <Robot/>}
    </button>
  </aside>;
}
