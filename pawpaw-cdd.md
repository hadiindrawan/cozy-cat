# PAWPAW — CHARACTER DESIGN DOCUMENT (CDD)

**Version:** 2.0  
**Character:** Pawpaw  
**Breed Identity:** Scotis BSH (user-provided breed designation)  
**Age:** Approximately 5 months old  
**Project:** Pawpaw Desktop Companion  
**Platform:** macOS  
**Technology:** Tauri 2 + React + TypeScript  
**Art Style:** Cozy, expressive pixel art  
**Status:** Primary Visual Source of Truth

---

# 1. CHARACTER OVERVIEW

## 1.1 Character Identity

Pawpaw is a young, approximately 5-month-old white kitten with distinctive folded ears, a round face, large warm brown eyes, a small pink nose, and a compact, plush body.

Pawpaw is represented as a cozy, expressive pixel-art desktop companion that lives on the user's Mac.

The character should feel like a real kitten rather than a generic cartoon mascot.

Its visual identity is based on the supplied photographic reference containing ten different poses and facial expressions.

Pawpaw's charm comes from:
- A round, youthful face.
- Small folded ears.
- Large, expressive amber-brown eyes.
- A tiny pink nose.
- Full cheeks.
- Dense, soft-looking white fur.
- A compact kitten body.
- Natural feline body language.

The character should communicate:
- Innocence.
- Curiosity.
- Playfulness.
- Sleepiness.
- Affection.
- Gentle mischief.
- Comfort and companionship.

Pawpaw should feel like a little kitten accompanying the user throughout their working day.

## 1.2 Core Design Philosophy

**Real Pawpaw first. Pixel-art interpretation second.**

The objective is not to create a new cat inspired by Pawpaw.

The objective is to translate Pawpaw's actual appearance into a consistent pixel-art character.

All future artwork must preserve the recognizable physical identity shown in the supplied photographs.

## 1.3 Visual Identity Priorities

The following features have the highest importance:

1. Predominantly white fur.
2. Round face and full cheeks.
3. Large, round, warm brown eyes.
4. Small folded ears.
5. Small pink nose.
6. Short muzzle.
7. Compact, youthful body proportions.
8. Small rounded paws.
9. White tail with a soft silhouette.

The face and ears are the most important recognition features.

If the character is displayed at a very small resolution, prioritize the face, eyes, ears, and nose over minor body details.

---

# 2. REFERENCE MATERIAL ANALYSIS

## 2.1 Primary Reference

The primary visual reference is the user-provided image:

**Pawpaw Imoet — 10 Pose Collection**

It contains ten photographic poses:

1. Look Forward.
2. Sleepy Smile.
3. Head Tilt.
4. Lick Nose.
5. Wink.
6. Duduk Manis.
7. Tidur Tengkurap.
8. Berdiri Lucu.
9. Pose Mengguling.
10. Jalan Mendekat.

These images provide visual information about Pawpaw's facial structure, ears, eyes, body proportions, fur, and expressions.

The photographs are the primary source of truth.

Illustrative proportions and pixel-art recommendations in this document are production guidance, not measurements extracted from the photographs.

## 2.2 Confidence Classification

Use the following classifications when interpreting the references:

- **High:** Clearly visible across multiple photographs.
- **Medium:** Visible but affected by pose, angle, or lighting.
- **Low:** Not sufficiently visible to establish a reliable characteristic.

Never invent physical characteristics to fill missing information.

---

# 3. PHYSICAL CHARACTERISTICS

## 3.1 Head and Face

**Confidence: High**

Pawpaw has a distinctly rounded face with a broad forehead and full cheeks.

Characteristics:
- Rounded head silhouette.
- Full and prominent cheeks.
- Soft forehead contour.
- Short facial structure.
- Small muzzle.
- Small pink nose.
- Relatively wide eye spacing.
- Soft transitions between forehead, cheeks, and muzzle.

