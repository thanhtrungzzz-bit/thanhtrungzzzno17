NEON ZOMBIE OPS – UPDATE 5: FIELD CONTROL & MISSION RECOVERY

Continues from update 4 and preserves the existing 3D world, weapons, zombie waves,
support drone, supply economy, boss encounters and mobile controls.

New in update 5:
- Pause / resume overlay with a dedicated on-screen button.
- P or ESC toggles pause while deployed.
- Pausing also releases held fire and resets the virtual joystick to prevent movement
  from continuing in the background.
- Mission-failed screen displays the reached wave and final score.
- Restart actions reload the game cleanly, restoring all combat and economy state.
- Corrected the Vietnamese deployment-screen survival sentence.

Deploy:
1. Copy index.html, style.css and game.js from public/ into the GitHub repository root.
2. Replace the previous files and commit the changes.
3. On Render, choose Manual Deploy > Deploy latest commit.

Three.js loads from jsDelivr with unpkg fallback, so an internet connection is required.
This is a stylized browser 3D prototype, not an official game or character model.


UPDATE 06 — 360 DEGREE CAMERA ORBIT
- Drag or swipe directly on the 3D world to rotate the camera around the operator.
- Camera yaw is continuous and is not clamped, so users can make full 360-degree turns
  repeatedly in either direction.
- Vertical dragging adjusts the camera pitch within a safe gameplay range.
- Touch capture keeps camera movement responsive if the finger moves outside the canvas.
- The movement joystick and combat buttons remain separate from camera-look input.

Mobile use: drag anywhere on the 3D play area (not on the joystick/action buttons) to look
around. A full horizontal swipe sequence rotates the view through 360 degrees.
