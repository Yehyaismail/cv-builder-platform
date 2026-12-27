/*
 * docx.js — توليد ملف DOCX حقيقي قابل للتحرير محلياً في المتصفح
 * بدون أي مكتبة خارجية: بناء OOXML يدوياً وتغليفه في ZIP
 * بطريقة التخزين (store / no compression) مع حساب CRC32.
 *
 * الاستخدام:
 *   var blob = window.CVDocx.generate(cv, 'ar'); // أو 'en'
 *   // blob من نوع:
 *   // application/vnd.openxmlformats-officedocument.wordprocessingml.document
 */
(function () {
  'use strict';

  var MIME =
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  /* ------------------------------------------------------------------ */
  /* أدوات نصية                                                          */
  /* ------------------------------------------------------------------ */

  // تحويل أي قيمة إلى نص آمن (null/undefined => '')
  function str(v) {
    if (v === null || v === undefined) return '';
    return String(v).trim();
  }

  function nonEmpty(v) {
    return str(v) !== '';
  }

  function asArray(v) {
    if (Array.isArray(v)) return v;
    if (v === null || v === undefined || v === '') return [];
    return [v];
  }

  // تعقيم XML: إزالة المحارف غير الصالحة في XML 1.0 ثم تهريب المحارف الخاصة
  function esc(v) {
    var s = v === null || v === undefined ? '' : String(v);
    s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '');
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function joinParts(parts, sep) {
    return parts.filter(nonEmpty).map(str).join(sep);
  }

  /* ------------------------------------------------------------------ */
  /* ترميز UTF-8                                                         */
  /* ------------------------------------------------------------------ */

  function utf8Bytes(s) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(s);
    }
    // بديل للمتصفحات القديمة
    var bin = unescape(encodeURIComponent(s));
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i) & 0xff;
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* CRC32 (جدول قياسي، متعدد الحدود 0xEDB88320)                        */
  /* ------------------------------------------------------------------ */

  var CRC_TABLE = (function () {
    var table = new Int32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      table[n] = c;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = -1; // 0xFFFFFFFF
    for (var i = 0; i < bytes.length; i++) {
      crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ bytes[i]) & 0xff];
    }
    return (crc ^ -1) >>> 0;
  }

  /* ------------------------------------------------------------------ */
  /* بناء ZIP بطريقة store (بدون ضغط)                                   */
  /* files: [{ name: 'word/document.xml', data: Uint8Array }]            */
  /* ------------------------------------------------------------------ */

  function buildZip(files) {
    var chunks = [];
    var central = [];
    var offset = 0;

    var now = new Date();
    var year = Math.min(2107, Math.max(1980, now.getFullYear()));
    var dosTime =
      ((now.getHours() & 0x1f) << 11) |
      ((now.getMinutes() & 0x3f) << 5) |
      ((Math.floor(now.getSeconds() / 2)) & 0x1f);
    var dosDate =
      (((year - 1980) & 0x7f) << 9) |
      (((now.getMonth() + 1) & 0x0f) << 5) |
      (now.getDate() & 0x1f);

    function u16(v) {
      return [v & 0xff, (v >>> 8) & 0xff];
    }
    function u32(v) {
      return [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff];
    }
    function headerBytes(arr) {
      return new Uint8Array(arr);
    }

    files.forEach(function (file) {
      var nameBytes = utf8Bytes(file.name);
      var data = file.data;
      var crc = crc32(data);
      var size = data.length;

      // Local file header
      var local = headerBytes(
        [].concat(
          u32(0x04034b50), // signature PK\x03\x04
          u16(20), // version needed
          u16(0x0800), // flags: UTF-8 names
          u16(0), // method: store
          u16(dosTime),
          u16(dosDate),
          u32(crc),
          u32(size), // compressed size = stored size
          u32(size), // uncompressed size
          u16(nameBytes.length),
          u16(0) // extra field length
        )
      );
      chunks.push(local, nameBytes, data);

      // Central directory header (يُجمع ليُكتب في النهاية)
      var centralHeader = headerBytes(
        [].concat(
          u32(0x02014b50), // signature PK\x01\x02
          u16(20), // version made by
          u16(20), // version needed
          u16(0x0800), // flags: UTF-8
          u16(0), // method: store
          u16(dosTime),
          u16(dosDate),
          u32(crc),
          u32(size),
          u32(size),
          u16(nameBytes.length),
          u16(0), // extra
          u16(0), // comment
          u16(0), // disk number start
          u16(0), // internal attributes
          u32(0), // external attributes
          u32(offset) // offset of local header
        )
      );
      central.push(centralHeader, nameBytes);

      offset += local.length + nameBytes.length + data.length;
    });

    var centralSize = central.reduce(function (sum, c) {
      return sum + c.length;
    }, 0);

    // End of central directory record
    var eocd = headerBytes(
      [].concat(
        u32(0x06054b50), // signature PK\x05\x06
        u16(0), // disk number
        u16(0), // disk with central directory
        u16(files.length),
        u16(files.length),
        u32(centralSize),
        u32(offset), // offset of central directory
        u16(0) // comment length
      )
    );

    return chunks.concat(central, [eocd]);
  }

  /* ------------------------------------------------------------------ */
  /* عناوين الأقسام                                                      */
  /* ------------------------------------------------------------------ */

  var TITLES = {
    ar: {
      summary: 'الملخص المهني',
      experience: 'الخبرة العملية',
      education: 'التعليم',
      skills: 'المهارات',
      courses: 'الدورات والشهادات',
      languages: 'اللغات',
      projects: 'المشاريع',
      volunteer: 'العمل التطوعي',
      awards: 'الجوائز',
      achievements: 'الإنجازات',
      publications: 'المنشورات',
      memberships: 'العضويات',
      licenses: 'التراخيص',
      interests: 'الاهتمامات',
      references: 'المراجع',
      gpa: 'المعدل',
      present: 'حتى الآن'
    },
    en: {
      summary: 'Professional Summary',
      experience: 'Work Experience',
      education: 'Education',
      skills: 'Skills',
      courses: 'Courses & Certifications',
      languages: 'Languages',
      projects: 'Projects',
      volunteer: 'Volunteering',
      awards: 'Awards',
      achievements: 'Achievements',
      publications: 'Publications',
      memberships: 'Memberships',
      licenses: 'Licenses',
      interests: 'Interests',
      references: 'References',
      gpa: 'GPA',
      present: 'Present'
    }
  };

  var EXTRA_KEYS = [
    'projects',
    'volunteer',
    'awards',
    'achievements',
    'publications',
    'memberships',
    'licenses',
    'interests',
    'references'
  ];

  /* ------------------------------------------------------------------ */
  /* بناء document.xml                                                   */
  /* ------------------------------------------------------------------ */

  function buildDocumentXml(cv, lang) {
    var rtl = lang === 'ar';
    var t = TITLES[rtl ? 'ar' : 'en'];
    var font = 'Calibri';
    var accent = '0F766E';
    var dark = '1F2937';
    var grey = '6B7280';

    // خصائص تشغيل نص (run)
    function runProps(opts) {
      opts = opts || {};
      var size = opts.size || 22; // نصف نقطة: 22 = 11pt
      var p = '<w:rPr>';
      p +=
        '<w:rFonts w:ascii="' + font + '" w:hAnsi="' + font +
        '" w:cs="' + font + '" w:eastAsia="' + font + '"/>';
      if (opts.bold) p += '<w:b/><w:bCs/>';
      if (opts.italic) p += '<w:i/><w:iCs/>';
      p += '<w:color w:val="' + (opts.color || dark) + '"/>';
      p += '<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/>';
      if (opts.underline) p += '<w:u w:val="single"/>';
      if (rtl) p += '<w:rtl/><w:cs/>';
      p += '<w:lang w:val="' + (rtl ? 'ar-SA' : 'en-US') +
        '" w:bidi="' + (rtl ? 'ar-SA' : 'en-US') + '"/>';
      p += '</w:rPr>';
      return p;
    }

    function run(text, opts) {
      return (
        '<w:r>' + runProps(opts) +
        '<w:t xml:space="preserve">' + esc(text) + '</w:t></w:r>'
      );
    }

    // فقرة واحدة؛ runs: مصفوفة {text, bold, italic, size, color, underline}
    function para(runs, opts) {
      opts = opts || {};
      var align = opts.align || (rtl ? 'right' : 'left');
      var p = '<w:p><w:pPr>';
      if (opts.keepNext) p += '<w:keepNext/>';
      if (opts.borderBottom) {
        p +=
          '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="' +
          accent + '"/></w:pBdr>';
      }
      if (rtl) p += '<w:bidi/>';
      p +=
        '<w:spacing w:before="' + (opts.before || 0) +
        '" w:after="' + (opts.after == null ? 80 : opts.after) +
        '" w:line="276" w:lineRule="auto"/>';
      if (opts.indent) {
        p += rtl
          ? '<w:ind w:right="' + opts.indent + '"/>'
          : '<w:ind w:left="' + opts.indent + '"/>';
      }
      p += '<w:jc w:val="' + align + '"/>';
      p += '</w:pPr>';
      asArray(runs).forEach(function (r) {
        if (typeof r === 'string') r = { text: r };
        if (r && nonEmpty(r.text)) p += run(r.text, r);
      });
      p += '</w:p>';
      return p;
    }

    // نص متعدد الأسطر => فقرات منفصلة
    function textParas(text, opts) {
      return str(text)
        .split(/\r?\n/)
        .filter(nonEmpty)
        .map(function (line) {
          return para([{ text: line }], opts);
        })
        .join('');
    }

    function bullet(text, opts) {
      opts = opts || {};
      opts.indent = opts.indent || 360;
      if (opts.after == null) opts.after = 40;
      return para([{ text: '•  ' + str(text) }], opts);
    }

    function heading(title) {
      return para(
        [{ text: title, bold: true, size: 26, color: accent }],
        { before: 280, after: 120, keepNext: true, borderBottom: true }
      );
    }

    var body = [];
    var personal = (cv && cv.personal) || {};

    /* الترويسة: الاسم، المسمى، بيانات التواصل */
    if (nonEmpty(personal.name)) {
      body.push(
        para([{ text: str(personal.name), bold: true, size: 52, color: dark }],
          { align: 'center', after: 40 })
      );
    }
    if (nonEmpty(personal.title)) {
      body.push(
        para([{ text: str(personal.title), size: 28, color: accent }],
          { align: 'center', after: 80 })
      );
    }
    var contact = joinParts(
      [
        personal.phone,
        personal.email,
        joinParts([personal.city, personal.country], rtl ? '، ' : ', '),
        personal.linkedin,
        personal.github,
        personal.website
      ],
      '  |  '
    );
    if (contact) {
      body.push(
        para([{ text: contact, size: 19, color: grey }],
          { align: 'center', after: 160, borderBottom: true })
      );
    }

    /* الملخص */
    if (nonEmpty(cv && cv.summary)) {
      body.push(heading(t.summary));
      body.push(textParas(cv.summary, { after: 80 }));
    }

    /* الخبرة العملية */
    var experience = asArray(cv && cv.experience).filter(function (e) {
      return e && (nonEmpty(e.role) || nonEmpty(e.company) || nonEmpty(e.desc));
    });
    if (experience.length) {
      body.push(heading(t.experience));
      experience.forEach(function (e) {
        var head = joinParts([e.role, e.company], ' — ');
        if (head) {
          body.push(
            para([{ text: head, bold: true, size: 24 }],
              { before: 140, after: 20, keepNext: true })
          );
        }
        var dates = '';
        if (nonEmpty(e.start) || nonEmpty(e.end)) {
          dates = joinParts(
            [e.start, nonEmpty(e.end) ? e.end : nonEmpty(e.start) ? t.present : ''],
            ' – '
          );
        }
        var meta = joinParts([e.location, dates], '  |  ');
        if (meta) {
          body.push(
            para([{ text: meta, italic: true, size: 20, color: grey }],
              { after: 60, keepNext: true })
          );
        }
        if (nonEmpty(e.desc)) body.push(textParas(e.desc, { after: 60 }));
        asArray(e.achievements)
          .filter(nonEmpty)
          .forEach(function (a) {
            body.push(bullet(a));
          });
      });
    }

    /* التعليم */
    var education = asArray(cv && cv.education).filter(function (e) {
      return e && (nonEmpty(e.school) || nonEmpty(e.degree) || nonEmpty(e.field));
    });
    if (education.length) {
      body.push(heading(t.education));
      education.forEach(function (e) {
        var head = joinParts([e.degree, e.field], rtl ? ' — ' : ' in ');
        if (!head) head = str(e.school);
        if (head) {
          body.push(
            para([{ text: head, bold: true, size: 24 }],
              { before: 140, after: 20, keepNext: true })
          );
        }
        var metaParts = [];
        if (nonEmpty(e.school) && str(e.school) !== head) metaParts.push(e.school);
        if (nonEmpty(e.year)) metaParts.push(e.year);
        if (nonEmpty(e.gpa)) metaParts.push(t.gpa + ': ' + str(e.gpa));
        var meta = joinParts(metaParts, '  |  ');
        if (meta) {
          body.push(
            para([{ text: meta, size: 20, color: grey }], { after: 60 })
          );
        }
      });
    }

    /* المهارات */
    var skills = asArray(cv && cv.skills).filter(function (s) {
      return s && nonEmpty(typeof s === 'string' ? s : s.name);
    });
    if (skills.length) {
      body.push(heading(t.skills));
      skills.forEach(function (s) {
        var label =
          typeof s === 'string'
            ? str(s)
            : joinParts([s.name, nonEmpty(s.level) ? '(' + str(s.level) + ')' : ''], ' ');
        body.push(bullet(label));
      });
    }

    /* الدورات */
    var courses = asArray(cv && cv.courses).filter(function (c) {
      return c && nonEmpty(typeof c === 'string' ? c : c.name);
    });
    if (courses.length) {
      body.push(heading(t.courses));
      courses.forEach(function (c) {
        if (typeof c === 'string') {
          body.push(bullet(c));
          return;
        }
        var label = joinParts(
          [c.name, c.provider, c.date],
          rtl ? ' — ' : ' — '
        );
        body.push(bullet(label));
      });
    }

    /* اللغات */
    var languages = asArray(cv && cv.languages).filter(function (l) {
      return l && nonEmpty(typeof l === 'string' ? l : l.name);
    });
    if (languages.length) {
      body.push(heading(t.languages));
      languages.forEach(function (l) {
        var label =
          typeof l === 'string'
            ? str(l)
            : joinParts([l.name, nonEmpty(l.level) ? '(' + str(l.level) + ')' : ''], ' ');
        body.push(bullet(label));
      });
    }

    /* الأقسام الإضافية: extras.* عناصرها {title, desc} أو نصوص */
    var extras = (cv && cv.extras) || {};
    EXTRA_KEYS.forEach(function (key) {
      var items = asArray(extras[key]).filter(function (item) {
        if (typeof item === 'string') return nonEmpty(item);
        return item && (nonEmpty(item.title) || nonEmpty(item.name) || nonEmpty(item.desc));
      });
      if (!items.length) return;
      body.push(heading(t[key]));
      items.forEach(function (item) {
        if (typeof item === 'string') {
          body.push(bullet(item));
          return;
        }
        var title = str(item.title || item.name);
        if (title && nonEmpty(item.desc)) {
          body.push(
            para(
              [
                { text: title, bold: true, size: 23 },
                { text: ' — ' + str(item.desc) }
              ],
              { before: 100, after: 60 }
            )
          );
        } else if (title) {
          body.push(bullet(title));
        } else if (nonEmpty(item.desc)) {
          body.push(textParas(item.desc, { after: 60 }));
        }
      });
    });

    /* خصائص القسم: A4 + هوامش + اتجاه */
    var sectPr =
      '<w:sectPr>' +
      '<w:pgSz w:w="11906" w:h="16838"/>' + // A4
      '<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" ' +
      'w:header="708" w:footer="708" w:gutter="0"/>' +
      (rtl ? '<w:bidi/>' : '') +
      '<w:docGrid w:linePitch="360"/>' +
      '</w:sectPr>';

    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document ' +
      'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<w:body>' +
      body.join('') +
      sectPr +
      '</w:body></w:document>'
    );
  }

  /* ------------------------------------------------------------------ */
  /* بقية أجزاء حزمة OOXML                                               */
  /* ------------------------------------------------------------------ */

  function buildStylesXml(lang) {
    var rtl = lang === 'ar';
    var font = 'Calibri';
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr>' +
      '<w:rFonts w:ascii="' + font + '" w:hAnsi="' + font +
      '" w:cs="' + font + '" w:eastAsia="' + font + '"/>' +
      '<w:sz w:val="22"/><w:szCs w:val="22"/>' +
      (rtl ? '<w:rtl/><w:cs/>' : '') +
      '<w:lang w:val="' + (rtl ? 'ar-SA' : 'en-US') +
      '" w:bidi="' + (rtl ? 'ar-SA' : 'en-US') + '"/>' +
      '</w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr>' +
      (rtl ? '<w:bidi/><w:jc w:val="right"/>' : '<w:jc w:val="left"/>') +
      '<w:spacing w:after="80" w:line="276" w:lineRule="auto"/>' +
      '</w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal">' +
      '<w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '</w:styles>'
    );
  }

  var CONTENT_TYPES =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
    '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
    '</Types>';

  var ROOT_RELS =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
    '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
    '</Relationships>';

  var DOCUMENT_RELS =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '</Relationships>';

  function buildCoreXml(cv) {
    var name = str(cv && cv.personal && cv.personal.name);
    var title = str(cv && cv.personal && cv.personal.title);
    var now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties ' +
      'xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
      'xmlns:dc="http://purl.org/dc/elements/1.1/" ' +
      'xmlns:dcterms="http://purl.org/dc/terms/" ' +
      'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      '<dc:title>' + esc(name ? name + (title ? ' — ' + title : '') : 'CV') + '</dc:title>' +
      '<dc:creator>' + esc(name) + '</dc:creator>' +
      '<cp:lastModifiedBy>' + esc(name) + '</cp:lastModifiedBy>' +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + now + '</dcterms:created>' +
      '<dcterms:modified xsi:type="dcterms:W3CDTF">' + now + '</dcterms:modified>' +
      '</cp:coreProperties>'
    );
  }

  var APP_XML =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">' +
    '<Application>CV Builder</Application>' +
    '</Properties>';

  /* ------------------------------------------------------------------ */
  /* الواجهة العامة                                                      */
  /* ------------------------------------------------------------------ */

  function generate(cv, lang) {
    cv = cv || {};
    lang = lang === 'ar' ? 'ar' : 'en';

    var files = [
      { name: '[Content_Types].xml', data: utf8Bytes(CONTENT_TYPES) },
      { name: '_rels/.rels', data: utf8Bytes(ROOT_RELS) },
      { name: 'word/document.xml', data: utf8Bytes(buildDocumentXml(cv, lang)) },
      { name: 'word/styles.xml', data: utf8Bytes(buildStylesXml(lang)) },
      { name: 'word/_rels/document.xml.rels', data: utf8Bytes(DOCUMENT_RELS) },
      { name: 'docProps/core.xml', data: utf8Bytes(buildCoreXml(cv)) },
      { name: 'docProps/app.xml', data: utf8Bytes(APP_XML) }
    ];

    return new Blob(buildZip(files), { type: MIME });
  }

  if (typeof window !== 'undefined') {
    window.CVDocx = { generate: generate };
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { generate: generate };
  }
})();