The face should look youthful and rounded.

Avoid:
- Angular jawlines.
- Long facial structures.
- Narrow cheeks.
- Pointed chin.
- Long muzzle.
- Overly exaggerated cartoon facial proportions.

The head should remain recognizable even when rendered at 48–64 pixels in height.

## 3.2 Eyes

**Confidence: High**

The eyes are one of Pawpaw's strongest identifying features.

Observed characteristics:
- Large and approximately circular.
- Warm brown to amber-brown iris appearance.
- Dark pupils.
- Darker eye outline.
- Visible eye highlights.
- Relatively wide spacing.
- Prominent appearance relative to the muzzle.

### Eye Color

Use a warm amber-brown direction rather than a green or strongly olive-brown interpretation.

Proposed pixel-art colors:
- Main iris: warm brown.
- Iris variation: muted golden brown.
- Pupil: deep charcoal.
- Eye outline: dark warm brown.
- Highlight: soft white.

The exact color values should be calibrated against the original photographs under neutral lighting.

### Eye Shape

Maintain a rounded eye shape.

Do not turn the eyes into:
- Narrow almond-shaped eyes.
- Oversized anime eyes.
- Completely black circular eyes.
- Strongly stylized glossy spheres.

The eye should remain expressive but feline.

## 3.3 Ears

**Confidence: High**

The folded ears are a defining feature of Pawpaw.

Observed characteristics:
- Small ears.
- Forward-folded appearance.
- Rounded outer silhouette.
- Pink inner-ear details.
- Low visual prominence compared with the head.

### Mandatory Ear Design

Both ears should maintain the recognizable folded-ear structure.

The silhouette should look like small ears folding forward and downward, not conventional upright triangular cat ears.

The pixel-art representation must preserve:
- Folded outer contour.
- Rounded ear tips.
- Small visible pink inner-ear region.
- Consistent attachment to the head.

### Animation Restrictions

Ear movement must respect the existing folded structure.

Allow:
- Small ear adjustments.
- Slight changes in fold angle.
- Subtle reactions to surprise or curiosity.

Do not transform the ears into tall, pointed, upright ears during expressions.

## 3.4 Nose and Muzzle

**Confidence: High**

Pawpaw has a small pink nose positioned centrally between the eyes and mouth.

Characteristics:
- Small triangular or inverted-heart appearance.
- Soft pink coloration.
- Short muzzle.
- Subtle mouth line.
- Rounded cheek transitions.

The nose should remain small relative to the face.

Avoid:
- Large red noses.
- Oversized cartoon mouths.
- Prominent teeth.
- Long whisker pads.
- Exaggerated smiles.

## 3.5 Whiskers

**Confidence: Medium**

The photographs show fine, light-colored whiskers.

Pixel-art treatment:
- Use a few subtle whisker pixels or short pixel lines.
- Keep them light and understated.
- Preserve the clean facial silhouette.

Whiskers are optional at very small display sizes.

Do not introduce dark, prominent whiskers unless supported by future references.

## 3.6 Fur and Coat

**Confidence: High**

Pawpaw has predominantly white fur.

The photographs suggest:
- White coat.
- Dense and soft appearance.
- Short, plush texture.
- Subtle natural volume around the cheeks and body.
- Minimal visible variation in coat color.

### Pixel-Art Interpretation

Use warm white as the primary color.

Use subtle warm-gray or neutral-gray shading to communicate:
- Cheek volume.
- Chin shadows.
- Chest depth.
- Body curvature.
- Paw separation.
- Tail volume.

The character must still read as a white cat.

Avoid:
- Cream-colored overall fur.
- Yellow or orange fur.
- Gray overall fur.
- Invented body patches.
- Stripes.
- Excessive fur spikes.
- Excessive individual fur pixels.

The silhouette should be soft and compact rather than extremely fluffy.

## 3.7 Body

**Confidence: Medium**

Pawpaw's body appears compact and youthful.

