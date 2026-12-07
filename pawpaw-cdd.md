# PAWPAW — CHARACTER DESIGN DOCUMENT (CDD)

**Version:** 1.1  
**Character:** Pawpaw  
**Character Age:** Approximately 5 months  
**Project:** Pawpaw Desktop Companion  
**Platform:** macOS  
**Technology:** Tauri 2 + React + TypeScript  
**Art Style:** Cozy, expressive pixel art  
**Status:** Primary Visual Specification

---

# 1. Character Overview

## 1.1 Character Identity

Pawpaw is a young domestic kitten, approximately 5 months old, translated into a cozy and expressive pixel-art desktop companion.

The character must retain the recognizable physical characteristics of the real Pawpaw while reflecting its young age.

Pawpaw should look like a real kitten, not an adult cat scaled down and not an exaggerated cartoon mascot.

Its visual personality should communicate:
- Youthfulness and innocence.
- Curiosity and exploration.
- Playfulness.
- Gentle affection.
- Occasional mischief.
- Sleepiness and comfort.
- A naturally expressive kitten personality.

**Age is part of Pawpaw's visual identity.** The initial character model must represent Pawpaw at approximately 5 months old.

## 1.2a Kitten-Specific Visual Characteristics

The following are design tendencies to evaluate against the original photographs, not assumptions that override photographic evidence.

- Head relatively large compared with the body.
- Rounded cheeks and a youthful facial silhouette.
- Large, expressive eyes.
- Small, compact body.
- Short-looking legs relative to the body.
- Small, rounded paws.
- Soft, youthful body proportions.
- A curious and alert resting posture.

Avoid making Pawpaw look like a fully grown adult cat.

However, do not exaggerate these characteristics into an extreme chibi design. Pawpaw must remain recognizable as the real kitten.

## 1.2b Core Visual Identity

The most important visual characteristics are:

1. Pure-looking white, plush fur.
2. Rounded face with full cheeks.
3. Large, round, widely spaced brown-olive eyes.
4. Small pink nose.
5. Small folded ears with pink inner ear details.
6. Short, compact muzzle.
7. Small, rounded paws.
8. Soft, compact body proportions.

These characteristics must remain recognizable across all animations.

## 1.3 Character Design Philosophy

**Real cat first, pixel-art character second.**

The pixel-art treatment should simplify Pawpaw's appearance without changing its identity.

Do not make Pawpaw:

- An orange or cream-colored cat.
- A generic pointy-eared cartoon cat.
- An exaggerated chibi character with an enormous head.
- A long-legged anthropomorphic cat.
- A character with invented stripes or patches.

Pawpaw's charm comes from its actual appearance.

---

# 2. Visual Reference Analysis

## 2.1 Reference Material

The supplied image contains ten visual poses:

1. Look Forward
2. Sleepy Smile
3. Head Tilt
4. Lick Nose
5. Wink
6. Sit Pretty
7. Sleeping / Lying Down
8. Standing Upright
9. Rolling Over
10. Walking Toward Camera

These views provide information about the face, ears, body proportions, paws, and some aspects of the tail.

## 2.2 Head and Face

**Observed characteristics:**

- The head is rounded and relatively broad.
- The cheeks are full and soft.
- The forehead is smooth and white.
- The muzzle is short.
- The nose is small and pink.
- The mouth is subtle and close to the nose.
- The eyes are disproportionately large relative to the muzzle.
- The eyes are positioned relatively far apart.
- The whiskers are fine and light-colored.

The face should not have a sharply angular jawline.

The overall head silhouette should be a soft rounded shape, slightly wider around the cheeks.

## 2.3 Eyes

The eyes are one of Pawpaw's most important identifying characteristics.

**Observed characteristics:**

- Large and approximately circular.
- Dark central pupils.
- Brown to olive-brown iris coloration.
- Darker outer eye definition.
- Noticeable highlights.
- Relatively wide spacing.

The eye shape should remain rounded rather than almond-shaped.

The pixel-art eyes should retain three visual components:

1. Dark outer definition.
2. Brown/olive iris.
3. Nearly black pupil with a small highlight.

At small resolutions, the eye highlights should be preserved because they make Pawpaw look alive.

## 2.4 Ears

**Observed characteristics:**

