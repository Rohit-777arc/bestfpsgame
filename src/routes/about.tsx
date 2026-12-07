import { createFileRoute, Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { CharacterPreview } from "@/components/game/CharacterPreview";
import { TopBar } from "@/components/game/TopBar";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Gunslinger — Mexican Standof" },
      {
        name: "description",
        content: "Meet Gunslinger, the infinite-stat hacker operator behind Mexican Standof's fire-forged arcade world.",
      },
      { property: "og:title", content: "Gunslinger — Mexican Standof" },
      { property: "og:description", content: "A green-binary hacker operator with infinite stats in a fire-forged arcade world." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const STATS = ["LEVEL", "EXPERIENCE", "DUNGEONS CLEARED", "ENEMIES KILLED", "RACE WINS", "HEADSHOTS"];
const BINARY = ["01001101", "10110010", "01101001", "11000101", "00110110", "10011001"];

function AboutPage() {
  return (
    <>
      <TopBar />
      <main className="about-page mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <section className="about-card mso-panel">
          <div className="about-binary-rain" aria-hidden="true">
            {BINARY.map((bits, index) => <span key={bits} style={{ "--binary-delay": `${index * -0.7}s` } as CSSProperties}>{bits}</span>)}
          </div>
          <div className="about-avatar-column">
            <div className="about-avatar-frame">
              <CharacterPreview
                shirtId="neon-jacket"
                hatId="combat-helmet"
                pantsId="field-trousers"
                bootsId="combat-boots"
                weaponId="longbow-sniper"
                hackerSkin
                rotatable
              />
              <span className="about-avatar-status"><i /> HACKER SKIN EQUIPPED</span>
            </div>
            <div className="about-access-row"><span>ACCESS</span><strong>ROOT // ∞</strong></div>
          </div>
          <div className="about-copy">
            <div className="hub-info-kicker">THE PLAYER BEHIND THE GAME</div>
            <h1 className="about-title mso-display">GUNSLINGER</h1>
            <div className="about-handle">@GUNSLINGER <span>VERIFIED OPERATOR</span></div>
            <p>
              Welcome to Mexican Standof: a fire-forged arcade playground for dungeon gunfights,
              high-speed racing, customization, and playing with friends.
            </p>
            <div className="about-stats" aria-label="Gunslinger player stats">
              {STATS.map((stat) => (
                <div key={stat}><span>{stat}</span><strong aria-label={`${stat}: infinity`}>∞</strong></div>
              ))}
            </div>
            <div className="about-actions">
              <Link to="/play" className="mso-btn">ENTER THE FIRE <span aria-hidden="true">↗</span></Link>
              <Link to="/profile" className="mso-btn mso-btn-ghost">YOUR PROFILE</Link>
            </div>
          </div>
          <div className="about-fire" aria-hidden="true" />
        </section>
      </main>
    </>
  );
}
