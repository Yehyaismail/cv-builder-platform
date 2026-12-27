/* Seera CV — dynamic template system. Every template renders real user data. */
(function () {
  "use strict";
  var CATS = ["formal","admin","executive","academic","medical","engineering","tech","creative","graduate","nophoto","ats","bilingual"];
  /* layout: modern|minimal|classic|sidebar|banner|elegant|cards|timeline|compact|dark */
  var T = [
    ["regal","ريغال","Regal","formal","elegant","#2f3e4c",false,"both"],
    ["official","الرسمي","Official","formal","classic","#1d3a5f",true,"both"],
    ["heritage","التراث","Heritage","formal","minimal","#8a4b2a",true,"ar"],
    ["manager","المدير","Manager","admin","modern","#0c5f4d",true,"both"],
    ["office","المكتب","Office Pro","admin","cards","#2c5f8a",false,"both"],
    ["executive","التنفيذي","Executive","executive","dark","#16232e",false,"both"],
    ["leader","القائد","Leader","executive","banner","#5b4a8a",false,"both"],
    ["scholar","الباحث","Scholar","academic","elegant","#4a5d23",true,"both"],
    ["campus","الجامعي","Campus","academic","minimal","#a05a2c",true,"both"],
    ["clinic","العيادة","Clinic","medical","modern","#17708c",true,"both"],
    ["care","الرعاية","Care Plus","medical","cards","#1c7a5b",false,"both"],
    ["blueprint","المخطط","Blueprint","engineering","sidebar","#2c5f8a",false,"both"],
    ["structure","البنية","Structure","engineering","timeline","#4b5a66",true,"both"],
    ["code","المبرمج","CodeCraft","tech","sidebar","#1b2a38",false,"en"],
    ["devops","المطور","DevFlow","tech","modern","#5b4a8a",true,"both"],
    ["pixel","بكسل","Pixel","creative","banner","#a63d63",false,"both"],
    ["studio","الاستوديو","Studio","creative","cards","#b45a28",false,"both"],
    ["fresh","البداية","Fresh Start","graduate","modern","#2e7d4f",true,"both"],
    ["launch","الانطلاق","Launch","graduate","compact","#2c6e9b",true,"both"],
    ["pure","النقي","Pure","nophoto","minimal","#4a4238",true,"both"],
    ["focus","التركيز","Focus","nophoto","timeline","#9c3a4a",true,"both"],
    ["atspro","ATS برو","ATS Pro","ats","ats","#000000",true,"both"],
    ["atssimple","ATS بسيط","ATS Simple","ats","ats","#222222",true,"en"],
    ["dual","الثنائي","Dual AR/EN","bilingual","modern","#5b4a8a",true,"both"]
  ].map(function (r) {
    return { id: r[0], nameAr: r[1], nameEn: r[2], cat: r[3], layout: r[4], accent: r[5], ats: r[6], lang: r[7] };
  });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) {
    u = String(u || "").trim();
    if (/^(https?:\/\/|mailto:|tel:)/i.test(u)) return esc(u);
    if (/^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(u)) return esc("https://" + u);
    return "";
  }
  var L = {
    ar: { summary: "الملخص المهني", experience: "الخبرات العملية", education: "المؤهلات التعليمية", skills: "المهارات", courses: "الدورات والشهادات", languages: "اللغات", projects: "المشاريع", volunteer: "الأعمال التطوعية", awards: "الجوائز والتكريمات", achievements: "الإنجازات", publications: "المنشورات والأبحاث", memberships: "العضويات المهنية", licenses: "التراخيص المهنية", interests: "الاهتمامات", references: "المراجع المهنية", present: "حتى الآن" },
    en: { summary: "Professional Summary", experience: "Work Experience", education: "Education", skills: "Skills", courses: "Courses & Certifications", languages: "Languages", projects: "Projects", volunteer: "Volunteering", awards: "Awards & Honors", achievements: "Achievements", publications: "Publications", memberships: "Professional Memberships", licenses: "Licenses", interests: "Interests", references: "References", present: "Present" }
  };

  var ICO = {
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'
  };
  function contact(cv) {
    var p = cv.personal || {}, out = [];
    [[ICO.phone, p.phone], [ICO.mail, p.email], [ICO.pin, [p.city, p.country].filter(Boolean).join("، ")]].forEach(function (pair) {
      if (pair[1]) out.push('<span class="cv-ci"><i>' + pair[0] + "</i>" + esc(pair[1]) + "</span>");
    });
    [[p.linkedin], [p.github], [p.website]].forEach(function (pair) {
      var u = safeUrl(pair[0]); if (u) out.push('<span class="cv-ci"><i>' + ICO.link + '</i><a href="' + u + '">' + esc(pair[0]) + "</a></span>");
    });
    return out.length ? '<div class="cv-contact">' + out.join("") + "</div>" : "";
  }
  function head(cv, opts) {
    var p = cv.personal || {};
    var initials = String(p.name || "").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join("");
    var photo = (opts.showPhoto && p.photo && /^data:image\//.test(p.photo))
      ? '<img class="cv-photo" alt="" src="' + p.photo + '">'
      : (opts.showPhoto && initials ? '<span class="cv-photo cv-mono" aria-hidden="true">' + esc(initials) + "</span>" : "");
    return '<div class="cv-head">' + photo + "<div><h1>" + esc(p.name || "—") + "</h1>" +
      (p.title ? '<div class="cv-title">' + esc(p.title) + "</div>" : "") + contact(cv) + "</div></div>";
  }
  function sec(title, inner) { return inner ? "<section><h2>" + esc(title) + "</h2>" + inner + "</section>" : ""; }
  function bullets(text) {
    var lines = String(text || "").split(/\n+/).map(function (s) { return s.replace(/^[-•*]\s*/, "").trim(); }).filter(Boolean);
    if (!lines.length) return "";
    if (lines.length === 1) return "<p>" + esc(lines[0]) + "</p>";
    return "<ul>" + lines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>";
  }
  function dated(a, b, present) { return [a, b || (a ? present : "")].filter(Boolean).join(" – "); }

  function body(cv, t, lang, sideOnly) {
    var l = L[lang] || L.ar, h = "", hidden = cv.hiddenSections || {};
    function on(k) { return !hidden[k]; }
    var sideKeys = { skills: 1, languages: 1, courses: 1, interests: 1 };
    function want(k) { return sideOnly === null ? true : (sideOnly ? !!sideKeys[k] : !sideKeys[k]); }

    if (on("summary") && want("summary") && cv.summary) h += sec(l.summary, "<p>" + esc(cv.summary) + "</p>");
    if (on("experience") && want("experience") && (cv.experience || []).length) {
      h += sec(l.experience, cv.experience.map(function (e) {
        var dt = dated(e.start, e.end, l.present);
        return '<div class="cv-item"><div class="cv-item-head"><h3>' + esc(e.role || "") + "</h3>" +
          (dt ? '<span class="cv-date">' + esc(dt) + "</span>" : "") + "</div>" +
          '<div class="cv-org">' + esc([e.company, e.location].filter(Boolean).join(" · ")) + "</div>" +
          bullets(e.desc) + bullets(e.achievements) + "</div>";
      }).join(""));
    }
    if (on("education") && want("education") && (cv.education || []).length) {
      h += sec(l.education, cv.education.map(function (e) {
        return '<div class="cv-item"><div class="cv-item-head"><h3>' + esc([e.degree, e.field].filter(Boolean).join(" — ")) + "</h3>" +
          (e.year ? '<span class="cv-date">' + esc(e.year) + "</span>" : "") + "</div>" +
          '<div class="cv-org">' + esc([e.school, e.gpa].filter(Boolean).join(" · ")) + "</div></div>";
      }).join(""));
    }
    if (on("skills") && want("skills") && (cv.skills || []).length) {
      h += sec(l.skills, cv.skills.map(function (s) {
        var lv = Math.max(0, Math.min(100, Number(s.level) || 0));
        return '<div class="skill-row"><span>' + esc(s.name) + '</span><span class="skill-bar"><i style="width:' + lv + '%"></i></span></div>';
      }).join(""));
    }
    if (on("courses") && want("courses") && (cv.courses || []).length) {
      h += sec(l.courses, cv.courses.map(function (c) {
        return '<div class="cv-item"><h3>' + esc(c.name) + '</h3><div class="cv-meta">' +
          esc([c.provider, c.date, c.duration].filter(Boolean).join(" · ")) + "</div></div>";
      }).join(""));
    }
    if (on("languages") && want("languages") && (cv.languages || []).length) {
      h += sec(l.languages, cv.languages.map(function (s) {
        return '<div class="skill-row"><span>' + esc(s.name) + "</span><span>" + esc(s.level) + "</span></div>";
      }).join(""));
    }
    ["projects","volunteer","awards","achievements","publications","memberships","licenses","interests","references"].forEach(function (k) {
      var items = (cv.extras && cv.extras[k]) || [];
      if (on(k) && want(k) && items.length) {
        h += sec(l[k], items.map(function (it) {
          if (typeof it === "string") return "<p>" + esc(it) + "</p>";
          return '<div class="cv-item"><h3>' + esc(it.title || "") + "</h3>" + bullets(it.desc) + "</div>";
        }).join(""));
      }
    });
    return h;
  }

  function render(cv, tpl, opts) {
    opts = opts || {};
    var lang = opts.lang || "ar";
    var accent = /^#[0-9a-f]{6}$/i.test(opts.accent || "") ? opts.accent : tpl.accent;
    var cls = "cv-page tpl-" + tpl.layout + (opts.font ? " font-" + opts.font : "") +
      (tpl.id === "pixel" || tpl.id === "leader" ? " tpl-photo-circle" : "");
    var style = "--accent:" + accent + ";font-size:" + (14.5 * (opts.scale || 1)) + "px";
    var inner;
    if (tpl.layout === "sidebar") {
      inner = '<div class="cv-cols"><aside class="cv-side">' + head(cv, opts) + body(cv, tpl, lang, true) +
        '</aside><div class="cv-main">' + body(cv, tpl, lang, false) + "</div></div>";
    } else if (tpl.cat === "nophoto") {
      inner = head(cv, { showPhoto: false }) + body(cv, tpl, lang, null);
    } else {
      inner = head(cv, opts) + body(cv, tpl, lang, null);
    }
    return '<article class="' + cls + '" dir="' + (lang === "ar" ? "rtl" : "ltr") + '" style="' + style + '">' + inner + "</article>";
  }

  window.CVTemplates = { list: T, categories: CATS, render: render, esc: esc, labels: L };
})();
