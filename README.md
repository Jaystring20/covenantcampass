# Covenantcampass

Build the MVP of the Couples Planning App based on the attached PRD (Couples Planning App - PRD v0.2.pdf), focusing on the assessment modules and mutual reveal experience:

1. Onboarding & Partner Pairing:
- Account creation and partner invite/linking flow (create couple space, invite code or link, select relationship stage: courting, engaged, married).

2. Private Assessment Modules:
- Wheel of Life: 8 default domains (Faith, Finances, Career, Family, Health, Rest, Personal Growth, Romance) with dual 1-10 rating sliders for Satisfaction and Importance, plus the ability to edit or add custom domains.
- Core Values Sort: Two-stage selection—shortlist 10-12 values from a pool of 35+ core values, then rank the final top 5 in order.
- Love Languages: Full bank of original behavioral forced-choice pairs measuring the 5 styles, followed immediately by Layer 2 dialect refinement questions.
- Apology Languages: Full bank of original behavioral forced-choice pairs measuring the 5 apology needs, followed immediately by Layer 2 dialect refinement questions.
- Money Personality: 20-25 original Likert items measuring 6 styles (Saver, Spender, Giver, Planner, Avoider, Investor) with Layer 2 expression follow-ups.
- Conflict Style: 15-20 original Likert items measuring 5 modes (Competing, Collaborating, Compromising, Avoiding, Accommodating) with Layer 2 repair preference questions.

3. Private State & Partner Progress:
- Individual responses remain strictly hidden and locked while in the private phase.
- Partner dashboard shows real-time completion status badges (Not Started, In Progress, Completed) so partners can nudge each other without viewing answers.

4. Mutual Reveal Experience:
- Intentional Joint Unlock: Both partners must tap "Ready to Reveal" to unlock their combined findings together.
- Presentation flow:
  a. Celebration & Shared Strengths: Highlight shared core values, aligned languages, and complementary strengths first.
  b. Side-by-Side Comparison: Wheel of Life visual radar overlay, side-by-side style breakdown, and dialects.
  c. Guided Conversation Cards: Scripted non-judgmental prompts and bridge recommendations for detected gaps (differences >= 3 or natural friction pairs like Spender/Saver).

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://covenantcampass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/87cb867a-2bf7-4dc9-9d94-651ee3811ca3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