Characteristics:
- Small body.
- Rounded chest.
- Short-looking legs.
- Compact torso.
- Soft body silhouette.
- Small rounded paws.

The character should retain kitten-like proportions.

Avoid making Pawpaw look like a large adult cat.

## 3.8 Tail

**Confidence: Medium**

The tail is most visible in the walking pose.

The photographs suggest:
- White fur.
- A soft, rounded silhouette.
- Noticeable volume.
- An upward-curved posture in the walking pose.

The exact natural tail length and thickness remain uncertain.

For the initial model:
- Use a white tail.
- Maintain a soft silhouette.
- Avoid excessive length or exaggerated volume.
- Keep its attachment point consistent.
- Allow natural changes in curvature during movement.

Do not invent tail markings.

## 3.9 Paws

**Confidence: Medium**

Pawpaw has small, rounded paws.

The paws should:
- Match the white coat.
- Have soft rounded silhouettes.
- Remain proportional to the kitten's body.
- Maintain clear ground contact.

Pink paw pads may be used when visible in a specific pose, but their exact color and pattern should remain provisional until confirmed by a close-up photograph.

---

# 4. COLOR PALETTE

The following is a proposed production palette based on the supplied photographs.

These values are artistic estimates, not laboratory measurements of Pawpaw's actual colors.

## 4.1 Fur Palette

| Color | HEX | Usage |
|---|---|---|
| Snow Highlight | #FFFEFD | Small fur highlights |
| Pawpaw White | #F5F2F0 | Main fur |
| Warm Shadow | #E9E3E0 | Fur shading |
| Deep Fur Shadow | #D9D0CC | Small shadow clusters |

White should remain the dominant visual color.

Avoid using too much gray shading.

## 4.2 Face Palette

| Color | HEX | Usage |
|---|---|---|
| Nose Pink | #EF9BA5 | Nose |
| Soft Pink | #F3C1C3 | Inner ears |
| Deep Pink | #C97984 | Mouth and nose details |
| Warm Brown | #806044 | Main iris |
| Golden Brown | #A4865E | Iris variation |
| Dark Brown | #332A27 | Pupils and eye definition |

The eye palette should emphasize warm brown and amber tones.

## 4.3 Palette Restrictions

- Maximum 10 primary colors.
- Avoid large gradients.
- Avoid pure black outlines around the entire body.
- Avoid excessive pink on the face.
- Keep fur shadows subtle.
- Preserve the white-coat identity.

For very small sprites, reduce the palette to approximately 7–8 colors.

---

# 5. AGE AND PROPORTIONS

## 5.1 Character Age

Pawpaw is approximately 5 months old.

The initial character model must represent Pawpaw at this age.

The character should look like a young kitten rather than an adult cat.

## 5.2 Kitten Proportions

Visual tendencies:
- Relatively large head compared with the body.
- Rounded cheeks.
- Large expressive eyes.
- Compact torso.
- Small rounded paws.
- Short-looking legs.
- Youthful overall silhouette.

These are flexible art-direction guidelines.

Do not force numerical proportions that conflict with the actual photographs.

## 5.3 Proportion Guidelines

Recommended starting direction for the sitting pose:

| Component | Suggested Proportion |
|---|---|
| Head height | Approximately 40–45% |
| Torso height | Approximately 35–40% |
| Lower body and paws | Remaining space |
| Head width | Approximately 75–85% of maximum body width |
| Eye size | Large relative to the muzzle |
| Ear size | Small relative to the head |

These values are starting points for pixel-art exploration, not strict anatomical measurements.

The real Pawpaw reference takes priority.

## 5.4 No Automatic Aging

The initial application does not need a growth mechanic.

The character should remain visually consistent with the approximately 5-month-old Pawpaw model.

Future visual updates can intentionally reflect Pawpaw's growth if the user decides to introduce an aging feature.

---

# 6. PIXEL-ART STYLE GUIDE

