"use client";

import { useActionState, useState } from "react";
import { KeyRound, LogIn, UserPlus } from "lucide-react";
import { signIn, signUp, type ActionState } from "@/app/actions";

const initialState: ActionState = { message: "" };

export function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signInState, signInAction, signInPending] = useActionState(signIn, initialState);
  const [signUpState, signUpAction, signUpPending] = useActionState(signUp, initialState);
  const message = signInState.message || signUpState.message;

  return (
    <div className="auth-screen">
      <section className="panel auth-card">
        <h1>Fit Log</h1>
        <p>Private calorie logging for today and the days behind you.</p>

        <form action={signInAction} className="form-grid">
          <label className="field">
            <span>Email</span>
            <input autoComplete="email" name="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              autoComplete="current-password"
              minLength={8}
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <button className="button" disabled={signInPending} type="submit">
            <LogIn size={18} /> Sign in
          </button>
        </form>

        <form action={signUpAction} className="form-grid" style={{ marginTop: 12 }}>
          <input name="email" type="hidden" value={email} />
          <input name="password" type="hidden" value={password} />
          <button className="button secondary" disabled={signUpPending} type="submit">
            <UserPlus size={18} /> Create account
          </button>
        </form>

        {message ? (
          <p className="message" role="status" style={{ marginTop: 14 }}>
            <KeyRound size={16} /> {message}
          </p>
        ) : null}
      </section>
    </div>
  );
}