- Small ears.
- Folded or forward-bent appearance.
- Rounded triangular silhouette.
- Pink inner ear coloration.
- Relatively low visual prominence compared with the head.

The ears should not be represented as tall, sharp triangular cat ears.

The folded appearance is important.

The reference collage does show slight variation in the visible folds between panels. The production model should use two small, rounded, forward-folded ears as its standard configuration.

## 2.5 Nose and Muzzle

**Observed characteristics:**

- Small pink nose.
- Approximately triangular or inverted-heart silhouette.
- Very short muzzle.
- Soft white cheeks.
- Subtle mouth beneath the nose.

The nose should be one of the few saturated colors on the face.

Avoid large cartoon mouths, prominent teeth, or oversized smiles.

## 2.6 Fur

**Observed characteristics:**

- Predominantly white.
- Soft, dense appearance.
- Slightly fluffy texture.
- No clearly visible stripes.
- No clearly visible colored body patches.

The coat looks plush rather than long and flowing.

The pixel-art interpretation should use a compact silhouette with a few subtle fur irregularities.

Do not add excessive individual fur pixels.

## 2.7 Body

The body appears compact, with a relatively short torso and rounded chest.

The upright pose shows a narrow vertical body when Pawpaw balances on its hind legs.

The sitting pose shows a more substantial chest and compact lower body.

The walking pose suggests short-to-medium legs and rounded paws.

The body should not look athletic, muscular, or elongated.

## 2.8 Tail

The tail is most clearly visible in the walking pose.

It appears:

- Fluffy.
- Light-colored.
- Relatively thick.
- Curved upward.

Its exact length and natural resting position cannot be established confidently from the collage.

For production, use a moderately short-to-medium fluffy tail with a rounded silhouette. Keep it white without invented markings.

---

# 3. Distinctive Physical Characteristics

The following features form Pawpaw's visual identity.

| Feature | Specification | Confidence |
|---|---|---|
| Fur | Predominantly white | High |
| Head | Rounded, broad cheeks | High |
| Eyes | Large, round, brown/olive | High |
| Nose | Small pink nose | High |
| Ears | Small, folded appearance | High |
| Muzzle | Short and rounded | High |
| Body | Compact and plush | Medium |
| Legs | Short-to-medium appearance | Medium |
| Tail | Fluffy, white, curved upward in walking pose | Medium |
| Fur length | Short-to-medium plush appearance | Medium |

## Identity Priority

If a sprite has limited pixel space, preserve features in this order:

1. White fur silhouette.
2. Rounded head and cheeks.
3. Large brown eyes.
4. Small folded ears.
5. Pink nose.
6. Compact body.
7. Fluffy tail.

The face is more important than small body details.

---

# 4. Color Palette with HEX Codes

The palette below is a proposed pixel-art palette based on the visible reference.

These HEX values are production recommendations, not laboratory measurements of the original fur.

## 4.1 Primary Palette

| Color | HEX | Purpose | Type |
|---|---|---|---|
| Pure Snow | #FFFDFC | Fur highlights | Highlight |
| Pawpaw White | #F4F0ED | Main fur | Base |
| Warm White | #E9E1DC | Fur shadows | Shadow |
| Soft Gray | #D6CBC5 | Deep fur shadows | Shadow |
| Nose Pink | #ED9BA5 | Nose and paw pads | Accent |
| Ear Pink | #E8B1B5 | Inner ears | Accent |
| Deep Pink | #C97882 | Nose definition and mouth | Shadow/Accent |
| Iris Brown | #79664B | Main eye iris | Base |
| Iris Light | #A58B65 | Iris highlights | Highlight |
| Deep Charcoal | #302A28 | Pupils and darkest outlines | Outline |

## 4.2 Color Usage

### Fur

Use Pawpaw White as the dominant color.

Use Warm White for shadow regions underneath the chin, around the body, and between limbs.

Use Pure Snow sparingly for small highlights.

Soft Gray should be used only in small shadow areas.

Avoid making the fur gray or beige.

### Eyes

Use Iris Brown as the main iris color.

Use Iris Light for a small highlight or subtle iris variation.

Use Deep Charcoal for pupils and dark eye definition.

The pupils should remain visually prominent.

### Nose and Ears