## 6.1 Art Direction

**Cozy, soft, modern pixel art.**

The result should feel:
- Warm.
- Charming.
- Minimal.
- Expressive.
- Soft.
- Recognizable.
- Comfortable on a desktop.

Pawpaw should look like a tiny pixel-art pet, not a heavily game-stylized mascot.

Target balance:
- 80% cozy desktop companion.
- 20% virtual pet personality.

## 6.2 Master Resolution

Recommended master artwork canvas:

**128 × 128 pixels.**

This provides enough room for:
- Large round eyes.
- Folded ears.
- Small nose.
- Full cheeks.
- Subtle fur shading.
- Compact body details.

Recommended display sizes:

| Resolution | Usage |
|---|---|
| 32 × 32 | Tiny icon |
| 48 × 48 | Compact display |
| 64 × 64 | Small desktop pet |
| 96 × 96 | Standard desktop pet |
| 128 × 128 | Master artwork |

Use nearest-neighbor scaling.

Do not independently redesign Pawpaw at every resolution.

## 6.3 Silhouette

The silhouette must communicate:
- Round head.
- Folded ears.
- Compact body.
- Small paws.
- Soft tail.

The silhouette should remain recognizable without facial details.

## 6.4 Outlines

Use selective outlines.

Dark colors should primarily define:
- Eyes.
- Pupils.
- Nose details.
- Small facial separations.

Avoid thick black outlines around the entire body.

Use warm shadows to separate the white body from transparent backgrounds.

## 6.5 Shading

Use deliberate pixel clusters.

Recommended shading areas:
- Under the chin.
- Along the cheeks.
- Under the chest.
- Between front paws.
- Under the abdomen.
- Beneath the paws.
- Along the lower side of the tail.

Avoid smooth gradients and excessive texture.

## 6.6 Pixel Density

At 128 × 128:
- Both eyes must be clearly readable.
- Folded ears must be distinguishable.
- Nose must remain small.
- Cheeks must feel rounded.
- Fur texture must remain subtle.

At 48 × 48:
- Preserve eye color and eye placement.
- Preserve folded-ear silhouette.
- Preserve nose visibility.
- Simplify minor fur details.

---

# 7. MASTER CHARACTER MODEL

All future poses must use one consistent character model.

## 7.1 Front View

The primary identity view.

Requirements:
- Round head.
- Full cheeks.
- Small folded ears.
- Large amber-brown eyes.
- Small pink nose.
- Short muzzle.
- Compact body.
- Small paws.

The face should be approximately symmetrical in the neutral front-facing pose.

## 7.2 Side View

Requirements:
- Rounded forehead.
- Short muzzle.
- Small nose.
- One visible eye.
- Folded ear silhouette.
- Compact torso.
- Rounded chest.
- Natural kitten posture.
- White tail.

Do not elongate the muzzle.

## 7.3 Three-Quarter View

This is an important view for desktop interactions.

Requirements:
- Preserve eye size.
- Adjust eye visibility naturally.
- Maintain cheek volume.
- Preserve nose placement.
- Keep folded ears recognizable.
- Maintain head-to-body proportions.

The character must look like the same Pawpaw in every angle.

## 7.4 Back View

Requirements:
- Predominantly white fur.
- Small folded-ear silhouette visible from behind.
- Rounded head and compact body.
- Natural tail attachment.
- Consistent body proportions.

Do not introduce unobserved coat markings.

## 7.5 Sitting Pose

**Primary default idle pose.**

Pawpaw sits upright.

Requirements:
- Front paws close together.
- Rounded chest.
- Hindquarters resting on the ground.
- Head slightly elevated.
- Eyes open.
- Tail resting naturally alongside or behind the body.

This should be the main pose when the user is working.

## 7.6 Sleeping Pose

Pawpaw sleeps in a comfortable, relaxed position.

The supplied reference includes a lying-down pose.

