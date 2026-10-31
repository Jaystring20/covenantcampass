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

- Assessment content lives as config in `src/lib/frameworks/*` and comparison rules in `src/lib/alignment.ts` — new frameworks are data, not new screens.
- Partner privacy is enforced in the database: answers are readable only by their owner; partner status comes from `couple_progress()` and combined answers only from `revealed_responses()` once both members are ready.
