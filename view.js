import shapes from "./map.js";
import {
  services,
  markets,
  events,
  industries,
  forms,
  fields,
  optional,
  contact,
  projects,
  talent,
  filters,
} from "./content.js";
export const pages = {
  "": "Home|الرئيسية",
  about: "About|من نحن",
  services: "Services|خدماتنا",
  talent: "Talent|المواهب",
  events: "Events|الفعاليات",
  portfolio: "Portfolio|أعمالنا",
  brands: "For Brands|للعلامات التجارية",
  join: "For Influencers|للمؤثرين",
  contact: "Contact Us|تواصل معنا",
};
export function render(url, base) {
  const [, lang, p = ""] = url.split("/"),
    ar = lang === "ar",
    t = (s) => s.split("|")[+ar] || s.split("|")[0],
    path = (k) => "/" + lang + (k ? "/" + k : ""),
    link = (k, title = pages[k], cls = "") =>
      `<a class="${cls}" href="${path(k)}" ${k === p ? 'aria-current="page"' : ""}>${t(title)}</a>`;
  const arrow = '<span class="arrow" aria-hidden="true">↗</span>',
    cta = (k, s, cls = "") => link(k, t(s) + arrow, "btn " + cls);
  const logo = link("", '<img src="/logo.svg" width="749" height="486" alt="Global PR Club">', "logo");
  const nav = Object.keys(pages)
    .slice(0, 6)
    .map((k) => link(k))
    .join("");
  const channels = [
    contact.email && ["mailto:" + contact.email, contact.email],
    contact.whatsapp && ["https://wa.me/" + contact.whatsapp, "WhatsApp"],
    ...Object.entries(contact.social).map(([name, url]) => [url, name]),
  ]
    .filter(Boolean)
    .map(([href, name]) => `<a href="${href}">${name}${arrow}</a>`)
    .join(" ");
  const desc = t(
    "Connecting brands, creators, and audiences through strategic PR, influential partnerships, and unforgettable experiences across the UAE, Saudi Arabia, and Iraq.|نجمع العلامات التجارية وصنّاع المحتوى والجمهور عبر علاقات عامة مدروسة وشراكات مؤثرة وتجارب لا تُنسى في الإمارات والسعودية والعراق.",
  );
  const hero = `<section class="hero"><img fetchpriority="high" src="/hero.webp" alt=""><div class="copy"><small>${t("PR & Influencer Marketing Agency|وكالة علاقات عامة وتسويق عبر المؤثرين")}</small>
<h1>${t("Where Brands<br>Meet <i>Influence.</i>|حيث تلتقي العلامات<br><i>بالتأثير.</i>").split("<br>").map(line => '<span class="line"><span>' + line + '</span></span>').join(" ")}</h1><p>${desc}</p>
<div class="actions">${cta("brands", "Work With Us|تعاون معنا")}${cta("join", "Join Our Talent Network|انضم إلى شبكة المواهب", "outline")}</div></div>
<div class="controls"><a href="#overview"><span>↓</span>${t("Scroll to explore|اكتشف المزيد")}</a><div dir="ltr" class="slides"><output>01</output><div class="track"><div></div></div>03<button aria-label="${t("Previous image|الصورة السابقة")}">←</button><button aria-label="${t("Next image|الصورة التالية")}">→</button></div></div></section>
<section id="overview">${[
    ["50–75", "Influencers & Creators|مؤثر وصانع محتوى"],
    ["3", "Regional Markets|أسواق إقليمية"],
    ["Diverse|تنوّع", "Talent Categories|فئات المواهب"],
    ["End-to-End|إدارة متكاملة", "Campaign Coordination|لتنسيق الحملات"],
  ]
    .map(
      ([a, b]) =>
        `<div><strong dir="${a.includes("–") ? "ltr" : "auto"}">${t(a)}</strong>${t(b)}</div>`,
    )
    .join("")}</section>`;
  const about = `<section class="split"><img loading="lazy" src="/3.webp" alt=""><div><small>${t("About Global PR Club|عن جلوبال بي آر كلوب")}</small><h2>${t("Connecting Global Brands with Regional Voices.|نصل العلامات العالمية بأصوات المنطقة.")}</h2><p>${t("We are a regional PR and influencer marketing agency focused on the UAE, Saudi Arabia and Iraq. We want regional creators to have a voice in how international brands tell their stories here.|نحن وكالة إقليمية للعلاقات العامة والتسويق عبر المؤثرين، نركّز على الإمارات والسعودية والعراق. طموحنا أن يشارك مبدعو المنطقة في صياغة قصص العلامات العالمية في أسواقنا.")}</p><p>${t("We start by listening to the people a brand wants to reach. Cultural understanding guides our casting, clear agreements protect both sides, and honest reporting informs the next campaign.|نبدأ بالاستماع إلى الجمهور. نختار المواهب بفهم لثقافة كل سوق، ونحفظ حقوق الطرفين باتفاقات واضحة، ونبني خططنا المقبلة على تقييم صادق للنتائج.")}</p>${cta("brands", "Work With Us|تعاون معنا")}</div></section>`;
  const serviceBlock = `<section class="split dark"><div><small>${t("Our expertise|خبراتنا")}</small><h2>${t("Our Services|خدماتنا")}</h2>${services.map(([a, b], i) => `<details name="services" ${i === 3 ? "open" : ""}><summary>${t(a)}</summary><p>${t(b)}</p>${link(i === 4 ? "join" : "brands", t(i === 4 ? "Join our network|انضم إلى شبكتنا" : "Start a brief|أرسل طلبك") + arrow)}</details>`).join("")}</div><img loading="lazy" src="/2.webp" alt=""></section>`;
  const region = `<section class="pad"><h2>${t("Our Markets|أسواقنا")}</h2><div class="geography"><svg viewBox="0 0 470 490" aria-hidden="true">${shapes.map((shape, i) => `<path data-region="${i}" d="${shape}"/>`).join("")}</svg><div class="regions">${markets.map(([a, b], i) => `<details name="region" ${!i ? "open" : ""}><summary>${t(a)}</summary><p>${t(b)}</p></details>`).join("")}</div></div><h2>${t("Industries We Serve|قطاعاتنا")}</h2><div class="industries">${industries.map((s) => "<div>" + t(s) + "</div>").join("")}</div></section>`;
  const gallery = `<section class="pad"><h2>${t("Events & Brand Experiences|الفعاليات وتجارب العلامات")}</h2><div class="gallery">${events.map(([a, b, img]) => `<article><img loading="lazy" src="${img}" alt=""><h3>${t(a)}</h3><p>${t(b)}</p></article>`).join("")}</div>${cta("brands", "Plan an Event|خطّط لفعاليتك")}</section>`;
  const profiles = talent.map(([m, ...values]) =>
    [markets[m][0], ...values].map(t),
  );
  const network = `<section class="pad"><p>${t("Our network spans approximately 50–75 influencers, bloggers, UGC creators and media personalities, from nano to mega reach. Explore example profiles or request a shortlist for your brief.|تضم شبكتنا نحو ٥٠ إلى ٧٥ مؤثراً ومدوّناً وصانع محتوى وإعلامياً، من الحسابات المتخصصة الصغيرة إلى الأوسع انتشاراً. استكشف النماذج أو اطلب قائمة تناسب حملتك.")}</p>
<div class="filters">${filters.map((f, i) => `<label>${t(f)}<select><option value="">${t("All|الكل")}</option>${[...new Set(profiles.map((row) => row[i]))].map((v) => "<option>" + v + "</option>").join("")}</select></label>`).join("")}</div>
<div class="cards">${profiles.map((row) => `<article>${row[6] ? '<img alt="" src="' + row[6] + '">' : ""}<small>${row[5] || t("Sample profile|ملف توضيحي")}</small><h3>${row[1]}</h3><p>${row[0]}</p>${row.slice(2, 5).join(" · ")}</article>`).join("")}</div><p id="empty" hidden>${t("No matches. Try fewer filters.|لا توجد نتائج. جرّب تقليل عوامل التصفية.")}</p>${cta("brands?talent=1", "Request a Curated Talent List|اطلب قائمة مواهب مختارة")}</section>`;
  const live = projects.filter((x) => x.published);
  const portfolio = `<section class="pad">${live.length ? live.map((x) => `<article><h2>${t(x.name)}</h2><h3>${[x.brand, x.industry, x.country].map(t).join(" · ")}</h3>${["objectives", "services", "participation", "deliverables", "verifiedResults"].map((k) => (x[k] ? "<p>" + t(x[k]) + "</p>" : "")).join("")}${x.images.map((src) => '<img loading="lazy" alt="" src="' + src + '">').join("")}${x.videos.map((src) => '<video controls preload="none" src="' + src + '"></video>').join("")}</article>`).join("") : '<div class="folio"><img src="/1.webp" alt=""><p>' + t("Case studies are published with brand approval. Tell us your sector and objectives to discuss a relevant campaign approach.|ننشر دراسات الحالة بموافقة العلامات التجارية. شاركنا قطاعك وأهدافك لنناقش نهجاً يناسب حملتك.") + "</p></div>"}${cta("contact", "Discuss a Project|ناقش مشروعك")}</section>`;
  const buttons = {
    brands: "Let’s Build Your Next Campaign|لنصنع حملتك المقبلة",
    join: "Join GLOBAL PR CLUB|انضم إلى GLOBAL PR CLUB",
    contact: "Send Inquiry|أرسل استفسارك",
  };
  const intro = {
    brands:
      "Launching in Dubai or reaching new audiences across Saudi Arabia and Iraq? Share your goals and we’ll shape a plan for creators, press and events.|تطلق علامتك في دبي أم تسعى للوصول إلى جمهور جديد في السعودية والعراق؟ شاركنا أهدافك لنضع خطة تجمع المؤثرين والإعلام والفعاليات.",
    join: services[4][1],
    contact:
      "For press, partnerships and general inquiries, reach our team here.|للاستفسارات الإعلامية والشراكات والأسئلة العامة، تواصل مع فريقنا هنا.",
  };
  const form = forms[p]
    ? `<section class="pad"><p>${t(intro[p])}</p>${channels}<form action="/submit/${p}" method="post" enctype="multipart/form-data" novalidate>${forms[
        p
      ]
        .split(" ")
        .map((k) => {
          const attrs =
            'name="' + k + '" ' + (optional.includes(k) ? "" : "required");
          return `<label>${t(fields[k])}${optional.includes(k) ? t(" (optional)| (اختياري)") : ""}${["message", "extra", "description"].includes(k) ? '<textarea maxlength="3000" rows="4" ' + attrs + "></textarea>" : `<input ${attrs} type="${{ email: "email", phone: "tel", instagram: "url", tiktok: "url", kit: "file", followers: "number" }[k] || "text"}" ${k === "kit" ? 'accept="application/pdf"' : 'maxlength="3000"'} min="0">`}</label>`;
        })
        .join(
          "",
        )}<p>${t("We store these details privately to review and respond to your request.|نحفظ بياناتك بشكل خاص لمراجعة طلبك والتواصل معك.")}</p><button class="btn">${t(buttons[p])}${arrow}</button><div role="status"></div></form></section>`
    : "";
  const title = t(
    {
      about: "About Us|من نحن",
      talent: "Our Talent Network|شبكة المواهب",
      portfolio: "Portfolio & Case Studies|أعمالنا ودراسات الحالة",
      brands: buttons.brands,
      join: buttons.join,
    }[p] || pages[p],
  );
  const body =
    {
      "": hero + about + serviceBlock + gallery + region,
      about: about + region,
      services: serviceBlock + region,
      events: gallery + serviceBlock,
      talent: network,
      portfolio,
    }[p] || form;
  const seo =
    t(
      {
        services:
          "PR & Influencer Marketing Agency UAE|وكالة علاقات عامة وتسويق عبر المؤثرين في الإمارات",
        events:
          "Event Planning & Influencer Event Coverage in Dubai|تنظيم الفعاليات وتغطيتها في دبي",
        talent:
          "Middle East Influencer Network & UGC Creators UAE|شبكة مؤثري الشرق الأوسط وصنّاع المحتوى في الإمارات",
        "": "PR Agency Dubai & Influencer Marketing UAE|وكالة علاقات عامة في دبي وتسويق عبر المؤثرين في الإمارات",
      }[p] || title,
    ) + " — GLOBAL PR CLUB";
  return `<!doctype html><html lang="${lang}" dir="${ar ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${seo}</title><meta name="description" content="${intro[p] ? t(intro[p]) : desc}"><meta property="og:title" content="${seo}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:image" content="${base}/hero.webp"><meta property="og:url" content="${base + url}"><link rel="canonical" href="${base + url}">${["en", "ar"].map((l) => `<link rel="alternate" hreflang="${l}" href="${base + url.replace(lang, l)}">`).join("")}<link rel="preload" href="/readex.woff2" as="font" type="font/woff2" crossorigin>${ar ? "" : '<link rel="preload" href="/vogera.woff2" as="font" type="font/woff2" crossorigin>'}<link rel="stylesheet" href="/style.css"><script defer src="/lenis.min.js"></script><script defer src="/app.js"></script></head>
<body class="${p ? "inner" : "home"}"><a class="skip" href="#main">${t("Skip to content|انتقل للمحتوى")}</a><header>${logo}<nav id="menu" data-lenis-prevent>${nav}<div class="mobile">${link("brands")}${link("join")}${link("contact")}</div></nav><div class="tools"><div dir="ltr" class="langs">${["en", "ar"].map((l) => `<a href="${url.replace(lang, l)}" lang="${l}" ${l === lang ? 'aria-current="true"' : ""}>${l.toUpperCase()}</a>`).join(" / ")}</div>${cta("contact", pages.contact, "outline")}<button class="mobile" aria-controls="menu" aria-expanded="false" aria-label="${t("Menu|القائمة")}">☰</button></div></header>
<main id="main">${p ? "<h1>" + title + "</h1>" : ""}${body}</main><footer>${logo}<div>${nav}</div><div>${link("brands")}${link("join")}${link("contact")}${channels}</div></footer></body></html>`;
}