Requirements:
- Eyes closed.
- Body relaxed.
- Paws naturally positioned.
- Head resting close to the body.
- Tail resting alongside the body.

A curled sleeping variation can be developed later, but the primary sleeping sprite should follow the photographic reference.

## 7.7 Walking Pose

Use natural four-legged cat movement.

Requirements:
- Horizontal body posture.
- Head facing movement direction.
- Alternating legs.
- Small paw movement.
- Natural torso movement.
- Tail following the body.

Do not use an upright human-like walking pose.

## 7.8 Upright Pose

The reference includes a pose where Pawpaw balances on its hind legs.

This is a special interaction pose.

Use it for:
- Asking for attention.
- Begging.
- Playful reactions.
- Looking at the user.

It should not become the default walking or idle posture.

---

# 8. FACIAL EXPRESSIONS

The expressions should be created by changing eye shape, pupil direction, head position, and subtle body language.

Do not redesign the underlying face for every expression.

## 8.1 Happy

- Soft, slightly narrowed eyes.
- Relaxed folded ears.
- Subtle mouth expression.
- Gentle tail movement.
- Small body bounce.

## 8.2 Sleepy

- Half-closed eyes.
- Relaxed ears.
- Slightly lowered head.
- Gentle breathing.
- Slow blinking.

## 8.3 Bored

- Half-open eyes.
- Gaze directed slightly away.
- Relaxed posture.
- Occasional tail movement.
- Small head turns.

## 8.4 Playful

- Wide, attentive eyes.
- Slight forward body lean.
- One paw raised.
- Tail movement.
- Small playful bounce.

## 8.5 Grumpy

- Narrowed eyes.
- Subtle downward facial expression.
- Ears slightly adjusted within the folded structure.
- Short tail flick.
- Small head turn away.

Avoid aggressive expressions.

## 8.6 Surprised

- Eyes fully open.
- Pupils prominent.
- Slight head movement.
- Small body recoil.
- Tail briefly raised.

Do not make the ears fully upright.

## 8.7 Curious

- Wide eyes.
- Head tilt.
- Gaze directed toward the object or cursor.
- Slight forward lean.

## 8.8 Relaxed

- Soft, partially closed eyes.
- Natural folded ears.
- Neutral mouth.
- Gentle breathing.
- Comfortable sitting posture.

## 8.9 Attention-Seeking

- Direct eye contact.
- One paw raised.
- Slight head tilt.
- Small forward lean.
- Optional speech bubble.

The character should seek attention without becoming intrusive.

## 8.10 Wink

Based on the supplied fifth pose.

- One eye closed.
- Other eye remains open.
- Small playful expression.
- Maintain the original eye shape and spacing.

## 8.11 Lick Nose

Based on the supplied fourth pose.

- Eyes remain open and attentive.
- Small pink tongue appears briefly.
- Tongue must be proportionally small.
- Return to the default face after the reaction.

## 8.12 Sleepy Smile

Based on the supplied second pose.

- Both eyes closed.
- Relaxed cheeks.
- Very subtle mouth expression.
- Comfortable head position.

---

# 9. PERSONALITY AND BEHAVIOR

Pawpaw should feel like a young kitten living on the user's desktop.

The character's personality should come through behavior and timing rather than excessive animations.

## 9.1 Quiet Companion

Pawpaw spends most of its time sitting, resting, or quietly observing.

## 9.2 Curious Kitten

Pawpaw occasionally:
- Looks toward the cursor.
- Tilts its head.
- Looks around.
- Reacts to nearby movement.

## 9.3 Playful Kitten

Pawpaw occasionally:
- Reaches with one paw.
- Follows a small object.
- Rolls over.
- Moves its tail.
- Performs a playful bounce.

## 9.4 Sleepy Kitten

When the user has been inactive for a while, Pawpaw may:
- Blink slowly.
- Lower its head.
- Lie down.
- Fall asleep.

## 9.5 Affectionate Companion