Use Nose Pink for the nose.

Use Ear Pink for the inner ears.

Use Deep Pink sparingly for mouth definition and subtle nose shading.

### Palette Restrictions

- Do not introduce orange fur.
- Do not introduce black body markings.
- Do not introduce stripes.
- Do not use large gradients.
- Avoid excessive pink on the face.
- Maintain the white-fur identity.

**Recommended production palette: 10 colors maximum.**

For extremely small sprites, reduce this to approximately 7–8 colors.

---

# 5. Character Proportions

## 5.1 General Proportions — Revised

Use the reference photographs as the primary source for proportions.

The following are flexible art-direction guidelines:

- Head should be slightly oversized relative to the torso.
- Body should remain compact and youthful.
- Cheeks should retain their rounded appearance.
- Legs should look proportionally short without becoming stubby cartoon legs.
- Paws should remain small and rounded.
- Eyes should be prominent and expressive.

Do not force every pose into identical numerical proportions.

The sitting pose, standing pose, walking pose, and sleeping pose may have different apparent proportions due to posture and perspective.

## 5.2a Age Representation

Pawpaw's initial character model represents a kitten at approximately 5 months old.

Do not automatically introduce adult-cat proportions into the initial model.

The design should preserve a youthful appearance through:
- Facial proportions.
- Head-to-body relationship.
- Compact body silhouette.
- Eye-to-face relationship.
- Natural kitten posture.

The initial product does not need a growth or aging mechanic.

If Pawpaw's real appearance changes significantly as it grows, the character model can be updated in a future art revision while preserving its recognizable identity.

## 5.2b Head

- Rounded silhouette.
- Broad cheek area.
- Slightly flatter lower face.
- Small folded ears.
- Large, separated eyes.
- Short muzzle.

## 5.3 Body

- Compact torso.
- Soft chest.
- Rounded abdomen.
- No exaggerated waist.
- Short-to-medium limbs.

## 5.4 Paws

Paws should be rounded and slightly oversized relative to the lower legs.

Avoid sharp, angular feet.

The paws should read clearly at small resolutions.

## 5.5 Tail

Use a fluffy tail with a slightly curved silhouette.

The tail should be animated independently when practical.

Its base should remain attached to the same position on the body in all animations.

---

# 6. Pixel-Art Style Guide

## 6.1 Recommended Art Style

**Cozy modern pixel art with clean silhouettes and restrained shading.**

Visual references in terms of production principles:

- Traditional 2D pixel-art sprites.
- Soft cozy simulation games.
- Small desktop companion characters.
- Expressive pixel-art pets.

Do not copy another game's character design.

## 6.2 Master Artwork Resolution — Revised

Recommended source artwork canvas:

**128 × 128 pixels.**

This provides more room to preserve Pawpaw's facial details, especially its eyes, folded ears, nose, and cheek silhouette.

Recommended runtime sizes:

| Resolution | Usage |
|---|---|
| 32 × 32 | Menu bar or tiny icon |
| 48 × 48 | Compact desktop pet |
| 64 × 64 | Small desktop representation |
| 96 × 96 | Standard desktop representation |
| 128 × 128 | Master artwork |

Use nearest-neighbor scaling when rendering smaller versions.

Do not independently redraw the character for every display size unless a dedicated pixel-art optimization is required.

## 6.3 Character Bounding Box

Recommended sitting character:

- Canvas: 96 × 96.
- Character width: approximately 64–76 pixels.
- Character height: approximately 78–86 pixels.
- Bottom ground-contact position: Y = 88–92.
- Horizontal center: X = 48.

Leave sufficient transparent padding for animation movement.

Do not allow the ears, tail, or paws to touch the canvas boundary unnecessarily.

## 6.4 Outline

Use a selective outline.

Recommended approach:

- Deep Charcoal for eye details and tiny facial separations.
- Warm White and Soft Gray for subtle fur boundaries.
- Avoid a thick black outline around the entire body.

The character should feel soft, not heavily outlined.

## 6.5 Shading

Use cluster-based shading.

Recommended shading areas:

- Under the chin.
- Around the lower cheeks.
- Under the chest.
- Between the front legs.
- Under the abdomen.
- Beneath the paws.
- Along the tail's lower edge.

Avoid smooth vector-style gradients.

