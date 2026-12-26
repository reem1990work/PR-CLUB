# GLOBAL PR CLUB

Run `npm ci` after checkout, then `node build.js` and after editing source files. Then open the repository's `index.html` with Live Server or serve `dist` directly. Both launch the same 18 generated pages. The build copies `public/entry.html` to `dist/index.html` for language selection. Use `npm start` for the Express app with working submissions.

Edit page markup in `view.js`, bilingual copy in `content.js`, and styles in `public/style.css`.

## Layout and motion

Use public/system.css for palette, spacing, type, grid and motion values. The page inset and gutters align the masthead, content and footer. The desktop grid has 12 columns, with a 4/8 hero split and a 5/1/6 editorial split. The tablet grid uses eight columns at 900px and below. Phones use four at 700px and below. Keep the logo at its native 749 by 486 ratio. Header height follows the logo width with one rem of total vertical clearance.

Use the original ivory, charcoal, champagne, bronze, gold, stone and olive palette. Use Vogera for Latin display type and Readex for Arabic and body copy. Keep the final two words of prose together. Check both languages when changing copy. Lenis smooths wheel input while touch scrolling remains native. Reduced motion disables Lenis and the entrance sequences.

## GitHub Pages

The public site is https://globalprclub.com/. Push to main or manually run Publish GLOBAL PR CLUB in Actions. The workflow exports all 18 routes with Node, then publishes only dist through GitHub Pages. The export bundles the homepage React Bits accordion with React and GSAP using esbuild. Its source is in src/. Run `npm run build` locally. After installing the test dependencies below, run `npm run test:pages` to test the export under / or `npm run test:pages -- --live` to check the public deployment with forms disabled.

Add new public filenames to the assets list in build.js and reference them from content with a leading slash. Change the site URL in build.js and pages-test.js if the repository moves. The repository is public. Never commit confidential data, draft campaigns, private PDFs or credentials, even in unpublished objects. The public artifact excludes server code, private storage and source content files.

### Forms on static hosting

Static pages show email and WhatsApp links plus a localized inquiry checklist by default. The email button opens a draft in the visitor’s email app. GitHub Pages cannot run server.js, store applications, accept PDFs or send notifications. To enable submissions, deploy a trusted HTTPS API with multipart POST routes /submit/brands, /submit/join and /submit/contact. Return 201 only after durable storage. Configure the API to allow the browser origin https://reem1990work.github.io, including the Access-Control-Allow-Origin response header on errors and successes. The bundled server is configured for same-origin use. Adapt its origin check and CORS headers before using it cross-origin. Maintain server-side validation, abuse controls and restricted storage as described below. An origin check alone cannot authenticate callers.

Set the GitHub Actions repository variable FORM_ORIGIN to the public API origin without a trailing slash, then rerun the workflow. This value appears in HTML. Never put tokens or passwords in it. Test all submissions on the final domain using non-sensitive test data. Remove the variable and redeploy to disable collection.

## Node preview and verification

Use Node 22.23 or newer. Run `npm ci` and `npm run dev` from the repository root. Visit http://localhost:3000/en or http://localhost:3000/ar. The root path remembers the last selected language. Use this exact origin when testing forms.

Run `npx playwright install chromium` once, then `npm test`. Alternatively specify an installed Chromium executable with BROWSER_PATH. The suite runs a separate process on port 3139, writes only temporary test submissions and deletes them afterwards.

## Editorial workflow

Edit the trusted source files, preview both languages, commit and redeploy. Text pairs use English, a vertical bar, then Arabic. Keep the delimiter out of each translation. These files contain executable code and HTML. Restrict edits to trusted maintainers and never paste unreviewed HTML or form data into them.

- In content.js, edit services, markets, industries, events, form fields and contact. Keep the market order UAE, Saudi Arabia, Iraq to match the Natural Earth outlines in map.js. To add a country, add its matching outline and update the market count in view.js.
- Set contact.email for general inquiries, contact.partnerships for brands and creators, contact.whatsapp to international digits without a plus sign, and contact.social to an object mapping platform names to approved HTTPS URLs. Keep both inboxes configured for the static email drafts. The email link does not forward submissions.
- Replace the sample talent rows with approved profiles. Each row holds market index (0, 1 or 2), category, platform, tier, collaboration type, approved display name and public image path. Use bilingual text pairs for translated values. Omitting a name marks a sample. Never add private details or rates. Filter options follow the rows.
- Add approved media to public under short filenames. Use compressed WebP and browser-compatible MP4 with embedded captions where needed. The current images are AI-generated editorial illustrations. The transparent vector trace of the supplied logo is public/logo.svg. The homepage photo sequence uses the features array in view.js. Each entry pairs an image number with a service index and a bilingual caption. Event image paths are in content.js. Update the service image mapping in public/app.js when changing their order.
- Edit page titles, hero, about, SEO, landing pages and button copy in view.js. Client-side validation and feedback are in public/app.js. Styling is in public/style.css.
- Add one object per campaign to projects in content.js using this shape. Fill text fields with bilingual pairs. Write results only after verification. Obtain permission for every asset and set published to true only after approval. Files placed in public are accessible by URL even when a project is hidden. Keep drafts and private assets elsewhere.

```js
{
  published: false,
  name: "", brand: "", industry: "", country: "",
  objectives: "", services: "", participation: "",
  deliverables: "", verifiedResults: "",
  images: [], videos: []
}
```

## Alternative full Node deployment and inquiries

Run a single long-lived Node service behind HTTPS. Install with `npm ci --omit=dev` and start with `npm start`. No separate build is needed. Set these environment variables in the service configuration.

| Variable | Value |
| --- | --- |
| SITE_URL | Exact public HTTPS origin without a path. Used for form origin checks, canonical links, sitemap and Open Graph. |
| PORT | Internal HTTP port, default 3000 |
| DATA_DIR | Absolute path to an owner-only persistent encrypted volume outside the public directory. Defaults to private in the working directory. |
| PROXY_HOPS | Only set for a known fixed number of trusted reverse proxies. Block direct access around the proxy. |

Serve the application through Express. Do not expose the repository as a static folder. Allow multipart requests up to 6 MB at the proxy. Before launch, check both languages, robots.txt, sitemap.xml and a test submission on the final domain. Confirm that the record persists after a restart. Static hosting and ephemeral filesystems cannot retain applications.

The three forms already post to /submit/brands, /submit/join and /submit/contact. The server checks origin, rate limits by IP, validates fields and accepts one PDF up to 5 MB for talent only. It returns 201 after writing a private JSON file. There is no automatic email notification. Authorized staff should review DATA_DIR through restricted host access. To add CRM delivery, queue the saved record for a server-side worker with credentials in the host secret store and retry failed deliveries.

PDFs are stored in kitBase64. Extract a kit to a restricted directory with the following command, replacing the record path. Signature checks do not detect malware. Scan files before opening.

```sh
node -e 'const fs=require("node:fs");const r=JSON.parse(fs.readFileSync(process.argv[1]));if(r.kitBase64)fs.writeFileSync("kit.pdf",Buffer.from(r.kitBase64,"base64"),{flag:"wx",mode:0o600})' /path/to/record.json
```

Limit access to authorized staff, encrypt backups, monitor disk capacity and define a deletion schedule. Review the agency privacy notice and handling of personal data before collecting live applications.
