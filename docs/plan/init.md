# PAWPAW
## Product & Technical Execution Plan
- **Version:** 1.1
- **Date:** December 2026
- **First release:** Windows desktop companion (x64)
- **Working tagline:** A cozy pixel cat that lives on your desktop.

---

## Windows v0.1

Build and test on Windows x64 first with Tauri 2, React, TypeScript, and Rust. The macOS plan below captures the longer-term desktop companion design.

1. Use Pawpaw’s photo and the [character design document](../../pawpaw-cdd.md) to make pixel-art frames for idle, walk, and a click reaction.
2. Display Pawpaw in a frameless, transparent window with always-on-top behavior. Let the user move Pawpaw by dragging and trigger a distinct reaction by clicking.
3. Build an x64 NSIS setup executable. Test a fresh install, launch from Start without a dev server, the three animation states, drag, and uninstall.
4. Publish the tested installer in GitHub Releases and verify that a signed-out visitor can find it by following the [README](../../README.md).
5. Capture the desktop demo, the photo-to-pixel transformation, one real build iteration, and the verified install flow for the talking-head video.

### Build on Hadi's PC

The 7 December check found Windows x64, Node 20.13.1, npm 10.8.2, and the Evergreen WebView2 runtime. Rust tools were absent from PATH and the usual user installation. The Visual Studio installer locator was absent. The checkout currently contains design documents, so build commands apply after scaffolding.

