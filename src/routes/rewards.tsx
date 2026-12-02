import { createFileRoute } from "@tanstack/react-router";
import { useState, type CSSProperties } from "react";
import { toast } from "sonner";
import { TopBar } from "@/components/game/TopBar";
import { buyTreeNode, useSkulls } from "@/game/skulls";
import { BRANCHES, nodeState, TREE, type BranchId, type NodeId, type TreeNode } from "@/game/sim/rewardTree";

export const Route = createFileRoute("/rewards")({
  head: () => ({
    meta: [
      { title: "Reward Tree — Mexican Standof" },
      { name: "description", content: "Spend rare Gold Skulls on Firepower, Survival and Fortune upgrades that power up every shooting mode." },
      { property: "og:title", content: "Reward Tree — Mexican Standof" },
      { property: "og:description", content: "Earn rare Gold Skulls and unlock a branching tree of upgrades." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RewardsPage,
});

const ANGLE: Record<BranchId, number> = { firepower: -90, survival: 30, fortune: 150 };
const RADII = [19, 29, 38.5, 47]; // % of the board from the centre

function pos(n: TreeNode) {
  const a = (ANGLE[n.branch] * Math.PI) / 180;
  const r = RADII[n.tier - 1]!;
  return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r };
}
const CORE = { x: 50, y: 50 };

const SOURCES = [
  ["Clear a Gunfight dungeon", "1 skull (Hard: 2)"],
  ["Every 5th Underground room", "1 skull"],
  ["Kill a Brute", "3% chance"],
  ["Bot Duel on speed 5 without dying", "1 skull per day"],
  ["Lucky Draw in the Armory", "1% chance"],
];

function RewardsPage() {
  const { skulls, owned } = useSkulls();
  const [selected, setSelected] = useState<NodeId>("fp1");
  const [burst, setBurst] = useState<{ id: NodeId; key: number } | null>(null);
  const sel = TREE.find((n) => n.id === selected)!;
  const selState = nodeState(sel.id, owned);

  function buy() {
    try {
      buyTreeNode(sel.id);
      setBurst({ id: sel.id, key: Date.now() });
      toast.success(`${sel.name} unlocked!`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not unlock");
    }
  }

  return (
    <>
      <TopBar />
      <main className="rt-page">
        <div className="rt-stars" aria-hidden="true" />
        <div className="mx-auto max-w-6xl px-4 py-8">
          <header className="rt-header">
            <div>
              <div className="mso-chip mb-3"><span className="mso-chip-label">RARE UPGRADES</span></div>
              <h1 className="mso-banner text-5xl sm:text-6xl">REWARD TREE</h1>
            </div>
            <div className="rt-wallet" aria-label={`${skulls} Gold Skulls`}>
              <span className="rt-wallet-skull" aria-hidden="true">☠</span>
              <div>
                <div className="rt-wallet-num mso-num">{skulls}</div>
                <div className="rt-wallet-label">GOLD SKULLS</div>
              </div>
            </div>
          </header>

          <div className="rt-layout">
            <section className="rt-board" aria-label="Reward tree">
              <svg className="rt-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  {Object.entries(BRANCHES).map(([id, b]) => (
                    <filter key={id} id={`glow-${id}`}><feGaussianBlur stdDeviation="0.6" /></filter>
                  ))}
                </defs>
                {TREE.map((n) => {
                  const from = n.requires ? pos(TREE.find((t) => t.id === n.requires)!) : CORE;
                  const to = pos(n);
                  const lit = owned.includes(n.id);
                  const color = BRANCHES[n.branch].color;
                  return (
                    <g key={n.id}>
                      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="rt-line-base" />
                      {lit && (
                        <>
                          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={color} className="rt-line-glow" filter={`url(#glow-${n.branch})`} />
                          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={color} className="rt-line-lit" pathLength={1} />
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>
              <div className="rt-core" style={{ left: "50%", top: "50%" }} aria-hidden="true">
                <span>☠</span>
              </div>
              {TREE.map((n) => {
                const p = pos(n);
                const st = nodeState(n.id, owned);
                return (
                  <button
                    key={n.id}
                    type="button"
                    className={`rt-node rt-${st}${selected === n.id ? " rt-selected" : ""}${n.tier === 4 ? " rt-final" : ""}`}
                    style={{ left: `${p.x}%`, top: `${p.y}%`, "--branch": BRANCHES[n.branch].color } as CSSProperties}
                    onClick={() => setSelected(n.id)}
                    aria-label={`${n.name}, ${st}, costs ${n.cost} skulls`}
                  >
                    <span className="rt-node-icon">{st === "locked" ? "🔒" : n.icon}</span>
                    {burst?.id === n.id && (
                      <span key={burst.key} className="rt-burst" aria-hidden="true">
                        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--a": `${i * 30}deg` } as CSSProperties} />)}
                      </span>
                    )}
                  </button>
                );
              })}
              {(Object.keys(BRANCHES) as BranchId[]).map((b) => {
                const a = (ANGLE[b] * Math.PI) / 180;
                return (
                  <div key={b} className="rt-branch-label" style={{ left: `${50 + Math.cos(a) * 12.5}%`, top: `${50 + Math.sin(a) * 12.5}%`, color: BRANCHES[b].color }}>
                    {BRANCHES[b].name}
                  </div>
                );
              })}
            </section>

            <aside className="rt-side">
              <article className="rt-detail" style={{ "--branch": BRANCHES[sel.branch].color } as CSSProperties}>
                <div className="rt-detail-top">
                  <span className="rt-detail-icon">{sel.icon}</span>
                  <div>
                    <div className="rt-detail-branch">{BRANCHES[sel.branch].name} · TIER {sel.tier}</div>
                    <h2 className="mso-display text-3xl">{sel.name}</h2>
                  </div>
                </div>
                <p className="rt-detail-desc">{sel.desc}</p>
                <button type="button" className="mso-btn rt-buy" disabled={selState !== "available" || skulls < sel.cost} onClick={buy}>
                  {selState === "owned" ? "UNLOCKED ✓" : selState === "locked" ? "UNLOCK THE NODE BEFORE IT" : skulls < sel.cost ? `NEED ${sel.cost - skulls} MORE ☠` : `UNLOCK · ${sel.cost} ☠`}
                </button>
              </article>
              <article className="rt-sources">
                <div className="hub-info-kicker">HOW TO EARN SKULLS</div>
                <ul>
                  {SOURCES.map(([what, amount]) => (
                    <li key={what}><span>{what}</span><b>{amount}</b></li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">Skulls and upgrades are saved in this browser.</p>
              </article>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
