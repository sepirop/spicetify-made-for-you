
A Spicetify extension that adds a button to the Topbar, positioned **directly to the left of the Marketplace button**, allowing quick access to Spotify's "Made For You" section.

Features

- Instantly opens your personalized mixes, Discover Weekly, and recommendations.
- If you are already on the "Made For You" page, clicking the button returns you to the **Home** page.
- Automatically positions itself immediately to the left of the Marketplace button and dynamically maintains its location.
- Styled SVG star/magic icon with smooth hover effects, micro-rotations, and subtle active state indicator.

Installation

### Option 1: Automatic (Recommended if building from source)
1. Build and install the extension:
   ```bash
   npm run build-local
   ```
2. Enable and apply the extension in Spicetify:
   ```bash
   spicetify config extensions easy-made-for-you.js
   spicetify apply
   ```

### Option 2: Manual Installation
1. Copy the compiled bundle file `dist/easy-made-for-you.js` into your Spicetify Extensions directory:
   - **Windows**: `%userprofile%\AppData\Roaming\spicetify\Extensions\` (or check with `spicetify -c`)
   - **Linux / macOS**: `~/.config/spicetify/Extensions/`
2. Enable and apply the configuration:
   ```bash
   spicetify config extensions easy-made-for-you.js
   spicetify apply
   ```

