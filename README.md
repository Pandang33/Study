# Study Apps — Deploy Guide

Contains two apps:
- **Number Sense Trainer** (UIL 6A D16, Districts March 28)
- **AP Prep Pro** (AP Physics 1 & AP Statistics)

## Deploy to Vercel (FREE — takes ~3 minutes)

### Option 1: Vercel CLI (fastest)
```bash
npm install -g vercel
cd study-apps
npm install
vercel
```
Follow the prompts → get a live URL instantly.

### Option 2: Vercel Website (no code needed)
1. Go to **vercel.com** → Sign up free (use GitHub)
2. Click **"Add New Project"**
3. Click **"Import"** → choose **"Upload"** or connect GitHub
4. Drag the entire `study-apps` folder
5. Click **Deploy** → done in ~60 seconds

### Option 3: Netlify (also free)
1. Go to **netlify.com** → Sign up free
2. Drag the `study-apps` folder onto the Netlify dashboard
3. Wait ~30 seconds → get a free URL

## Important: Add your Anthropic API Key

The AP Prep app uses Claude to generate questions. On Vercel:
1. Go to your project → **Settings → Environment Variables**
2. The app calls the Anthropic API directly from the browser, so no key needed server-side — it uses your Claude session cookies automatically when running on claude.ai

**Note**: The Number Sense Trainer does NOT need any API key.

## Local development
```bash
npm install
npm start
# Opens at http://localhost:3000
```

## Build for production
```bash
npm run build
# Creates /build folder — deploy this folder anywhere
```
