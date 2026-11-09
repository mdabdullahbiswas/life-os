import { AuthProvider, useAuth } from "./lib/auth";
import { t } from "./lib/text";
import { BrandMark } from "./components/BrandMark";
import Home from "./pages/Home";
import Login from "./pages/Login";

function Gate() {
  const { status } = useAuth();

  if (status === "loading") {
    // appears only if loading takes a moment, so a quick start shows no flash
    return (
      <div className="splash" aria-busy="true">
        <BrandMark size={64} />
        <p>{t.splash}</p>
      </div>
    );
  }
  return status === "authed" ? <Home /> : <Login />;
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