Use deliberate pixel clusters.

## 6.6 Pixel Density

At 96 × 96 resolution:

- Eyes should be clearly readable.
- Nose should occupy only a few pixels.
- Ears should have visible folded silhouettes.
- Fur texture should remain subtle.
- Whiskers are optional.

The face must remain recognizable when reduced to 48 × 48 pixels.

## 6.7 Animation Scale

Animation should be subtle.

Recommended movement:

- Breathing: 1–2 pixels.
- Blinking: eye-state changes.
- Head tilt: approximately 2–4 degrees.
- Tail movement: approximately 2–5 pixels.
- Body bounce: 1–3 pixels.
- Walking: small vertical movement.

Avoid large exaggerated deformation.

---

# 7. Character Model Specifications

All future poses must use the same underlying model.

## 7.1 Front View

**Default appearance.**

Head:
- Broad and rounded.
- Small folded ears.
- Large round brown eyes.
- Small pink nose.
- Short white muzzle.

Body:
- Compact torso.
- Rounded chest.
- Small front paws.
- Short-to-medium legs.

Tail:
- Mostly hidden behind the body unless intentionally shown.

The face should be symmetrical in the neutral front-facing pose.

## 7.2 Side View

The side view must preserve the same facial proportions.

Head:
- Rounded forehead.
- Short muzzle.
- Small pink nose.
- One visible eye.
- Small folded ear.

Body:
- Compact torso.
- Rounded back.
- Soft chest.
- Short-to-medium legs.

Tail:
- Fluffy.
- Moderately thick.
- Curved naturally behind the body.

Do not elongate the muzzle in side view.

## 7.3 Three-Quarter View

The three-quarter view is important for interaction and desktop movement.

Requirements:

- Maintain the same eye size.
- Adjust eye visibility according to perspective.
- Keep the nose small.
- Preserve the cheek silhouette.
- Show the folded ear on the visible side.
- Maintain the same head-to-body ratio.

Do not redesign the face for angled views.

## 7.4 Sitting Pose

**Primary default idle pose.**

Pawpaw sits upright with:

- Front paws close together.
- Rounded chest.
- Hindquarters resting on the ground.
- Head slightly elevated.
- Eyes open.
- Tail resting alongside or behind the body.

The posture should feel relaxed and comfortable.

This pose is the default state when the user is working.

## 7.5 Sleeping Pose

Pawpaw sleeps in a curled position.

Requirements:

- Body forms a compact rounded silhouette.
- Head rests close to the body.
- Eyes completely closed.
- Paws tucked inward.
- Tail curves around or alongside the body.

Use minimal visible facial detail.

A subtle breathing animation should communicate life.

## 7.6 Walking Pose

Walking should use a natural four-legged cat posture.

Requirements:

- Body remains horizontal.
- Head faces the direction of movement.
- Legs alternate naturally.
- Tail curves upward.
- Paws maintain clear ground contact.

Do not use a permanently upright human-like walking posture.

The upright hind-leg pose in the reference should be reserved for special interactions, not normal walking.

## 7.7 Pose-Specific Anchor Rules — New

Do not force every pose to share the same visual ground-contact point.

Sitting, standing, walking, and sleeping have different physical silhouettes.

Use:
- A consistent world-space reference anchor for normal standing, sitting, and walking poses.
- Pose-specific offsets for sleeping, rolling, stretching, and other horizontal poses.
- Explicit animation metadata for anchor offsets.

The objective is to prevent unintended floating, jumping, or sudden position changes during transitions.

---

# 8. Facial Expressions

Pawpaw's expressions should be readable through small changes in the eyes, ears, head, and body.

## 8.1 Happy

Eyes:
- Slightly narrowed.
- Soft curved appearance.

Ears:
- Relaxed.

Mouth:
- Very subtle upward expression.

Tail:
- Gentle movement.

Body:
- Relaxed and slightly elevated.

Animation:
- Small body bounce.
- Gentle blink.
- Optional heart bubble.

## 8.2 Sleepy

Eyes:
- Half-closed.

Ears:
- Relaxed and slightly lowered.

Mouth:
- Neutral.

Tail:
- Still.

Body:
- Head slightly lowered.
- Body relaxed.

