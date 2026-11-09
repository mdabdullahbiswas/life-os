import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle, Lock, Mail, TriangleAlert, WifiOff } from "lucide-react";
import { FluentIcon } from "../icons/FluentIcon";
import { BrandMark } from "../components/BrandMark";
import { useAuth, type SignInResult } from "../lib/auth";
import { useOnline } from "../lib/online";
import { t } from "../lib/text";
import { periodIcon, periodOf, periodOverride } from "../lib/time";

const errorText: Record<Exclude<SignInResult, { ok: true }>["reason"], string> = {
  invalid: t.errInvalid,
  network: t.errNetwork,
  rate: t.errRate,
  other: t.errOther,
};

export default function Login() {
  const { signIn } = useAuth();
  const online = useOnline();
  const period = periodOverride() ?? periodOf(new Date());

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) {
      setError(t.errEmpty);
      return;
    }
    setBusy(true);
    setError("");
    const res = await signIn(email, password);
    if (!res.ok) {
      setError(errorText[res.reason]);
      setBusy(false);
    }
    // on success the app switches to the home page by itself
  }

  return (
    <div className="app" data-period={period}>
      <header className="sky sky-short">
        <div className="sky-icon sky-icon-small">
          <FluentIcon name={periodIcon[period]} size={72} />
        </div>
        <div className="sky-text">
          <BrandMark size={46} />
          <h1 className="sky-greet sky-greet-small">{t.loginTitle}</h1>
          <p className="sky-date">{t.loginSub}</p>
        </div>
      </header>

      <main className="sheet">
        <form className="panel form" onSubmit={onSubmit} noValidate>
          <label className="field">
            <span className="field-label">{t.email}</span>
            <span className="field-box">
              <Mail size={20} className="field-icon" style={{ color: "var(--c-today)" }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                dir="ltr"
                placeholder="name@example.com"
                aria-invalid={!!error}
              />
            </span>
          </label>

          <label className="field">
            <span className="field-label">{t.password}</span>
            <span className="field-box">
              <Lock size={20} className="field-icon" style={{ color: "var(--c-all)" }} />
              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                dir="ltr"
                placeholder="••••••••"
                aria-invalid={!!error}
              />
              <button
                type="button"
                className="field-toggle"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? t.hidePassword : t.showPassword}
                aria-pressed={show}
              >
                {show ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </span>
          </label>

          {error && (
            <p className="alert" role="alert">
              <TriangleAlert size={18} />
              <span>{error}</span>
            </p>
          )}

          {!online && !error && (
            <p className="alert alert-warn" role="status">
              <WifiOff size={18} />
              <span>{t.offlineNote}</span>
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? (
              <>
                <LoaderCircle size={20} className="spin" />
                {t.submitting}
              </>
            ) : (
              t.submit
            )}
          </button>
        </form>

        <p className="foot">{t.privateNote}</p>
      </main>
    </div>
  );
}
