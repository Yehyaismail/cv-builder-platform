/* Seera CV — old-CV importer. Local extraction: TXT/JSON/DOCX/PDF embedded text.
   Images: on-device TextDetector when the browser offers it, otherwise the
   caller may ask consent for cloud OCR via /api/ai. Nothing leaves the device here. */
(function () {
  "use strict";

  var HEADINGS = [
    ["summary", /^(الملخص المهني|نبذة|الهدف المهني|professional summary|summary|profile|objective)[:：]?$/i],
    ["experience", /^(الخبرات العملية|الخبرة العملية|الخبرات|experience|work experience|employment history)[:：]?$/i],
    ["education", /^(المؤهلات التعليمية|التعليم|المؤهلات|education|academic background)[:：]?$/i],
    ["skills", /^(المهارات|مهارات|skills|technical skills|core competencies)[:：]?$/i],
    ["courses", /^(الدورات والشهادات|الدورات|الشهادات|courses|certifications|certificates)[:：]?$/i],
    ["languages", /^(اللغات|languages)[:：]?$/i]
  ];

  function cleanLines(text) {
    return String(text || "").replace(/\r/g, "").split(/\n+/)
      .map(function (l) { return l.replace(/\s+/g, " ").trim(); }).filter(Boolean);
  }

  function parseCVText(text) {
    var raw = String(text || "");
    var lines = cleanLines(raw);
    var data = { personal: {}, summary: "", experience: [], education: [], skills: [], courses: [], languages: [] };
    var email = raw.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
    if (email) data.personal.email = email[0];
    var phone = raw.match(/(\+?\d[\d\s()-]{7,}\d)/);
    if (phone) data.personal.phone = phone[0].replace(/\s+/g, " ").trim();
    (raw.match(/(https?:\/\/)?(www\.)?(linkedin\.com|github\.com)\/[^\s|,)]+/gi) || []).forEach(function (u) {
      if (/linkedin/i.test(u)) data.personal.linkedin = u.replace(/^https?:\/\//, "");
      else data.personal.github = u.replace(/^https?:\/\//, "");
    });

    // Split into sections by known headings; text before first heading is the header block.
    var sections = { head: [] }, current = "head";
    lines.forEach(function (line) {
      var hit = HEADINGS.filter(function (h) { return h[1].test(line); })[0];
      if (hit) { current = hit[0]; sections[current] = sections[current] || []; }
      else { (sections[current] = sections[current] || []).push(line); }
    });

    var head = (sections.head || []).filter(function (l) {
      return l !== data.personal.email && l !== data.personal.phone &&
        !/linkedin\.com|github\.com/i.test(l);
    });
    if (head[0] && head[0].length < 60 && !/@/.test(head[0])) data.personal.name = head[0];
    if (head[1] && head[1].length < 70 && !/\d{4}/.test(head[1])) data.personal.title = head[1];
    var place = head.slice(2).filter(function (l) { return l.length < 50 && !/@|\d{5,}/.test(l); })[0];
    if (place) {
      var parts = place.split(/[,،-]/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (parts[0]) data.personal.city = parts[0];
      if (parts[1]) data.personal.country = parts[1];
    }

    if (sections.summary) data.summary = sections.summary.join(" ").slice(0, 900);
    else if (head.length > 2) data.summary = head.slice(2).join(" ").slice(0, 600);

    (sections.experience || []).forEach(function (line) {
      var years = line.match(/(19|20)\d{2}\s*[-–—]\s*((19|20)\d{2}|الآن|present|current)?/i);
      var bullet = /^[-•*·]/.test(line);
      var textLine = line.replace(/^[-•*·]\s*/, "");
      if (years || (!bullet && textLine.length < 90 && /[-–—|@]|في|at/i.test(textLine))) {
        var roleCompany = textLine.replace(years ? years[0] : "", "").replace(/[()]/g, "").trim();
        var seg = roleCompany.split(/\s*[-–—|@]\s*|\s+في\s+|\s+at\s+/i).map(function (x) { return x.trim(); }).filter(Boolean);
        data.experience.push({
          role: seg[0] || textLine, company: seg[1] || "", location: seg[2] || "",
          start: years ? years[0].match(/(19|20)\d{2}/)[0] : "",
          end: years && /(الآن|present|current)/i.test(years[0]) ? "" :
            (years && years[0].match(/(19|20)\d{2}/g) && years[0].match(/(19|20)\d{2}/g)[1]) || "",
          desc: "", achievements: ""
        });
      } else if (data.experience.length) {
        var last = data.experience[data.experience.length - 1];
        last.desc = (last.desc ? last.desc + "\n" : "") + textLine;
      } else {
        data.experience.push({ role: textLine, company: "", location: "", start: "", end: "", desc: "", achievements: "" });
      }
    });

    (sections.education || []).forEach(function (line) {
      var year = line.match(/(19|20)\d{2}/);
      var seg = line.replace(year ? year[0] : "", "").replace(/[()]/g, "")
        .split(/\s*[-–—|,،]\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
      data.education.push({
        degree: seg[0] || line, field: seg[1] || "", school: seg[2] || seg[1] || "",
        year: year ? year[0] : "", gpa: ""
      });
    });

    function splitList(arr) {
      var out = [];
      (arr || []).forEach(function (line) {
        line.replace(/^[-•*·]\s*/, "").split(/[,،|;•·]/).forEach(function (x) {
          x = x.trim(); if (x && x.length < 60) out.push(x);
        });
      });
      return out;
    }
    data.skills = splitList(sections.skills).slice(0, 40)
      .map(function (name) { return { name: name, level: 70 }; });
    data.languages = splitList(sections.languages).slice(0, 12).map(function (x) {
      var p = x.split(/\s*[-–—:]\s*/);
      return { name: p[0].trim(), level: (p[1] || "").trim() };
    });
    data.courses = (sections.courses || []).slice(0, 20).map(function (line) {
      var year = line.match(/(19|20)\d{2}/);
      var seg = line.replace(year ? year[0] : "", "").split(/\s*[-–—|,،]\s*/)
        .map(function (x) { return x.trim(); }).filter(Boolean);
      return { name: seg[0] || line, provider: seg[1] || "", date: year ? year[0] : "", duration: "", link: "" };
    });

    var checks = [
      ["name", !!data.personal.name], ["title", !!data.personal.title],
      ["email", !!data.personal.email], ["phone", !!data.personal.phone],
      ["summary", !!data.summary], ["experience", data.experience.length > 0],
      ["education", data.education.length > 0], ["skills", data.skills.length > 0],
      ["languages", data.languages.length > 0], ["courses", data.courses.length > 0]
    ];
    return {
      data: data, rawText: raw,
      found: checks.filter(function (c) { return c[1]; }).map(function (c) { return c[0]; }),
      missing: checks.filter(function (c) { return !c[1]; }).map(function (c) { return c[0]; })
    };
  }

  function inflate(bytes, format) {
    if (typeof DecompressionStream === "undefined") return Promise.reject(new Error("no-inflate"));
    var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format));
    return new Response(stream).arrayBuffer();
  }

  /* Minimal ZIP reader: find one entry (DOCX word/document.xml) and inflate it. */
  function unzipEntry(buf, wanted) {
    var view = new DataView(buf), bytes = new Uint8Array(buf);
    var eocd = -1;
    for (var i = bytes.length - 22; i >= 0 && i > bytes.length - 66000; i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return Promise.reject(new Error("bad-zip"));
    var count = view.getUint16(eocd + 10, true);
    var offset = view.getUint32(eocd + 16, true);
    for (var n = 0; n < count; n++) {
      if (view.getUint32(offset, true) !== 0x02014b50) break;
      var method = view.getUint16(offset + 10, true);
      var compSize = view.getUint32(offset + 20, true);
      var nameLen = view.getUint16(offset + 28, true);
      var extraLen = view.getUint16(offset + 30, true);
      var commentLen = view.getUint16(offset + 32, true);
      var localOff = view.getUint32(offset + 42, true);
      var name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLen));
      if (name === wanted) {
        var lNameLen = view.getUint16(localOff + 26, true);
        var lExtraLen = view.getUint16(localOff + 28, true);
        var start = localOff + 30 + lNameLen + lExtraLen;
        var comp = bytes.subarray(start, start + compSize);
        if (method === 0) return Promise.resolve(comp.buffer.slice(comp.byteOffset, comp.byteOffset + comp.byteLength));
        if (method === 8) return inflate(comp, "deflate-raw");
        return Promise.reject(new Error("zip-method"));
      }
      offset += 46 + nameLen + extraLen + commentLen;
    }
    return Promise.reject(new Error("zip-entry-missing"));
  }

  function extractDocx(buf) {
    return unzipEntry(buf, "word/document.xml").then(function (xmlBuf) {
      var xml = new TextDecoder("utf-8").decode(xmlBuf);
      var text = xml
        .replace(/<w:tab[^>]*\/>/g, " ")
        .replace(/<\/w:p>/g, "\n")
        .replace(/<w:br[^>]*\/>/g, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"').replace(/&apos;/g, "'");
      return text;
    });
  }

  function decodePdfString(s) {
    return s.replace(/\\([nrtbf()\\])/g, function (_, c) {
      return { n: "\n", r: "", t: " ", b: "", f: "", "(": "(", ")": ")", "\\": "\\" }[c];
    }).replace(/\\([0-7]{1,3})/g, function (_, o) { return String.fromCharCode(parseInt(o, 8)); });
  }
  function decodePdfHex(hex) {
    hex = hex.replace(/\s/g, "");
    if (hex.length % 2) hex += "0";
    var bytes = [];
    for (var i = 0; i < hex.length; i += 2) bytes.push(parseInt(hex.substr(i, 2), 16));
    if (bytes[0] === 0xfe && bytes[1] === 0xff) {
      var out = "";
      for (var j = 2; j + 1 < bytes.length; j += 2) out += String.fromCharCode((bytes[j] << 8) | bytes[j + 1]);
      return out;
    }
    return bytes.map(function (b) { return String.fromCharCode(b); }).join("");
  }
  function pdfStreamText(content) {
    var out = [];
    var re = /\((?:\\.|[^()\\])*\)\s*Tj|<([0-9A-Fa-f\s]+)>\s*Tj|\[((?:\((?:\\.|[^()\\])*\)|<[0-9A-Fa-f\s]+>|-?\d+(?:\.\d+)?|\s)+)\]\s*TJ|\bT\*|\bET\b/g;
    var m;
    while ((m = re.exec(content))) {
      if (m[0] === "T*" || m[0] === "ET") { out.push("\n"); continue; }
      if (m[1]) { out.push(decodePdfHex(m[1])); continue; }
      if (m[2]) {
        var parts = m[2].match(/\((?:\\.|[^()\\])*\)|<[0-9A-Fa-f\s]+>/g) || [];
        out.push(parts.map(function (p) {
          return p[0] === "(" ? decodePdfString(p.slice(1, -1)) : decodePdfHex(p.slice(1, -1));
        }).join(""));
        continue;
      }
      var lit = m[0].match(/^\(((?:\\.|[^()\\])*)\)/);
      if (lit) out.push(decodePdfString(lit[1]));
    }
    return out.join(" ").replace(/[ \t]+/g, " ").replace(/\n\s+/g, "\n");
  }
  /* Embedded-text PDF extraction only. Scanned/image PDFs yield little or no
     text here; the UI must say so honestly and offer cloud OCR with consent. */
  function extractPdf(buf) {
    var bytes = new Uint8Array(buf);
    var latin = "";
    for (var i = 0; i < bytes.length; i += 32768) {
      latin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    }
    var jobs = [], re = /stream\r?\n/g, m;
    while ((m = re.exec(latin))) {
      var start = m.index + m[0].length;
      var end = latin.indexOf("endstream", start);
      if (end < 0) break;
      var dict = latin.slice(Math.max(0, m.index - 400), m.index);
      var raw = bytes.subarray(start, end);
      while (raw.length && (raw[raw.length - 1] === 10 || raw[raw.length - 1] === 13)) raw = raw.subarray(0, raw.length - 1);
      if (/FlateDecode/.test(dict)) {
        jobs.push(inflate(raw, "deflate").then(function (b) {
          return new TextDecoder("latin1").decode(b);
        }).catch(function () { return ""; }));
      } else if (/\/Type\s*\/Page|BT/.test(dict) || raw.length < 200000) {
        jobs.push(Promise.resolve(new TextDecoder("latin1").decode(raw)));
      }
      re.lastIndex = end + 9;
    }
    return Promise.all(jobs).then(function (streams) {
      return streams.map(pdfStreamText).filter(function (x) { return x.trim().length > 2; }).join("\n");
    });
  }

  function extractImageLocal(file) {
    if (typeof window === "undefined" || !("TextDetector" in window) ||
        typeof createImageBitmap === "undefined") {
      return Promise.reject(new Error("no-local-ocr"));
    }
    return createImageBitmap(file).then(function (bitmap) {
      return new window.TextDetector().detect(bitmap);
    }).then(function (blocks) {
      return blocks.map(function (b) { return b.rawValue || ""; }).filter(Boolean).join("\n");
    });
  }

  var api = { parseCVText: parseCVText, extractDocx: extractDocx, extractPdf: extractPdf, extractImageLocal: extractImageLocal };
  if (typeof window !== "undefined") window.CVImporter = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
