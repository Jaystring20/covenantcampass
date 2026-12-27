# Wheel of Life: Export from Covenant Compass

Exported from the project code and content on branch `claude/learning-library`. Every statement below comes from the source files named in it. Anything that does not exist in the code is marked **Not found**.

Source files:
- `src/components/assess/WheelModule.tsx`: the assessment screen
- `src/lib/frameworks/index.ts`: module list, default areas, stage rules
- `src/lib/frameworks/types.ts`: data types
- `src/lib/frameworks/guides.ts`: guidance text
- `src/lib/alignment.ts`: couple comparison
- `src/lib/growth.ts`: history and change over time
- `src/routes/_authenticated/reveal.tsx`: couple reveal screen
- `src/routes/_authenticated/history.tsx`: growth history screen
- `src/routes/_authenticated/assess.$module.tsx`: save, lock and retake logic
- `drizzle/migrations/0000_migration.sql`, `0004_assessment_history.sql`, `0005_lock_only_when_stage_complete.sql`: database tables, rules and retake function

---

## 1. Purpose

The Wheel of Life is an assessment module. It asks each partner to rate how satisfied they are in each area of life, and how important each area is to them. Partners then compare results at the reveal.

- **Module id:** `wheel`
- **Title:** Wheel of Life
- **Blurb:** "Rate how satisfied you are in each area, and how much it matters."
- **Time:** 5 minutes
- **Position:** first of the seven assessments in the list (`MODULES`).
- **Where it appears:**
  - Assessment list on the dashboard, and its page at `/assess/wheel`.
  - Included in every relationship stage: dating, courting, engaged and married (`stageModules`).
  - Couple reveal, step "Side by side", under the heading "Wheel of Life · Satisfaction".
  - Couple reveal, step "Conversations", where flagged areas generate conversation cards.
  - Growth history at `/history`.
  - Stage guide: one of the married-stage questions asks "Which Wheel of Life area has drifted most since we last checked in?" (`src/lib/stage-guide.ts`).

---

## 2. Life areas

The default areas are listed below in order. They come from `DEFAULT_DOMAINS` and are created the first time someone opens the module.

| # | Area (exact name) | Description |
|---|---|---|
| 1 | Faith | Not found (no description text exists for individual areas) |
| 2 | Finances | Not found |
| 3 | Career | Not found |
| 4 | Family | Not found |
| 5 | Health | Not found |
| 6 | Rest | Not found |
| 7 | Personal Growth | Not found |
| 8 | Romance | Not found |

Other rules for areas:
- Each area starts with satisfaction 5 and importance 5.
- Each area has an internal id: `d0` to `d7` for the defaults, and `c` plus a timestamp for custom areas.
- A person can rename any area. A person can add custom areas, named "New area" until renamed, up to a maximum of **12** areas.
- A person can remove an area only while there are **more than 3** areas, and only before the assessment is locked.
- Areas with an empty name are dropped when the person taps "Save & finish".
- Custom areas can only be matched with a partner's area when the names match, ignoring case and spaces at the ends.

---

## 3. Questions

Each area has the same two questions. Both are answered on a 1 to 10 slider.

**Question 1 (satisfaction):** "How satisfied am I today?"
- Tooltip: "1 means not satisfied at all. 10 means fully satisfied."

**Question 2 (importance):** "How important is this to me?"
- Tooltip: "1 means it barely matters to you. 10 means it matters most."

Guidance shown on the assessment page (`ASSESS_GUIDE.wheel`):
- "For each area, rate how satisfied you are today (1 to 10), then how important it is to you."
- "Be honest rather than hopeful. Your partner only sees these numbers at the reveal."
- "Rename an area or add your own (up to 12) if something important is missing."
- Worked example: "Finances: satisfaction 5, importance 9. We're saving, but money still feels tight, and it matters a lot for our peace."

Buttons on the screen:
- "Add custom area"
- "Save & finish"
- "Retake assessment" (only after completion; see section 7)

---

## 4. Scoring

**Scale:** Each slider runs from **1 to 10** in steps of 1. The default value is 5.

**What each score means:** The tooltips define the ends of the scale only: 1 is "not satisfied at all" (satisfaction) or "barely matters" (importance), and 10 is "fully satisfied" or "matters most". **Not found:** a definition of each score in between.

**Totals and averages:** **Not found.** No total, average or overall wheel score is calculated anywhere in the code. Each area is kept separately.

