---
name: ralph-loop
description: Runs an iterative, self-verifying Plan -> Execute -> Verify loop until the requested goal meets explicit completion criteria or reaches a max iteration cap. Use when the user asks for a Ralph Loop, relentless autonomous iteration, or repeated build/test/fix cycles.
---

# Ralph Loop

Execute a disciplined iterative loop until all explicit completion criteria pass:

## Setup
1. State the **Goal**, concrete **Completion Criteria** (tests, build, lint, or observable output), and **Max Iterations** (default: 10).
2. Create or update a short progress note in `.gsd/ralph-state.md` so state survives crashes or new sessions:
   - Goal & criteria
   - Current iteration number
   - What changed in the last iteration
   - Latest verification failure / remaining gap

## Loop
Repeat until all Completion Criteria pass or Max Iterations is reached:
1. **Plan**: Inspect the current working tree and `.gsd/ralph-state.md`. Identify the single highest-priority gap blocking completion.
2. **Execute**: Make the minimal, focused code or config change to address that gap.
3. **Verify**: Run the actual verification commands (tests, build, typecheck, lint) and record the real output.
4. **Update State**: Update `.gsd/ralph-state.md` with the outcome.
5. **Stop or Continue**:
   - If every criterion passes with zero errors, stop and report the summary.
   - If blocked by missing credentials, external access, or repeated identical failures (3x), stop and ask the user.
   - Otherwise, proceed to the next iteration.
