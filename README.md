# Bunny Hop 🐰🥕 (and friends)

A body-movement game for little kids that runs in the phone's web browser.
The phone camera watches the players, and the phone screen is shown on the TV.

**Play:** https://kvskellogg.github.io/toddler-games/

## How to play
- **Jump** → your bunny hops too, and the jump counter goes up (the voice counts out loud).
- **Jump treats** float just above your head (with little bouncing arrows) and follow you around:
  **jump** to get them. Your character also jumps way up (about half the screen; adjustable in ⚙)
  and catches anything it flies through.
- **Hand treats** pop up out to the sides: **reach** and grab them.
  → the treat flies to your character, it eats it, and the treat counter goes up.
- Fireworks every 10 jumps and every 5 carrots.
- Up to 3 players, each with their own character that follows them.

## Characters
Pick one on the start screen or in ⚙, or just ask the voice coach ("Can you make me an elephant?").
Counts stay the same when you switch.

| Character | Catches |
|---|---|
| Bunny | carrots |
| Elephant | coconuts |
| Hanuman | the sun |
| Krishna | butter pots (makhan) |
| Ganesha | modaks |
| Monkey | bananas |
| Frog | flies |

## Story mode 📖
Short, active stories where your child acts along: the story pauses until they jump, reach up,
bend down or catch, then carries on (with gentle reminders, and it moves on if they wander off).
- Little Krishna and the butter pot · Baby Hanuman and the sun · Little Ganesha and the modaks
- plus short ones for the bunny, elephant, monkey and frog

Start one by asking the coach ("Tell me a Krishna story!") or with **📖 Tell a story** in ⚙.
With the coach on, Gemini tells each part in its own words; otherwise the phone reads it out.
Stories are in `story.js` and easy to add to.

All characters are drawn in code (`characters.js`); add one by writing a `draw` and a `drawItem` function.
- Type the player's name on the start screen and the bunny greets them by name
  (saved on the phone only, never in this code).

## Setup
1. Connect the phone to the TV (USB-C to HDMI adapter, or Screen Cast).
2. Turn the phone sideways, prop it below the TV, keep it charging.
3. Open the link in Chrome, choose **Back camera** (phone) or pick your webcam in **Camera**
   (laptop; with **Automatic** a plugged-in USB webcam is preferred over the built-in one),
   tap **Start**, allow the camera. You can switch cameras mid-game in ⚙.
4. Stand 2–3 m back so you are visible head to toe.
5. Tip: Chrome menu → **Add to Home screen** opens it full screen next time.

The ⚙ button (top right) has jump sensitivity, how many carrots at once, voice on/off,
mirror, camera brightness, "show body dots" for checking the tracking, and reset counts.

## Gemini voice coach (optional)
A live voice coach (Gemini Live) that follows the game, talks to your child, gives little
challenges ("Can you do three big jumps?", "One up high, reach up!") and listens when they talk.
Ask it to change the character ("make me Hanuman", "can you change it to Krishna?") and it does;
it can also make treats rain down or set off fireworks as a reward.

1. Get a Gemini API key at aistudio.google.com.
2. On the start screen open **🎙 Gemini voice coach**, tick **Use the voice coach**, paste the key,
   pick a voice. The key and name are saved on this phone only (never in this code).
3. Tap Start and allow the microphone. A green **Coach** chip shows top left when it's connected.

Privacy: your child's voice goes to Google Gemini. Body tracking stays on the phone; camera photos
(1 per second) are only sent if you turn on **Let Gemini see camera** in ⚙.
While the coach talks the mic is paused so the TV speaker doesn't echo back into it
(turn on **Child can interrupt** in ⚙ if your setup has no echo).
Model: `gemini-3.1-flash-live-preview` by default (changeable in ⚙); if it's not available to your
key, the game picks a Live model your key can use.

## How it works
- Body tracking: Google MediaPipe Pose Landmarker (lite), bundled in `lib/`
  (from `@mediapipe/tasks-vision` 0.10.14, Apache 2.0). Runs on the phone; no video leaves the device.
- Everything else (graphics, sounds, voice) is in `index.html`; the Gemini coach is `coach.js`,
  using the official `@google/genai` SDK bundled as `lib/genai.min.mjs` (Apache 2.0).
- `sw.js` caches the big files on the phone, so after the first visit the game starts instantly
  and works offline (the coach still needs internet).
- Body tracking runs once per camera frame, separately from drawing, at 960×540.
  "Show body dots" in ⚙ also shows the frame rates.

## 🫧 Bubble Floor (projector test) — `/floor/`

https://kvskellogg.github.io/toddler-games/floor/

A first, minimal test for a floor projector + USB webcam. Bubbles on a black screen.
1. **Projector test**: pop bubbles with the mouse, to check the projector picture.
2. **Camera check**: shows what the webcam sees with circles on the feet; feet pop bubbles in the camera picture.
No floor calibration yet: that comes next. Keys: F full screen, C camera picture, M mirror, +/− bubble size, Esc menu.
