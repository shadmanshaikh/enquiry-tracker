"use client";

import { useState, useTransition } from "react";
import { generateReply } from "./actions";

// 24x24 stroke icons; inline so no icon package is needed.
const ICONS = {
  sparkle: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15v4M17 17h4",
  reply: "M9 7l-5 5 5 5M4 12h9a7 7 0 0 1 7 7",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  message: "M4 5h16v11H9l-5 4z",
};

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export function Reply({ id, contact, saved }: { id: number; contact: string; saved: string | null }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();

  const generate = () =>
    startTransition(async () => {
      setError("");
      const result = await generateReply(id).catch(() => ({ error: "Could not reach the server." }));
      if ("draft" in result) setDraft(result.draft);
      else setError(result.error);
    });

  // Sending opens the admin's own mail or SMS app, so no email service is needed.
  const isEmail = contact.includes("@");
  const href = `${isEmail ? `mailto:${encodeURIComponent(contact)}` : `sms:${contact.replace(/[^\d+]/g, "")}`}?body=${encodeURIComponent(draft ?? "")}`;

  const send = isEmail ? "Send email" : "Send SMS";

  return (
    <div className="reply">
      {draft === null ? (
        <div className="actions">
          {/* Opens with the draft written on arrival, or empty if the AI step failed. */}
          <button type="button" onClick={() => setDraft(saved ?? "")}>
            <Icon path={ICONS.reply} />
            Reply
          </button>
        </div>
      ) : (
        <>
          <div className="field">
            <div className="title">
              <label htmlFor={`reply-${id}`}>Reply (edit before sending)</label>
              <button type="button" className="pill" disabled={busy} onClick={generate}>
                <Icon path={ICONS.sparkle} />
                {busy ? "Writing…" : "Generate with AI"}
              </button>
            </div>
            <textarea id={`reply-${id}`} rows={5} value={draft} onChange={(e) => setDraft(e.target.value)} />
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="actions">
            <a href={href}>
              {send}
              <Icon path={isEmail ? ICONS.mail : ICONS.message} />
            </a>
          </div>
        </>
      )}
    </div>
  );
}
