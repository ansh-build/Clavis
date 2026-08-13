# CLAVIS — GitHub + Netlify Deployment

## Important
Is complete ZIP me original request ke according `node_modules` bhi included hai. GitHub par push karte waqt `.gitignore` us folder ko commit nahi karega; Netlify `package-lock.json` se dependencies khud install karega.

## Local test
```bash
npm install
npm run dev
```

Production build:
```bash
npm run build
npm run preview
```

## GitHub
GitHub par blank private repository `clavis` banao. Extracted `Codex` folder me terminal open karke:

```bash
git init -b main
git add .
git commit -m "Initial CLAVIS deployment"
git remote add origin https://github.com/YOUR_USERNAME/clavis.git
git push -u origin main
```

## Netlify
1. Add new project → Import an existing project → GitHub.
2. `clavis` repository select karo.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy.

`netlify.toml` already included hai, isliye settings normally auto-detect ho jayengi.

## Future updates
```bash
git add .
git commit -m "Update CLAVIS"
git push
```
Netlify automatically redeploy karega.
