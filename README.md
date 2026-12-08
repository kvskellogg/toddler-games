# Bunny Hop 🐰🥕

A body-movement game for little kids that runs in the phone's web browser.
The phone camera watches the players, and the phone screen is shown on the TV.

**Play:** https://kvskellogg.github.io/toddler-games/

## How to play
- **Jump** → your bunny hops too, and the jump counter goes up (the voice counts out loud).
- **Grab the carrots** that pop up around you (with your hands, or your head when you jump)
  → the carrot flies to the bunny, it munches it, and the carrot counter goes up.
- Fireworks every 10 jumps and every 5 carrots.
- Up to 3 players, each with their own bunny (white, brown, grey) that follows them.
- Type the player's name on the start screen and the bunny greets them by name
  (saved on the phone only, never in this code).

## Setup
1. Connect the phone to the TV (USB-C to HDMI adapter, or Screen Cast).
2. Turn the phone sideways, prop it below the TV, keep it charging.
3. Open the link in Chrome, choose **Back camera**, tap **Start**, allow the camera.
4. Stand 2–3 m back so you are visible head to toe.
5. Tip: Chrome menu → **Add to Home screen** opens it full screen next time.

The ⚙ button (top right) has jump sensitivity, how many carrots at once, voice on/off,
mirror, camera brightness, "show body dots" for checking the tracking, and reset counts.

## How it works
- Body tracking: Google MediaPipe Pose Landmarker (lite), bundled in `lib/`
  (from `@mediapipe/tasks-vision` 0.10.14, Apache 2.0). Runs on the phone; no video leaves the device.
- Everything else (graphics, sounds, voice) is in `index.html`.