Animation:
- Slow blinking.
- Gentle breathing.
- Occasional small head dip.

## 8.3 Bored

Eyes:
- Half-open.
- Looking slightly away.

Ears:
- Neutral.

Mouth:
- Neutral.

Tail:
- Slow occasional movement.

Body:
- Relaxed sitting posture.

Animation:
- Look left.
- Look right.
- Small sigh-like body movement.

## 8.4 Playful

Eyes:
- Wide open.

Ears:
- Slightly forward.

Mouth:
- Neutral or subtle smile.

Tail:
- Raised and animated.

Body:
- Slightly lowered front body.
- Hindquarters elevated when preparing to play.

Animation:
- Small bounce.
- Paw movement.
- Brief head tilt.

## 8.5 Grumpy

Eyes:
- Narrowed.

Ears:
- Slightly lowered or angled outward.

Mouth:
- Small downward expression.

Tail:
- Short, deliberate movement.

Body:
- Slightly tense.

Animation:
- Brief eye narrowing.
- Small tail flick.
- Subtle head turn away.

Avoid aggressive snarling or exaggerated anger.

## 8.6 Surprised

Eyes:
- Fully open.
- Pupils visually prominent.

Ears:
- Slightly raised where physically possible.

Mouth:
- Tiny open-mouth expression.

Tail:
- Briefly raised.

Body:
- Slight upward movement.

Animation:
- One-frame reaction accent.
- Small body recoil.
- Return to idle.

## 8.7 Curious

Eyes:
- Wide open.
- Looking toward the object or cursor.

Ears:
- Slightly forward.

Mouth:
- Neutral.

Tail:
- Gently curved.

Body:
- Head tilted.

Animation:
- Head tilt.
- Eye movement.
- Small forward lean.

## 8.8 Relaxed

Eyes:
- Soft and partially closed.

Ears:
- Natural resting position.

Mouth:
- Neutral.

Tail:
- Resting.

Body:
- Comfortable sitting posture.

Animation:
- Gentle breathing.
- Occasional blink.

## 8.9 Attention-Seeking

Eyes:
- Looking directly toward the user.

Ears:
- Forward-oriented where possible.

Mouth:
- Neutral.

Tail:
- Small repeated movement.

Body:
- Slight forward lean.
- One paw may lift.

Animation:
- Paw raise.
- Small head tilt.
- Brief visual bubble.

The character should ask for attention without becoming visually noisy.

---

# 9. Personality and Visual Behavior

Pawpaw should behave like a gentle, curious pet.

The personality should be communicated through timing and body language rather than exaggerated facial expressions.

## 9.1 Personality and Animation Separation — New

Separate Pawpaw's internal mood from its current animation.

**Mood examples:**
- happy
- sleepy
- bored
- playful
- grumpy
- curious
- relaxed

**Animation examples:**
- idle
- blinking
- breathing
- walking
- sleeping
- waking
- typing
- petting
- playing
- dragging

A mood can influence animation selection without being an animation itself.

For example:
- Mood: happy | Animation: idle
- Mood: sleepy | Animation: sitting
- Mood: playful | Animation: playing
- Mood: curious | Animation: head-tilt

This separation will make future behavior logic easier to extend.


## Behavioral Principles

### Quiet Companion

Pawpaw spends most of its time resting, sitting, or quietly observing.

### Curious Observer

Pawpaw occasionally looks toward the cursor or reacts to movement.

### Playful Pet

Pawpaw sometimes bats at the cursor or follows a small visual object.

### Sleepy Friend

Pawpaw can fall asleep after remaining inactive.

### Affectionate Companion

Pawpaw responds positively to gentle interaction.

### Independent Character

Pawpaw should not react to every cursor movement.

Occasional independent behavior makes the character feel alive.

## Suggested Behavior Frequencies

These are starting recommendations, not mandatory timings.

- Idle blinking: randomized every 3–7 seconds.
- Breathing: continuous, subtle.
- Idle look-around: every 12–30 seconds.
- Sleep transition: after extended inactivity.
- Tail movement: occasional.
- Attention request: infrequent.
- Playful behavior: occasional and context-dependent.

Use randomized timing ranges to avoid mechanical repetition.

---

# 10. Animation Specifications

Every animation must use the same Pawpaw model.

