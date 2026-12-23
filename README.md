# Mini loop

Engineer a small app with Claude, for example a simple game. Claude does the typing. You make the decisions, and you can show why the app is right.

## Vibe coding or engineering?

| | Vibe coding | Engineering with the mini loop |
|---|---|---|
| You say | "Write this for me. Thank you, see you later." | "Engineer this with me." |
| Who decides how it works | Claude, without telling you | You, from options with their advantages and costs |
| How you know it works | It looked fine once | Each phase is checked against the one before |
| How you know it is the right app | You do not | You test it against the needs you wrote |
| What you have at the end | Code | Code, and the reasons for it |

Both can give you a game. Only the second leaves you in control of it.

## The loop

```mermaid
flowchart LR
  R["1. Requirements"] --> A["2. Architecture"] --> D["3. Design"] --> I["4. Implementation"] --> W["5. Validation"]
  A -. verify .-> R
  D -. verify .-> A
  I -. verify .-> D
  W -. validate .-> R
```

| Phase | The question | What you see | Checked against |
|---|---|---|---|
| 1. Requirements | What must it do, and for whom? | A mock-up you can click | You: is this what you want? |
| 2. Architecture | Who and what is in the app, and what does each part do? | One component diagram | Requirements: does a component answer for each one? |
| 3. Design | How exactly does each component behave, and how does it look? | The mock-up, refined | Architecture: is every component worked out? |
| 4. Implementation | Build what was designed | What was built, and the tests | Design: is every component a class in the code? Does each behaviour pass its check? |
| 5. Validation | Is this what we wanted? | The running app | Requirements: does the finished app do what it was supposed to do? |

**The mini loop** is the whole way, from requirements to validation. Your app is built in small steps, and each step goes round once. Each step ends with an app you can use.

**The nano loops** are inside each phase. You look, try, change your mind and look again, as often as you want. Changing a mock-up takes a minute. Changing a finished app takes longer. When you are happy with the phase, you sign it off.

**You can go back.** You can return to any earlier phase. Often the architecture shows that a requirement is missing. That is a discovery, not a mistake. You change the requirement, and then check what it touches in the later phases.

**Verification and validation are different.**

- **Verification: are we building the product right?** It happens at the end of each phase, and compares the result with the phase just before. Three components in the design means three classes in the code.
- **Validation: did we build the right product?** It happens when the app runs, and goes back to the beginning. You use the app and compare it with what you wanted.

A product can pass every verification and fail validation. Suppose a requirement says "the ball crosses the screen in one second". The architecture covers it, the design describes it, and the code does it. Then you play, and the game is too fast to enjoy. Everything was built right, from a requirement that was wrong. Only a person who uses the app can find that.

## Start (about 10 minutes, once)

You need a GitHub account and a Claude plan that includes Projects. You do not need to install anything.

1. **Copy this template.** On this page, click **Use this template**, then **Create a new repository**. Name it after your app, for example `my-game`. Choose **Public** if you want a web address for your app later.
2. **Create a Claude project.** Open [claude.ai/code](https://claude.ai/code), choose **Projects**, then create a new project. Add your new repository to it. If Claude asks for access to GitHub, allow it for this one repository.
3. **Send the bootstrap command.** Copy this line and paste it as your first message. Claude sets up the rest:

   ```
   Start the mini loop: read CLAUDE.md in my repository and follow it.
   ```

Claude answers: **What do you want to build?**

No **Projects** in your menu? Start a normal session at claude.ai/code on your repository, and paste the same command.

## How you steer

Normal sentences work too. These are shortcuts.

| You say | What happens |
|---|---|
| `sign off` | This phase is done. Claude records your decision and starts the next phase. |
| `change ...` | One more nano loop: Claude changes what it showed, and shows it again. |
| `why ...` | Claude gives its reasons and the options it did not choose. Nothing changes. |
| `back to ...` | You return to an earlier phase. Example: `back to requirements: we forgot who starts` |
| `break it` | Claude breaks the code on purpose, to show that a check notices. Then it repairs the code. |
| `accept` | After you tried the app: the step meets your need, and it is saved. |
| `undo` | The last saved step is taken out. |
| `idea ...` | The idea goes on the list for later. |
| `status` | You see the phase, the steps and what waits for you. |

Before you say `sign off`, ask yourself: could I explain this choice to another student? If not, say `why`.

## Practices to try

The mini loop is small on purpose. Professional teams add more. You can try some of it at any time.

| You say | What you get | What it finds that tests do not |
|---|---|---|
| `review` | A code review: at most five findings, and you choose what to fix | Code that works today and is hard to change tomorrow |
| `risks` | The three things most likely to go wrong for a user | Problems nobody wrote a requirement for |
| `norms` | Laws and standards that would apply to a real product | Duties that come from outside, such as privacy |
| `user test` | A short plan to watch another student use your app | What is clear to you and not to others |

## What is in this repository

| File | What it is |
|---|---|
| `index.html` | Your app. Download it and double-click it: it runs in the browser. |
| `docs/plan.md` | The phase you are in, the steps, and ideas for later |
| `docs/requirements.md` | Phase 1: your needs, and the requirements that follow from them |
| `docs/mockup.html` | Phases 1 and 3: the mock-up. Claude creates it after your first answers |
| `docs/architecture.md` | Phase 2: the component diagram |
| `docs/design.md` | Phase 3: the behaviour of each component, the screen and the numbers |
| `docs/evidence.md` | The verification of each phase, and your validation |
| `docs/decisions.md` | Every decision, who proposed it, and your reason |
| `tests/` | The checks. Each one names the behaviour it checks |
| `CLAUDE.md` | The rules Claude follows. You can read them, and you can change them |

## What it can build

Apps that run in one browser page: games, quizzes, calculators, timers, drawing tools. It has no server, so there are no user accounts, no online multiplayer and no shared scores.

## Put your app on the web (optional)

Your repository must be public on a free GitHub plan. In the repository, open **Settings**, then **Pages**. Under **Source**, choose **Deploy from a branch**. Choose the branch `main` and the folder `/ (root)`, then **Save**. After a few minutes the page shows your address. Anyone with the address can open the app.
