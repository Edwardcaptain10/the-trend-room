# THE TREND ROOM (TTR): complete project

Next.js 14 + TypeScript + Tailwind + Supabase (Postgres, Auth, Storage). Deploy on Vercel.

## 1. What is included
Public site: homepage (breaking ticker, hero, editor's picks, category sections, most read, newsletter), category pages with pagination, article pages (share, tags, related, previous/next, comments, correction and sponsored labels, article structured data), search, About, Editorial standards, Contact, custom 404, sitemap.xml, robots.txt.
Admin (/admin): login, dashboard with real numbers, article editor (drafts, publish, schedule, preview, images, tags, SEO, correction notes, flags), media library, categories and subcategories, homepage manager, comment moderation, inbox and subscriber CSV, authors and roles, website settings.

## 2. Project structure
```
src/app/            public pages, /admin pages, API routes (newsletter, contact, comments)
src/app/admin/actions.ts   every admin write (server-side, validated)
src/components/     site components; components/admin for editor tools
src/lib/            data access, auth helpers, Supabase clients, demo content
src/middleware.ts   blocks /admin without a session
supabase/migrations 0001 schema+security, 0002 view counter, 0003 author rules
```

## 3. Database setup
1. Create a free project at supabase.com.
2. SQL Editor: run `0001_schema.sql`, then `0002_views.sql`, then `0003_author_rules.sql` (in that order).
3. Project Settings > API: copy the Project URL, the anon key and the service_role key.

## 4. Run locally
Requires Node.js 20.9 or newer (check with `node -v`). The project uses Next.js 16 and React 19.
```
npm install
cp .env.example .env.local     # paste the three Supabase values
npm run dev                    # http://localhost:3000
```
The service_role key is a secret. Keep it only in `.env.local` and in Vercel environment variables. Never commit it.

## 5. Create the first administrator securely
1. Supabase > Authentication > Users > Add user > Create new user. Use your email, a long unique password, tick "Auto Confirm User".
2. SQL Editor (replace the email):
```
insert into profiles (id, display_name, role)
select id, 'Your Name', 'super_admin' from auth.users where email = 'you@example.com';
```
3. Go to /admin/login. After that, add editors and authors from Admin > Authors (no SQL needed).
Passwords are handled by Supabase Auth (hashed). Nothing is stored in plain text.
Also in Supabase: Authentication > Providers > Email > turn OFF "Allow new users to sign up", so strangers cannot create accounts.

## 6. Publishing and uploading
- Articles > New article. Add headline, excerpt, featured image (upload or paste a link), text, category, tags. Publish now, or pick a future Nigeria-time date to schedule it. Preview opens the draft as readers will see it.
- Article text: blank line = new paragraph; `## Heading` = subheading; "Insert image at cursor" uploads a photo and adds it inside the article.
- Authors can only save drafts; an Editor or Super Admin publishes.
- Media: upload images (8 MB max) and videos (50 MB max), search, add descriptions, replace, delete.
- Sample articles disappear automatically once you publish your first real article.

## 7. Change homepage content
Admin > Homepage: choose the main story, breaking ticker, trending and Editor's picks. Admin > Categories controls menu items and the order of homepage sections. Admin > Settings: name, logo, tagline, announcement bar, social links, contact details, footer, newsletter text, default SEO.

## 8. Deploy to Vercel
1. Push the project to a private GitHub repository.
2. vercel.com > Add New Project > import it. Framework: Next.js (auto).
3. Add environment variables: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SITE_URL (your final https address).
4. Deploy. In Supabase > Authentication > URL Configuration set Site URL to your live address.

## 9. Connect a custom domain
Vercel project > Settings > Domains > add your domain, then add the DNS records Vercel shows at your domain registrar. Update NEXT_PUBLIC_SITE_URL to the domain and redeploy. Submit `https://yourdomain/sitemap.xml` in Google Search Console.

## 10. Launch checklist
- [ ] All three SQL files ran without errors
- [ ] First Super Admin created; public sign-ups disabled
- [ ] Settings filled in: logo, tagline, contact details, social links
- [ ] Real articles published; sample content gone
- [ ] Test: publish, schedule, upload an image, submit contact form, subscribe, post and approve a comment
- [ ] Test an Author account cannot reach Settings, Authors, or publish
- [ ] Phone check on a real Nigerian mobile connection
- [ ] NEXT_PUBLIC_SITE_URL set to the live domain; sitemap submitted to Google

## 11. Limitations (honest list)
- Not yet run: this code was written without internet access, so it has not been installed or compiled. Run `npm install && npm run build` first and fix any small errors it reports.
- Analytics are page-load counts from your own database, not unique visitors. For visitor analytics add a service such as Vercel Analytics or Google Analytics.
- Newsletter emails are not sent by this project. It collects subscribers (download CSV in Admin > Inbox). Sending needs an email service (Resend, Mailchimp, Brevo) and an API key.
- Comments and forms have a hidden anti-spam field but no CAPTCHA or rate limiting; add Cloudflare Turnstile if spam appears.
- Article text is a simple format (no rich-text toolbar), chosen for safety and speed. A rich editor can be added later.
- Bookmarking needs reader accounts, which are intentionally not included yet.
- Replacing a media file keeps its web address; CDN caching may delay the change for a few minutes.
- Site-wide dark/light follows the reader's device setting; there is no manual toggle.
- Scheduling works by publish date: a future-dated article appears automatically when the time arrives (pages refresh within about a minute).