## 10.1 Idle

**Type:** Frame-by-frame with small variations.

Movement:
- Occasional blinking.
- Slight head adjustment.
- Very subtle body movement.

Unchanged:
- Face proportions.
- Fur color.
- Ear structure.
- Body proportions.

## 10.2 Breathing

**Type:** Procedural movement.

Movement:
- Chest expands slightly.
- Chest contracts slightly.
- Body shifts by 1–2 pixels.

Avoid scaling the entire character excessively.

## 10.3 Typing

**Type:** Frame-by-frame.

Movement:
- Paw positions alternate.
- Head looks toward laptop.
- Eyes occasionally blink.
- Body remains seated.

The laptop is a separate prop, not part of Pawpaw's character model.

## 10.4 Walking

**Type:** Frame-by-frame.

Movement:
- Alternating front and rear legs.
- Subtle torso bob.
- Tail movement.
- Head stabilization.

Use approximately 6–8 frames for a complete walking cycle.

## 10.5 Sleeping

**Type:** Frame-by-frame with procedural breathing.

Movement:
- Eyes closed.
- Body curled.
- Tail resting.
- Minimal head movement.

Use occasional small ear movement.

## 10.6 Waking

**Type:** Frame-by-frame.

Sequence:
1. Eyes begin opening.
2. Head lifts.
3. Front legs extend.
4. Back arches gently.
5. Body returns to sitting.

The face must retain the standard eye and nose design.

## 10.7 Playing

**Type:** Frame-by-frame.

Movement:
- Head tracks a small object.
- One paw reaches forward.
- Body leans slightly.
- Tail moves.

Use a separate object sprite.

## 10.8 Happy

**Type:** Small frame variations.

Movement:
- Eyes soften.
- Body bounces slightly.
- Tail moves gently.

Do not change the fundamental face structure.

## 10.9 Grumpy

**Type:** Frame-by-frame.

Movement:
- Eyes narrow.
- Ears lower slightly.
- Tail flicks.
- Head turns away.

Keep the expression subtle.

## 10.10 Petting

**Type:** Procedural plus frame variations.

Movement:
- Eyes close.
- Head lowers slightly.
- Body relaxes.
- Tail moves slowly.

Optional:
- Small heart bubble.

## 10.11 Surprised

**Type:** Short frame-by-frame reaction.

Movement:
- Eyes open.
- Head moves upward.
- Body briefly recoils.
- Tail raises.

Return to the previous state afterward.

## 10.12 Attention

**Type:** Small frame variations.

Movement:
- One paw raises.
- Head tilts.
- Eyes look toward the user.

Optional visual bubble:
- Small heart.
- Question mark.
- Tiny paw symbol.

## 10.13 Chasing

**Type:** Frame-by-frame walking plus procedural positioning.

Movement:
- Head follows target.
- Legs cycle.
- Tail follows movement.
- Body faces the target.

The cursor or object should remain a separate interaction target.

## 10.14 Dragging

**Type:** Procedural positioning plus frame variations.

Movement:
- Paws may move slightly.
- Body remains attached to cursor position.
- Eyes react.
- Tail follows with a small delay.

Avoid stretching or distorting the character.

The character should retain its recognizable silhouette.

## 10.15 Kitten Movement Reference — New

Pawpaw's movement should feel like a young domestic kitten.

Prioritize:
- Small, quick head movements.
- Curious head tilts.
- Short playful paw reaches.
- Gentle body bounces.
- Occasional stretches.
- Natural four-legged walking.
- Small changes in sitting posture.
- Playful tail movement.

Avoid overly precise, mechanical, or human-like movement.

Movement should feel organic, subtle, and occasionally unpredictable.


---

# 11. Sprite Sheet Production Guidelines

## 11.1 Recommended Sprite Dimensions

Master canvas: 96 × 96 pixels.

Use transparent backgrounds.

Each frame should have identical canvas dimensions within its animation set.

## 11.2 Suggested Sprite Sheet Organization

Organize sprites by animation rather than putting every animation into one enormous sheet.

Recommended initial production structure:

| Sprite Sheet | Frames |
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
| chasing | 8 |
| dragging | 4 |

These are initial targets. Some animations can reuse frames from other states.

## 11.3 Pivot Point

