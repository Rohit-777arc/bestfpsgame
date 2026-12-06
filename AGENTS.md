<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep FPS and racing rules in React/Three-free `src/game/sim` modules, with mutable frame state in refs and one shared game stepper per scene, so gameplay stays testable and responsive.

- Persist wallets through server-only Lovable Cloud ledger functions with verified player keys and revision checks; avoid a second database connection so purchases share the app’s available backend.
- Initialize progress views from a stable empty snapshot and load saved state after hydration to prevent server/client purchase-display mismatches.
