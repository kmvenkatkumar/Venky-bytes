# VENKY_BYTES

## 1. Run on your computer
Install Node.js 20 or newer, unzip, open a terminal in the folder:

    npm install
    npm run dev

Open http://localhost:5173. The dashboard is at /admin.

## 2. Cloud saving (Supabase, recommended)
1. Create a project at supabase.com.
2. In supabase.sql replace YOU@EMAIL.COM, then run it in SQL Editor.
3. Authentication > Users > Add user (same email, strong password, auto-confirm). Turn off new sign-ups.
4. Copy .env.example to .env and fill in the project URL and anon (publishable) key. Never use the service_role key.
5. Restart `npm run dev` and sign in at /admin.

Without these keys the site runs in local mode (this browser only). To publish local edits: Export data.json, replace public/data.json, redeploy.

## 3. Add a reel
In Instagram use Share > Copy link and paste it in the dashboard. Instagram does not give you a thumbnail or playable video from that link:
save your own cover image, host it (for example put it in public/ and enter /cover.jpg), and enter that address.
Small MP4s can go in public/videos (GitHub rejects files over 100 MB).

## 4. Upload to GitHub
Create an empty repository on github.com, then:

    git init
    git add .
    git commit -m "VENKY_BYTES site"
    git branch -M main
    git remote add origin https://github.com/YOUR_NAME/venky-bytes.git
    git push -u origin main

## 5. Deploy on Vercel
Vercel > Add New > Project > import the repository. Preset: Vite. Add the two VITE_ variables under Environment Variables, then Deploy.
Redeploy after changing them. Every git push updates the site. Check Vercel's plan terms for commercial use.
