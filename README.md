<p align="center">
  <img src="public/icon-192.png" width="96" alt="PostPadi logo" />
</p>

<h1 align="center">PostPadi</h1>
<p align="center"><b>Your WhatsApp Status padi.</b><br/>Snap a product → get a ready-to-post Status image and an AI caption in English, Pidgin, Yorùbá, Hausa or Igbo → post 10 products in about 2 minutes.</p>

<p align="center">
  Built for <b>Zura Hack: Beta Edition</b> · Track: <b>AI and agents</b> · #zurahack
</p>

---

## The problem

Millions of Nigerian small businesses sell on **WhatsApp Status** every single day — fashion vendors, food sellers, gadget shops, hair vendors. Their routine:

1. Take product photos.
2. Edit each one in another app to add the price.
3. Type a new caption for every item.
4. Post them one by one, and forget which post brought which customer.

For 10 products this easily takes **an hour every morning**. And when a customer sends *"How much is the bag?"*, the seller has no idea which Status they saw.

WhatsApp also has **no official way for any app to post Status for you** — tools that claim to auto-post are automating a personal account, which can get the seller's number banned. For a small business, a banned number means losing every customer at once.

## The solution

**PostPadi does everything except the final tap — so your number stays safe.**

| Step | What PostPadi does |
|---|---|
| 📸 Snap | Take or pick a product photo. |
| 🖼️ Status image | Builds a finished 9:16 Status image: price tag, item code (#12) and shop name burned in. 3 styles. |
| ✨ AI caption | AI looks at the photo and writes a sales caption in **English, Nigerian Pidgin, Yorùbá, Hausa or Igbo**. Rewrite, make it shorter, or switch language in one tap. |
| 🔗 Order link | Every caption ends with a link that opens a chat: *"Hi Ade's Fashion Hub, I want item #12 (Ankara bag)"* — so you know exactly which post sold. |
| 🖼️ Batch add | Pick up to 10 photos, type prices, and PostPadi makes every Status image and caption in one go. |
| 💬 Inquiry counter | Tap **+1 asked** when a customer DMs about an item; *Most asked* shows what really sells. |
| ☀️ Morning run | Queue products at night. In the morning PostPadi walks you through them: **Share → Paste → Posted ✔ → next**, with a progress bar. |

### Why "copy, then share"?
We tested it: when a web app shares an image to WhatsApp, WhatsApp **drops the caption text**. So PostPadi copies the caption to your clipboard first, then shares the image. In WhatsApp you just long-press the caption box and tap **Paste**. Two taps, no ban risk.

## Features

- **Phone-first** — big buttons, works in Chrome on Android, can be added to the home screen.
- **No sign-up, no database** — shop settings and products are saved on the seller's own phone (localStorage + IndexedDB).
- **3 Status styles** — Spotlight (blurred background), Brand card (your brand colour), Full photo.
- **AI captions in 5 Nigerian languages** — English and Pidgin, plus Yorùbá, Hausa and Igbo in **Beta**. For Beta languages PostPadi also shows the **English meaning**, so the seller can check the caption before posting.
- **Never stuck** — if the AI is unavailable, PostPadi falls back to ready-made English/Pidgin captions the seller can edit.
- **Item codes + WhatsApp order links** to track which post brought the customer.
- **Guided morning run** with "posted today" tracking and a finish summary ("10 Statuses posted in 2m 14s").
- **Batch add** — up to 10 products at once, captions and images made automatically.
- **Inquiry counter + Most asked ranking** — see which products customers actually want.
- **Dark mode** — Light, Dark or Auto (follows the phone).
- **Sample product** so anyone (including judges) can try it without their own photos.

## How it works

```
┌──────────────┐   photo + price    ┌──────────────────────┐
│  Seller's    │ ─────────────────▶ │ Canvas image maker   │──▶ 1080×1920 Status JPEG
│  phone (PWA) │                    │ (in the browser)     │
│              │   small photo      ┌──────────────────────┐
│              │ ─────────────────▶ │ /api/caption         │──▶ Gemini (vision)
│              │ ◀───────────────── │ Vercel function      │    caption + name (+ English meaning)
│              │   caption JSON     └──────────────────────┘
│              │
│  Morning run │ 1. copy caption + order link to clipboard
│              │ 2. navigator.share(image) → WhatsApp → My Status
│              │ 3. seller pastes caption, taps Posted ✔
└──────────────┘
```

The Gemini API key lives **only** on the server (Vercel environment variable). The browser never sees it.

## Tech stack

| Part | Tool |
|---|---|
| Frontend | React 19 + Vite |
| Styling | Tailwind CSS v4 |
| Image generation | HTML Canvas (in the browser) |
| On-device storage | localStorage + IndexedDB (`idb-keyval`) |
| AI captions | Google Gemini API (vision) via a Vercel serverless function |
| Sharing | Web Share API (files) + Clipboard API |
| Hosting | Vercel |

## Project structure

```
postpadi/
├── api/
│   └── caption.js          # Serverless function: photo → AI caption (Gemini)
├── public/
│   ├── manifest.webmanifest
│   └── icon-*.png          # App icons (home screen)
├── src/
│   ├── App.jsx             # Screen switching + data flow
│   ├── components/ui.jsx   # Buttons, top bar, toast, image preview
│   ├── screens/
│   │   ├── Setup.jsx       # One-time shop setup
│   │   ├── Home.jsx        # Morning-run card + product grid
│   │   ├── Editor.jsx      # Add/edit product, live preview, AI tools
│   │   ├── Batch.jsx       # Add many products at once
│   │   └── Run.jsx         # Guided share → posted → next flow
│   └── lib/
│       ├── image.js        # Status image maker (3 styles)
│       ├── caption.js      # Calls /api/caption, template fallback
│       ├── share.js        # Copy caption, share image, download fallback
│       ├── format.js       # ₦ prices, phone numbers, wa.me order links
│       ├── store.js        # On-device storage
│       ├── theme.js        # Light / dark / auto
│       ├── langs.js        # Caption languages
│       └── sample.js       # Sample product photo
└── .env.example
```

## Run it yourself

```bash
git clone https://github.com/Black-Samson/postpadi
cd postpadi
npm install
npm run dev
```

AI captions need the serverless function, so for the full experience deploy to Vercel:

1. Import the repo on [vercel.com](https://vercel.com) (framework: Vite — auto-detected).
2. Add `GEMINI_API_KEY` under **Settings → Environment Variables** (free key from [Google AI Studio](https://aistudio.google.com/apikey)).
3. Deploy, then open the link in Chrome on your Android phone.

Without a key the app still works, using ready-made captions.

## Judging criteria → PostPadi

| Criteria | How PostPadi answers it |
|---|---|
| **Impact** | Saves WhatsApp sellers about an hour every morning, and item-coded order links show which posts actually sell. Keeps numbers safe by staying inside WhatsApp's rules. |
| **Execution** | Working phone app: real image generation, real AI captions, real share-to-WhatsApp flow, tested on Android. |
| **Design** | Built for one-handed phone use: big tap targets, plain language, Pidgin option, guided morning run. |
| **Pitch** | *"WhatsApp won't let any app post Status for you. PostPadi does everything except the final tap — so your number stays safe."* |

## What's next

- **Auto-post the moment WhatsApp allows it** — switch to full automation when an official Status API exists.
- **Smarter inquiry tracker** — paste a customer chat, AI logs the ask and who to follow up today.
- **Best-time tips** — learn which products and posting times bring the most "item #" messages.
- **Sync across phones** for shops with more than one staff member.
- Take Yorùbá, Hausa and Igbo out of Beta with native-speaker review and feedback from sellers.

## Credits

- Built by **[Black-Samson](https://github.com/Black-Samson)** for Zura Hack: Beta Edition.
- Code written with **Claude** (Anthropic) as an AI pair-programmer.
- AI captions by **Google Gemini API**.
- Built with React, Vite, Tailwind CSS and `idb-keyval`; hosted on **Vercel**.
- Font: Plus Jakarta Sans (Google Fonts).

## License

MIT
