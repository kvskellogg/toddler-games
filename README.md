# Rocket Launch 🚀

A body-movement game for little kids that runs in the phone's web browser.
The phone camera watches the players, and the phone screen is shown on the TV.

**Play:** https://kvskellogg.github.io/toddler-games/

## How to play
- Squat down → your rocket fills with fuel (it shakes and rumbles).
- Stand up fast or jump → blast off! Fireworks, then a parachute landing.
- Wave your arms → sparkles fly from your hands.
- Up to 3 players, each with their own rocket that follows them.

## Setup
1. Connect the phone to the TV (USB-C to HDMI adapter, or Screen Cast).
2. Turn the phone sideways, prop it below the TV, keep it charging.
3. Open the link in Chrome, choose **Back camera**, tap **Start**, allow the camera.
4. Stand 2–3 m back so you are visible head to toe.
5. Tip: Chrome menu → **Add to Home screen** opens it full screen next time.

The ⚙ button (top right) has squat sensitivity, voice on/off, mirror,
camera brightness and "show body dots" for checking the tracking.

## How it works
- Body tracking: Google MediaPipe Pose Landmarker (lite), bundled in `lib/`
  (from `@mediapipe/tasks-vision` 0.10.14, Apache 2.0). Runs on the phone; no video leaves the device.
- Everything else (graphics, sounds, voice) is in `index.html`.
