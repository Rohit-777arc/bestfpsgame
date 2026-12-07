import { Link } from "@tanstack/react-router";
import { Flame } from "lucide-react";
import { useEffect, useState } from "react";
import { useSkulls } from "@/game/skulls";
import { useProgress } from "./useProgress";
import { AccountDialog } from "./AccountDialog";
import { hasCountryWeapons, signOut } from "@/game/progress";

const NAV = [
  { to: "/racing", label: "3D Car Race" },
  { to: "/play", label: "Dungeon" },
  { to: "/profile", label: "Profile" },
  { to: "/train", label: "Training" },
  { to: "/co-op", label: "Co-op & 1v1" },
  { to: "/cooking", label: "Cooking" },
  { to: "/armory", label: "Armory" },
  { to: "/rewards", label: "Reward Tree" },
  { to: "/maps", label: "Maps" },
  { to: "/about", label: "About" },
] as const;

export function TopBar() {
  const p = useProgress();
  const [open, setOpen] = useState(false);
  const skulls = useSkulls();
  const [country, setCountry] = useState(false);
  useEffect(() => setCountry(hasCountryWeapons()), [p.redeemedCodes]);
  return (
    <header className="site-header sticky top-0 z-30">
      <div className="site-header-inner mx-auto max-w-6xl px-4 py-3">
        <Link to="/" className="site-brand">
          <span className="site-brand-mark" aria-hidden="true">
            <Flame size={19} strokeWidth={2.5} />
          </span>
          <span>
            MEXICAN <b>STANDOF</b>
          </span>
        </Link>
        <nav className="site-nav flex flex-wrap gap-1" aria-label="Main navigation">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="site-nav-link"
              activeProps={{ className: "site-nav-link site-nav-active" }}
            >
              {n.label}
            </Link>
          ))}
          {country && (
            <Link to="/country-weapons" className="site-nav-link site-nav-new" activeProps={{ className: "site-nav-link site-nav-new site-nav-active" }}>
              Country Weapons
            </Link>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link to="/rewards" className="site-credit site-skull" title="Gold Skulls">
            <span className="site-skull-icon" aria-hidden="true">☠</span>
            <span className="mso-num">{skulls.skulls}</span>
          </Link>
          <div className="site-credit">
            <span className="site-credit-icon" aria-hidden="true">
              ¢
            </span>
            <span className="mso-num">{p.kind === "loading" ? "…" : p.unlimitedMoney ? "∞" : p.credits}</span>
          </div>
          <button type="button" className="site-account" onClick={() => setOpen(true)}>
            <span className="site-account-avatar" aria-hidden="true">
              {(p.kind === "loading" ? "…" : p.name).slice(0, 1).toUpperCase()}
            </span>
            <span className="site-account-name">{p.kind === "loading" ? "…" : p.name}</span>
          </button>
          {p.kind === "account" && (
            <button
              type="button"
              className="text-sm font-bold text-muted-foreground hover:text-foreground"
              onClick={() => void signOut()}
            >
              Sign out
            </button>
          )}
        </div>
      </div>
      <AccountDialog open={open} onOpenChange={setOpen} />
    </header>
  );
}