When petted:
- Eyes close.
- Head lowers.
- Body relaxes.
- Tail moves gently.

## 9.6 Independent Behavior

Pawpaw should not react to every cursor movement.

It should occasionally perform independent idle behaviors.

The character should feel alive without demanding constant attention.

## 9.7 Silent Communication

Pawpaw does not use sound effects or meowing.

Use:
- Facial expressions.
- Body language.
- Small visual symbols.
- Speech bubbles.

---

# 10. ANIMATION SPECIFICATIONS

All animations must use the same approved master character model.

## 10.1 Idle

- Occasional blinking.
- Slight head adjustments.
- Subtle body movement.
- Occasional gaze changes.

## 10.2 Breathing

- Subtle chest movement.
- Small body shifts.
- Approximately 1–2 pixel movement at master sprite scale.

Do not scale the entire character excessively.

## 10.3 Typing

Pawpaw sits beside a tiny laptop.

The laptop is a separate prop.

Movement:
- Small alternating paw movements.
- Head directed toward the laptop.
- Occasional blinking.
- Body remains seated.

The pose should be a special stylized interaction, not a permanent change to Pawpaw's anatomy.

## 10.4 Walking

Recommended 6–8 frames.

Movement:
- Alternating front legs.
- Alternating rear legs.
- Small torso bob.
- Natural tail movement.
- Stable head position.

## 10.5 Sleeping

- Eyes closed.
- Relaxed body.
- Subtle breathing.
- Occasional small ear movement.

## 10.6 Waking

Sequence:
1. Eyes begin opening.
2. Head lifts.
3. Front paws extend.
4. Body stretches gently.
5. Pawpaw returns to sitting.

## 10.7 Playing

- Head tracks a small object.
- One paw reaches forward.
- Body leans slightly.
- Tail moves.

Use separate object sprites.

## 10.8 Petting

- Eyes close.
- Head lowers.
- Body relaxes.
- Tail moves slowly.

Optional small heart visual.

## 10.9 Surprised

- Eyes open.
- Head moves upward.
- Body briefly recoils.
- Return to the previous appropriate state.

## 10.10 Attention

- One paw raises.
- Head tilts.
- Eyes look toward the user.
- Optional small speech bubble.

## 10.11 Rolling Over

Based on the supplied ninth pose.

- Body rotates into a relaxed side/back position.
- Paws become visible.
- Head follows the body.
- Tail adjusts naturally.

Use this for playful and petting interactions.

## 10.12 Dragging

- Character follows the cursor.
- Small paw adjustments.
- Eyes react.
- Tail follows with a small delay.

Do not stretch or distort the character.

## 10.13 Special Idle Animations

The following may be used occasionally:
- Lick nose.
- Wink.
- Head tilt.
- Look around.
- Sleepy smile.

These should be short, infrequent, and randomized.

---

# 11. SPRITE SHEET PRODUCTION

## 11.1 Master Canvas

Recommended master sprite canvas:

**128 × 128 pixels.**

Use transparent backgrounds.

Each animation set must use consistent frame dimensions.

## 11.2 Initial Sprite Library

| Animation | Suggested Frames |
|---|---:|
| idle | 6 |
| breathing | 4 |
| typing | 6 |
| walking | 8 |
| sleeping | 4 |
| waking | 8 |
| playing | 8 |
| happy | 4 |
| grumpy | 4 |
| petting | 6 |
| surprised | 4 |
| attention | 6 |
| rolling | 8 |
| dragging | 4 |
| blink | 2 |
| lick_nose | 4 |
| wink | 3 |
| head_tilt | 4 |

Some animations may reuse frames from other animation sets.

Do not create unnecessary duplicate artwork.

## 11.3 Frame Consistency

Every frame must preserve:
- Same character identity.
- Same head proportions.
- Same eye size and spacing.
- Same folded-ear design.
- Same color palette.
- Same pixel density.
- Same overall scale.