**Comparison rules (used at the reveal):**
- Satisfaction gap = absolute difference between the two partners' satisfaction scores for the same area.
- Importance gap = absolute difference between the two partners' importance scores for the same area.
- An area is **flagged** when either gap is **3 or more**. A flagged area shows the badge "Explore together". Gaps of 0 to 2 are not flagged.
- A **strength** is noted when both partners rate the same area's importance **8 or higher** and the area is not flagged. The text is "You both deeply value {area}."

---

## 5. Results

**How results are shown:**
- **Couple reveal, "Side by side":** a radar chart with both partners' satisfaction scores, plus a table titled "Where you see things differently". Each row shows "you / partner" for satisfaction and importance, and a badge for flagged areas. The page says: "Each row shows you / {partner}. Differences are a starting point for conversation."
- **Couple reveal, "Conversations":** one conversation card per flagged area (see below).
- **Couple reveal, "Celebrate":** strengths from the wheel appear under "Your strengths together" when they meet the rule in section 4.

**Conversation cards for a flagged area** (exact templates):
- Title: "{Area}: you see this area differently". Severity: priority. Topic: "Wheel of Life".
- If the **importance** gap is 3 or more, the prompt is: "{You} rated the importance of {Area} {your score}/10; {partner} rated it {their score}/10. What makes this area matter (or matter less) to each of you?"
- Otherwise, if the **satisfaction** gap is 3 or more, the prompt is: "{You} feels {your score}/10 satisfied with {Area}; {partner} feels {their score}/10. What would a "+2" look like for whoever is lower?"
- If both gaps are 3 or more, only the importance prompt is used.
- Suggested action (the "bridge"): "Pick one small, shared action in {Area} for the next 30 days and check in on it together."

**Feedback, advice, scriptures or suggested actions for each score range:** **Not found.** No text in the code depends on the score number itself. The only actions are the bridge text for flagged areas, which depends on the gap and not on a score range.

**Scriptures:** **Not found** in this module.

---

## 6. Couple features

**Comparison:**
- Results are compared only after both partners tap "Ready to Reveal". The reveal calls the database function `revealed_responses()`, which raises "Reveal is still locked" unless both partners are ready.
- Partners are matched by area. Default areas match by their fixed id (d0 to d7), so a renamed default still pairs up. Custom areas match by name, ignoring case and spaces at the ends.

**What each partner can see of the other:**

| Before the reveal | After the reveal (both ready) |
|---|---|
| Partner's progress status for this module (in progress or completed) and when it was last updated, from `couple_progress()`. No answers are returned. | Partner's area names, satisfaction scores and importance scores for the Wheel of Life, plus their answers to every other module. |
| — | Partner's growth history is **not** visible (history rows are private to the owner). |

**Privacy notes from the code:**
- Answers are private to the owner under row-level security until the reveal.
- The assessment page says "Your answers are locked because you tapped Ready to Reveal" once locked, and "Only you can see your answers" otherwise.

---

## 7. Tracking

**Are past results saved?** Yes.
- When a person retakes a completed assessment, the completed answers are copied into `assessment_history` with the time they were completed. A fresh blank pass then starts.
- Growth history shows these saved versions plus the current completed version.

**How often can it be retaken?** There is **no limit** in the code. The person can retake whenever the "Retake assessment" button is shown. The button is shown only when the assessment is completed and not locked. A confirmation dialog appears first ("Yes, retake").

**When is it locked?** The assessment is locked for a person once they tap "Ready to Reveal" **and** every assessment for the couple's stage is complete. This rule is enforced in the app and in the database (migration 0005). Locked answers cannot be edited.

**Saving while working:** Each slider change or name change is saved straight away. The status stays "in progress" until "Save & finish" is tapped, which sets it to "completed".

**How change over time is shown (`/history`):**
- **Trend table (Wheel of Life only):** one column per saved version, dated "d MMM yy". One row per area name. A switch shows either **satisfaction** or **importance** scores.
- **Change column:** the last version's satisfaction minus the first version's, for each area. Shown as "+n" in the success colour, "−n" in the destructive colour, or "0" in the muted colour. Shows "–" when an area is missing from either version.
- **"Since last time":** lists each area whose satisfaction or importance changed between the last two versions, as "Area a → b" (satisfaction) or "Area importance a → b" (importance), joined by " · ". If nothing changed it says "No change in the wheel scores".
- **Chart over time:** a line chart of the saved versions, with one line per area. Each area can be shown or hidden, and the switch changes the chart between satisfaction and importance. The chart appears after the second saved version; before that the page asks the person to retake.
- **Download:** "Download my history (CSV)" saves one row per area per version (date, area, satisfaction, importance).
- **Saved version count:** the assessment page shows how many versions are saved and when the last one was saved.

---

## 8. Data structure