Use a consistent character anchor.

For standing and sitting sprites:
- Horizontal anchor: center of body.
- Vertical anchor: ground-contact position.

Recommended pivot:
- X = 48.
- Y = 90.

Sleeping and rolling poses may need different visual offsets, but their world-space anchor should remain consistent.

## 11.4 Ground Contact

The bottom of the paws should align consistently with the desktop ground position.

Do not let the character float between animation frames.

## 11.5 Frame Consistency

Every frame must preserve:

- Identical canvas dimensions.
- Identical character scale.
- Consistent head size.
- Consistent eye positions.
- Consistent ear design.
- Consistent color palette.

Only the intended animation elements should change.

## 11.6 Transparent Background

All character sprites must use genuine transparency.

Do not include:
- White background.
- Colored background.
- Floor texture.
- Decorative borders.
- Text.
- Watermarks.
- Shadows baked into the background.

If a ground shadow is needed, implement it as a separate sprite or procedural element.

## 11.7 Looping

Idle, breathing, walking, and sleeping should loop seamlessly.

Reaction animations should generally play once and return to an appropriate idle state.

Avoid abrupt changes between the final and first frame of looping animations.

## 11.8 Pixel-Perfect Rendering

Use nearest-neighbor scaling.

Never use:
- Bilinear interpolation.
- Smooth image scaling.
- Blur filters.
- Anti-aliased scaling.

The character should retain sharp pixel edges at all supported sizes.

---

# 12. Character Consistency Rules

This is the most important section of the document.

The following rules are mandatory for every future Pawpaw sprite.

## 12.1 Features That Must NEVER Change

### Eye Placement

- Large round eyes.
- Same relative spacing.
- Same general size.
- Brown/olive iris.
- Dark pupil.
- Small highlight.

### Face Proportions

- Rounded head.
- Full cheeks.
- Short muzzle.
- Small pink nose.
- Consistent facial spacing.

### Fur

- Predominantly white.
- No invented markings.
- No stripes.
- No colored body patches.

### Ears

- Small.
- Folded or forward-bent.
- Rounded triangular silhouette.
- Pink inner ear.

### Body

- Compact.
- Soft.
- Rounded chest.
- Short-to-medium legs.

### Tail

- White.
- Fluffy.
- Moderately thick.
- Consistent attachment point and silhouette.

### Pixel Style

- Same palette.
- Same outline treatment.
- Same pixel density.
- Same shading technique.
- Same general cluster style.

## 12.2 Features Allowed to Change

The following elements may change during animation:

- Eye openness.
- Pupil direction.
- Head angle.
- Ear angle within the established folded-ear structure.
- Paw position.
- Leg position.
- Tail angle.
- Tail curvature.
- Body posture.
- Mouth expression.
- Small body movement.

## 12.3 Features That Must Not Be Invented

Do not introduce:

- Orange or brown fur patches.
- Dark stripes.
- Different eye colors.
- Pointed upright ears as the default.
- Long hair tufts.
- Large canine teeth.
- Oversized cartoon mouths.
- Unobserved facial markings.

## 12.4 AI Generation Consistency Rule

When generating future Pawpaw sprites using an image-generation model, always provide the same character description and color palette.

Generate one master reference sheet first.

Use that master sheet as the visual reference for subsequent sprite production.

Do not independently redesign Pawpaw for each animation.

**The character model takes priority over the requested pose.**

If an animation prompt conflicts with the established model, preserve the model and simplify the animation.

---

# 13. Technical Implementation Recommendations

Target implementation:

- Tauri 2.
- React.
- TypeScript.
- macOS desktop environment.

## 13.1 Rendering

Recommended rendering approach:

Use HTML Canvas or a dedicated pixel-art rendering component.

Canvas is suitable for:
- Sprite frame rendering.
- Nearest-neighbor scaling.
- Animation timing.
- Procedural movement.
- Character positioning.

CSS can be used for:
- Window-level positioning.
- Simple visual transitions.
- UI overlays.
- Speech bubbles.
- Desktop interaction effects.

## 13.2 Rendering Settings

For HTML Canvas:

- Disable image smoothing.
- Use integer scaling factors where practical.
- Keep sprite coordinates aligned to the pixel grid.
- Avoid fractional sprite positions when rendering.

