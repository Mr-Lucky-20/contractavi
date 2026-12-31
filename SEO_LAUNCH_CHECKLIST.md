# BUILDPLUS — New Year 2027 Domain & Google SEO Launch Checklist

All required SEO files are now created inside `frontend/public/` and `frontend/index.html` using the placeholder domain **`https://buildplus.in`**.

## Files Prepared
- `frontend/public/robots.txt` — Allows search engines to crawl public pages while hiding `/api/`, `/admin/`, `/supplier/analytics`, and your secret developer URL.
- `frontend/public/sitemap.xml` — XML sitemap for Google Search Console.
- `frontend/public/site.webmanifest` — Mobile/PWA manifest with BUILDPLUS branding & `#EA580C` theme color.
- `frontend/index.html` — Full meta description, keywords, canonical URL, Open Graph (WhatsApp/Facebook preview), Twitter Card, and Schema.org JSON-LD (`WebSite` + `Organization`).

---

## Step-by-Step Launch on January 1, 2027

### 1. Replace the Placeholder Domain
When you buy your real domain (e.g. `https://yournewdomain.in`), find & replace `https://buildplus.in` in these **3 files**:
1. `frontend/public/robots.txt`
2. `frontend/public/sitemap.xml`
3. `frontend/index.html`

Then rebuild and push to GitHub (so Render deploys the updated site):
```powershell
cd D:\avishkar\frontend
npm run build
cd D:\avishkar
git add -A
git commit -m "chore: launch custom domain and SEO metadata"
git push origin main
```

### 2. Connect Custom Domain on Render
1. Open your **Render Dashboard → Web Service → Settings → Custom Domains**.
2. Add both `yournewdomain.in` and `www.yournewdomain.in`.
3. Copy the **A Record / CNAME** values from Render and paste them into your domain registrar's DNS panel (GoDaddy, Namecheap, Cloudflare, BigRock, etc.).
4. Wait 5–30 minutes for SSL (HTTPS) certificate issuance.

### 3. List Your Site on Google (Google Search Console)
1. Visit **https://search.google.com/search-console** and sign in.
2. Add a **Domain** property (`yournewdomain.in`) and verify ownership using the **TXT DNS record** Google gives you.
3. Once verified, open **Sitemaps** in the left sidebar.
4. Submit: `https://yournewdomain.in/sitemap.xml`
5. Go to **URL Inspection**, paste `https://yournewdomain.in/`, and click **Request Indexing**.

### 4. Bonus: Verify Live SEO Files After Launch
Open these URLs in your browser to confirm they return HTTP 200:
- `https://yournewdomain.in/robots.txt`
- `https://yournewdomain.in/sitemap.xml`
- `https://yournewdomain.in/site.webmanifest`

### 5. Local Google Visibility
- Create a free **Google Business Profile** for **BUILDPLUS** targeting **Bhilai, Durg, Raipur, Bilaspur, Korba, and Raigarh** and link your new domain.
