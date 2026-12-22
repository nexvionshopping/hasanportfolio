# Ahmed Al Hasan Chowdhury — Netlify-Ready Portfolio

Complete **React + TypeScript + Tailwind CSS + Framer Motion + Lucide Icons + Vite** portfolio featuring:
- Custom **HASAN** SVG signature reload preloader (`SignaturePreloader.tsx`)
- Real uploaded profile photo (`public/assets/profile.jpg`)
- Real official **Nexvion Shopping** logo (`public/assets/nexvion-logo.png`)
- All 3 real uploaded showcase videos (`public/videos/`)
- Verified Email, WhatsApp (`wa.me`), Personal Facebook, Nexvion Store & Facebook Business Page links
- Pre-configured **`netlify.toml`** & **`public/_redirects`**

## Deploy to Netlify (2 Easy Ways)

### Option A — GitHub + Netlify (Recommended)
1. Push this folder to a GitHub repository.
2. Go to [Netlify](https://app.netlify.com) → **Add new site** → **Import an existing project**.
3. Pick your repo — `netlify.toml` auto-fills:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site**!

### Option B — Drag & Drop Build
```bash
npm install
npm run build
```
Drag the generated **`dist/`** folder onto **app.netlify.com/drop**.

## Customize Everything in One File
Edit **`src/data/siteData.ts`** to add more videos, projects, or a Formspree endpoint for live form emails.

## Built-in Admin Panel (Upload Projects & Photos)
Click the **Admin** button in the footer (or visit your site URL with `#admin` at the end).
- **Default password:** `hasan2026` (changeable inside **Sync & Settings**).
- Add, edit, or delete **Web Projects** (with thumbnail image upload), **Photos/Gallery**, and **Creative Lab** items.
- Set any uploaded photo as your **Profile & 3D ID Card Photo** or **Nexvion Logo** with one click.
- **To publish changes for ALL visitors on Netlify:** Click **Export content.json** inside the **Sync & Settings** tab, place the downloaded file at `public/data/content.json`, and redeploy.

### Latest Upgrades
- **5 Separate Project Sections:** Websites, UI/UX Design, 2D Animation, 3D Animation, Motion Graphics.
- **YouTube & Facebook Auto-Play:** Paste any YouTube, Shorts, Facebook Video/Reel, or MP4 link in the Admin Panel — it auto-plays muted on scroll without clicking, and expands to full audio in the Theater Lightbox.
- **Live Search, Quick-Jump Counts & Scroll Progress Bar** built in.

## NEXVION AI AGENT 3.0 — Where to Paste Your Gemini API Key
Your API key is kept **100% server-side** inside Netlify Functions (`netlify/functions/ai-chat.js` and `ai-image.js`). **Never** put your API key in frontend code or commit it to GitHub.

### On Netlify (Live Production)
1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and create a `GEMINI_API_KEY`.
2. Open your site on [Netlify](https://app.netlify.com) → **Site configuration** → **Environment variables**.
3. Click **Add a variable**:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** *(paste your key here)*
4. *(Optional)* Add `GEMINI_MODEL` (default `gemini-2.5-flash`) or `IMAGE_GEN_MODEL` (default `imagen-3.0-generate-002`; image generation may require a billing-enabled Google AI account).
5. Trigger a **Redeploy** so the Netlify Functions pick up the new key.

### Local Development
1. Copy `.env.example` to `.env`.
2. Replace `YOUR_SECRET_API_KEY` with your real key.
3. Run `npx netlify-cli dev` to test `/api/ai-chat` and `/api/ai-image` locally.
