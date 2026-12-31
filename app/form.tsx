"use client";

import { useActionState } from "react";
import { submitEnquiry } from "./actions";

export function EnquiryForm() {
  const [state, action, pending] = useActionState(submitEnquiry, {});

  if (state.sent)
    return (
      <div role="status">
        <h2>Thank you</h2>
        <p>We have your enquiry and will reply soon.</p>
      </div>
    );

  // React resets the form after an action, so defaultValue restores what was typed.
  const field = (name: "name" | "contact" | "message") => ({
    id: name,
    name,
    required: true,
    defaultValue: state.values?.[name],
    "aria-invalid": Boolean(state.errors?.[name]),
    "aria-describedby": state.errors?.[name] ? `${name}-error` : undefined,
  });
  const error = (name: "name" | "contact" | "message") =>
    state.errors?.[name] && (
      <p id={`${name}-error`} className="error">
        {state.errors[name][0]}
      </p>
    );

  // noValidate: show the Zod messages under each field instead of browser popups.
  return (
    <form action={action} noValidate>
      <h2>Send an enquiry</h2>

      <div className="field">
        <label htmlFor="name">Name</label>
        <input {...field("name")} placeholder="Your full name" maxLength={100} autoComplete="name" />
        {error("name")}
      </div>

      <div className="field">
        <label htmlFor="contact">Email or phone number</label>
        <input {...field("contact")} placeholder="you@example.com or +971 50 123 4567" maxLength={200} />
        {error("contact")}
      </div>

      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea {...field("message")} placeholder="How can we help?" maxLength={2000} rows={6} />
        {error("message")}
      </div>

      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}
      <button disabled={pending}>{pending ? "Sending…" : "Send enquiry"}</button>
    </form>
  );
}
