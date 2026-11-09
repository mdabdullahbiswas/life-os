import { useState } from "react";
import { LogOut, WifiOff } from "lucide-react";
import { FluentIcon } from "../icons/FluentIcon";
import type { FluentName } from "../icons/fluent";
import { BrandMark } from "../components/BrandMark";
import { LogoutDialog } from "../components/LogoutDialog";
import { useAuth } from "../lib/auth";
import { useOnline } from "../lib/online";
import { t } from "../lib/text";
import { greetingBn, periodIcon, periodOf, periodOverride, useNow } from "../lib/time";

type Sector = { key: string; label: string; icon: FluentName };

const SECTORS: Sector[] = [
  { key: "today", label: "আজ", icon: "tear_off_calendar" },
  { key: "backlog", label: "বাকি", icon: "hourglass_not_done" },
  { key: "upcoming", label: "আসন্ন", icon: "alarm_clock" },
  { key: "all", label: "সব কাজ", icon: "clipboard" },
  { key: "settings", label: "সেটিংস", icon: "gear" },
];

export default function Home() {
  const { email, offlineMode, signOut } = useAuth();
  const online = useOnline();
  const now = useNow();
  const [asking, setAsking] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const period = periodOverride() ?? periodOf(now);
  const date = new Intl.DateTimeFormat("bn-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);
  const initial = (email ?? "?").charAt(0).toUpperCase();
  const showOffline = !online || offlineMode;

  async function confirmLogout() {
    setLeaving(true);
    await signOut();
  }

  return (
    <div className="app" data-period={period}>
      <header className="sky">
        <div className="sky-bar">
          <div className="sky-brand">
            <BrandMark size={30} />
            <span>Life-OS</span>
          </div>
          <div className="sky-actions">
            {showOffline && (
              <span className="badge-offline">
                <WifiOff size={14} />
                {t.offlineBadge}
              </span>
            )}
            <button
              type="button"
              className="icon-pill"
              onClick={() => setAsking(true)}
              aria-label={t.logout}
            >
              <span className="avatar">{initial}</span>
              <LogOut size={18} />
            </button>
          </div>
        </div>

        <div className="sky-icon">
          <FluentIcon name={periodIcon[period]} size={92} />
        </div>
        <div className="sky-text">
          <p className="sky-date">{date}</p>
          <h1 className="sky-greet">{greetingBn[period]}</h1>
        </div>
      </header>

      <main className="sheet">
        <section className="panel">
          <h2 className="panel-title">{t.fontTitle}</h2>
          <p className="sample-bn">বাংলা: আজকের কাজ, বাকি কাজ, আসন্ন কাজ। ০১২৩৪৫৬৭৮৯ · ৳১,২৫০</p>
          <p className="sample-en">English: Today, backlog, upcoming. 0123456789</p>
          <p className="sample-bn sample-mixed">মিশ্র লাইন: আজ 5টা কাজ বাকি, Wi-Fi ঠিক আছে।</p>
        </section>

        <section className="panel">
          <h2 className="panel-title">{t.sectorsTitle}</h2>
          <ul className="sectors">
            {SECTORS.map((s, i) => (
              <li
                key={s.key}
                className="sector"
                style={{ "--c": `var(--c-${s.key})`, "--i": i } as React.CSSProperties}
              >
                <FluentIcon name={s.icon} size={36} />
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <p className="foot">{t.footer}</p>
      </main>

      {asking && (
        <LogoutDialog
          email={email}
          busy={leaving}
          onCancel={() => setAsking(false)}
          onConfirm={() => void confirmLogout()}
        />
      )}
    </div>
  );
}
