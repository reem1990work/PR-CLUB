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
export function render(url, base, online = true) {
  const [, lang, p = ""] = url.split("/"),
    ar = lang === "ar",
    t = (s) => s.split("|")[+ar] || s.split("|")[0],
    path = (k) => "/" + lang + (k ? "/" + k : ""),
    link = (k, title = pages[k], cls = "") =>
      `<a class="${cls}" href="${path(k)}" ${k === p ? 'aria-current="page"' : ""}>${t(title)}</a>`;
  const arrow = '<span class="arrow" aria-hidden="true">↗</span>',
    cta = (k, s, cls = "") => link(k, t(s) + arrow, "btn " + cls);
  const logo = link(
    "",
    '<img src="/logo.svg" width="749" height="486" alt="Global PR Club">',
    "logo",
  );
  const nav = Object.keys(pages)
    .slice(0, 6)
    .map((k) => link(k))
    .join("");
  const inbox =
    p === "brands" || p === "join" ? contact.partnerships : contact.email;
  const channels = [
    inbox && ["mailto:" + inbox, inbox],
    contact.whatsapp && [
      "https://wa.me/" + contact.whatsapp,
      "WhatsApp +" +
        contact.whatsapp.replace(
          /^(\d{3})(\d{3})(\d{3})(\d{4})$/,
          "$1 $2 $3 $4",
        ),
    ],
    ...Object.entries(contact.social).map(([name, url]) => [url, name]),
  ]
    .filter(Boolean)
    .map(
      ([href, name]) =>
        `<a href="${href}"><bdi dir="ltr">${name}</bdi>${arrow}</a>`,
    )
    .join(" ");
  const desc = t(
    "We connect brands with creators and the press across the UAE, Saudi Arabia and Iraq through PR campaigns, partnerships and live events.|نربط العلامات التجارية بصنّاع المحتوى والإعلام في الإمارات والسعودية والعراق عبر حملات العلاقات العامة والشراكات والفعاليات.",
  );
  const features = [
    [2, 3, "Influencer coverage|تغطية المؤثرين"],
    [3, 4, "Talent relations|علاقات المواهب"],
    [1, 0, "Brand communications|اتصال العلامات التجارية"],
  ];
  const hero = `<section class="hero">
  <h1 dir="ltr" aria-label="Global PR Club" class="mast"><svg viewBox="0 0 1200 155" aria-hidden="true">
    <text x="-4" y="134" textLength="1204" lengthAdjust="spacingAndGlyphs">GLOBAL PR CLUB</text>
  </svg></h1>
  <div class="spread">
    <div class="lead">
      <a class="places" href="#markets">${t("UAE &nbsp; / &nbsp; Saudi Arabia &nbsp; / &nbsp; Iraq|الإمارات &nbsp; / &nbsp; السعودية &nbsp; / &nbsp; العراق")}</a>
      <div><h2>${t("Public relations &amp; influencer marketing|العلاقات العامة والتسويق عبر المؤثرين")}</h2>
      <p>${t("We bring brands, creators and the press together through campaigns and live events across three regional markets.|نجمع العلامات التجارية وصنّاع المحتوى والإعلام من خلال الحملات والفعاليات في ثلاثة أسواق بالمنطقة.")}</p></div>
      <div class="actions">${cta("brands", "Work with us|تعاون معنا")}${cta("join", "Join our talent network|انضم إلى شبكة المواهب", "text")}</div>
    </div>
    <div class="edition">
      <div class="reel" role="group" aria-label="${t("Featured services|خدمات مختارة")}">
        ${features.map(([image, service, title], i) => `<button class="frame" data-service="${service}" aria-label="${t(title)}" aria-pressed="${i === 0}"><img src="/${image}.webp" alt="" width="621" height="621" ${i ? "" : 'fetchpriority="high"'}><span aria-hidden="true">0${i + 1}</span></button>`).join("")}
      </div>
      <div class="caption"><a href="${path("services")}#service-${features[0][1]}"><span>${t(features[0][2])}</span>${arrow}</a>
      <div class="slides"><output aria-live="polite">01</output><span> / 0${features.length}</span><button aria-label="${t("Previous image|الصورة السابقة")}">←</button><button aria-label="${t("Next image|الصورة التالية")}">→</button></div></div>
    </div>
  </div>
  </section><section id="overview">
<div><strong dir="ltr">50–75</strong>${t("Creators in our network, approximately|مؤثر وصانع محتوى تقريباً")}</div>
<div><strong>3</strong>${t("Markets across the region|أسواق في المنطقة")}</div>
${cta("talent", "Explore the talent network|استكشف شبكة المواهب", "text")}
</section>`;
  const about = `<section class="split"><img width="1774" height="887" class="portrait" src="/hero.webp" alt=""><div><small>${t("Our regional perspective|رؤيتنا للمنطقة")}</small><h2>${t("Connecting Global Brands with Regional Voices.|نصل العلامات العالمية بأصوات المنطقة.")}</h2><p>${t("We are a regional PR and influencer marketing agency focused on the UAE, Saudi Arabia and Iraq. We want regional creators to have a voice in how international brands tell their stories here.|نحن وكالة إقليمية للعلاقات العامة والتسويق عبر المؤثرين، نركّز على الإمارات والسعودية والعراق. طموحنا أن يشارك مبدعو المنطقة في صياغة قصص العلامات العالمية في أسواقنا.")}</p><p>${t("We start by listening to the people a brand wants to reach. Cultural understanding guides our casting, clear agreements protect both sides, and honest reporting informs the next campaign.|نبدأ بالاستماع إلى الجمهور. نختار المواهب بفهم لثقافة كل سوق، ونحفظ حقوق الطرفين باتفاقات واضحة، ونبني خططنا المقبلة على تقييم صادق للنتائج.")}</p>${cta("brands", "Work With Us|تعاون معنا")}</div></section>`;
  const serviceBlock = `<section class="split dark" id="expertise"><div><small>${t("Our expertise|خبراتنا")}</small><h2>${t("Our Services|خدماتنا")}</h2>${services.map(([a, b], i) => `<details name="services" ${i === 3 ? "open" : ""}><summary>${t(a)}</summary><p>${t(b)}</p>${link(i === 4 ? "join" : "brands?service=" + i, t(i === 4 ? "Join our network|انضم إلى شبكتنا" : "Start a brief|أرسل طلبك") + arrow)}</details>`).join("")}${cta("services", "Explore all services|استكشف كل الخدمات", "text")}</div><img loading="lazy" src="/2.webp" alt=""></section>`;
  const region = `<section class="pad markets" id="markets"><h2>${t("Our Markets|أسواقنا")}</h2><div class="geography"><svg viewBox="0 0 470 490" aria-hidden="true">${shapes.map((shape, i) => `<path data-region="${i}" d="${shape}"/>`).join("")}</svg><div class="regions">${markets.map(([a, b], i) => `<details name="region" ${!i ? "open" : ""}><summary>${t(a)}</summary><p>${t(b)}</p></details>`).join("")}</div></div><h2>${t("Industries We Serve|قطاعاتنا")}</h2><div class="industries">${industries.map((s) => "<div>" + t(s) + "</div>").join("")}</div></section>`;
  const gallery = `<section class="pad" id="events">${p ? "" : "<h2>" + t("Events & Brand Experiences|الفعاليات وتجارب العلامات") + "</h2>"}<div class="gallery">${events
    .slice(0, p ? 4 : 2)
    .map(
      ([a, b, img], i) =>
        `<article><img width="621" height="621" loading="${p && i === 0 ? "eager" : "lazy"}" src="${img}" alt=""><h3>${t(a)}</h3><p>${t(b)}</p></article>`,
    )
    .join(
      "",
    )}</div>${p ? cta("brands?service=2", "Plan an Event|خطّط لفعاليتك") : cta("events", "Explore all events|كل الفعاليات", "text")}</section>`;
  const process = `<section class="method pad" id="process"><h2>${t("How we work|كيف نعمل")}</h2><ol>${[
    [
      "Understand the audience|فهم الجمهور",
      "We start with the people you want to reach and how they discover brands in each market.|نبدأ بتحديد جمهورك وكيف يتعرّف على العلامات التجارية في كل سوق.",
    ],
    [
      "Agree on the brief|الاتفاق على التفاصيل",
      "We select creators for your audience and budget, then agree on the content, timing and terms with both sides.|نختار صنّاع المحتوى وفق جمهورك وميزانيتك، ونتفق مع الطرفين على المحتوى والتوقيت وشروط التعاون.",
    ],
    [
      "Review the results|مراجعة النتائج",
      "We track what goes live and review performance to guide the next campaign.|نتابع نشر المحتوى ونقيّم أداءه لتوجيه الحملة المقبلة.",
    ],
  ]
    .map(([a, b]) => `<li><h3>${t(a)}</h3><p>${t(b)}</p></li>`)
    .join(
      "",
    )}</ol>${cta(p ? "portfolio" : "about", p ? "Our portfolio|أعمالنا" : "About the agency|عن الوكالة", "text")}</section>`;
  const directory = `<section class="directory pad"><aside class="service-index"><img width="621" height="621" src="/1.webp" alt=""><div>${services.map(([name], i) => `<a href="#service-${i}"><span>0${i + 1}</span>${t(name)}</a>`).join("")}</div></aside><div class="service-copy">${services.map(([a, b], i) => `<article id="service-${i}"><h2>${t(a)}</h2><div><p>${t(b)}</p>${cta(i === 4 ? "join" : "brands?service=" + i, ["Plan your PR campaign|خطط لحملتك الإعلامية", "Brief us on a collaboration|أخبرنا عن التعاون", "Plan an event|خطط لفعالية", "Request event coverage|اطلب تغطية فعالية", "Join the network|انضم إلى الشبكة"][i], "text")}</div></article>`).join("")}</div></section>`;
  const closing = `<section class="closing pad"><h2>${t("Work with Global PR Club|تعاون مع جلوبال بي آر كلوب")}</h2><div class="actions">${cta("brands", "For brands|للعلامات التجارية")}${cta("join", "For creators|لصنّاع المحتوى", "text")}</div></section>`;
  const profiles = talent.map(([m, ...values]) =>
    [markets[m][0], ...values].map(t),
  );
  const network = `<section class="pad network"><p>${t("Our network spans approximately 50–75 influencers, bloggers, UGC creators and media personalities, from nano to mega reach. Explore example profiles or request a shortlist for your brief.|تضم شبكتنا نحو ٥٠ إلى ٧٥ مؤثراً ومدوّناً وصانع محتوى وإعلامياً، من الحسابات المتخصصة الصغيرة إلى الأوسع انتشاراً. استكشف النماذج أو اطلب قائمة تناسب حملتك.")}</p>
<div class="filters">${filters.map((f, i) => `<label>${t(f)}<select><option value="">${t("All|الكل")}</option>${[...new Set(profiles.map((row) => row[i]))].map((v) => "<option>" + v + "</option>").join("")}</select></label>`).join("")}</div>
<div class="results"><span role="status" id="count">${profiles.length} ${t("profiles|ملفات")}</span><button type="button" id="reset">${t("Clear filters|مسح عوامل التصفية")}</button></div><div class="cards">${profiles
    .map(
      (row) =>
        `<article data-values="${encodeURIComponent(JSON.stringify(row.slice(0, 5)))}">${row[6] ? '<img alt="" src="' + row[6] + '">' : ""}<small>${row[5] || t("Sample profile|ملف توضيحي")}</small><h2>${row[1]}</h2><p>${row[0]}</p>${row
          .slice(2, 5)
          .map((v) => "<bdi>" + v + "</bdi>")
          .join(" · ")}</article>`,
    )
    .join(
      "",
    )}</div><p id="empty" hidden>${t("No matches. Try fewer filters.|لا توجد نتائج. جرّب تقليل عوامل التصفية.")}</p>${cta("brands?talent=1", "Request a Curated Talent List|اطلب قائمة مواهب مختارة")}</section>`;
  const live = projects.filter((x) => x.published);
  const portfolio = `<section class="pad work">${live.length ? live.map((x) => `<article><h2>${t(x.name)}</h2><h3>${[x.brand, x.industry, x.country].map(t).join(" · ")}</h3>${["objectives", "services", "participation", "deliverables", "verifiedResults"].map((k) => (x[k] ? "<p>" + t(x[k]) + "</p>" : "")).join("")}${x.images.map((src) => '<img loading="lazy" alt="" src="' + src + '">').join("")}${x.videos.map((src) => '<video controls preload="none" src="' + src + '"></video>').join("")}</article>`).join("") : '<div class="folio"><div><h2>' + t("Our approach to publication|سياسة النشر") + "</h2>" + cta("services", "Explore services|استكشف خدماتنا", "text") + "</div><p>" + t("Case studies are published with brand approval. Tell us your sector and objectives to discuss a relevant campaign approach.|ننشر دراسات الحالة بموافقة العلامات التجارية. شاركنا قطاعك وأهدافك لنناقش نهجاً يناسب حملتك.") + "</p></div>"}${cta("contact", "Discuss a Project|ناقش مشروعك")}</section>`;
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
  const serviceOptions = encodeURIComponent(
    JSON.stringify(services.map(([name]) => t(name))),
  );
  const offline =
    forms[p] && !online
      ? `<div class="offline" data-options="${serviceOptions}"><p role="note">${t("Send your inquiry by email or WhatsApp. This page doesn’t collect your details.|أرسل طلبك بالبريد الإلكتروني أو عبر واتساب. لا تجمع هذه الصفحة بياناتك.")}</p><h2>${t("What to include|معلومات نحتاجها")}</h2><ul>${forms[
          p
        ]
          .split(" ")
          .filter((k) => !optional.includes(k))
          .map((k) => "<li>" + t(fields[k]) + "</li>")
          .join(
            "",
          )}</ul><a class="btn" href="mailto:${inbox}?subject=${encodeURIComponent(t({ brands: "Campaign brief|طلب حملة", join: "Talent application|طلب انضمام", contact: "General inquiry|استفسار عام" }[p]))}&amp;body=${encodeURIComponent(
          forms[p]
            .split(" ")
            .filter((k) => !optional.includes(k))
            .map((k) => t(fields[k]) + " — ")
            .join("\r\n"),
        )}">${t("Open email app|افتح تطبيق البريد")}${arrow}</a></div>`
      : "";
  const form = forms[p]
    ? `<section class="pad inquiry ${p}"><aside><p>${t(intro[p])}</p>${channels}</aside>${
        offline ||
        `<form action="/submit/${p}" method="post" enctype="multipart/form-data" novalidate>${forms[
          p
        ]
          .split(" ")
          .map((k) => {
            const attrs =
              'name="' + k + '" ' + (optional.includes(k) ? "" : "required");
            const heading = {
              company: "Company details|بيانات الشركة",
              industry: "Campaign brief|تفاصيل الحملة",
              name: p === "join" ? "Personal details|البيانات الشخصية" : "",
              instagram: "Social platforms|المنصات الاجتماعية",
              category: "Your work|مجال عملك",
            }[k];
            return `${heading ? "<h2>" + t(heading) + "</h2>" : ""}<label>${t(fields[k])}${optional.includes(k) ? t(" (optional)| (اختياري)") : ""}${["message", "extra", "description"].includes(k) ? '<textarea maxlength="3000" rows="4" ' + attrs + "></textarea>" : `<input ${attrs} ${k === "services" ? 'data-options="' + serviceOptions + '"' : ""} ${["email", "phone", "instagram", "tiktok"].includes(k) ? 'dir="ltr"' : ""} ${["name", "email", "phone", "company", "person"].includes(k) ? 'autocomplete="' + ({ phone: "tel", company: "organization", person: "name" }[k] || k) + '"' : ""} type="${{ email: "email", phone: "tel", instagram: "url", tiktok: "url", kit: "file", followers: "number" }[k] || "text"}" ${k === "kit" ? 'accept="application/pdf"' : 'maxlength="3000"'} min="0">`}</label>`;
          })
          .join(
            "",
          )}<p>${t("We store these details privately to review and respond to your request.|نحفظ بياناتك بشكل خاص لمراجعة طلبك والتواصل معك.")}</p><button class="btn">${t(buttons[p])}${arrow}</button><div id="feedback" role="status"></div></form>`
      }</section>`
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
      "": hero + serviceBlock + process + gallery + region + closing,
      about: about + process + region + closing,
      services: directory,
      events: gallery,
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
  const html = `<!doctype html><html lang="${lang}" dir="${ar ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${seo}</title><meta name="description" content="${intro[p] ? t(intro[p]) : desc}"><meta property="og:title" content="${seo}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:image" content="${base}/hero.webp"><meta property="og:url" content="${base + url}"><link rel="canonical" href="${base + url}">${["en", "ar"].map((l) => `<link rel="alternate" hreflang="${l}" href="${base + url.replace(lang, l)}">`).join("")}<link rel="preload" href="/readex.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/system.css"><link rel="stylesheet" href="/style.css"><script defer src="/lenis.min.js"></script><script defer src="/app.js"></script></head>
<body class="${p ? "inner" : "home"}"><a class="skip" href="#main">${t("Skip to content|انتقل للمحتوى")}</a><header>${logo}<nav id="menu" data-lenis-prevent>${nav}<div class="mobile">${link("brands")}${link("join")}${link("contact")}</div></nav><div class="tools"><div dir="ltr" class="langs">${["en", "ar"].map((l) => `<a href="${url.replace(lang, l)}" lang="${l}" ${l === lang ? 'aria-current="true"' : ""}>${l === "ar" ? "العربية" : "EN"}</a>`).join(" / ")}</div>${cta("contact", pages.contact, "outline")}<button class="mobile" aria-controls="menu" aria-expanded="false" aria-label="${t("Menu|القائمة")}">☰</button></div></header>
<main id="main">${p ? "<h1>" + title + "</h1>" : ""}${body}</main><footer><div>${logo}<span>${t("UAE · Saudi Arabia · Iraq|الإمارات · السعودية · العراق")}</span></div><div>${nav}</div><div>${link("brands")}${link("join")}${link("contact")}${channels}</div></footer></body></html>`;
  // Keep the final pair together in prose, including on small screens.
  return html.replace(
    /<p>([^<>]+)<\/p>/g,
    (_, copy) => "<p>" + copy.replace(/ (\S+)$/u, "\u00a0$1") + "</p>",
  );
}
