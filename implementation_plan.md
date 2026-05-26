# Implementation Plan - Campaign Stages & Unlock Gates

We will restructure the application dashboard into a **Campaign Map** divided into three distinct stages (Novice, Specialist, Guardian). Players must complete at least 3 of the 5 challenges in their current stage to unlock the next stage.

## Proposed Features

1. **Dashboard Campaign Map**:
   - Replace the simple module cards on the Dashboard with a **Visual Stage Timeline** (Stage 1, Stage 2, Stage 3).
   - Each Stage Card lists its 5 specific challenges (AI Arena fights, Phishing emails, Password thresholds) as interactive buttons.
   - Locked stages are visually greyed out with padlocks. Clicking a locked challenge alerts the player of the unlock requirements.
   - Displays real-time completion progress (e.g. `2/5 Tasks Complete`) and lock status indicators.

2. **Stage Unlock Gate Logic**:
   - Map challenges to specific Stages:
     - **Stage 1 (Novice Defender)**: Phish-bot chat, Email 1, Email 2, Email 3, Password Entropy > 50 Bits.
     - **Stage 2 (Enterprise Specialist)**: LockOut chat, Ivy chat, Email 4, Email 5, Password Entropy > 75 Bits.
     - **Stage 3 (Elite Guardian)**: Mr. Sterling chat, Support-Bot chat, Email 6, Email 7, Password Entropy > 100 Bits.
   - Lock criteria checks: Stage 2 requires $\ge 3$ tasks in Stage 1 completed. Stage 3 requires $\ge 3$ tasks in Stage 2 completed.
   - If a new stage unlocks, trigger a notification modal and update the UI.

3. **Active Panel & Selection Filters**:
   - Select dropdown in AI Arena will label and disable locked threat actors.
   - Phishing Lab selector panel will disable or prevent viewing locked email indexes.
   - Password Vault displays target entropy requirements based on the active campaign tier.

---

## Proposed Changes

### [Web Application UI & Logic]

#### [MODIFY] [index.html](file:///home/wick/Documents/agy/index.html)
- Replace dashboard layout with the **Campaign Stage Cards** grid, including progress bars and challenge click bindings.
- Add clear descriptive lock states.

#### [MODIFY] [style.css](file:///home/wick/Documents/agy/style.css)
- Design the CSS style mappings for locked stages, stage timelines, campaign checklists, and task progression metrics.

#### [MODIFY] [app.js](file:///home/wick/Documents/agy/app.js)
- Build stage tracking database.
- Link challenge completions (chat wins, phishing report approvals, password milestones) to stage gates.
- Setup dashboard campaign rendering function which updates button disabled attributes and locks.

---

## Verification Plan

### Manual Verification
- Launch app. Verify Dashboard displays 3 Stage Cards: Stage 1 active, Stage 2 & 3 locked.
- Complete 3 tasks in Stage 1 (e.g., complete Phish-bot arena, scan Email 1, scan Email 2).
- Verify that Stage 2 unlocks immediately and progress bars update.
- Navigate to AI Arena; verify LockOut and Ivy options are now selectable.
- Try entering a password to hit 75 Bits entropy to satisfy the Stage 2 password task.