Conceptual setting:

```typescript
ctx.imageSmoothingEnabled = false;
```

For CSS-rendered sprites:

```css
.pawpaw-sprite {
  image-rendering: pixelated;
}
```

## 13.3 Animation Architecture

Recommended separation:

1. Character model.
2. Animation controller.
3. Sprite assets.
4. Interaction controller.
5. Behavior scheduler.
6. Speech bubble system.

The character model should not be duplicated for each animation.

Use a state machine to control transitions.

Suggested states:

```typescript
type PawpawState =
  | "idle"
  | "typing"
  | "walking"
  | "sleeping"
  | "waking"
  | "playing"
  | "happy"
  | "grumpy"
  | "petting"
  | "surprised"
  | "attention"
  | "chasing"
  | "dragging";
```

## 13.4 Animation Priority

When multiple events occur, use an animation priority system.

Suggested priority:

1. Dragging.
2. Surprised.
3. Petting.
4. Playing / Chasing.
5. Attention.
6. Walking.
7. Typing.
8. Idle / Breathing.

This is a starting recommendation and can be adjusted during implementation.

## 13.5 Desktop Positioning

Pawpaw should be able to:

- Sit in a corner.
- Move horizontally.
- Follow the cursor.
- React to cursor proximity.
- Be dragged.
- Return to a resting position.

Movement should preserve the character's ground-contact anchor.

## 13.6 Asset Organization

Suggested project structure:

```text
src/
  assets/
    pawpaw/
      reference/
        pawpaw-master-reference.png

      sprites/
        idle/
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
        chasing/
        dragging/

      props/
        laptop/
        toys/
        speech-bubbles/

  components/
    Pawpaw/
      Pawpaw.tsx
      PawpawCanvas.tsx
      PawpawAnimator.ts
      PawpawStateMachine.ts
      PawpawInteractions.ts

  types/
    pawpaw.ts
```

Keep original source sprites separate from generated or runtime-scaled assets.

---

# 14. Open Questions and Uncertain Visual Characteristics

The supplied reference provides a strong visual foundation, but some characteristics cannot be established precisely.

These should remain open until verified using additional original photographs.

| Characteristic | Current Assessment | Status |
|---|---|---|
| Exact breed | Cannot be confirmed from appearance alone | Unknown |
| Exact eye color | Brown/olive-brown appearance | Approximate |
| Natural tail length | Partially visible | Uncertain |
| Natural tail thickness | Appears fluffy | Approximate |
| Fur length | Short-to-medium plush appearance | Approximate |
| Paw pad color | Pink appears in limited views | Uncertain |
| Ear symmetry | Slight variations across panels | Uncertain |
| Exact body proportions | Different poses affect apparent proportions | Approximate |
| Natural body weight/build | Cannot be determined | Unknown |
| Whisker color | Appears light | Approximate |


## 14.1 Age and Future Visual Updates — New

Pawpaw's current age is approximately 5 months.

This CDD describes the initial visual model, not a permanent biological age.

Future updates may revise:
- Body proportions.
- Head-to-body relationship.
- Fur appearance.
- Facial proportions.
- Overall character scale.

However, updates must preserve Pawpaw's defining identity.

The application should not automatically change the character's artwork based on elapsed time. Any future aging feature should be an intentional product decision.

## Additional Reference Material Recommended

For a future CDD revision, the most useful additional photographs would be:

1. Straight-on face photograph.
2. Full-body standing photograph from the side.
3. Full-body sitting photograph from the front.
4. Full-body photograph showing the entire tail.
5. Close-up photograph of the ears.

These should ideally be original photographs in natural lighting.

They are not required to begin the first pixel-art prototype.

---

# FINAL DESIGN DIRECTIVE

Pawpaw is a young kitten of approximately 5 months old, with predominantly white fur, a rounded youthful face, large brown/olive eyes, a small pink nose, small folded ears, and a compact body.

The pixel-art character must preserve Pawpaw's real physical identity while communicating its youthful appearance.

Pawpaw should feel like a real kitten living on the user's desktop: curious, sleepy, playful, gentle, and occasionally mischievous.

**Preserve the real kitten's identity first. Apply pixel-art stylization second. Animation must adapt to the character model, never the other way around.**