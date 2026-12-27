/* Seera CV — dynamic template system. Every template renders real user data. */
(function () {
  "use strict";
  var CATS = ["formal","admin","executive","academic","medical","engineering","tech","creative","graduate","nophoto","ats","bilingual"];
  /* layout: modern|minimal|classic|sidebar|banner|elegant|cards|timeline|compact|dark */
  var T = [
    ["regal","ريغال","Regal","formal","elegant","#334155",false,"both"],
    ["official","الرسمي","Official","formal","classic","#1e3a5f",true,"both"],
    ["heritage","التراث","Heritage","formal","minimal","#7c2d12",true,"ar"],
    ["manager","المدير","Manager","admin","modern","#0f766e",true,"both"],
    ["office","المكتب","Office Pro","admin","cards","#2563eb",false,"both"],
    ["executive","التنفيذي","Executive","executive","dark","#111827",false,"both"],
    ["leader","القائد","Leader","executive","banner","#6d28d9",false,"both"],
    ["scholar","الباحث","Scholar","academic","elegant","#365314",true,"both"],
    ["campus","الجامعي","Campus","academic","minimal","#9a3412",true,"both"],
    ["clinic","العيادة","Clinic","medical","modern","#0891b2",true,"both"],
    ["care","الرعاية","Care Plus","medical","cards","#059669",false,"both"],
    ["blueprint","المخطط","Blueprint","engineering","sidebar","#1d4ed8",false,"both"],
    ["structure","البنية","Structure","engineering","timeline","#475569",true,"both"],
    ["code","المبرمج","CodeCraft","tech","sidebar","#0f172a",false,"en"],
    ["devops","المطور","DevFlow","tech","modern","#7c3aed",true,"both"],
    ["pixel","بكسل","Pixel","creative","banner","#db2777",false,"both"],
    ["studio","الاستوديو","Studio","creative","cards","#ea580c",false,"both"],
    ["fresh","البداية","Fresh Start","graduate","modern","#16a34a",true,"both"],
    ["launch","الانطلاق","Launch","graduate","compact","#0284c7",true,"both"],
    ["pure","النقي","Pure","nophoto","minimal","#44403c",true,"both"],
    ["focus","التركيز","Focus","nophoto","timeline","#be123c",true,"both"],
    ["atspro","ATS برو","ATS Pro","ats","ats","#000000",true,"both"],
    ["atssimple","ATS بسيط","ATS Simple","ats","ats","#222222",true,"en"],
    ["dual","الثنائي","Dual AR/EN","bilingual","modern","#6d28d9",true,"both"]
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

  function contact(cv) {
    var p = cv.personal || {}, out = [];
    [p.phone, p.email, [p.city, p.country].filter(Boolean).join("، ")].forEach(function (v) { if (v) out.push("<span>" + esc(v) + "</span>"); });
    [["LinkedIn", p.linkedin], ["GitHub", p.github], ["Web", p.website]].forEach(function (pair) {
      var u = safeUrl(pair[1]); if (u) out.push('<span>' + pair[0] + ': <a href="' + u + '">' + esc(pair[1]) + "</a></span>");
    });
    return out.length ? '<div class="cv-contact">' + out.join("") + "</div>" : "";
  }
  function head(cv, opts) {
    var p = cv.personal || {};
    var photo = (opts.showPhoto && p.photo && /^data:image\//.test(p.photo))
      ? '<img class="cv-photo" alt="" src="' + p.photo + '">' : "";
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
        return '<div class="cv-item"><h3>' + esc(e.role || "") + (e.company ? " — " + esc(e.company) : "") + "</h3>" +
          '<div class="cv-meta">' + esc([e.location, dated(e.start, e.end, l.present)].filter(Boolean).join(" · ")) + "</div>" +
          bullets(e.desc) + bullets(e.achievements) + "</div>";
      }).join(""));
    }
    if (on("education") && want("education") && (cv.education || []).length) {
      h += sec(l.education, cv.education.map(function (e) {
        return '<div class="cv-item"><h3>' + esc([e.degree, e.field].filter(Boolean).join(" — ")) + "</h3>" +
          '<div class="cv-meta">' + esc([e.school, e.year, e.gpa].filter(Boolean).join(" · ")) + "</div></div>";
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
