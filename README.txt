NEON ZOMBIE OPS — UPDATE 38.2 SELF-CONTAINED FIX

WHAT CHANGED
- index.html now contains the full CSS and game JavaScript inline.
- The page no longer needs separate style.css or game.js URLs to render the UI.
- Standalone index.html is included at the repository root AND in public/ so either Render publish folder can serve the page.
- The game still loads Three.js from jsDelivr, with an unpkg fallback. Internet is required for the 3D engine.

RECOMMENDED RENDER SETTINGS (when the repository contains the public/ folder)
- Service type: Static Site
- Root Directory: leave blank
- Build Command: leave blank
- Publish Directory: public

ALTERNATIVE
- If you choose Publish Directory '.', root index.html is also self-contained and should serve the same page.

GITHUB UPLOAD
- Extract this ZIP.
- Upload/replace the root index.html and the public/ folder in the repository.
- Commit the changes. Do not upload the outer ZIP itself as a nested folder.
- Then use Render > Manual Deploy > Deploy latest commit.

TROUBLESHOOTING
- If the game cannot load Three.js, the page displays a visible GAME LOAD ERROR box.
- Open the site in Safari (not an in-app Messenger browser) for the most reliable WebGL and touch support.
- This package was syntax-checked locally; the live Render deployment and iPhone WebGL runtime were not available for end-to-end testing.
