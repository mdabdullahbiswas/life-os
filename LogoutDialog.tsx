import { useEffect } from "react";
import { LogOut } from "lucide-react";
import { t } from "../lib/text";

export function LogoutDialog({
  email,
  busy,
  onCancel,
  onConfirm,
}: {
  email: string | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="overlay" onClick={onCancel}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dialog-icon">
          <LogOut size={26} strokeWidth={2.2} />
        </div>
        <h2 id="logout-title" className="dialog-title">
          {t.logoutTitle}
        </h2>
        <p className="dialog-body">{t.logoutBody}</p>
        {email && (
          <p className="dialog-mail">
            {t.signedInAs}: <span dir="ltr">{email}</span>
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" className="btn btn-ghost" autoFocus onClick={onCancel}>
            {t.stay}
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {t.logoutConfirm}
          </button>
        </div>
      </div>
    </div>
  );
}