**Result saved while working or after completion** (table `assessment_responses`, one row per person per module):

| Field | Type | Notes |
|---|---|---|
| `user_id` | uuid | Owner. Part of the primary key. |
| `module` | text | `"wheel"` for this module. Part of the primary key. |
| `answers` | jsonb | Holds `{ "domains": [ ... ] }` (see below). |
| `status` | text | `in_progress` or `completed`. |
| `updated_at` | timestamp | Time of the last save. Used as the completion time when the module is retaken. |

Each entry in `domains`:

| Field | Type | Notes |
|---|---|---|
| `id` | string | `d0` to `d7` for defaults, `c` plus a timestamp for custom areas. |
| `name` | string | Area name, as the person typed it. |
| `satisfaction` | integer | 1 to 10. |
| `importance` | integer | 1 to 10. |

**Archived result** (table `assessment_history`, one row per retake):

| Field | Type | Notes |
|---|---|---|
| `id` | uuid | Primary key. |
| `user_id` | uuid | Owner. Only the owner can read it. |
| `module` | text | `"wheel"`. |
| `answers` | jsonb | Same shape as above. |
| `completed_at` | timestamp | Copied from the time the answers were last updated before the retake. |
| `archived_at` | timestamp | Time of the retake. |

---

## 9. Design

**Colours (light theme, from `src/styles.css`):**
- Your results: `--primary`, `oklch(0.54 0.14 38)` (a warm terracotta). Dark theme: `oklch(0.68 0.14 40)`.
- Partner's results: `--partner`, `oklch(0.5 0.06 245)` (a muted blue). Dark theme: `oklch(0.74 0.06 245)`.
- Radar fill: each series at 25% opacity. Grid lines use `--border`.
- "Explore together" badge: `--warning`, `oklch(0.72 0.14 75)` at 25% opacity.
- Change arrows: `--success` for increases, `--destructive` for decreases, muted for no change.
- "Since last time" box: warm background.

**Chart types:**
- Reveal: a **radar (spider) chart** with one axis per area, scaled 0 to 10, with a legend.
- Growth history: a **line chart** over saved versions, scaled 1 to 10, with one coloured line per area.

**Layout:**
- Assessment page: one card per area, with the area name in the display font at the top, and two labelled sliders below it. Each slider shows its value as "n/10". Buttons sit at the bottom.
- Reveal, "Side by side": on phones the radar chart (24rem tall) and the table stack vertically. On medium screens and up they sit side by side.
- Radar labels: long area names wrap onto two lines.
- History: a table with a sticky first column for area names, scrollable sideways on small screens.

---

## 10. Gaps

Status after the gap-fixing work on branch `claude/wheel-gaps`:

1. **No score-range feedback, advice or suggested actions.** Still open. Not found in the code. Needs content decisions (see below).
2. **No scriptures per score range.** Still open. Not found in the code. Needs content decisions (see below).
3. **No totals or averages.** Not a gap in the product: the areas are meant to be read separately. Left as is.
4. **Matching by exact name.** Fixed for default areas (matched by id). Custom areas still match by name only, by design.
5. **No history chart.** Fixed: a line chart over saved versions, with each area able to be shown or hidden.
6. **Importance not tracked over time.** Fixed: importance can be viewed in the trend table and chart, and appears in "Since last time".
7. **No planned or unfinished items** were found by searching the code, docs and migrations for TODO, FIXME, "planned", "coming soon" and "later".
8. **Retake count and dates not shown on the module page.** Fixed: the assessment page shows the saved version count and last-saved date.
9. **No export or print.** Fixed for history: "Download my history (CSV)". Printing is not implemented.
10. **Retake lock.** An earlier version of this document said this was unverified. It is verified: the database guard trigger `trg_guard_locked` runs before insert, update and delete on `assessment_responses`, and raises an error when the person is locked. The retake function updates that table, so a locked retake fails and its history insert is rolled back in the same transaction.

**Decisions needed before items 1 and 2 can be built:**
- Which wording to use for each score range (for example 1 to 3, 4 to 6, 7 to 10), and whether it is written by the team or by you.
- Whether scripture is included, and if so which translation. Scripture text from a copyrighted translation needs permission; a public-domain translation such as the King James Version can be quoted directly.

## Personal saved results

**Not available in this export.** This environment has no connection to the app's database, so your saved results cannot be read here. To see them, open **Growth history** in the app (`/history`), or the assessment page for "Wheel of Life" (`/assess/wheel`).

---

## Partner's results

**Not included**, as requested.

---

*Exported from the project code. Scores, text and rules are as written in the source files named above.*
