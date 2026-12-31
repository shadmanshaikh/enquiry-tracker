"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});

  return (
    <form action={action}>
      <h1>Admin log in</h1>
      <div className="field">
        <label htmlFor="username">Username</label>
        <input id="username" name="username" required autoComplete="username" defaultValue={state.username} />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" />
      </div>
      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}
      <button disabled={pending}>{pending ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
