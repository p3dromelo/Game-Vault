# 🎮 GameVault — Setup Guide

A local game library tracker using **HTML + CSS + JS** with IGDB and SteamGridDB integration.
No server, no install, no account. Everything runs in your browser.

---

## 📁 File Structure

```
game-tracker/
├── index.html   ← Open this in your browser
├── style.css    ← All styles
├── app.js       ← App logic + local storage
├── api.js       ← IGDB + SteamGridDB API calls
└── README.md    ← You're reading this
```

---

## 🚀 How to Run

Just **double-click `index.html`** in your file explorer — it opens in any modern browser.

No web server needed. Data is saved in your browser's localStorage, so it persists across sessions as long as you use the same browser.

---

## 🔑 Step 1 — Get Your Twitch / IGDB Keys (Free)

IGDB (the game database) is owned by Twitch and requires a free Twitch developer account to access.

1. Go to **https://dev.twitch.tv/console**
2. Log in (or create a free Twitch account)
3. Click **"Register Your Application"**
4. Fill in:
   - **Name:** anything, e.g. `GameVault`
   - **OAuth Redirect URLs:** `http://localhost`
   - **Category:** Application Integration
5. Click **Create**
6. You'll see your **Client ID** — copy it
7. Click **"New Secret"** to generate your **Client Secret** — copy it too

> ⚠️ Keep your Client Secret private. Don't share it or commit it to GitHub.

---

## 🎨 Step 2 — Get Your SteamGridDB Key (Optional, Free)

SteamGridDB provides beautiful custom cover art (better than IGDB covers in many cases).

1. Go to **https://www.steamgriddb.com** and create a free account
2. Go to **https://www.steamgriddb.com/profile/preferences/api**
3. Click **"Generate API Key"**
4. Copy the key

> This is optional. If you skip it, covers will fall back to IGDB artwork.

---

## ⚙️ Step 3 — Enter Your Keys in GameVault

1. Open `index.html` in your browser
2. Click **"⚙ API Config"** at the bottom of the left sidebar
3. Paste your:
   - Twitch **Client ID**
   - Twitch **Client Secret**
   - SteamGridDB **API Key** (optional)
4. Click **Save Keys**

Your keys are stored only in your browser's `localStorage`. They never leave your device except to make direct API calls to Twitch/IGDB and SteamGridDB.

---

## 🎮 Step 4 — Adding Games

1. Click **"+ Add Game"**
2. Type a game name in the **"Search IGDB"** field and hit Search
3. Click the result — it auto-fills the title, genre, and cover art
4. Set your **status** (Now Playing / Completed / Dropped), hours, rating, etc.
5. Click **Save Game**

You can also fill everything in manually without using the API search.

---

## 💾 Data Storage

All your game data is stored in your browser's `localStorage` under the key `gamevault_games`.

To **back up** your data:
1. Open your browser's Developer Tools (F12)
2. Go to **Application → Local Storage → file://**
3. Copy the value of `gamevault_games`
4. Paste it into a text file

To **restore**, paste it back into the same key.

---

## ⚡ Features

- 🔍 **IGDB Search** — find any game and auto-fill its info and cover
- 🎨 **SteamGridDB** — beautiful portrait covers for your library
- 📋 **Status tracking** — Now Playing / Completed / Dropped
- ⭐ **Personal rating** — rate games 1–10
- 🔎 **Local search** — filter your library instantly
- 🔀 **Sort** — by recently added, name, or rating
- 🦸 **Hero section** — highlights your current game
- 💾 **Persistent** — data saved in localStorage automatically

---

## 🐛 Troubleshooting

**IGDB search returns an error:**
- Double-check your Client ID and Secret in ⚙ API Config
- Make sure you clicked "New Secret" in the Twitch console
- The app uses a public CORS proxy (`corsproxy.io`) for local use — if it's down, searches won't work

**Cover images don't load:**
- IGDB covers use `//images.igdb.com` — these require HTTPS; open the file via a local server if you see issues
- To run a quick local server: open a terminal in the `game-tracker/` folder and run:
  ```bash
  # Python 3
  python -m http.server 8080
  # Then visit http://localhost:8080
  ```

**Data disappeared:**
- localStorage is per-browser and per-origin. Switching browsers or clearing browser data will erase it.
- Back up regularly using the method above.
