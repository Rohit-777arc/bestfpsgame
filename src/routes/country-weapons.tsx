import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/game/TopBar";

export const Route = createFileRoute("/country-weapons")({
  head: () => ({
    meta: [
      { title: "Country Weapons — Mexican Standof" },
      { name: "description", content: "A secret arsenal of weapons from around the world. Coming soon." },
      { property: "og:title", content: "Country Weapons — Mexican Standof" },
      { property: "og:description", content: "A secret arsenal from around the world. Coming soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CountryWeapons,
});

function CountryWeapons() {
  return (
    <>
      <TopBar />
      <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center gap-5 px-4 text-center">
        <div className="mso-chip"><span className="mso-chip-label">SECRET ARSENAL</span></div>
        <h1 className="mso-banner text-5xl sm:text-6xl">COUNTRY WEAPONS</h1>
        <div className="cw-soon mso-display">COMING SOON</div>
        <p className="text-muted-foreground">You found the secret code. Weapons from around the world are on the way.</p>
      </main>
    </>
  );
}
