NEON ZOMBIE OPS — UPDATE 38 (RENDER FALLBACK PACKAGE)

PACKAGE LAYOUT
- index.html at repository root: fallback redirect to ./public/
- public/index.html: actual game entry page
- public/game.js
- public/style.css

RENDER STATIC SITE SETTINGS (recommended)
- Root Directory: leave blank
- Publish Directory: public
- Build Command: leave blank

IMPORTANT
1. In GitHub, upload the CONTENTS of this ZIP to the repository root. Do not upload the ZIP itself as the only file.
2. After upload, GitHub should show both the index.html file and the public folder at the top level.
3. In Render, make sure the service type is Static Site, not Web Service.
4. Trigger Manual Deploy -> Deploy latest commit.

Fallback: if Publish Directory is set to '.', the root index.html redirects to ./public/.

VALIDATION
- public/game.js passed Node.js syntax check.
- ZIP archive integrity checked.
- Live Render deployment and iPhone Safari gameplay have not been tested here.
