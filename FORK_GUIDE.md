# FORK_GUIDE.md — Assignment Brief

## HRI Behavior Design: Emotion System Fork
**Graded Project · 4 Classes · Teams of 2–3**

---

## Overview

You have been assigned a **deployment context** — a specific real-world environment where Reachy Mini would be used. Your task is to design an emotion system tailored to that context.

You will:
1. **Audit** the base emotion token library critically
2. **Fork** the package and propose changes
3. **Implement** your fork in TypeScript
4. **Document** your decisions in Figma
5. **Present** your design system to the class

---

## Your Context: Eldercare / Companionship

*A robot companion deployed in an assisted living facility. It interacts with residents aged 70–95, many of whom have limited mobility, mild cognitive decline, or early dementia. The robot assists with daily check-ins, medication reminders, and companionship during lonely hours. Staff are present but busy.*

**Design constraints for this context:**
- Interactions may be slow-paced — residents need more time to process
- Emotional authenticity matters more than efficiency
- Some residents may project strong feelings onto the robot (loneliness, grief)
- Over-cheerfulness can feel condescending or hollow
- Trust is built slowly and broken quickly
- The robot will sometimes need to say "no" or "I don't know"

---

## Class-by-Class Schedule

### Class 1 — Audit (Week 1)

**Goal:** Understand the base token library. Identify what fits, what's missing, what's problematic.

**Activities:**
- Clone the repo and get the playground running (30 min)
- Load and study the pre-built eldercare scenarios
- Complete the **Emotion Audit worksheet** (below) for every token in the library

**Deliverable:** Completed audit worksheet (shared doc)

**Audit worksheet — for each emotion, answer:**
1. Is this emotion appropriate for eldercare? (Yes / No / Context-dependent)
2. Is the default duration appropriate? Too short? Too long?
3. Are the allowed transitions correct for this context?
4. Does the ethical note (if any) apply here? What would you add?
5. What physical motion would you imagine for this emotion on Reachy Mini?

---

### Class 2 — Fork Design (Week 2)

**Goal:** Propose your modified emotion vocabulary. Design it in Figma before touching code.

**Activities:**
- Review audit findings as a team
- In Figma: duplicate the base design system file provided by your instructor
- Propose changes to at least **3 existing tokens** (modify intensity, duration, transitions, ethical notes, or color)
- Add at least **2 new emotion tokens** your context requires
- Remove or flag at least **1 token** as inappropriate for your context (explain why)

**Each new/modified token must document:**
- What physical motion it maps to on Reachy Mini
- What social signal it communicates
- When in an interaction it is appropriate
- What ethical considerations apply
- What transitions make sense

**Deliverable:** Figma file with annotated token system + written rationale

---

### Class 3 — Implementation (Week 3)

**Goal:** Implement your Figma design in TypeScript.

**Activities:**
- In `packages/reachy-mini-emotions/src/index.ts`, modify the `emotions` array
- Add your new tokens following the `EmotionToken` interface exactly
- Modify existing tokens where your audit identified issues
- Add at least **1 new scenario** to the `scenarios` array that uses your new/modified tokens
- Add your context's color tokens to `apps/playground/src/styles.css`
- Verify your scenario runs without validation warnings in the playground

**Deliverable:** A working branch of the repo with your extended package

**Tips:**
- Use `validateSequence()` to check your scenarios — fix all warnings
- Gemini Pro can help you write TypeScript — give it the `EmotionToken` interface as context
- Do not modify `App.tsx` or the component files — only the package

---

### Class 4 — Critique & Presentation (Week 4)

**Goal:** Present your design system as if pitching to a robotics product team.

**Format:** 10-minute presentation + 5 minutes of class critique

**Your presentation should cover:**
1. **Context recap** — What is your deployment context? Who are the users?
2. **Audit findings** — What did you discover about the base library for your context?
3. **Your design decisions** — Walk through each new/modified token. Why this emotion? Why this intensity? Why these transitions?
4. **Demo** — Run your scenario(s) in the playground live
5. **Ethical reflection** — What was the hardest design decision? Where could this system cause harm?

**Grading rubric:**

| Criterion | Weight |
|---|---|
| Audit quality and depth | 20% |
| Token design rationale (in Figma) | 25% |
| TypeScript implementation correctness | 20% |
| Scenario design and validation | 15% |
| Ethical reflection | 10% |
| Presentation clarity | 10% |

---

## What Makes a Good Emotion Token?

A well-designed token is:

- **Legible** — A human observer would reliably understand what the robot is communicating
- **Honest** — It does not overclaim the robot's capabilities or emotional depth
- **Contextually appropriate** — It fits the specific users, pace, and stakes of your deployment
- **Composable** — It can be sequenced with other tokens in a coherent, believable flow
- **Ethically considered** — Its misuse has been thought through

A bad token is:
- Defined by how it *looks* rather than what it *communicates*
- Copied from human emotion without considering the robot's embodiment
- Unaware of the power asymmetry between robot and vulnerable user

---

## Inspiration & Reference

- [Reachy Mini emotion library on Hugging Face](https://huggingface.co/datasets/pollen-robotics/reachy-mini-emotions-library)
- [Pollen Robotics GitHub](https://github.com/pollen-robotics/reachy_mini)
- Breazeal, C. (2003). *Emotion and sociable humanoid robots* — on robot emotion legibility
- Forlizzi, J. & DiSalvo, C. (2006). *Service robots in the domestic environment* — on trust
- Turkle, S. (2011). *Alone Together*, Chapters 5–6 — on projection onto robots in eldercare

---

*Good luck. The hardest part of this project is not the code — it's the thinking.*
