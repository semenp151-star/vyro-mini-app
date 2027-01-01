"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const supabase = getSupabaseBrowserClient();
      if (mode === "login") {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
        router.replace("/"); router.refresh();
      } else {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/login` },
        });
        if (authError) throw authError;
        if (data.session) { router.replace("/"); router.refresh(); }
        else setMessage("Аккаунт создан. Проверь почту и подтверди адрес, затем войди в VYRO.");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Не удалось выполнить вход.");
    } finally { setBusy(false); }
  }

  return (
    <main className="vyro-auth-shell">
      <div className="vyro-auth-card">
        <Link href="/" className="vyro-auth-back"><ArrowLeft size={16}/> На главную</Link>
        <div className="vyro-auth-brand"><span className="vyro-auth-mark">V</span><div><b>VYRO</b><small>PUSH YOUR LIMITS</small></div></div>
        <div className="vyro-auth-kicker">ЕДИНЫЙ АККАУНТ ПЛАТФОРМЫ</div>
        <h1>{mode === "login" ? "С возвращением" : "Создать аккаунт"}</h1>
        <p className="vyro-auth-copy">Один VYRO ID для WEB, Android и Telegram.</p>
        <div className="vyro-auth-switch">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => {setMode("login");setError("");setMessage("");}}>Войти</button>
          <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => {setMode("signup");setError("");setMessage("");}}>Регистрация</button>
        </div>
        <form onSubmit={submit} className="vyro-auth-form">
          <label><span><Mail size={15}/> Электронная почта</span><input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com"/></label>
          <label><span><KeyRound size={15}/> Пароль</span><input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder="Не менее 8 символов"/></label>
          {error && <div className="vyro-auth-error">{error}</div>}
          {message && <div className="vyro-auth-message">{message}</div>}
          <button className="vyro-auth-submit" type="submit" disabled={busy}>{busy ? "Подождите…" : mode === "login" ? "Войти в VYRO" : "Создать аккаунт"}</button>
        </form>
        <div className="vyro-auth-security"><ShieldCheck size={17}/><span>Защищённая авторизация. Данные аккаунта хранятся в облаке VYRO.</span></div>
      </div>
    </main>
  );
}