- Install Microsoft C++ Build Tools with **Desktop development with C++** and a Windows SDK. Set up Rust stable for `x86_64-pc-windows-msvc`. Reopen PowerShell and confirm the host with `rustc -vV` and Cargo with `cargo -V`. [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/)
- Scaffold the React and TypeScript frontend with the Tauri 2 CLI. For the Vite template, first select a supported Node LTS matching the template's engine range. The installed Node 20.13.1 is below Vite's documented minimum for Node 20. Commit the npm and Cargo lockfiles. [Vite compatibility](https://vite.dev/guide/)
- With the app scaffold and its dependencies in place, run `npm run tauri dev` from Windows PowerShell. Fit the transparent window to the sprite. Verify a click triggers a reaction once and a drag moves the window without firing that reaction. Grant the main window `core:window:allow-start-dragging` if the frontend calls `startDragging()`. Provide a way to quit the frameless app. [Tauri window controls](https://v2.tauri.app/learn/window-customization/)
- Build with `npx tauri build --bundles nsis` on the native x64 host (Windows PowerShell 5.1 drops the `--` in `npm run tauri build -- --bundles nsis`, so that form fails). Keep `"shadow": false` on the main window: on Windows 11 an undecorated window with a shadow gets a 1px border and rounded corners. Stop the dev server. On a clean Windows x64 user profile, install the resulting `-setup.exe`, launch it from Start, and check transparency over a light and a dark window. Check idle, walking, click, drag, and quit. Repeat the position check at a second display scale and confirm uninstall works. [Tauri Windows installers](https://v2.tauri.app/distribute/windows-installer/)

---

# 1. Product Overview

## 1.1 Vision

Pawpaw is a cozy pixel-art virtual cat that lives on the user's Mac desktop.

It is designed to feel like a small digital companion rather than a conventional desktop application.

Pawpaw has its own personality, moods, routines, and behaviors. It can accompany users while they work, sleep when they are inactive, play occasionally, seek attention, and react to interactions.

Eventually, Pawpaw will also become aware of certain macOS events, such as incoming notifications, and communicate them through its animations and visual expressions.

The goal is to create an experience that makes users feel like they have a little cat accompanying them throughout their day.

## 1.2 Product Principles

1. **Personality over functionality:** Pawpaw should feel alive, not like a collection of buttons.
2. **Non-intrusive:** Pawpaw must never interfere with normal computer usage.
3. **Privacy-first:** User activity and personality data should be processed and stored locally whenever possible.
4. **Lightweight:** The application should consume minimal CPU and memory while running in the background.
5. **Cozy aesthetics:** Pixel art, subtle animations, warm colors, and friendly interactions.
6. **Progressive complexity:** Start with deterministic behavior before introducing advanced intelligence.
7. **Expandable architecture:** Build with future distribution and additional features in mind.

---

# 2. Target Platforms

## 2.1 Initial Platform

macOS desktop application.

| Requirement | Target |
|---|---|
| Operating system | macOS |
| Minimum OS target | macOS 13 Ventura |
| CPU architecture | Apple Silicon + Intel |
| Application framework | Tauri 2 |
| Frontend | React + TypeScript |
| Native backend | Rust |
| Animation | Sprite sheets + CSS/Canvas |
| Local storage | SQLite or lightweight local persistence |
| Distribution | macOS application bundle |

The initial compatibility target is macOS 13 and newer, subject to dependency compatibility and testing.

Both Apple Silicon and Intel should be supported through architecture-compatible application builds.

## 2.2 Compatibility Strategy

Test at minimum:

- Apple Silicon Mac.
- Intel Mac.
- MacBook with a physical notch.
- Mac without a notch.
- Single-monitor setup.
- Multi-monitor setup.
- Retina and non-Retina displays where available.

Do not assume all display configurations behave identically.

---

# 3. Product Scope

## 3.1 MVP Features

The MVP should focus on making Pawpaw visually alive and enjoyable.

| Feature | Priority | MVP |
|---|---|---|
| Pixel-art character | P0 | Yes |
| Idle animations | P0 | Yes |
| Walking | P0 | Yes |
| Sleeping | P0 | Yes |
| Typing behavior | P0 | Yes |
| Floating transparent window | P0 | Yes |
| Always-on-top | P0 | Yes |
| Drag and reposition | P0 | Yes |
| Click interaction | P0 | Yes |
| Mood system | P0 | Yes |
| Local persistent memory | P0 | Yes |
| Multi-monitor support | P0 | Yes |
| Menu bar controls | P0 | Yes |
| Auto-launch on login | P1 | Yes |
| Hide/show controls | P1 | Yes |
| Screen-sharing auto-hide | P1 | Technical investigation |
| Notification awareness | P2 | Later phase |
| Advanced autonomous behavior | P2 | Later phase |

P0 represents essential product functionality. P1 represents important supporting functionality. P2 represents post-MVP expansion.

## 3.2 Out of Scope for MVP

Avoid implementing these prematurely:

- LLM-based personality.
- AI chatbot conversations.
- Cloud synchronization.
- Multiplayer pets.
- Multiple simultaneous characters.
- Complex needs and survival mechanics.
- Reading the contents of keyboard input.
- Reading application windows or screen contents.
- Notification summarization using cloud AI.
- Complex achievement and leveling systems.

---

# 4. User Experience & Behavior Design

## 4.1 Main Character

Pawpaw is the central character.

The character should have a consistent appearance across all animations.

Initial visual direction:

- Cozy pixel art.
- Warm and friendly appearance.
- Cute proportions.
- Expressive eyes and facial expressions.
- Simple silhouettes that remain recognizable at small sizes.
- Transparent background.
- Consistent pixel density and sprite dimensions.

Initially use a placeholder orange cat character.

Once an actual Pawpaw reference photo is available, replace the placeholder with a customized character.

## 4.2 Animation Catalog

Create the following animation states.

### Essential animations

| Animation | Description |
|---|---|
| idle | Pawpaw sits and occasionally blinks |
| breathing | Subtle body movement |
| typing | Pawpaw types on a tiny laptop |
| walking | Pawpaw walks horizontally |
| sleeping | Pawpaw curls up and sleeps |
| waking | Pawpaw wakes up and stretches |
| playing | Pawpaw plays with a small object |
| happy | Pawpaw shows a happy expression |
| angry | Pawpaw looks annoyed |
| surprised | Pawpaw reacts to unexpected interaction |
| bored | Pawpaw looks for something to do |
| petting | Pawpaw reacts when touched |

### Additional animations

| Animation | Description |
|---|---|
| stretching | Pawpaw stretches after sleeping |
| chasing | Pawpaw follows a cursor or object |
| dragging | Pawpaw reacts when being moved |
| teasing | Pawpaw playfully avoids the cursor |
| attention | Pawpaw requests attention |
| notification | Pawpaw carries an envelope or shows a speech bubble |

The animation system should support adding new animations without changing the entire behavior engine.

## 4.3 Behavior Engine

Pawpaw should have a deterministic state-based behavior engine.

Initial states:

- IDLE
- ACTIVE
- TYPING
- WALKING
- SLEEPING
- PLAYING
- BORED
- HAPPY
- ANNOYED
- INTERACTING

The behavior engine determines which animation should be played based on:

1. User activity.
2. Current mood.
3. Energy level.
4. Happiness level.
5. Attention level.
6. Random autonomous events.
7. Direct user interaction.

Example:

```text
User is typing
    |
    v
Activity detected
    |
    v
Pawpaw is awake?
    |
    +-- Yes --> Play typing animation
    |
    +-- No  --> Wake up and play idle/typing animation
```

Another example:

```text
No activity detected
    |
    v
Idle threshold reached
    |
    v
Energy decreases gradually
    |
    v
Pawpaw becomes sleepy
    |
    v
Play sleeping animation
```

## 4.4 Mood and Needs System

Pawpaw has three primary needs:

| Attribute | Description |
|---|---|
| Happiness | General happiness level |
| Energy | Determines whether Pawpaw is active or sleepy |
| Attention | Determines whether Pawpaw wants interaction |

Suggested internal values: 0–100.

Initial mood definitions:

| Mood | Trigger |
|---|---|
| Happy | Positive interaction |
| Sleepy | Low energy |
| Bored | Low attention |
| Playful | High energy and positive mood |
| Grumpy | Repeated teasing or excessive interruption |

Mood changes should be gradual.

Pawpaw must never punish the user for being busy.

If ignored for a long time, Pawpaw can become bored, seek attention occasionally, and eventually entertain itself or sleep.

There should be no death mechanic or negative punishment loop.

## 4.5 Interaction System

Users should be able to interact directly with Pawpaw.

Initial interactions:

| Action | Expected reaction |
|---|---|
| Single click | React or look at cursor |
| Click head | Happy reaction |
| Repeated clicks | Slightly annoyed |
| Drag | Surprised reaction |
| Pet | Happiness increases |
| Feed snack | Happiness increases |
| Play | Happiness increases, energy decreases |
| Leave alone | Pawpaw resumes autonomous behavior |

Interaction feedback should be immediate.

## 4.6 Autonomous Behavior

Pawpaw should occasionally perform activities without user interaction.

Examples:

- Randomly blinking.
- Looking around.
- Walking to a favorite position.
- Sleeping.
- Stretching.
- Playing with a small object.
- Watching the cursor.
- Approaching the cursor to seek attention.

Random behavior must be controlled through configurable intervals and probability.

Avoid repetitive animations.

Implement cooldowns to prevent Pawpaw from repeatedly performing the same action.

---

# 5. macOS Desktop Integration

## 5.1 Floating Companion Window

Pawpaw should appear as a transparent floating window.

Requirements:

- Transparent background.
- No conventional window decorations.
- Always-on-top behavior.
- Movable using mouse drag.
- Small window footprint.
- No visible application frame.
- Should not steal focus when the user interacts with other applications.
- Support intentional interaction with Pawpaw.

The window must support two interaction modes:

**Interactive mode**

Users can click, pet, drag, and interact with Pawpaw.

**Passive mode**

The companion should not intercept normal mouse interactions with applications underneath it.

Do not use full-window click-through permanently because it would make Pawpaw impossible to interact with.

## 5.2 Display Positioning

Pawpaw should have a few preferred positions:

- Bottom-left corner.
- Bottom-right corner.
- Near the Dock.
- Near the MacBook notch.
- User-defined position.

Pawpaw can move between these locations autonomously.

Users should be able to drag Pawpaw manually.

Store the last position per display.

When a display is disconnected:

1. Detect the display configuration change.
2. Find a remaining active display.
3. Move Pawpaw to a valid position.
4. Preserve its previous position metadata when possible.
5. Avoid creating duplicate instances.

## 5.3 Notch Integration

Pawpaw can occasionally hang out near the MacBook notch.

This should be implemented as a positioning feature, not as a requirement for every Mac.

For Macs without a notch, use a suitable top-edge or corner position.

Do not attempt to replace or modify macOS system UI.

## 5.4 Menu Bar

Provide a menu bar icon to access application controls.

Suggested menu:

```text
🐾 Pawpaw

Show Pawpaw
Hide Pawpaw
Play with Pawpaw

--------------------

Pawpaw Status
Happiness
Energy
Attention

--------------------

Settings
About Pawpaw
Quit
```

## 5.5 Visibility Management

Users should be able to:

- Hide Pawpaw manually.
- Show Pawpaw again.
- Pause autonomous behavior.
- Temporarily disable interaction.
- Configure auto-hide behavior.

Automatic hiding should be investigated for:

- Screen sharing.
- Screen recording.
- Fullscreen applications.
- Display sleep.
- System sleep.

If reliable system-level detection is unavailable, provide a manual hide or pause shortcut as a fallback.

Do not promise perfect detection before testing it on macOS.

---

# 6. Activity Detection

Pawpaw should understand basic computer activity without reading user content.

## 6.1 Supported Signals

- Keyboard activity timestamp.
- Mouse movement timestamp.
- Mouse click timestamp.
- System idle duration.
- Application lifecycle events where necessary.

The application should never collect the actual text typed by the user.

## 6.2 Activity Classification

Initial classification:

| Condition | Activity |
|---|---|
| Recent keyboard input | Typing |
| Recent mouse movement | Active |
| No interaction for a while | Idle |
| System asleep | Sleeping |

Suggested initial thresholds:

| Condition | Threshold |
|---|---|
| Active typing | Recent keyboard activity within 3 seconds |
| Active mouse | Recent mouse activity within 5 seconds |
| Idle | No interaction for 2 minutes |
| Sleepy | No interaction for 5 minutes |
| Deep idle | No interaction for 15 minutes |

These are starting values, not final product rules.

Thresholds should be configurable and tested against real usage.

## 6.3 Privacy Requirements

- Never store keyboard contents.
- Never capture screenshots for activity detection.
- Never record user input.
- Avoid Accessibility permissions unless genuinely necessary.
- Explain any required macOS permissions.
- Keep activity processing local.

If global activity detection requires permissions, explain the trade-offs and provide graceful fallback behavior.

---

# 7. Notification Awareness — Post-MVP

Notification integration is an important part of the long-term vision.

However, macOS does not provide a general-purpose public API that allows ordinary applications to subscribe to every other application's notification content.

This feature must be treated as a technical research task before committing to implementation.

## 7.1 Desired Experience

When a notification arrives:

- Pawpaw wakes up.
- Pawpaw shows a notification animation.
- Pawpaw carries an envelope or displays a speech bubble.
- Pawpaw optionally shows the application name and notification preview.
- Pawpaw returns to its previous activity after the notification is handled.

Example:

```text
Pawpaw: *walks toward you*

"Hey! You have a new message."

[WhatsApp]
"Andi sent you a message..."
```

## 7.2 Notification Priority

Notification categories:

| Priority | Behavior |
|---|---|
| High | Immediate reaction |
| Normal | Add to notification queue |
| Low | Small visual indication |

Provide per-application mute settings.

## 7.3 Technical Investigation

Investigate:

- Available public macOS notification APIs.
- UserNotifications framework capabilities and limitations.
- Possible native notification integration alternatives.
- Accessibility API limitations and permission requirements.
- Whether selected applications can provide supported integration paths.

Avoid relying on undocumented system internals for the core product.

## 7.4 Privacy

- No cloud processing by default.
- No automatic message forwarding.
- No unnecessary notification history.
- Allow users to disable preview content.
- Allow application-level exclusions.

The notification feature should only be implemented after a privacy-safe and maintainable technical path has been proven.

---

# 8. Persistent Memory

Pawpaw should remember its personality and interaction history between application sessions.

## 8.1 Data to Persist

Suggested data:

```json
{
  "mood": "happy",
  "happiness": 85,
  "energy": 72,
  "attention": 65,
  "favorite_position": "bottom-right",
  "last_animation": "sleeping",
  "total_interactions": 120,
  "last_interaction": "2026-12-06T15:00:00Z"
}
```

This is an illustrative data structure, not a final database schema.

## 8.2 Persistence Rules

- Save state locally.
- Restore state when the application launches.
- Save periodically and after meaningful interactions.
- Avoid excessive disk writes.
- Recover safely from invalid or corrupted state.
- Support future schema migrations.

Pawpaw's memory should be simple and deterministic.

Do not introduce an LLM just to remember basic statistics and preferences.

---

# 9. Technical Architecture

## 9.1 High-Level Stack

| Layer | Technology |
|---|---|
| Desktop runtime | Tauri 2 |
| UI | React |
| Language | TypeScript |
| Styling | CSS |
| Character animation | Sprite sheets |
| Effects | CSS / Canvas |
| Native integration | Rust |
| Persistent storage | SQLite |
| State management | Zustand or lightweight alternative |
| Build | Tauri CLI |
| Testing | Vitest + Playwright where appropriate |
| Native testing | Manual macOS integration tests |

## 9.2 Architecture Diagram

```text
                PAWPAW APPLICATION
                       |
          +------------+------------+
          |                         |
     React Frontend            Rust Backend
          |                         |
  +-------+-------+         +-------+--------+
  |       |       |         |       |        |
Sprite  Behavior  UI      Activity Storage  macOS
Engine  Engine    Layer   Monitor  Layer   Integration
  |       |                 |       |        |
  +-------+-----------------+-------+--------+
                       |
                 Event System
                       |
                 Local Database
```

## 9.3 Suggested Project Structure

```text
pawpaw/
|
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   └── routes/
│   │
│   ├── components/
│   │   ├── Pet/
│   │   ├── Bubble/
│   │   ├── Status/
│   │   └── Settings/
│   │
│   ├── engine/
│   │   ├── behavior/
│   │   ├── animation/
│   │   ├── mood/
│   │   └── interactions/
│   │
│   ├── services/
│   │   ├── activity.ts
│   │   ├── persistence.ts
│   │   └── display.ts
│   │
│   ├── store/
│   │   └── pawpawStore.ts
│   │
│   ├── assets/
│   │   ├── sprites/
│   │   └── sounds/
│   │
│   └── styles/
│
├── src-tauri/
│   ├── src/
│   │   ├── main.rs
│   │   ├── commands/
│   │   ├── activity/
│   │   ├── display/
│   │   ├── persistence/
│   │   └── macos/
│   │
│   ├── capabilities/
│   └── tauri.conf.json
│
├── tests/
│   ├── unit/
│   └── integration/
│
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   └── TEST_PLAN.md
│
└── README.md
```

This structure is a proposed starting point. It can be adjusted as implementation details become clearer.

## 9.4 Important Architectural Decisions

### Behavior Engine

Keep the behavior engine independent of React components.

The engine should receive events and produce state transitions.

Example:

```typescript
type PawpawMood =
  | "happy"
  | "sleepy"
  | "bored"
  | "playful"
  | "grumpy";

type PawpawEvent =
  | { type: "USER_TYPING" }
  | { type: "USER_IDLE" }
  | { type: "USER_PET" }
  | { type: "USER_DRAG" }
  | { type: "ENERGY_CHANGED"; value: number }
  | { type: "RANDOM_EVENT" };
```

The UI should simply render the state produced by the engine.

### Animation Engine

Use a mapping between behavior states and sprite animations.

```typescript
const animationMap = {
  idle: "idle.gif",
  typing: "typing.gif",
  sleeping: "sleeping.gif",
  walking: "walking.gif",
  happy: "happy.gif",
  bored: "bored.gif",
};
```

The final implementation should use optimized sprite assets rather than requiring separate GIF files for every animation.

### Event System

Use a small event-driven architecture.

Examples:

- ACTIVITY_CHANGED
- IDLE_THRESHOLD_REACHED
- MOOD_CHANGED
- ANIMATION_COMPLETED
- DISPLAY_CHANGED
- USER_INTERACTION
- NOTIFICATION_RECEIVED

Events should be handled centrally to avoid conflicting behaviors.

---

# 10. Development Roadmap

The development process should be incremental.

Each phase must produce a testable result.

## Phase 0 — Technical Feasibility

**Goal:** Validate that the selected desktop technology can support Pawpaw's core experience.

Tasks:

1. Create a minimal Tauri 2 application.
2. Configure React and TypeScript.
3. Create a transparent window.
4. Test always-on-top behavior.
5. Test window dragging.
6. Test multiple display detection.
7. Test application startup and shutdown.
8. Investigate click-through behavior.
9. Test whether the app can remain lightweight in the background.

Deliverables:

- Working Tauri application.
- Basic transparent companion window.
- Technical feasibility report.
- Identified macOS limitations.

Acceptance criteria:

- Application launches successfully.
- Transparent window works.
- Window remains visible above normal application windows.
- User can reposition the window.
- No major interaction issue occurs with other applications.

**Important:** Do not start building the complete animation engine until this phase is proven.

## Phase 1 — Visual Prototype

**Goal:** Make Pawpaw visually alive.

Tasks:

1. Create placeholder pixel-art character.
2. Define sprite dimensions and pixel density.
3. Create idle animation.
4. Create typing animation.
5. Create sleeping animation.
6. Create walking animation.
7. Create happy and surprised animations.
8. Implement sprite animation playback.
9. Add transparent rendering.
10. Add smooth animation transitions.

Deliverables:

- Pawpaw character prototype.
- Initial sprite library.
- Animation engine.
- Floating desktop pet.

Acceptance criteria:

- Pawpaw can switch animations.
- Animations loop correctly.
- No visible white background.
- Character remains visually consistent.
- Animation remains smooth without unnecessary CPU usage.

## Phase 2 — Interaction System

**Goal:** Make Pawpaw respond to the user.

Tasks:

1. Detect clicks.
2. Implement petting.
3. Implement drag behavior.
4. Implement teasing.
5. Implement feeding.
6. Implement play interactions.
7. Add reactions for each interaction.
8. Prevent conflicting animations.

Deliverables:

- Interactive companion.
- Interaction state management.
- Initial interaction catalog.

Acceptance criteria:

- Every interaction produces appropriate visual feedback.
- Pawpaw does not become stuck in an animation.
- Users can still interact with normal desktop applications.

## Phase 3 — Activity Awareness

**Goal:** Make Pawpaw respond to the user's computer activity.

Tasks:

1. Implement keyboard activity timestamp detection.
2. Implement mouse activity detection.
3. Implement idle detection.
4. Define activity thresholds.
5. Connect activity events to the behavior engine.
6. Implement typing behavior.
7. Implement sleeping behavior.
8. Add configurable thresholds.

Deliverables:

- Activity monitoring service.
- Activity-driven behavior.
- Privacy documentation.

Acceptance criteria:

- Pawpaw reacts to typing.
- Pawpaw recognizes idle periods.
- Pawpaw sleeps after extended inactivity.
- No typed content is captured or stored.

## Phase 4 — Personality Engine

**Goal:** Make Pawpaw feel like an autonomous companion.

Tasks:

1. Implement happiness.
2. Implement energy.
3. Implement attention.
4. Implement mood transitions.
5. Implement autonomous random activities.
6. Add cooldown mechanisms.
7. Add favorite positions.
8. Add autonomous walking.
9. Add attention-seeking behavior.
10. Prevent repetitive animation patterns.

Deliverables:

- Personality engine.
- Autonomous behavior system.
- Mood and needs state.

Acceptance criteria:

- Pawpaw can change moods naturally.
- Pawpaw performs autonomous activities.
- Behavior is not overly repetitive.
- Ignoring Pawpaw never creates excessive pressure on the user.

## Phase 5 — Persistence and Desktop Integration

**Goal:** Turn the prototype into a usable desktop application.

Tasks:

1. Implement local database.
2. Persist personality state.
3. Restore previous state on launch.
4. Implement menu bar controls.
5. Implement hide/show.
6. Implement startup at login.
7. Implement multi-monitor positioning.
8. Implement monitor disconnection handling.
9. Implement settings.
10. Investigate screen-sharing and fullscreen detection.
11. Implement manual fallbacks.

Deliverables:

- Persistent Pawpaw.
- Menu bar interface.
- Settings.
- Multi-monitor support.
- Startup configuration.

Acceptance criteria:

- Pawpaw remembers its state after restart.
- There is only one companion instance.
- Pawpaw moves to a valid display when necessary.
- Users can hide and restore Pawpaw.
- Settings persist.

## Phase 6 — Notification Integration

**Goal:** Make Pawpaw aware of incoming macOS notifications.

Tasks:

1. Research supported notification integration options.
2. Validate the available macOS permissions.
3. Prototype notification event detection.
4. Test application identification.
5. Investigate notification preview access.
6. Implement notification queue.
7. Implement priority classification.
8. Implement notification animations.
9. Add per-application mute settings.
10. Add privacy controls.

Deliverables:

- Notification integration proof of concept.
- Notification behavior engine.
- Application-level notification settings.

Acceptance criteria:

- Only supported notification sources are advertised.
- Pawpaw reacts to received events.
- Normal notifications do not interrupt current interactions.
- Notification preview is optional.
- No notification content is sent to a cloud service by default.

If no reliable public API can deliver the desired functionality, document the limitation and provide a supported alternative rather than building around fragile undocumented behavior.

## Phase 7 — Polish and Distribution

**Goal:** Prepare Pawpaw for regular use and potential public distribution.

Tasks:

1. Replace placeholder sprites with the final Pawpaw character.
2. Refine animations.
3. Improve behavior timing.
4. Add first-run experience.
5. Add onboarding.
6. Add settings documentation.
7. Optimize CPU and memory.
8. Test Apple Silicon.
9. Test Intel builds.
10. Test supported macOS versions.
11. Configure application signing and notarization.
12. Prepare installation package.

Deliverables:

- Release candidate.
- Installation package.
- README.
- User guide.
- Compatibility report.

Acceptance criteria:

- App installs and launches correctly.
- No critical crash or interaction bug.
- CPU and memory usage are reasonable.
- Application behavior remains stable during extended sessions.
- Distribution and security requirements are documented.

---

# 11. Testing Strategy

Testing should cover three areas.

## 11.1 Functional Testing

| Test | Expected result |
|---|---|
| Launch application | Pawpaw appears |
| Close and reopen | Previous state restored |
| Type on keyboard | Typing behavior triggers |
| Stop interacting | Pawpaw eventually sleeps |
| Click Pawpaw | Appropriate reaction |
| Drag Pawpaw | Position changes |
| Change mood | Animation updates |
| Disconnect monitor | Pawpaw moves to remaining display |
| Hide Pawpaw | Companion disappears |
| Show Pawpaw | Companion returns |
| Restart Mac | Startup behavior works if enabled |

## 11.2 Performance Testing

Measure:

- Idle CPU usage.
- Active animation CPU usage.
- Memory usage.
- Startup time.
- Animation frame consistency.
- Database write frequency.
- Behavior engine event frequency.

Suggested initial performance targets:

- Minimal CPU usage when sleeping or idle.
- No continuous high-frequency polling.
- No unnecessary animation updates when hidden.
- No excessive database writes.
- Smooth animation under normal desktop workloads.

Treat exact resource targets as benchmarks to establish on representative hardware, not guarantees.

## 11.3 Compatibility Testing

Test combinations of:

- Intel and Apple Silicon.
- macOS 13 and newer supported releases.
- Notch and non-notch displays.
- Single and multiple monitors.
- Retina and non-Retina configurations.
- Different display scaling settings.

---

# 12. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| macOS overlay limitations | High | Validate in Phase 0 |
| Click-through complexity | Medium | Test interactive and passive modes |
| Global activity permissions | High | Investigate native APIs early |
| Notification access limitations | High | Separate technical spike |
| Multi-monitor positioning | Medium | Use native display geometry |
| Animation performance | Medium | Optimize sprite sheets |
| Repetitive behavior | High | Cooldowns and weighted random behavior |
| Excessive CPU usage | High | Event-driven processing |
| Intel compatibility | Medium | Separate architecture builds and CI testing |
| Screen-sharing detection | Medium | Manual hide fallback |
| Character inconsistency | High | Establish sprite specifications and references |

---

# 13. Product Success Metrics

For the personal MVP, success should initially be evaluated through actual usage rather than business metrics.

Suggested indicators:

1. Pawpaw can remain open throughout a normal workday.
2. Users do not feel interrupted by Pawpaw.
3. Animations feel natural and not repetitive.
4. Users voluntarily interact with Pawpaw.
5. Pawpaw reliably restores its personality after restarting.
6. The application remains lightweight.
7. Desktop interaction remains unaffected.

Later, if distributed publicly, add:

- Daily active users.
- Average companion session duration.
- Interaction frequency.
- Feature adoption.
- Crash-free sessions.
- Retention.

---

# 14. Development Priorities

The recommended implementation order is:

```text
Tauri Foundation
       |
       v
Transparent Floating Window
       |
       v
Pixel Art Animation
       |
       v
Basic Interaction
       |
       v
Activity Detection
       |
       v
Personality Engine
       |
       v
Local Persistence
       |
       v
Menu Bar + Settings
       |
       v
Multi-monitor + Polish
       |
       v
Notification Research
       |
       v
Public Release
```

Do not allow notification integration or advanced personality features to delay the first playable prototype.

---

# 15. Definition of Done — MVP

The MVP is considered complete when:

- [ ] Pawpaw has a consistent pixel-art character.
- [ ] Pawpaw can idle, walk, type, sleep, and play.
- [ ] Pawpaw runs in a transparent floating desktop window.
- [ ] Pawpaw remains above normal application windows.
- [ ] Users can drag and interact with Pawpaw.
- [ ] Pawpaw responds to keyboard and mouse activity.
- [ ] Pawpaw has happiness, energy, attention, and moods.
- [ ] Pawpaw can autonomously perform activities.
- [ ] Pawpaw remembers its personality locally.
- [ ] Pawpaw can be controlled through the menu bar.
- [ ] Pawpaw supports multiple displays.
- [ ] Pawpaw can be hidden and restored.
- [ ] Startup behavior can be configured.
- [ ] Apple Silicon and Intel builds are tested.
- [ ] Core performance and privacy requirements are satisfied.

Notification awareness is a separate milestone and is not required for the first playable MVP.

---

# 16. Immediate Next Actions

The first development sprint should focus exclusively on technical feasibility and the visual prototype.

### Task 1 — Create the project

Initialize:

- Tauri 2.
- React.
- TypeScript.
- Rust backend.
- Basic project structure.

### Task 2 — Build the floating window

Implement:

- Transparent background.
- Always-on-top.
- No title bar.
- Draggable companion.
- Basic window positioning.

### Task 3 — Create the first character

Use a temporary orange pixel cat.

Create three animations:

- Idle.
- Typing.
- Sleeping.

### Task 4 — Implement basic activity awareness

Detect keyboard and mouse activity timestamps.

Do not collect the actual user input.

### Task 5 — Implement the first behavior transition

```text
ACTIVE
  |
  +--> TYPING
  |
  +--> IDLE
         |
         +--> SLEEPING
```

### Task 6 — Validate the experience

Run Pawpaw during a normal work session.

Evaluate:

- Does it feel natural?
- Is it visually distracting?
- Does it consume too many resources?
- Does the typing animation trigger correctly?
- Does sleeping behavior feel believable?

Only after these tasks work should the next sprint begin.

---

# 17. Final Product Direction

Pawpaw should not become another productivity application.

It should not constantly remind users to do things, display unnecessary statistics, or require daily maintenance.

It should simply exist.

Sometimes Pawpaw types alongside the user. Sometimes it sleeps. Sometimes it walks around the desktop. Sometimes it wants to play.

And sometimes, when the user is busy, Pawpaw just quietly stays nearby.

**The ultimate goal is simple:**

Make the Mac feel a little less lonely.

**Pawpaw — Your little companion.**