## 11.4 Anchor and Positioning

Use pose-specific anchor metadata.

Sitting, standing, walking, sleeping, and rolling have different silhouettes.

Do not force every pose to use an identical visual ground-contact point.

Use a consistent world-space reference for normal upright poses and explicit offsets for horizontal poses.

## 11.5 Transparency

All character sprite backgrounds must be genuinely transparent.

Do not include:
- Background colors.
- Room scenery.
- Text.
- Watermarks.
- Decorative borders.
- Baked-in desktop shadows.

Ground shadows should be separate runtime elements or independent assets.

## 11.6 Pixel-Perfect Rendering

Use nearest-neighbor scaling.

Disable image smoothing.

Keep sprite coordinates aligned to the pixel grid.

Avoid blur and anti-aliased scaling.

---

# 12. CHARACTER CONSISTENCY RULES

This section is mandatory for every future Pawpaw asset.

## 12.1 Features That Must Never Change

### Face
- Rounded head.
- Full cheeks.
- Short muzzle.
- Small pink nose.
- Large round eyes.

### Eyes
- Warm brown/amber direction.
- Dark pupils.
- Consistent relative spacing.
- Small highlights.

### Ears
- Small folded ears.
- Forward/downward fold.
- Rounded tips.
- Subtle pink inner ear.

### Fur
- Predominantly white.
- Dense, plush appearance.
- No invented body markings.

### Body
- Compact kitten proportions.
- Rounded chest.
- Small paws.
- Youthful silhouette.

### Tail
- White.
- Soft silhouette.
- Consistent attachment point.

### Art Style
- Consistent palette.
- Consistent pixel density.
- Consistent outline treatment.
- Consistent shading.

## 12.2 Features Allowed to Change

- Eye openness.
- Pupil direction.
- Head angle.
- Folded-ear angle within its natural structure.
- Paw position.
- Leg position.
- Tail angle.
- Tail curvature.
- Body posture.
- Mouth expression.
- Body movement.

## 12.3 Features That Must Not Be Invented

- Orange or cream body patches.
- Dark stripes.
- Different eye colors.
- Tall, permanently upright ears.
- Long muzzle.
- Excessive fur tufts.
- Large cartoon mouth.
- Exaggerated teeth.
- Unobserved markings.

## 12.4 AI Asset Generation Rules

Every future image-generation request must use:
1. This CDD.
2. The approved master character reference sheet.
3. The original Pawpaw photographs when available.

Never generate every animation independently without using the approved master reference.

The character model takes priority over the requested pose.

If an animation conflicts with the character's identity, simplify the animation instead of changing Pawpaw.

---

# 13. TECHNICAL IMPLEMENTATION

## 13.1 Technology

- Tauri 2.
- React.
- TypeScript.
- Rust native backend.
- HTML Canvas or dedicated pixel-art renderer.
- CSS for UI and visual effects.

## 13.2 Rendering

Canvas is suitable for:
- Sprite rendering.
- Animation timing.
- Nearest-neighbor scaling.
- Procedural movement.
- Character positioning.

CSS is suitable for:
- Window positioning.
- Speech bubbles.
- UI overlays.
- Small transitions.
- Desktop interaction effects.

## 13.3 Rendering Settings

Canvas:

```typescript
ctx.imageSmoothingEnabled = false;
```

CSS:

```css
.pawpaw-sprite {
  image-rendering: pixelated;
}
```

Use integer scaling wherever practical.

## 13.4 Architecture Separation

Separate:
1. Character model.
2. Animation controller.
3. Sprite assets.
4. Mood system.
5. Behavior engine.
6. Interaction controller.
7. Speech bubble system.

Mood and animation must not be treated as the same state.

Example:

```typescript
type PawpawMood =
  | "happy"
  | "sleepy"
  | "bored"
  | "playful"
  | "grumpy"
  | "curious"
  | "relaxed";

type PawpawAnimation =
  | "idle"
  | "breathing"
  | "walking"
  | "sleeping"
  | "waking"
  | "typing"
  | "playing"
  | "petting"
  | "surprised"
  | "attention"
  | "rolling"
  | "dragging";
```

A mood influences animation selection but does not replace the animation state.

## 13.5 Asset Organization

```text
src/
  assets/
    pawpaw/
      reference/
        original/
        master-character-reference.png
        character-design-document.md

      sprites/
        idle/
        breathing/
        typing/
        walking/
        sleeping/
        waking/
        playing/
        happy/
        grumpy/
        petting/
        surprised/
        attention/
        rolling/
        dragging/
        special/

      props/
        laptop/
        toys/
        visual-effects/

  components/
    Pawpaw/
      Pawpaw.tsx
      PawpawCanvas.tsx
      PawpawAnimator.ts
      PawpawMood.ts
      PawpawStateMachine.ts
      PawpawInteractions.ts

  types/
    pawpaw.ts
```

Keep original artwork separate from runtime-scaled assets.

---

# 14. OPEN QUESTIONS AND UNCERTAIN CHARACTERISTICS

The supplied ten-pose reference provides a strong foundation.

However, the following details should remain provisional until more original photographs are available.

| Characteristic | Current Assessment | Confidence |
|---|---|---|
| Breed designation | Scotis BSH, as provided by owner | User-provided |
| Age | Approximately 5 months | User-provided |
| Fur color | Predominantly white | High |
| Eye color | Warm brown/amber | High |
| Ear structure | Small folded ears | High |
| Face shape | Round, full cheeks | High |
| Fur length | Short, dense, plush | Medium |
| Tail length | Not fully established | Low |
| Tail thickness | Soft, moderately full | Medium |
| Paw pad color | Not clearly visible | Low |
| Exact body proportions | Affected by pose and perspective | Medium |

Do not infer pedigree, genetic background, or exact breed classification from appearance alone.

Use the owner's breed designation as project metadata.

## Additional Photographs That Would Help

If available:
1. Straight-on face close-up.
2. Full-body side profile.
3. Full-body standing photograph.
4. Tail close-up.
5. Ear close-up.
6. Paw-pad close-up.

These are optional and not required to start the first visual prototype.

---

# 15. MASTER CHARACTER REFERENCE SHEET REQUIREMENTS

Before creating the production sprite library, create one approved master reference sheet.

The reference sheet must contain:

## Main Views
- Front.
- Side.
- Three-quarter.
- Back.

## Main Poses
- Sitting.
- Standing.
- Walking.
- Sleeping.
- Rolling over.

## Facial Expressions
- Neutral.
- Happy.
- Sleepy.
- Curious.
- Playful.
- Grumpy.
- Surprised.
- Wink.

## Reference Sheet Rules

- All views must represent the same Pawpaw.
- Maintain consistent eye color.
- Maintain consistent folded ears.
- Maintain consistent face proportions.
- Maintain consistent body proportions.
- Use the same color palette.
- Use a clean, neutral background.
- No unnecessary props.
- No text covering the character.
- No perspective distortion.

The master sheet must be reviewed and approved before production sprite generation begins.

---

# FINAL DESIGN DIRECTIVE

Pawpaw is a young kitten of approximately 5 months old, identified by its predominantly white coat, rounded face, full cheeks, large warm amber-brown eyes, small pink nose, distinctive folded ears, and compact youthful body.

Its character design must preserve the real Pawpaw's physical identity while translating it into cozy, expressive pixel art.

Pawpaw should look like a real little kitten living on the user's Mac.

It should be curious, playful, sleepy, affectionate, and occasionally mischievous.

The folded ears, round face, and large warm eyes are essential recognition features.

**Never redesign Pawpaw to fit an animation. Adapt the animation to Pawpaw.**

This document is the primary visual source of truth for Pawpaw Desktop Companion, Version 2.0.