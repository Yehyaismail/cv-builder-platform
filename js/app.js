/* CV Builder — main application. All user data stays in this browser (localStorage)
   unless the user explicitly consents to an AI request via /api/ai. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = window.CVTemplates.esc;

  var I = {
    ar: {
      dir: "rtl", brand: "CV Builder", nav: ["القوالب", "الخطوات", "المميزات", "الأسئلة الشائعة", "تواصل"],
      create: "أنشئ سيرتي", heroT: "أنشئ سيرتك الذاتية الاحترافية بسهولة",
      heroS: "اختر من تصاميم عصرية متنوعة وخصّصها كما تريد، واحصل على سيرة ذاتية احترافية جاهزة للطباعة والتنزيل — مجاناً وبدون حساب.",
      heroCreate: "ابدأ الآن مجاناً", heroTpl: "مشاهدة العرض",
      points: ["٢٤ قالباً احترافياً", "عربي وإنجليزي RTL/LTR", "بياناتك تبقى على جهازك"],
      ctaT: "السيرة الذاتية المثالية بانقرات قليلة فقط!", ctaStart: "ابدأ الآن",
      bottomNav: ["الرئيسية", "القوالب", "الأسئلة الشائعة", "تواصل معنا", "حسابي"],
      menu: "القائمة", tplPrev: "القوالب السابقة", tplNext: "القوالب التالية",
      tplT: "مكتبة القوالب", tplS: "معاينة حية ببيانات مثال موسومة كمثال — اختر قالباً وستنتقل بياناتك إليه دون فقدان أي معلومة.",
      all: "الكل", example: "مثال", useTpl: "استخدم هذا القالب", preview: "معاينة كاملة",
      cats: { formal: "رسمي", admin: "إداري", executive: "تنفيذي وقيادي", academic: "أكاديمي", medical: "طبي وصحي", engineering: "هندسي", tech: "تقني وبرمجي", creative: "إبداعي", graduate: "حديثو التخرج", nophoto: "بدون صورة", ats: "متوافق ATS", bilingual: "عربي/إنجليزي" },
      stepsT: "كيف تعمل المنصة؟",
      steps: [["أدخل معلوماتك بسهولة", "محرر متعدد الخطوات بحفظ تلقائي على جهازك: شخصي، خبرات، تعليم، مهارات وأقسام إضافية.", "user"],
              ["اختر القالب المناسب وقم بتخصيصه", "بدّل بين ٢٤ قالباً وغيّر الألوان والخطوط مع معاينة مباشرة بحجم A4.", "layout"],
              ["عاين سيرتك الذاتية قبل التحميل", "معاينة حية أثناء الكتابة، مع درجة اكتمال وفحص توافق ATS ومساعد صياغة لا يخترع خبرات.", "eye"],
              ["حملها أو اطبعها بجودة عالية", "PDF بطباعة A4 مضبوطة، DOCX قابل للتحرير، ونسخة نصية لأنظمة ATS.", "download"]],
      featT: "مميزات المنصة",
      feats: [["download", "تحميل وطباعة بجودة عالية", "PDF بطباعة A4 مضبوطة، DOCX قابل للتحرير، ونسخة نصية لأنظمة ATS."],
              ["sparkles", "مساعد ذكي لتحسين المحتوى", "يقترح ملخصاً مهنياً ومهارات ويحسّن الصياغة من بياناتك فقط، دون اختراع خبرات."],
              ["shield", "أمان وخصوصية", "بياناتك على جهازك؛ لا إرسال لخدمة خارجية دون موافقتك الصريحة."],
              ["layout", "تصاميم متنوعة لجميع المجالات", "٢٤ قالباً: رسمي، إداري، طبي، هندسي، تقني، إبداعي وأكاديمي — كلها تعرض بياناتك فعلياً."],
              ["globe", "دعم متعدد اللغات (العربية والإنجليزية)", "واجهة وقوالب بالعربية RTL والإنجليزية LTR، مع تبديل فوري بينهما."],
              ["save", "حفظ تلقائي على جهازك", "كل تعديل يُحفظ فوراً في متصفحك، ويمكنك تصدير نسخة JSON احتياطية في أي وقت."]],
      faqT: "الأسئلة الشائعة",
      faq: [["هل المنصة مجانية؟", "نعم، الإنشاء والمعاينة والتصدير مجانية، ولا تحتاج حساباً."],
            ["أين تُحفظ بياناتي؟", "في متصفحك على جهازك فقط. يمكنك تصديرها JSON أو حذفها نهائياً بزر الحذف في التذييل."],
            ["هل القوالب مناسبة لأنظمة ATS؟", "قوالب فئة ATS مصممة بعناوين واضحة ونص قابل للقراءة الآلية، مع نسخة نصية وفحص كلمات مفتاحية."],
            ["هل يخترع المساعد خبرات؟", "لا. يعمل من معلوماتك أنت فقط، ويعرض أي مقترح لقبولك أو رفضك قبل تطبيقه."],
            ["هل أستطيع إنشاء أكثر من سيرة؟", "نعم، أنشئ وانسخ واحذف عدة سير محلياً، وصدّر أيّاً منها JSON للنسخ الاحتياطي."]],
      contactT: "تواصل معنا", contactS: "اكتب رسالتك وانسخها لإرسالها عبر بريدك — لا نجمع رسائل على خادم.",
      cName: "الاسم", cEmail: "البريد الإلكتروني", cMsg: "رسالتك", cSend: "نسخ الرسالة",
      cNote: "تُنسخ الرسالة إلى الحافظة لتلصقها في بريدك وترسلها بنفسك.",
      footAbout: "منصة مجانية لإنشاء سير ذاتية احترافية بالعربية والإنجليزية، بخصوصية كاملة على جهازك.",
      privacy: "سياسة الخصوصية", terms: "شروط الاستخدام", wipe: "حذف كل بياناتي المحلية",
      rights: "© CV Builder — صُنعت لتكون عوناً للباحثين عن عمل.",
      myCvs: "سيري الذاتية:", newCv: "+ جديدة", dup: "نسخ", del: "حذف", saved: "✓ حُفظ تلقائياً",
      impJson: "استيراد JSON", expJson: "تصدير JSON", color: "اللون", fontSize: "حجم الخط", photo: "الصورة",
      pdf: "تنزيل PDF / طباعة", docx: "تنزيل DOCX", txt: "نسخة نصية ATS",
      prev: "السابق", next: "التالي", finish: "إنهاء وفحص",
      stepNames: ["الشخصي", "الملخص", "الخبرات", "التعليم", "المهارات", "الدورات", "اللغات", "إضافية", "الأدوات"],
      add: "+ إضافة", remove: "حذف", up: "↑", down: "↓", show: "إظهار القسم",
      f: { name: "الاسم الكامل", title: "المسمى الوظيفي المستهدف", phone: "رقم الهاتف", email: "البريد الإلكتروني",
        city: "المدينة", country: "الدولة", address: "العنوان (اختياري)", linkedin: "LinkedIn", github: "GitHub",
        website: "الموقع الشخصي / Portfolio", photo: "الصورة الشخصية (اختيارية)",
        summary: "الملخص المهني", summaryHint: "اكتب نبذة قصيرة، أو استخدم مساعد الصياغة في خطوة الأدوات.",
        company: "الشركة", role: "المسمى الوظيفي", location: "مكان العمل", start: "تاريخ البداية", end: "تاريخ النهاية",
        desc: "المسؤوليات (سطر لكل نقطة)", achievements: "الإنجازات (سطر لكل نقطة)",
        school: "المؤسسة التعليمية", degree: "الدرجة العلمية", field: "التخصص", year: "سنة التخرج", gpa: "المعدل (اختياري)",
        skill: "المهارة", level: "مستوى الإتقان", course: "اسم الدورة", provider: "الجهة المانحة", date: "التاريخ",
        duration: "المدة", langName: "اللغة", langLevel: "المستوى (مثال: ممتاز / C1)",
        extraTitle: "العنوان", extraDesc: "الوصف (سطر لكل نقطة)" },
      extraNames: { projects: "المشاريع", volunteer: "الأعمال التطوعية", awards: "الجوائز والتكريمات", achievements: "الإنجازات", publications: "المنشورات والأبحاث", memberships: "العضويات المهنية", licenses: "التراخيص المهنية", interests: "الاهتمامات", references: "المراجع المهنية" },
      toolsT: "أدوات التحسين والفحص", completeness: "درجة الاكتمال", atsScore: "توافق ATS التقديري",
      missing: "معلومات ناقصة أو ضعيفة:", noneMissing: "لا نقص واضح — سيرة مكتملة الأساسيات.",
      jobDesc: "الصق الوصف الوظيفي للمقارنة", jobBtn: "قارن الكلمات المفتاحية", kwMissing: "كلمات في الوصف غير موجودة في سيرتك:",
      kwOk: "تغطية ممتازة لكلمات الوصف الوظيفي.",
      localAssist: "مساعد الصياغة المحلي (يعمل على جهازك، من بياناتك فقط)",
      genSummary: "اقترح ملخصاً مهنياً", suggestSkills: "اقترح مهارات لتخصصي", improveExp: "حسّن صياغة خبراتي",
      aiCloud: "ذكاء اصطناعي سحابي (اختياري)", aiCloudNote: "يتطلب تفعيل مالك المنصة لمفتاح خادم. عند الضغط سنطلب موافقتك قبل إرسال أي نص.",
      aiSummary: "ملخص بالذكاء الاصطناعي", aiImprove: "تحسين بالذكاء الاصطناعي", aiTranslate: "ترجمة الملخص",
      proposal: "مقترح — راجعه قبل التطبيق:", accept: "قبول وتطبيق", reject: "رفض",
      coverT: "خطاب التقديم Cover Letter", coverGen: "أنشئ خطاباً من بياناتي", coverDl: "تنزيل الخطاب",
      importT: "استيراد سيرة قديمة", importHint: "ارفع سيرتك القديمة صورة أو PDF أو DOCX أو TXT أو JSON، وسنقرأها ونحوّلها إلى شكل جديد. ملفات DOCX وTXT وJSON وPDF ذو النص المضمّن تُقرأ على جهازك محلياً ولا تغادره. الصورة وPDF الممسوح يُقرآن ضوئياً على جهازك نفسه مجاناً بالعربية والإنجليزية (قد يستغرق التحميل الأول لحظات)، ولا يُرسل شيء لأي خدمة خارجية إلا بموافقتك الصريحة كخيار إضافي. الاستخراج تقريبي وستعاين كل شيء قبل الاعتماد.",
      importBtn: "اقرأ وحوّل إلى سيرة جديدة", imported: "قُرئت سيرتك وكُتبت بياناتها في سيرة جديدة — اختر صيغتها فقط.",
      importOld: "📥 استيراد سيرة قديمة", importPick: "اختر ملف سيرتك القديمة",
      importReading: "جارٍ قراءة الملف على جهازك…", importReviewT: "مراجعة ما استُخرج من سيرتك القديمة",
      importFound: "استُخرج بنجاح:", importMissing: "لم يُعرف بعد (تعبّئه يدوياً):",
      importRaw: "النص المقروء من الملف", importAsNew: "اعتماد كسيرة جديدة بالشكل الجديد",
      importMerge: "دمج في سيرتي الحالية", importCancel: "إلغاء",
      importMergeConfirm: "سيُدمج المستخرج في سيرتك الحالية وقد يستبدل حقولاً ممتلئة. هل توافق؟",
      importPrivacy: "الملف لم يغادر جهازك في القراءة المحلية.",
      importNoText: "تعذّرت القراءة المحلية لهذا الملف. جرّب صورة أوضح، أو وافق على القراءة السحابية الاختيارية إن كانت مفعّلة.",
      importOcrLocal: "جارٍ القراءة الضوئية على جهازك…", importOcrLoad: "جارٍ تجهيز قارئ النصوص على جهازك (مرة واحدة)…",
      importOcrConsent: "تعذّرت القراءة على جهازك. هل توافق على إرسال الملف إلى خدمة ذكاء اصطناعي خارجية كمحاولة إضافية؟",
      importTooBig: "الملف أكبر من ١٠ ميغابايت.", importBad: "تعذّرت قراءة هذا الملف. جرّب صيغة أخرى أو الصق النص.",
      importReadyT: "سيرتك جاهزة — اختر صيغتها فقط", importReadySub: "كُتبت البيانات المستخرجة من ملفك فقط في سيرة جديدة، وسيرتك السابقة لم تُمسّ. انقر أي قالب لتراها به فوراً، ثم نزّلها.",
      importNeedManual: "يحتاج إكمالاً يدوياً في المحرر:", importAllFound: "استُخرجت الحقول الأساسية كلها.",
      importEdit: "تعديل البيانات في المحرر", importChosen: "الصيغة المختارة:",
      importWorking: "جارٍ قراءة سيرتك على جهازك", importWorkingSub: "أول مرة قد يستغرق تجهيز قارئ النصوص بعض الوقت حسب اتصالك، ثم تصير القراءة أسرع. لا تغلق الصفحة.",
      importStagePrepare: "تجهيز الصورة…", importStageLoad: "تحميل قارئ النصوص (مرة واحدة)…", importStageRead: "قراءة النص من الصورة…", importStagePage: "قراءة صفحات الملف…",
      importFailT: "تعذّرت قراءة الملف", importRetry: "إعادة المحاولة", importCloudTry: "تجربة القراءة السحابية (بموافقتي)", importPasteInstead: "لصق النص يدوياً بدلاً من ذلك",
      importErrHeic: "هذه الصورة بصيغة HEIC ولم يستطع متصفحك فتحها. التقط لقطة شاشة للسيرة وارفعها، أو حوّل الصورة إلى JPG ثم أعد المحاولة.",
      importErrDecode: "لم نستطع فتح هذه الصورة. جرّب صورة JPG أو PNG واضحة، أو التقط لقطة شاشة للسيرة وارفعها.",
      importErrLib: "تعذّر تحميل قارئ النصوص، غالباً بسبب الاتصال. تحقق من الإنترنت ثم أعد المحاولة.",
      importErrTimeout: "استغرقت القراءة وقتاً طويلاً وتوقفت. جرّب صورة أصغر أو أوضح واتصالاً أقوى، ثم أعد المحاولة.",
      importErrEmpty: "قُرئت الصورة لكن لم يظهر فيها نص واضح. قرّب الصورة من السيرة بإضاءة جيدة دون ميلان، ثم أعد المحاولة.",
      importErrGeneric: "حدث خطأ أثناء القراءة على جهازك. أعد المحاولة، وإن تكرر جرّب صيغة ملف أخرى أو الصق النص.",
      importRawOnly: "قُرئ النص لكن لم نتعرف على حقوله تلقائياً، فوضعناه في الملخص لتعدّله في المحرر. النص المقروء كاملاً أسفل المعاينة.",
      fieldNames: { name: "الاسم", title: "المسمى الوظيفي", email: "البريد", phone: "الهاتف", summary: "الملخص", experience: "الخبرات", education: "التعليم", skills: "المهارات", languages: "اللغات", courses: "الدورات" },
      consent: "سيُرسل النص المحدد إلى خدمة ذكاء اصطناعي خارجية لمعالجته. هل توافق؟",
      aiOff: "الذكاء الاصطناعي السحابي غير مفعّل على هذه النسخة بعد. المساعد المحلي يعمل كاملاً.",
      confirmDel: "حذف هذه السيرة نهائياً؟", confirmWipe: "حذف كل السير والبيانات المحلية نهائياً؟",
      done: "تم", badJson: "ملف JSON غير صالح.", sampleName: "سارة الأحمد", sampleTitle: "مديرة مشاريع"
    },
    en: {
      dir: "ltr", brand: "CV Builder", nav: ["Templates", "How it works", "Features", "FAQ", "Contact"],
      create: "Create my CV", heroT: "Create your professional CV with ease",
      heroS: "Choose from a variety of modern designs, customize them your way, and get a professional CV ready to print and download — free, no account needed.",
      heroCreate: "Start now — free", heroTpl: "View templates",
      points: ["24 professional templates", "Arabic & English RTL/LTR", "Your data stays on your device"],
      ctaT: "The perfect CV in just a few clicks!", ctaStart: "Start now",
      bottomNav: ["Home", "Templates", "FAQ", "Contact", "My account"],
      menu: "Menu", tplPrev: "Previous templates", tplNext: "Next templates",
      tplT: "Template library", tplS: "Live previews with clearly-labelled sample data — pick a template and your data moves with you, nothing lost.",
      all: "All", example: "Sample", useTpl: "Use this template", preview: "Full preview",
      cats: { formal: "Formal", admin: "Administrative", executive: "Executive", academic: "Academic", medical: "Medical", engineering: "Engineering", tech: "Tech", creative: "Creative", graduate: "Fresh graduates", nophoto: "No photo", ats: "ATS-friendly", bilingual: "Arabic/English" },
      stepsT: "How it works",
      steps: [["Enter your details with ease", "A multi-step editor with autosave on your device: personal, experience, education, skills and extras.", "user"],
              ["Choose the right template and customize it", "Switch among 24 templates, colors and fonts with a live A4 preview.", "layout"],
              ["Preview your CV before downloading", "Live preview as you type, with a completeness score, ATS check, and an assistant that never invents experience.", "eye"],
              ["Download or print it in high quality", "Print-ready A4 PDF, editable DOCX, and a plain-text ATS version.", "download"]],
      featT: "Features",
      feats: [["download", "High-quality download & print", "Print-ready A4 PDF, editable DOCX, and a plain-text ATS version."],
              ["sparkles", "Smart assistant to improve your content", "Suggests a professional summary and skills and polishes wording from your data only — never inventing experience."],
              ["shield", "Security & privacy", "Your data lives on your device; nothing is sent anywhere without your explicit consent."],
              ["layout", "Varied designs for every field", "24 templates: formal, administrative, medical, engineering, tech, creative and academic — all rendering your real data."],
              ["globe", "Multilingual support (Arabic & English)", "Interface and templates in Arabic RTL and English LTR, with instant switching."],
              ["save", "Autosave on your device", "Every edit is saved instantly in your browser, and you can export a JSON backup anytime."]],
      faqT: "FAQ",
      faq: [["Is it free?", "Yes — creation, preview and export are free, with no account required."],
            ["Where is my data stored?", "In your browser on your device only. Export it as JSON or wipe it permanently from the footer."],
            ["Are templates ATS-friendly?", "ATS-category templates use clear headings and machine-readable text, plus a text export and keyword check."],
            ["Does the assistant invent experience?", "No. It works only from your information and shows every suggestion for your approval first."],
            ["Can I make several CVs?", "Yes — create, duplicate and delete multiple local CVs, and export any as JSON backup."]],
      contactT: "Contact us", contactS: "Write your message and copy it to send from your own email — we store nothing on a server.",
      cName: "Name", cEmail: "Email", cMsg: "Your message", cSend: "Copy message",
      cNote: "The message is copied to your clipboard to paste into your email and send yourself.",
      footAbout: "A free platform for professional Arabic & English CVs, with full on-device privacy.",
      privacy: "Privacy policy", terms: "Terms of use", wipe: "Delete all my local data",
      rights: "© CV Builder — built to help job seekers.",
      myCvs: "My CVs:", newCv: "+ New", dup: "Duplicate", del: "Delete", saved: "✓ Autosaved",
      impJson: "Import JSON", expJson: "Export JSON", color: "Color", fontSize: "Font size", photo: "Photo",
      pdf: "Download PDF / Print", docx: "Download DOCX", txt: "ATS text version",
      prev: "Back", next: "Next", finish: "Finish & check",
      stepNames: ["Personal", "Summary", "Experience", "Education", "Skills", "Courses", "Languages", "Extras", "Tools"],
      add: "+ Add", remove: "Remove", up: "↑", down: "↓", show: "Show section",
      f: { name: "Full name", title: "Target job title", phone: "Phone", email: "Email",
        city: "City", country: "Country", address: "Address (optional)", linkedin: "LinkedIn", github: "GitHub",
        website: "Website / Portfolio", photo: "Photo (optional)",
        summary: "Professional summary", summaryHint: "Write a short summary, or use the writing assistant in the Tools step.",
        company: "Company", role: "Job title", location: "Location", start: "Start date", end: "End date",
        desc: "Responsibilities (one per line)", achievements: "Achievements (one per line)",
        school: "Institution", degree: "Degree", field: "Field", year: "Graduation year", gpa: "GPA (optional)",
        skill: "Skill", level: "Proficiency", course: "Course name", provider: "Provider", date: "Date",
        duration: "Duration", langName: "Language", langLevel: "Level (e.g. Fluent / C1)",
        extraTitle: "Title", extraDesc: "Description (one per line)" },
      extraNames: { projects: "Projects", volunteer: "Volunteering", awards: "Awards & Honors", achievements: "Achievements", publications: "Publications", memberships: "Memberships", licenses: "Licenses", interests: "Interests", references: "References" },
      toolsT: "Improve & check tools", completeness: "Completeness", atsScore: "Estimated ATS fit",
      missing: "Missing or weak:", noneMissing: "No clear gaps — the essentials are complete.",
      jobDesc: "Paste the job description to compare", jobBtn: "Compare keywords", kwMissing: "Words in the posting missing from your CV:",
      kwOk: "Excellent coverage of the posting's keywords.",
      localAssist: "Local writing assistant (on your device, from your data only)",
      genSummary: "Suggest a professional summary", suggestSkills: "Suggest skills for my field", improveExp: "Polish my experience wording",
      aiCloud: "Cloud AI (optional)", aiCloudNote: "Requires the platform owner to enable a server key. We will ask your consent before sending any text.",
      aiSummary: "AI summary", aiImprove: "AI improvement", aiTranslate: "Translate summary",
      proposal: "Suggestion — review before applying:", accept: "Accept & apply", reject: "Reject",
      coverT: "Cover letter", coverGen: "Generate from my data", coverDl: "Download letter",
      importT: "Import an old CV", importHint: "Upload your old CV as an image, PDF, DOCX, TXT or JSON and we will read it into a new design. DOCX, TXT, JSON and text-based PDFs are read locally on your device and never leave it. Images and scanned PDFs are OCR-read free on your own device in Arabic and English (first load may take a moment); nothing is sent anywhere unless you explicitly consent to the optional cloud path. Only extracted data is written into a new CV; anything not found stays empty for you to complete in the editor.",
      importBtn: "Read & convert to a new CV", imported: "Your CV was read into a new CV — just choose its format.",
      importOld: "📥 Import old CV", importPick: "Choose your old CV file",
      importReading: "Reading the file on your device…", importReviewT: "Review what was extracted from your old CV",
      importFound: "Extracted:", importMissing: "Not recognised yet (fill manually):",
      importRaw: "Text read from the file", importAsNew: "Apply as a new CV in the new design",
      importMerge: "Merge into my current CV", importCancel: "Cancel",
      importMergeConfirm: "Extracted data will merge into your current CV and may replace filled fields. Agree?",
      importPrivacy: "The file never left your device during local reading.",
      importNoText: "Local reading failed for this file. Try a clearer image, or consent to the optional cloud OCR if enabled.",
      importOcrLocal: "Reading text on your device…", importOcrLoad: "Preparing the on-device text reader (one time)…",
      importOcrConsent: "On-device reading failed. Agree to send the file to an external AI service as an extra attempt?",
      importTooBig: "File is larger than 10 MB.", importBad: "Could not read this file. Try another format or paste the text.",
      importReadyT: "Your CV is ready — just choose its format", importReadySub: "Only the data extracted from your file was written into a new CV; your previous CV was untouched. Tap any template to see it instantly, then download.",
      importNeedManual: "Needs manual completion in the editor:", importAllFound: "All core fields were extracted.",
      importEdit: "Edit the data in the editor", importChosen: "Chosen format:",
      importWorking: "Reading your CV on your device", importWorkingSub: "The first time, preparing the text reader may take a while depending on your connection; later reads are faster. Keep this page open.",
      importStagePrepare: "Preparing the image…", importStageLoad: "Loading the text reader (one time)…", importStageRead: "Reading text from the image…", importStagePage: "Reading the file pages…",
      importFailT: "Could not read the file", importRetry: "Try again", importCloudTry: "Try cloud reading (with my consent)", importPasteInstead: "Paste the text manually instead",
      importErrHeic: "This image is HEIC and your browser could not open it. Take a screenshot of the CV and upload that, or convert the image to JPG and retry.",
      importErrDecode: "We could not open this image. Try a clear JPG or PNG, or upload a screenshot of the CV.",
      importErrLib: "The text reader could not load, most likely a connection issue. Check your internet and retry.",
      importErrTimeout: "Reading took too long and stopped. Try a smaller or clearer image on a stronger connection, then retry.",
      importErrEmpty: "The image was read but no clear text was found. Move closer with good light and no tilt, then retry.",
      importErrGeneric: "Something went wrong while reading on your device. Retry, and if it repeats try another file format or paste the text.",
      importRawOnly: "Text was read but its fields were not recognised automatically, so we placed it in the summary for you to edit. The full read text is below the preview.",
      fieldNames: { name: "Name", title: "Job title", email: "Email", phone: "Phone", summary: "Summary", experience: "Experience", education: "Education", skills: "Skills", languages: "Languages", courses: "Courses" },
      consent: "The selected text will be sent to an external AI service for processing. Do you agree?",
      aiOff: "Cloud AI is not enabled on this deployment yet. The local assistant works fully.",
      confirmDel: "Delete this CV permanently?", confirmWipe: "Delete all local CVs and data permanently?",
      done: "Done", badJson: "Invalid JSON file.", sampleName: "Sara Al-Ahmad", sampleTitle: "Project Manager"
    }
  };

  var EXTRA_KEYS = ["projects","volunteer","awards","achievements","publications","memberships","licenses","interests","references"];
  function blankCV() {
    var extras = {}; EXTRA_KEYS.forEach(function (k) { extras[k] = []; });
    return { id: "cv" + Date.now() + Math.floor(Math.random() * 999), name: "CV",
      personal: { name: "", title: "", phone: "", email: "", city: "", country: "", address: "", linkedin: "", github: "", website: "", photo: "" },
      summary: "", experience: [], education: [], skills: [], courses: [], languages: [],
      extras: extras, hiddenSections: {}, template: "dual", accent: "", font: "system", scale: 100, showPhoto: true };
  }
  function sampleCV(lang) {
    var cv = blankCV(), ar = lang === "ar";
    cv.personal = { name: I[lang].sampleName, title: I[lang].sampleTitle, phone: "+966 5x xxx xxxx",
      email: "sara@example.com", city: ar ? "الرياض" : "Riyadh", country: ar ? "السعودية" : "Saudi Arabia",
      address: "", linkedin: "linkedin.com/in/sara", github: "", website: "", photo: "" };
    cv.summary = ar ? "مديرة مشاريع بخبرة ٦ سنوات في قيادة فرق متعددة التخصصات وتسليم مشاريع تقنية في وقتها وضمن الميزانية."
      : "Project manager with 6 years leading cross-functional teams and delivering tech projects on time and within budget.";
    cv.experience = [{ company: ar ? "شركة التقنية الحديثة" : "Modern Tech Co.", role: I[lang].sampleTitle,
      location: ar ? "الرياض" : "Riyadh", start: "2021", end: "", desc: ar ? "قيادة فريق من ٨ أعضاء\nإدارة ميزانية المشاريع" : "Led a team of 8\nManaged project budgets",
      achievements: ar ? "تقليص زمن التسليم بنسبة ٢٥٪" : "Cut delivery time by 25%" }];
    cv.education = [{ school: ar ? "جامعة الملك سعود" : "King Saud University", degree: ar ? "بكالوريوس" : "BSc",
      field: ar ? "إدارة أعمال" : "Business Administration", year: "2018", gpa: "" }];
    cv.skills = [{ name: ar ? "إدارة المشاريع" : "Project Management", level: 90 },
      { name: "Excel", level: 85 }, { name: ar ? "قيادة الفرق" : "Team Leadership", level: 80 }];
    cv.languages = [{ name: ar ? "العربية" : "Arabic", level: ar ? "لغة أم" : "Native" },
      { name: ar ? "الإنجليزية" : "English", level: "C1" }];
    return cv;
  }

  var store = {
    lang: localStorage.getItem("seera.lang") || "ar",
    cvs: [], activeId: null, step: 0, filter: "all"
  };
  try {
    var saved = JSON.parse(localStorage.getItem("seera.cvs") || "[]");
    if (Array.isArray(saved) && saved.length) store.cvs = saved;
  } catch (e) { store.cvs = []; }
  if (!store.cvs.length) store.cvs = [blankCV()];
  store.activeId = localStorage.getItem("seera.active") || store.cvs[0].id;
  if (!store.cvs.some(function (c) { return c.id === store.activeId; })) store.activeId = store.cvs[0].id;

  function t() { return I[store.lang]; }
  function cv() { return store.cvs.filter(function (c) { return c.id === store.activeId; })[0] || store.cvs[0]; }
  function save() {
    try {
      localStorage.setItem("seera.cvs", JSON.stringify(store.cvs));
      localStorage.setItem("seera.active", store.activeId);
      localStorage.setItem("seera.lang", store.lang);
      $("savedNote").textContent = t().saved;
    } catch (e) { toast("⚠ " + e.message); }
  }
  var toastTimer;
  function toast(msg) {
    var el = $("toast"); el.textContent = msg; el.classList.remove("hidden");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.add("hidden"); }, 3200);
  }
  /* Set a button's label without wiping any SVG icon the markup carries. */
  function setLabel(el, text) {
    if (!el) return;
    var span = el.querySelector("span");
    if (span) span.textContent = text; else el.textContent = text;
  }
  var BN_IDS = ["bnHome", "bnTemplates", "bnFaq", "bnContact", "bnAccount"];
  function setBottomActive(id) {
    BN_IDS.forEach(function (b) { var el = $(b); if (el) el.classList.toggle("active", b === id); });
  }
  function closeMenu() {
    var nav = $("mainNav"), btn = $("menuBtn");
    if (nav) nav.classList.remove("open");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
  function show(view) {
    ["home", "editor", "legal"].forEach(function (v) { $("view-" + v).classList.toggle("hidden", v !== view); });
    window.scrollTo({ top: 0 });
    closeMenu();
    setBottomActive(view === "editor" ? "bnAccount" : "bnHome");
  }
  /* Home + scroll to a section, marking the matching bottom-nav item. */
  function goSection(selector, bnId) {
    show("home");
    var el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setBottomActive(bnId);
  }

  /* ---------- Home ---------- */
  function tplName(tpl) { return store.lang === "ar" ? tpl.nameAr : tpl.nameEn; }
  var ICONS = {
    layout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M9.5 9.5V20"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3.5l3.5 3.5L8 19.5H4.5V16z"/><path d="M14.5 6l3.5 3.5"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 2.8v5.7c0 4.6-3.2 7.7-7.5 9.5C7.7 19.2 4.5 16.1 4.5 11.5V5.8z"/><path d="M9 11.8l2.2 2.2L15.4 9.8"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v11M7.5 10.5L12 15l4.5-4.5"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13A1.5 1.5 0 0 0 20 19.5V17"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4l1.7 4.8L17.5 10.5l-4.8 1.7L11 17l-1.7-4.8L4.5 10.5l4.8-1.7z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5s1.2-6.2 3.6-8.5z"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3.5h11L20.5 8v11A1.5 1.5 0 0 1 19 20.5H5A1.5 1.5 0 0 1 3.5 19v-14A1.5 1.5 0 0 1 5 3.5z"/><path d="M7.5 3.5v5h8v-5M7.5 20.5v-6h9v6"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.2-3.4 4-5 7.5-5s6.3 1.6 7.5 5"/></svg>'
  };
  function renderHome() {
    var s = t();
    document.documentElement.lang = store.lang;
    document.documentElement.dir = s.dir;
    $("brandName").textContent = s.brand;
    /* Label shows the CURRENT language (per the design); clicking switches. */
    $("langToggle").textContent = store.lang === "ar" ? "🌐 العربية ▾" : "🌐 English ▾";
    setLabel($("navCreate"), s.create);
    if ($("menuBtn")) $("menuBtn").setAttribute("aria-label", s.menu);
    if ($("tplPrev")) $("tplPrev").setAttribute("aria-label", s.tplPrev);
    if ($("tplNext")) $("tplNext").setAttribute("aria-label", s.tplNext);
    var anchors = ["#templatesSection", "#stepsTitle", "#featuresTitle", "#faqSection", "#contactSection"];
    var anchorBn = ["bnTemplates", "bnHome", "bnHome", "bnFaq", "bnContact"];
    $("mainNav").innerHTML = s.nav.map(function (n, i) {
      return '<a href="' + anchors[i] + '" data-anchor="' + anchors[i] + '" data-bn="' + anchorBn[i] + '">' + esc(n) + "</a>";
    }).join("");
    Array.prototype.forEach.call($("mainNav").children, function (link) {
      link.onclick = function (e) {
        e.preventDefault();
        goSection(link.dataset.anchor, link.dataset.bn);
      };
    });
    $("heroTitle").textContent = s.heroT; $("heroSub").textContent = s.heroS;
    setLabel($("heroCreate"), s.heroCreate); setLabel($("heroTemplates"), s.heroTpl); setLabel($("heroImport"), s.importOld);
    $("heroPoints").innerHTML = s.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");
    /* Live miniature CV card with clearly-labelled sample data, royal-blue accent. */
    var heroTpl = window.CVTemplates.list.filter(function (x) { return x.id === "elegant"; })[0] || window.CVTemplates.list[0];
    $("heroPreview").innerHTML =
      '<span class="sample-badge" style="position:absolute;top:10px;inset-inline-end:10px;z-index:4;' +
      "background:linear-gradient(135deg,#e8c766,#c9a227);color:#14337f;padding:.18rem .7rem;border-radius:999px;" +
      'font-size:.72rem;font-weight:700;box-shadow:0 4px 14px rgba(20,51,127,.35)">' + esc(s.example) + "</span>" +
      window.CVTemplates.render(sampleCV(store.lang), heroTpl,
        { lang: store.lang, showPhoto: false, accent: "#1e3a8a", scale: 0.8 });
    $("templatesTitle").textContent = s.tplT; $("templatesSub").textContent = s.tplS;
    var cats = ["all"].concat(window.CVTemplates.categories);
    $("templateFilters").innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip' + (store.filter === c ? " active" : "") + '" data-cat="' + c + '">' +
        esc(c === "all" ? s.all : s.cats[c]) + "</button>";
    }).join("");
    Array.prototype.forEach.call($("templateFilters").children, function (b) {
      b.onclick = function () { store.filter = b.dataset.cat; renderHome(); $("templateGrid").scrollLeft = 0; };
    });
    var sample = sampleCV(store.lang);
    $("templateGrid").innerHTML = window.CVTemplates.list
      .filter(function (tpl) { return store.filter === "all" || tpl.cat === store.filter; })
      .map(function (tpl) {
        return '<article class="tpl-card" data-tpl="' + tpl.id + '" tabindex="0" role="button" aria-label="' + esc(tplName(tpl)) + '">' +
          '<div class="tpl-thumb">' + window.CVTemplates.render(sample, tpl, { lang: store.lang, showPhoto: false }) + "</div>" +
          '<div class="tpl-meta"><strong>' + esc(tplName(tpl)) + '</strong><div class="badges">' +
          '<span class="badge">' + esc(s.cats[tpl.cat]) + "</span>" +
          (tpl.ats ? '<span class="badge ats">ATS ✓</span>' : "") +
          '<span class="badge">' + esc(tpl.lang === "both" ? "AR/EN" : tpl.lang.toUpperCase()) + "</span>" +
          '<span class="badge">' + esc(s.example) + "</span></div></div></article>";
      }).join("");
    Array.prototype.forEach.call($("templateGrid").children, function (card) {
      card.onclick = function () { openTemplateModal(card.dataset.tpl); };
    });
    $("stepsTitle").textContent = s.stepsT;
    $("stepsGrid").innerHTML = s.steps.map(function (st, i) {
      return '<div class="step-card"><div class="num">' + (i + 1) + '</div><div class="ico step-ico">' +
        (ICONS[st[2]] || "") + "</div><h3>" + esc(st[0]) + "</h3><p class='muted'>" + esc(st[1]) + "</p></div>";
    }).join("");
    $("featuresTitle").textContent = s.featT;
    $("featuresGrid").innerHTML = s.feats.map(function (f) {
      return '<div class="feature-card"><div class="ico">' + (ICONS[f[0]] || "") + "</div><h3>" + esc(f[1]) + "</h3><p class='muted'>" + esc(f[2]) + "</p></div>";
    }).join("");
    if ($("ctaTitle")) $("ctaTitle").textContent = s.ctaT;
    setLabel($("ctaStart"), s.ctaStart);
    BN_IDS.forEach(function (id, i) { setLabel($(id), s.bottomNav[i]); });
    $("faqTitle").textContent = s.faqT;
    $("faqList").innerHTML = s.faq.map(function (q) {
      return '<details class="faq"><summary>' + esc(q[0]) + "</summary><p class='muted'>" + esc(q[1]) + "</p></details>";
    }).join("");
    $("contactTitle").textContent = s.contactT; $("contactSub").textContent = s.contactS;
    $("contactName").placeholder = s.cName; $("contactEmail").placeholder = s.cEmail;
    $("contactMsg").placeholder = s.cMsg; $("contactSend").textContent = s.cSend;
    $("contactNote").textContent = s.cNote;
    $("footBrand").textContent = s.brand; $("footAbout").textContent = s.footAbout;
    document.querySelector('[data-legal="privacy"]').textContent = s.privacy;
    document.querySelector('[data-legal="terms"]').textContent = s.terms;
    $("wipeData").textContent = s.wipe; $("footRights").textContent = s.rights;
  }
  function openTemplateModal(id) {
    var tpl = window.CVTemplates.list.filter(function (x) { return x.id === id; })[0];
    var s = t();
    var data = cv().personal.name ? cv() : sampleCV(store.lang);
    $("modalBody").innerHTML = "<h2>" + esc(tplName(tpl)) + " — " + esc(s.preview) + "</h2>" +
      '<div class="preview-scroll">' + window.CVTemplates.render(data, tpl, { lang: store.lang, showPhoto: cv().showPhoto }) + "</div>" +
      '<p><button class="btn primary" id="useTplBtn" type="button">' + esc(s.useTpl) + "</button></p>";
    $("modal").classList.remove("hidden");
    $("useTplBtn").onclick = function () {
      cv().template = id; save(); $("modal").classList.add("hidden"); openEditor();
    };
  }

  /* ---------- Editor ---------- */
  function field(label, path, val, type, attrs) {
    return '<div class="field"><label>' + esc(label) + '</label><input type="' + (type || "text") +
      '" data-path="' + path + '" value="' + esc(val || "") + '" ' + (attrs || "") + "></div>";
  }
  function area(label, path, val, rows) {
    return '<div class="field"><label>' + esc(label) + '</label><textarea rows="' + (rows || 4) +
      '" data-path="' + path + '">' + esc(val || "") + "</textarea></div>";
  }
  function getPath(obj, path) {
    return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }
  function setPath(obj, path, val) {
    var parts = path.split("."), last = parts.pop();
    var target = parts.reduce(function (o, k) { return o[k]; }, obj);
    target[last] = val;
  }
  function itemHead(title, listPath, idx) {
    var s = t();
    return '<div class="item-head"><strong>' + esc(title) + " " + (idx + 1) + '</strong><span>' +
      '<button type="button" class="icon-btn" data-move="' + listPath + ":" + idx + ':-1" title="' + s.up + '">' + s.up + "</button> " +
      '<button type="button" class="icon-btn" data-move="' + listPath + ":" + idx + ':1" title="' + s.down + '">' + s.down + "</button> " +
      '<button type="button" class="icon-btn" data-remove="' + listPath + ":" + idx + '">' + esc(s.remove) + "</button></span></div>";
  }
  function addBtn(listPath, label) {
    return '<button type="button" class="btn outline" data-add="' + listPath + '">' + esc(label || t().add) + "</button>";
  }
  function sectionToggle(key) {
    var on = !(cv().hiddenSections || {})[key];
    return '<label class="tool check"><input type="checkbox" data-section="' + key + '"' + (on ? " checked" : "") +
      "><span>" + esc(t().show) + "</span></label>";
  }

  function renderStep() {
    var s = t(), c = cv(), f = s.f, h = "";
    $("stepper").innerHTML = s.stepNames.map(function (n, i) {
      return '<li data-step="' + i + '" class="' + (i === store.step ? "active" : "") + '">' + esc(n) + "</li>";
    }).join("");
    Array.prototype.forEach.call($("stepper").children, function (li) {
      li.onclick = function () { store.step = Number(li.dataset.step); renderStep(); };
    });
    if (store.step === 0) {
      var p = c.personal;
      h = '<div class="grid2">' + field(f.name, "personal.name", p.name) + field(f.title, "personal.title", p.title) +
        field(f.phone, "personal.phone", p.phone, "tel") + field(f.email, "personal.email", p.email, "email") +
        field(f.city, "personal.city", p.city) + field(f.country, "personal.country", p.country) + "</div>" +
        field(f.address, "personal.address", p.address) +
        '<div class="grid2">' + field(f.linkedin, "personal.linkedin", p.linkedin) + field(f.github, "personal.github", p.github) + "</div>" +
        field(f.website, "personal.website", p.website) +
        '<div class="field"><label>' + esc(f.photo) + '</label><input type="file" id="photoInput" accept="image/*"></div>';
    } else if (store.step === 1) {
      h = sectionToggle("summary") + area(f.summary, "summary", c.summary, 7) +
        '<p class="muted small">' + esc(f.summaryHint) + "</p>";
    } else if (store.step === 2) {
      h = sectionToggle("experience") + c.experience.map(function (e, i) {
        var b = "experience." + i + ".";
        return '<div class="item-card">' + itemHead(s.stepNames[2], "experience", i) +
          '<div class="grid2">' + field(f.role, b + "role", e.role) + field(f.company, b + "company", e.company) +
          field(f.location, b + "location", e.location) + field(f.start, b + "start", e.start) +
          field(f.end, b + "end", e.end) + "</div>" + area(f.desc, b + "desc", e.desc, 3) +
          area(f.achievements, b + "achievements", e.achievements, 2) + "</div>";
      }).join("") + addBtn("experience");
    } else if (store.step === 3) {
      h = sectionToggle("education") + c.education.map(function (e, i) {
        var b = "education." + i + ".";
        return '<div class="item-card">' + itemHead(s.stepNames[3], "education", i) +
          field(f.school, b + "school", e.school) +
          '<div class="grid2">' + field(f.degree, b + "degree", e.degree) + field(f.field, b + "field", e.field) +
          field(f.year, b + "year", e.year) + field(f.gpa, b + "gpa", e.gpa) + "</div></div>";
      }).join("") + addBtn("education");
    } else if (store.step === 4) {
      h = sectionToggle("skills") + c.skills.map(function (sk, i) {
        return '<div class="item-card">' + itemHead(s.stepNames[4], "skills", i) +
          field(f.skill, "skills." + i + ".name", sk.name) +
          '<div class="field"><label>' + esc(f.level) + ": " + (sk.level || 0) + '%</label>' +
          '<input type="range" min="0" max="100" data-path="skills.' + i + '.level" value="' + (sk.level || 0) + '"></div></div>';
      }).join("") + addBtn("skills");
    } else if (store.step === 5) {
      h = sectionToggle("courses") + c.courses.map(function (co, i) {
        var b = "courses." + i + ".";
        return '<div class="item-card">' + itemHead(s.stepNames[5], "courses", i) +
          field(f.course, b + "name", co.name) +
          '<div class="grid2">' + field(f.provider, b + "provider", co.provider) + field(f.date, b + "date", co.date) +
          field(f.duration, b + "duration", co.duration) + "</div></div>";
      }).join("") + addBtn("courses");
    } else if (store.step === 6) {
      h = sectionToggle("languages") + c.languages.map(function (la, i) {
        return '<div class="item-card">' + itemHead(s.stepNames[6], "languages", i) +
          '<div class="grid2">' + field(f.langName, "languages." + i + ".name", la.name) +
          field(f.langLevel, "languages." + i + ".level", la.level) + "</div></div>";
      }).join("") + addBtn("languages");
    } else if (store.step === 7) {
      h = EXTRA_KEYS.map(function (k) {
        var items = c.extras[k] || [];
        return "<h3>" + esc(s.extraNames[k]) + "</h3>" + sectionToggle(k) + items.map(function (it, i) {
          var b = "extras." + k + "." + i + ".";
          return '<div class="item-card">' + itemHead(s.extraNames[k], "extras." + k, i) +
            field(f.extraTitle, b + "title", it.title) + area(f.extraDesc, b + "desc", it.desc, 2) + "</div>";
        }).join("") + addBtn("extras." + k);
      }).join("");
    } else {
      h = '<div id="toolsStep"></div>';
    }
    $("stepBody").innerHTML = h;
    $("stepPrev").textContent = s.prev;
    $("stepNext").textContent = store.step === 8 ? s.finish : s.next;
    $("stepPrev").disabled = store.step === 0;
    bindStepInputs();
    if (store.step === 8) renderTools($("toolsStep"));
    renderPreview();
    renderToolsBox();
  }

  var BLANKS = {
    experience: { company: "", role: "", location: "", start: "", end: "", desc: "", achievements: "" },
    education: { school: "", degree: "", field: "", year: "", gpa: "" },
    skills: { name: "", level: 70 },
    courses: { name: "", provider: "", date: "", duration: "" },
    languages: { name: "", level: "" }
  };
  function bindStepInputs() {
    var body = $("stepBody");
    Array.prototype.forEach.call(body.querySelectorAll("[data-path]"), function (input) {
      input.addEventListener("input", function () {
        var v = input.type === "range" ? Number(input.value) : input.value;
        setPath(cv(), input.dataset.path, v);
        if (input.dataset.path === "personal.name") cv().name = v || "CV";
        save(); renderPreview(); renderToolsBox(); refreshCvSelect();
      });
    });
    Array.prototype.forEach.call(body.querySelectorAll("[data-section]"), function (box) {
      box.addEventListener("change", function () {
        cv().hiddenSections = cv().hiddenSections || {};
        cv().hiddenSections[box.dataset.section] = !box.checked;
        save(); renderPreview();
      });
    });
    Array.prototype.forEach.call(body.querySelectorAll("[data-add]"), function (btn) {
      btn.onclick = function () {
        var path = btn.dataset.add, list = getPath(cv(), path);
        var blank = BLANKS[path] ? JSON.parse(JSON.stringify(BLANKS[path])) : { title: "", desc: "" };
        list.push(blank); save(); renderStep();
      };
    });
    Array.prototype.forEach.call(body.querySelectorAll("[data-remove]"), function (btn) {
      btn.onclick = function () {
        var parts = btn.dataset.remove.split(":"), idx = Number(parts.pop());
        getPath(cv(), parts.join(":")).splice(idx, 1); save(); renderStep();
      };
    });
    Array.prototype.forEach.call(body.querySelectorAll("[data-move]"), function (btn) {
      btn.onclick = function () {
        var parts = btn.dataset.move.split(":"), dir = Number(parts.pop()), idx = Number(parts.pop());
        var list = getPath(cv(), parts.join(":")), j = idx + dir;
        if (j < 0 || j >= list.length) return;
        var tmp = list[idx]; list[idx] = list[j]; list[j] = tmp; save(); renderStep();
      };
    });
    var photo = $("photoInput");
    if (photo) photo.addEventListener("change", function () {
      var file = photo.files[0]; if (!file) return;
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var canvas = document.createElement("canvas"), size = 320;
        canvas.width = size; canvas.height = size;
        var ctx = canvas.getContext("2d"), m = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size);
        cv().personal.photo = canvas.toDataURL("image/jpeg", 0.85);
        URL.revokeObjectURL(url); save(); renderPreview(); toast(t().done);
      };
      img.src = url;
    });
  }

  function currentTpl() {
    return window.CVTemplates.list.filter(function (x) { return x.id === cv().template; })[0] || window.CVTemplates.list[0];
  }
  function renderPreview() {
    var c = cv();
    $("cvPreview").innerHTML = window.CVTemplates.render(c, currentTpl(), {
      lang: store.lang, showPhoto: c.showPhoto, accent: c.accent || undefined,
      font: c.font === "system" ? "" : c.font, scale: (c.scale || 100) / 100
    });
  }
  function refreshCvSelect() {
    $("cvSelect").innerHTML = store.cvs.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === store.activeId ? " selected" : "") + ">" +
        esc(c.personal.name || c.name || "CV") + "</option>";
    }).join("");
  }
  function openEditor() {
    var s = t();
    show("editor");
    $("myCvsLabel").textContent = s.myCvs;
    $("cvNew").textContent = s.newCv; $("cvDuplicate").textContent = s.dup; $("cvDelete").textContent = s.del;
    $("btnImportOld").textContent = s.importOld; $("btnImportJson").textContent = s.impJson; $("btnExportJson").textContent = s.expJson;
    $("colorLabel").textContent = s.color; $("fontSizeLabel").textContent = s.fontSize; $("photoLabel").textContent = s.photo;
    $("btnPdf").textContent = s.pdf; $("btnDocx").textContent = s.docx; $("btnTxt").textContent = s.txt;
    $("tplSelect").innerHTML = window.CVTemplates.list.map(function (tpl) {
      return '<option value="' + tpl.id + '">' + esc(tplName(tpl)) + (tpl.ats ? " · ATS" : "") + "</option>";
    }).join("");
    syncToolbar(); refreshCvSelect(); renderStep();
  }
  function syncToolbar() {
    var c = cv();
    $("tplSelect").value = c.template;
    $("accentColor").value = c.accent || currentTpl().accent;
    $("fontSelect").value = c.font || "system";
    $("fontScale").value = c.scale || 100;
    $("showPhoto").checked = !!c.showPhoto;
  }

  /* ---------- Analysis / ATS / local assistant ---------- */
  function cvText(c) {
    var parts = [c.personal.name, c.personal.title, c.summary];
    (c.experience || []).forEach(function (e) { parts.push(e.role, e.company, e.desc, e.achievements); });
    (c.education || []).forEach(function (e) { parts.push(e.school, e.degree, e.field); });
    (c.skills || []).forEach(function (s) { parts.push(s.name); });
    (c.courses || []).forEach(function (x) { parts.push(x.name, x.provider); });
    EXTRA_KEYS.forEach(function (k) { (c.extras[k] || []).forEach(function (it) { parts.push(it.title, it.desc); }); });
    return parts.filter(Boolean).join("\n");
  }
  function analyze(c) {
    var ar = store.lang === "ar", missing = [], score = 0;
    function check(ok, pts, msgAr, msgEn) { if (ok) score += pts; else missing.push(ar ? msgAr : msgEn); }
    check(!!c.personal.name, 10, "الاسم الكامل", "Full name");
    check(!!c.personal.title, 10, "المسمى الوظيفي المستهدف", "Target job title");
    check(!!c.personal.email && /.+@.+\..+/.test(c.personal.email), 10, "بريد إلكتروني صحيح", "Valid email");
    check(!!c.personal.phone, 8, "رقم الهاتف", "Phone number");
    check((c.summary || "").length >= 80, 14, "ملخص مهني أطول (٨٠ حرفاً فأكثر)", "Longer summary (80+ chars)");
    check((c.experience || []).length > 0, 16, "خبرة عملية واحدة على الأقل", "At least one experience");
    check((c.experience || []).some(function (e) { return /\d/.test(e.achievements || ""); }), 8,
      "إنجاز برقم قابل للقياس", "A measurable achievement with a number");
    check((c.education || []).length > 0, 10, "المؤهلات التعليمية", "Education");
    check((c.skills || []).length >= 4, 8, "أربع مهارات فأكثر", "Four or more skills");
    check((c.languages || []).length > 0, 6, "اللغات", "Languages");
    var ats = 40;
    if (currentTpl().ats) ats += 25;
    if (c.personal.email && c.personal.phone) ats += 15;
    if ((c.skills || []).length >= 4) ats += 10;
    if ((c.summary || "").length >= 80) ats += 10;
    return { score: Math.min(100, score), ats: Math.min(100, ats), missing: missing };
  }
  var STOP = ("the and for with you your are will this that from have has our their they them then than into over per all any can who how what when where which while about after before between through during each other more most such only also very just like work working team years year experience required requirements job role candidate ability skills knowledge including include includes using use used strong good excellent ability able").split(" ");
  var STOP_AR = "في من إلى على عن أن إن ما لا لم لن هو هي كان كانت يكون تكون مع بعد قبل عند لدى بين غير كل أي هذا هذه ذلك التي الذي وهو وهي كما أو ثم بل قد لقد يتم تم كون ذات نفس نحو خلال ضد لدى لديك خبرة العمل وظيفة مطلوب يشترط القدرة مهارات معرفة سنوات سنة فريق".split(" ");
  function keywords(text) {
    var freq = {};
    String(text || "").toLowerCase().replace(/[^\p{L}\p{N}\s+#.]/gu, " ").split(/\s+/).forEach(function (w) {
      w = w.replace(/^\.+|\.+$/g, "");
      if (w.length < 3 || STOP.indexOf(w) >= 0 || STOP_AR.indexOf(w) >= 0 || /^\d+$/.test(w)) return;
      freq[w] = (freq[w] || 0) + 1;
    });
    return Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 40);
  }
  var SKILL_DICT = [
    [/برمج|مطور|developer|software|تقنية المعلومات/i, ["JavaScript", "Git", "حل المشكلات", "قواعد البيانات", "واجهات API"]],
    [/مشاريع|project/i, ["إدارة المشاريع", "التخطيط", "إدارة المخاطر", "Excel", "قيادة الفرق"]],
    [/تسويق|marketing/i, ["التسويق الرقمي", "تحليل البيانات", "كتابة المحتوى", "إدارة الحملات", "SEO"]],
    [/محاسب|مالية|account|finance/i, ["المحاسبة", "Excel", "التقارير المالية", "التدقيق", "إعداد الميزانيات"]],
    [/طبيب|تمريض|صحي|medical|nurse|doctor/i, ["رعاية المرضى", "السجلات الطبية", "العمل تحت الضغط", "التعقيم والسلامة"]],
    [/مهندس|engineer/i, ["AutoCAD", "حل المشكلات الهندسية", "إدارة المواقع", "قراءة المخططات"]],
    [/معلم|تعليم|teacher/i, ["التخطيط للدروس", "إدارة الصف", "التقويم التربوي", "التعلم الإلكتروني"]],
    [/مبيعات|sales/i, ["التفاوض", "خدمة العملاء", "إدارة علاقات العملاء CRM", "تحقيق الأهداف"]],
    [/تصميم|design/i, ["Photoshop", "Figma", "الهوية البصرية", "التصميم للطباعة"]]
  ];
  function propose(html, apply) {
    var s = t(), box = $("proposalBox");
    box.innerHTML = '<div class="proposal"><strong>' + esc(s.proposal) + "</strong>\n" + esc(html) +
      '\n<button type="button" class="btn primary small" id="propAccept">' + esc(s.accept) + "</button> " +
      '<button type="button" class="btn outline small" id="propReject">' + esc(s.reject) + "</button></div>";
    $("propReject").onclick = function () { box.innerHTML = ""; };
    $("propAccept").onclick = function () { apply(); box.innerHTML = ""; save(); renderStep(); toast(s.done); };
  }
  function localSummary(c) {
    var ar = store.lang === "ar", p = c.personal;
    var skills = (c.skills || []).slice(0, 4).map(function (x) { return x.name; }).filter(Boolean).join(ar ? "، " : ", ");
    var exp = (c.experience || [])[0];
    var edu = (c.education || [])[0];
    if (ar) {
      return (p.title || "مهني") + (exp && exp.company ? " بخبرة في " + exp.company : "") +
        (skills ? "، أتميز بـ" + skills : "") +
        (edu && edu.field ? ". حاصل على " + (edu.degree || "مؤهل") + " في " + edu.field : "") +
        ". أبحث عن فرصة أقدّم فيها قيمة حقيقية وأطوّر مساري المهني.";
    }
    return (p.title || "Professional") + (exp && exp.company ? " with experience at " + exp.company : "") +
      (skills ? ", skilled in " + skills : "") +
      (edu && edu.field ? ". Holds a " + (edu.degree || "degree") + " in " + edu.field : "") +
      ". Seeking an opportunity to deliver real value and grow professionally.";
  }
  function polish(text) {
    var ar = store.lang === "ar";
    var verbs = ar ? ["قمت بـ", "عملت على", "كنت مسؤولاً عن"] : ["I was responsible for", "I worked on"];
    return String(text || "").split(/\n+/).map(function (line) {
      var l = line.trim(); if (!l) return l;
      verbs.forEach(function (v) { if (l.indexOf(v) === 0) l = l.slice(v.length).trim(); });
      return l.charAt(0).toUpperCase() + l.slice(1);
    }).join("\n");
  }
  function aiCall(task, payload, applyText) {
    var s = t();
    if (!window.confirm(s.consent)) return;
    fetch("/api/ai", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task: task, lang: store.lang, payload: payload })
    }).then(function (r) {
      if (r.status === 503) { toast(s.aiOff); return null; }
      if (!r.ok) throw new Error("ai");
      return r.json();
    }).then(function (data) {
      if (data && data.text) propose(data.text, function () { applyText(data.text); });
    }).catch(function () { toast(s.aiOff); });
  }

  function renderToolsBox() {
    var box = $("toolsBox"); if (!box) return;
    var s = t(), a = analyze(cv());
    box.innerHTML = "<h3>" + esc(s.toolsT) + "</h3>" +
      "<div>" + esc(s.completeness) + ' <span class="score-ring">' + a.score + '%</span></div>' +
      '<div class="meter"><i style="width:' + a.score + '%"></i></div>' +
      "<div>" + esc(s.atsScore) + ' <strong>' + a.ats + '%</strong></div>' +
      '<div class="meter"><i style="width:' + a.ats + '%"></i></div>' +
      (a.missing.length
        ? "<p><strong>" + esc(s.missing) + "</strong></p><ul>" + a.missing.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>"
        : "<p>" + esc(s.noneMissing) + "</p>");
  }
  function renderTools(el) {
    var s = t();
    el.innerHTML =
      "<h3>" + esc(s.localAssist) + "</h3>" +
      '<p><button type="button" class="btn outline" id="tGenSummary">' + esc(s.genSummary) + "</button> " +
      '<button type="button" class="btn outline" id="tSkills">' + esc(s.suggestSkills) + "</button> " +
      '<button type="button" class="btn outline" id="tPolish">' + esc(s.improveExp) + "</button></p>" +
      "<h3>" + esc(s.aiCloud) + "</h3><p class='muted small'>" + esc(s.aiCloudNote) + "</p>" +
      '<p><button type="button" class="btn outline" id="tAiSummary">' + esc(s.aiSummary) + "</button> " +
      '<button type="button" class="btn outline" id="tAiImprove">' + esc(s.aiImprove) + "</button> " +
      '<button type="button" class="btn outline" id="tAiTranslate">' + esc(s.aiTranslate) + "</button></p>" +
      '<div id="proposalBox"></div>' +
      "<h3>ATS</h3>" + '<div class="field"><label>' + esc(s.jobDesc) + '</label><textarea id="jobText" rows="5"></textarea></div>' +
      '<button type="button" class="btn primary" id="tCompare">' + esc(s.jobBtn) + '</button><div id="kwResult"></div>' +
      "<h3>" + esc(s.coverT) + "</h3>" +
      '<button type="button" class="btn outline" id="tCover">' + esc(s.coverGen) + "</button>" +
      '<div class="field"><textarea id="coverText" rows="9"></textarea></div>' +
      '<button type="button" class="btn outline" id="tCoverDl">' + esc(s.coverDl) + "</button>" +
      "<h3>" + esc(s.importT) + "</h3><p class='muted small'>" + esc(s.importHint) + "</p>" +
      '<p><button type="button" class="btn primary" id="tImportFile">' + esc(s.importPick) + "</button></p>" +
      '<div class="field"><textarea id="importText" rows="6"></textarea></div>' +
      '<button type="button" class="btn outline" id="tImport">' + esc(s.importBtn) + "</button>";

    $("tGenSummary").onclick = function () {
      var text = localSummary(cv());
      propose(text, function () { cv().summary = text; });
    };
    $("tSkills").onclick = function () {
      var hay = (cv().personal.title || "") + " " + cvText(cv());
      var found = [];
      SKILL_DICT.forEach(function (pair) { if (pair[0].test(hay)) found = found.concat(pair[1]); });
      if (!found.length) found = store.lang === "ar"
        ? ["التواصل", "العمل الجماعي", "إدارة الوقت", "حل المشكلات"] : ["Communication", "Teamwork", "Time management", "Problem solving"];
      var have = (cv().skills || []).map(function (x) { return x.name.toLowerCase(); });
      found = found.filter(function (x) { return have.indexOf(x.toLowerCase()) < 0; });
      propose(found.join(store.lang === "ar" ? "، " : ", "), function () {
        found.forEach(function (name) { cv().skills.push({ name: name, level: 70 }); });
      });
    };
    $("tPolish").onclick = function () {
      var c = cv();
      var text = (c.experience || []).map(function (e) { return polish(e.desc); }).join("\n—\n");
      propose(text || "—", function () {
        c.experience.forEach(function (e) { e.desc = polish(e.desc); });
      });
    };
    $("tAiSummary").onclick = function () { aiCall("summary", cvText(cv()), function (x) { cv().summary = x; }); };
    $("tAiImprove").onclick = function () { aiCall("improve", cv().summary || cvText(cv()), function (x) { cv().summary = x; }); };
    $("tAiTranslate").onclick = function () {
      aiCall("translate", cv().summary || "", function (x) { cv().summary = x; });
    };
    $("tCompare").onclick = function () {
      var kws = keywords($("jobText").value), mine = cvText(cv()).toLowerCase();
      var missing = kws.filter(function (k) { return mine.indexOf(k) < 0; });
      $("kwResult").innerHTML = missing.length
        ? "<p><strong>" + esc(s.kwMissing) + '</strong></p><div class="kw-miss">' +
          missing.map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("") + "</div>"
        : "<p>" + esc(s.kwOk) + "</p>";
    };
    $("tCover").onclick = function () { $("coverText").value = coverLetter(cv()); };
    $("tCoverDl").onclick = function () {
      download(new Blob([$("coverText").value], { type: "text/plain;charset=utf-8" }), "cover-letter.txt");
    };
    $("tImport").onclick = function () { reviewImport(window.CVImporter.parseCVText($("importText").value), true); };
    $("tImportFile").onclick = function () { $("oldCvFile").click(); };
  }
  function coverLetter(c) {
    var ar = store.lang === "ar", p = c.personal;
    var skills = (c.skills || []).slice(0, 3).map(function (x) { return x.name; }).join(ar ? "، " : ", ");
    if (ar) return "السادة فريق التوظيف المحترمين،\n\nأتقدم إليكم بطلب شغل وظيفة " + (p.title || "[المسمى الوظيفي]") +
      "، وأرفق سيرتي الذاتية للاطلاع.\n" + (c.summary ? c.summary + "\n" : "") +
      (skills ? "من أبرز مهاراتي: " + skills + ".\n" : "") +
      "يسعدني مناقشة كيف يمكنني الإسهام في فريقكم في مقابلة قريبة.\n\nمع خالص الشكر،\n" +
      (p.name || "[الاسم]") + "\n" + [p.phone, p.email].filter(Boolean).join(" · ");
    return "Dear Hiring Team,\n\nI am applying for the " + (p.title || "[Job Title]") +
      " position and attach my CV for your review.\n" + (c.summary ? c.summary + "\n" : "") +
      (skills ? "My key skills include: " + skills + ".\n" : "") +
      "I would welcome the chance to discuss how I can contribute to your team.\n\nKind regards,\n" +
      (p.name || "[Name]") + "\n" + [p.phone, p.email].filter(Boolean).join(" · ");
  }
  /* ---------- Old-CV import: read -> write extracted data into a NEW CV ->
     user only chooses the format and sees it ready. No review gate, no merge,
     previous CVs untouched, nothing invented (missing stays empty). ---------- */
  function applyImported(parsed) {
    var d = parsed.data;
    var target = blankCV();
    target.template = cv().template; target.accent = cv().accent;
    Object.keys(d.personal).forEach(function (k) { if (d.personal[k]) target.personal[k] = d.personal[k]; });
    if (d.summary) target.summary = d.summary;
    ["experience", "education", "skills", "courses", "languages"].forEach(function (k) {
      if (d[k] && d[k].length) target[k] = d[k];
    });
    if (target.personal.name) target.name = target.personal.name;
    store.cvs.push(target); store.activeId = target.id; store.step = 0;
    save();
    return target;
  }
  function showImportedReady(parsed, localOnly) {
    var s = t(), c = cv();
    var names = function (arr) {
      return arr.map(function (k) { return s.fieldNames[k] || k; }).join(store.lang === "ar" ? "، " : ", ");
    };
    var thumbs = window.CVTemplates.list.map(function (tpl) {
      return '<button type="button" class="ready-tpl' + (tpl.id === c.template ? " selected" : "") +
        '" data-ready-tpl="' + tpl.id + '" aria-label="' + esc(tplName(tpl)) + '">' +
        '<span class="ready-thumb">' + window.CVTemplates.render(c, tpl, { lang: store.lang, showPhoto: false }) + "</span>" +
        "<strong>" + esc(tplName(tpl)) + "</strong>" +
        (tpl.ats ? '<span class="badge ats">ATS ✓</span>' : "") + "</button>";
    }).join("");
    $("modalBody").innerHTML = "<h2>" + esc(s.importReadyT) + "</h2>" +
      '<p class="muted">' + esc(s.importReadySub) + "</p>" +
      (parsed.missing && parsed.missing.length
        ? '<p class="import-note">⚠ ' + esc(s.importNeedManual) + " " + esc(names(parsed.missing)) + "</p>"
        : '<p class="import-note">✓ ' + esc(s.importAllFound) + "</p>") +
      (parsed.rawOnly ? '<p class="import-note">ℹ ' + esc(s.importRawOnly) + "</p>" : "") +
      (localOnly ? '<p class="muted small">🔒 ' + esc(s.importPrivacy) + "</p>" : "") +
      '<div class="ready-strip" id="readyStrip">' + thumbs + "</div>" +
      '<p class="import-preview">' + esc(s.importChosen) + ' <span id="readyChosen"></span></p>' +
      '<div class="preview-scroll ready-preview"><div id="readyPreview"></div></div>' +
      '<p class="import-actions">' +
      '<button type="button" class="btn primary" id="readyPdf">' + esc(s.pdf) + "</button> " +
      '<button type="button" class="btn outline" id="readyDocx">' + esc(s.docx) + "</button> " +
      '<button type="button" class="btn outline" id="readyEdit">' + esc(s.importEdit) + "</button></p>" +
      (parsed.rawText ? '<details class="import-raw"><summary>' + esc(s.importRaw) +
        '</summary><pre>' + esc(String(parsed.rawText).slice(0, 6000)) + "</pre></details>" : "");
    $("modal").classList.remove("hidden");
    function paintReady() {
      var tpl = currentTpl();
      $("readyChosen").textContent = tplName(tpl);
      $("readyPreview").innerHTML = window.CVTemplates.render(cv(), tpl, {
        lang: store.lang, showPhoto: cv().showPhoto, accent: cv().accent || undefined,
        font: cv().font === "system" ? "" : cv().font, scale: (cv().scale || 100) / 100
      });
      Array.prototype.forEach.call($("readyStrip").children, function (b) {
        b.classList.toggle("selected", b.dataset.readyTpl === cv().template);
      });
    }
    Array.prototype.forEach.call($("readyStrip").children, function (b) {
      b.onclick = function () {
        cv().template = b.dataset.readyTpl; cv().accent = ""; save(); paintReady();
      };
    });
    $("readyEdit").onclick = function () { $("modal").classList.add("hidden"); openEditor(); };
    $("readyDocx").onclick = function () {
      if (window.CVDocx && window.CVDocx.generate) download(window.CVDocx.generate(cv(), store.lang), "cv.docx");
    };
    $("readyPdf").onclick = function () {
      $("modal").classList.add("hidden"); openEditor();
      setTimeout(function () { window.print(); }, 350);
    };
    paintReady();
    var sel = $("readyStrip").querySelector(".selected");
    if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: "nearest", inline: "center" });
  }
  function reviewImport(parsed, localOnly) {
    if (!parsed) { toast(t().importBad); return; }
    if (!parsed.found.length) {
      /* Text was read but no fields recognised: never show an empty CV.
         Put the read text into the summary and show it in full below. */
      var raw = String(parsed.rawText || "").trim();
      if (raw.length < 20) { toast(t().importErrEmpty); return; }
      parsed.data.summary = raw.slice(0, 900);
      parsed.found = ["summary"];
      parsed.rawOnly = true;
    }
    applyImported(parsed);
    toast(t().imported);
    showImportedReady(parsed, localOnly);
  }
  function showImportProgress(pct, stageText) {
    var s = t();
    if ($("importProgressBar")) {
      $("importProgressBar").style.width = Math.max(2, Math.min(100, pct)) + "%";
      $("importProgressPct").textContent = Math.round(pct) + "%";
      if (stageText) $("importProgressStage").textContent = stageText;
      return;
    }
    $("modalBody").innerHTML = "<h2>" + esc(s.importWorking) + "</h2>" +
      '<p class="muted">' + esc(s.importWorkingSub) + "</p>" +
      '<div class="import-progress"><div id="importProgressBar" style="width:2%"></div></div>' +
      '<p class="import-progress-meta"><span id="importProgressStage">' + esc(stageText || s.importStageLoad) +
      '</span> <strong id="importProgressPct">0%</strong></p>' +
      '<p class="muted small">🔒 ' + esc(s.importPrivacy) + "</p>";
    $("modal").classList.remove("hidden");
  }
  function importErrorText(code) {
    var s = t();
    return { heic: s.importErrHeic, decode: s.importErrDecode, "lib-load": s.importErrLib,
             timeout: s.importErrTimeout, empty: s.importErrEmpty }[code] || s.importErrGeneric;
  }
  function showImportError(code, file, isPdf) {
    var s = t();
    $("modalBody").innerHTML = "<h2>⚠ " + esc(s.importFailT) + "</h2>" +
      '<p class="import-note">' + esc(importErrorText(code)) + "</p>" +
      '<p class="import-actions">' +
      '<button type="button" class="btn primary" id="importRetryBtn">' + esc(s.importRetry) + "</button> " +
      '<button type="button" class="btn outline" id="importCloudBtn">' + esc(s.importCloudTry) + "</button> " +
      '<button type="button" class="btn outline" id="importPasteBtn">' + esc(s.importPasteInstead) + "</button></p>";
    $("modal").classList.remove("hidden");
    $("importRetryBtn").onclick = function () { localOcr(file, isPdf); };
    $("importCloudBtn").onclick = function () { cloudOcr(file); };
    $("importPasteBtn").onclick = function () {
      $("modal").classList.add("hidden"); store.step = 8; openEditor();
    };
  }
  function localOcr(file, isPdf) {
    var s = t();
    showImportProgress(1, s.importStageLoad);
    var onProgress = function (status, p) {
      var pct = Math.round((p || 0) * 100);
      var stage = s.importStageRead;
      if (status === "preparing") stage = s.importStagePrepare;
      else if (/loading|initializing/.test(status || "")) stage = s.importStageLoad;
      else if (status === "page") stage = s.importStagePage;
      showImportProgress(Math.max(2, pct), stage);
    };
    var job = isPdf ? window.CVOcr.recognizePdf(file, onProgress)
                    : window.CVOcr.recognizeImage(file, onProgress);
    job.then(function (text) {
      if (!text || String(text).trim().length < 20) {
        showImportError("empty", file, isPdf); return;
      }
      var parsed = window.CVImporter.parseCVText(text);
      /* Mixed ara+eng can garble a single-language CV. If few fields were
         recognised, retry once in the dominant script only and keep the
         better result. */
      if (!isPdf && parsed.found.length < 5) {
        var latin = (text.match(/[A-Za-z]/g) || []).length;
        var arabic = (text.match(/[\u0600-\u06FF]/g) || []).length;
        var langs = latin >= arabic ? "eng" : "ara";
        showImportProgress(5, s.importStageRead);
        return window.CVOcr.recognizeImage(file, onProgress, langs).then(function (text2) {
          var parsed2 = window.CVImporter.parseCVText(text2);
          reviewImport(parsed2.found.length > parsed.found.length ? parsed2 : parsed, true);
        }).catch(function () { reviewImport(parsed, true); });
      }
      reviewImport(parsed, true);
    }).catch(function (e) {
      showImportError((e && e.code) || "ocr-failed", file, isPdf);
    });
  }
  function cloudOcr(file) {
    var s = t();
    if (!window.confirm(s.importOcrConsent)) { showImportError("ocr-failed", file, false); return; }
    showImportProgress(50, s.importStageRead);
    var reader = new FileReader();
    reader.onerror = function () { showImportError("decode", file, false); };
    reader.onload = function () {
      fetch("/api/ai", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: "ocr", lang: store.lang, payload: { dataUrl: reader.result } })
      }).then(function (r) {
        if (r.status === 503) { toast(s.aiOff); showImportError("lib-load", file, false); return null; }
        if (!r.ok) throw new Error("ocr");
        return r.json();
      }).then(function (data) {
        if (data && data.text) reviewImport(window.CVImporter.parseCVText(data.text), false);
        else if (data) showImportError("empty", file, false);
      }).catch(function () { showImportError("ocr-failed", file, false); });
    };
    reader.readAsDataURL(file);
  }
  function importOldFile(file) {
    var s = t();
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast(s.importTooBig); return; }
    var name = (file.name || "").toLowerCase();
    var isPdf = /\.pdf$/.test(name) || file.type === "application/pdf";
    var isImg = /^image\//.test(file.type) || /\.(png|jpe?g|webp|heic|heif)$/.test(name);
    var done = function (text) {
      if (!text || String(text).trim().length < 20) {
        if (isPdf || isImg) localOcr(file, isPdf);
        else showImportError("empty", file, false);
        return;
      }
      reviewImport(window.CVImporter.parseCVText(text), true);
    };
    var fail = function () { showImportError("ocr-failed", file, isPdf); };
    if (/\.json$/.test(name) || file.type === "application/json") {
      file.text().then(function (text) {
        try {
          var data = JSON.parse(text);
          if (data && data.personal) {
            var parsed = window.CVImporter.parseCVText("");
            parsed.data.personal = data.personal || {};
            parsed.data.summary = data.summary || "";
            ["experience", "education", "skills", "courses", "languages"].forEach(function (k) {
              parsed.data[k] = Array.isArray(data[k]) ? data[k] : [];
            });
            parsed.rawText = text.slice(0, 6000);
            parsed.found = ["name", "summary", "experience", "education", "skills"]
              .filter(function (k) { return k === "name" ? !!parsed.data.personal.name : !!parsed.data[k] && parsed.data[k].length; });
            parsed.missing = [];
            reviewImport(parsed, true);
          } else done(text);
        } catch (e) { fail(); }
      }).catch(fail);
    } else if (/\.txt$/.test(name) || file.type === "text/plain") {
      file.text().then(done).catch(fail);
    } else if (/\.docx$/.test(name)) {
      file.arrayBuffer().then(function (buf) { return window.CVImporter.extractDocx(buf); })
        .then(done).catch(fail);
    } else if (isPdf) {
      showImportProgress(5, s.importStagePage);
      file.arrayBuffer().then(function (buf) { return window.CVImporter.extractPdf(buf); })
        .then(done).catch(function () { localOcr(file, true); });
    } else if (isImg) {
      localOcr(file, false);
    } else showImportError("decode", file, false);
  }

  /* ---------- Export ---------- */
  function download(blob, name) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function atsText(c) {
    var l = window.CVTemplates.labels[store.lang], p = c.personal, out = [];
    out.push(p.name || "", p.title || "");
    out.push([p.phone, p.email, p.city, p.country, p.linkedin, p.github, p.website].filter(Boolean).join(" | "));
    if (c.summary) out.push("", l.summary.toUpperCase(), c.summary);
    if ((c.experience || []).length) {
      out.push("", l.experience.toUpperCase());
      c.experience.forEach(function (e) {
        out.push([e.role, e.company].filter(Boolean).join(" - ") + " (" + [e.start, e.end].filter(Boolean).join(" - ") + ")");
        if (e.desc) out.push(e.desc); if (e.achievements) out.push(e.achievements);
      });
    }
    if ((c.education || []).length) {
      out.push("", l.education.toUpperCase());
      c.education.forEach(function (e) { out.push([e.degree, e.field, e.school, e.year].filter(Boolean).join(" - ")); });
    }
    if ((c.skills || []).length) out.push("", l.skills.toUpperCase(), c.skills.map(function (s) { return s.name; }).join(", "));
    if ((c.courses || []).length) {
      out.push("", l.courses.toUpperCase());
      c.courses.forEach(function (x) { out.push([x.name, x.provider, x.date].filter(Boolean).join(" - ")); });
    }
    if ((c.languages || []).length) {
      out.push("", l.languages.toUpperCase(),
        c.languages.map(function (x) { return x.name + ": " + x.level; }).join(", "));
    }
    EXTRA_KEYS.forEach(function (k) {
      if ((c.extras[k] || []).length) {
        out.push("", l[k].toUpperCase());
        c.extras[k].forEach(function (it) { out.push(it.title + (it.desc ? ": " + it.desc.replace(/\n/g, "; ") : "")); });
      }
    });
    return out.join("\n");
  }

  /* ---------- Legal ---------- */
  function renderLegal(kind) {
    var ar = store.lang === "ar";
    var privacy = ar
      ? "<h1>سياسة الخصوصية</h1><p>منصة CV Builder تحفظ سيرك الذاتية في متصفحك على جهازك فقط (localStorage)، ولا ترسلها إلى أي خادم.</p><ul><li>لا حسابات ولا تتبع ولا إعلانات في هذه النسخة.</li><li>الذكاء الاصطناعي السحابي اختياري: لا يُرسل أي نص إلا بعد موافقتك الصريحة عند كل طلب، ويمر عبر خادم المنصة إلى مزود النموذج دون حفظه لدينا.</li><li>يمكنك تصدير بياناتك JSON أو حذفها نهائياً من زر «حذف كل بياناتي المحلية» في التذييل.</li><li>رسائل التواصل تُنسخ لترسلها من بريدك أنت ولا تُجمع على خادم.</li></ul>"
      : "<h1>Privacy Policy</h1><p>CV Builder stores your CVs only in your browser on your device (localStorage) and sends them to no server.</p><ul><li>No accounts, tracking, or ads in this version.</li><li>Cloud AI is optional: no text is sent without your explicit consent on each request, passing through the platform server to the model provider without being stored by us.</li><li>Export your data as JSON or permanently delete it via “Delete all my local data” in the footer.</li><li>Contact messages are copied for you to send from your own email and are not collected on a server.</li></ul>";
    var terms = ar
      ? "<h1>شروط الاستخدام</h1><ul><li>المنصة مجانية للاستخدام الشخصي والمهني في إنشاء السير الذاتية.</li><li>أنت مسؤول عن صحة المعلومات التي تدخلها؛ المساعد لا يخترع خبرات ولا يضمن التوظيف.</li><li>القوالب للاستخدام في سيرتك الخاصة، لا لإعادة بيعها كمنتج قوالب.</li><li>قد تتغير الميزات مع تطوير المنصة، وتبقى بياناتك المحلية ملكك.</li></ul>"
      : "<h1>Terms of Use</h1><ul><li>The platform is free for personal and professional CV creation.</li><li>You are responsible for the accuracy of your information; the assistant invents no experience and guarantees no job.</li><li>Templates are for your own CV, not for resale as a template product.</li><li>Features may evolve; your local data remains yours.</li></ul>";
    $("legalBody").innerHTML = kind === "terms" ? terms : privacy;
    show("legal");
  }

  /* ---------- Events / init ---------- */
  function init() {
    renderHome(); save();
    $("langToggle").onclick = function () {
      store.lang = store.lang === "ar" ? "en" : "ar"; save(); renderHome();
      if (!$("view-editor").classList.contains("hidden")) openEditor();
    };
    var goEditor = function () { openEditor(); };
    $("navCreate").onclick = goEditor; $("heroCreate").onclick = goEditor;
    if ($("ctaStart")) $("ctaStart").onclick = goEditor;
    $("heroTemplates").onclick = function () { goSection("#templatesSection", "bnTemplates"); };
    $("heroImport").onclick = function () { $("oldCvFile").click(); };
    $("btnImportOld").onclick = function () { $("oldCvFile").click(); };
    $("oldCvFile").addEventListener("change", function () { importOldFile($("oldCvFile").files[0]); $("oldCvFile").value = ""; });
    /* Mobile menu: toggles the main nav; closes on link click (via show),
       on outside click, and on Escape. */
    if ($("menuBtn")) $("menuBtn").onclick = function (e) {
      e.stopPropagation();
      var open = $("mainNav").classList.toggle("open");
      $("menuBtn").setAttribute("aria-expanded", open ? "true" : "false");
    };
    document.addEventListener("click", function (e) {
      var nav = $("mainNav");
      if (nav && nav.classList.contains("open") && !nav.contains(e.target) &&
          (!$("menuBtn") || !$("menuBtn").contains(e.target))) closeMenu();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    /* Template carousel arrows: smooth horizontal scroll of the grid.
       In RTL the "next" direction is negative scrollLeft. */
    function scrollTemplates(dir) {
      var grid = $("templateGrid"); if (!grid) return;
      var amount = Math.max(280, grid.clientWidth * 0.8);
      var sign = (store.lang === "ar" ? -1 : 1) * dir;
      grid.scrollBy({ left: sign * amount, behavior: "smooth" });
    }
    if ($("tplPrev")) $("tplPrev").onclick = function () { scrollTemplates(-1); };
    if ($("tplNext")) $("tplNext").onclick = function () { scrollTemplates(1); };
    /* Mobile bottom navigation. */
    if ($("bnHome")) $("bnHome").onclick = function () {
      show("home"); window.scrollTo({ top: 0, behavior: "smooth" }); setBottomActive("bnHome");
    };
    if ($("bnTemplates")) $("bnTemplates").onclick = function () { goSection("#templatesSection", "bnTemplates"); };
    if ($("bnFaq")) $("bnFaq").onclick = function () { goSection("#faqSection", "bnFaq"); };
    if ($("bnContact")) $("bnContact").onclick = function () { goSection("#contactSection", "bnContact"); };
    if ($("bnAccount")) $("bnAccount").onclick = goEditor;
    /* Scroll-spy: keep the bottom-nav active item in sync while scrolling home. */
    var spyTick = false;
    window.addEventListener("scroll", function () {
      if (spyTick) return; spyTick = true;
      window.requestAnimationFrame(function () {
        spyTick = false;
        if ($("view-home").classList.contains("hidden")) return;
        var line = window.scrollY + window.innerHeight * 0.35, current = "bnHome";
        [["#templatesSection", "bnTemplates"], ["#faqSection", "bnFaq"], ["#contactSection", "bnContact"]]
          .forEach(function (pair) {
            var el = document.querySelector(pair[0]);
            if (el && el.getBoundingClientRect().top + window.scrollY <= line) current = pair[1];
          });
        var contact = $("contactSection");
        if (contact && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80 &&
            contact.getBoundingClientRect().top < window.innerHeight) current = "bnContact";
        setBottomActive(current);
      });
    }, { passive: true });
    setBottomActive("bnHome");
    $("modalClose").onclick = function () { $("modal").classList.add("hidden"); };
    $("modal").addEventListener("click", function (e) { if (e.target === $("modal")) $("modal").classList.add("hidden"); });
    document.querySelectorAll("[data-legal]").forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); renderLegal(a.dataset.legal); });
    });
    $("wipeData").onclick = function () {
      if (!window.confirm(t().confirmWipe)) return;
      localStorage.removeItem("seera.cvs"); localStorage.removeItem("seera.active");
      store.cvs = [blankCV()]; store.activeId = store.cvs[0].id; save(); renderHome(); toast(t().done);
    };
    $("contactForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var text = "CV Builder — " + $("contactName").value + "\n" + $("contactMsg").value + "\n\n" + $("contactEmail").value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast(t().done); },
          function () { toast(text.slice(0, 60)); });
      } else { $("contactMsg").select(); document.execCommand("copy"); toast(t().done); }
    });
    $("cvSelect").onchange = function () { store.activeId = $("cvSelect").value; store.step = 0; save(); syncToolbar(); renderStep(); };
    $("cvNew").onclick = function () {
      var c = blankCV(); store.cvs.push(c); store.activeId = c.id; store.step = 0;
      save(); refreshCvSelect(); syncToolbar(); renderStep();
    };
    $("cvDuplicate").onclick = function () {
      var copy = JSON.parse(JSON.stringify(cv()));
      copy.id = "cv" + Date.now(); copy.name = (copy.name || "CV") + " copy";
      store.cvs.push(copy); store.activeId = copy.id;
      save(); refreshCvSelect(); syncToolbar(); renderStep(); toast(t().done);
    };
    $("cvDelete").onclick = function () {
      if (!window.confirm(t().confirmDel)) return;
      store.cvs = store.cvs.filter(function (c) { return c.id !== store.activeId; });
      if (!store.cvs.length) store.cvs = [blankCV()];
      store.activeId = store.cvs[0].id; store.step = 0;
      save(); refreshCvSelect(); syncToolbar(); renderStep();
    };
    $("stepPrev").onclick = function () { if (store.step > 0) { store.step--; renderStep(); } };
    $("stepNext").onclick = function () { if (store.step < 8) { store.step++; renderStep(); } else renderToolsBox(); };
    $("tplSelect").onchange = function () { cv().template = $("tplSelect").value; cv().accent = ""; save(); syncToolbar(); renderPreview(); renderToolsBox(); };
    $("accentColor").oninput = function () { cv().accent = $("accentColor").value; save(); renderPreview(); };
    $("fontSelect").onchange = function () { cv().font = $("fontSelect").value; save(); renderPreview(); };
    $("fontScale").oninput = function () { cv().scale = Number($("fontScale").value); save(); renderPreview(); };
    $("showPhoto").onchange = function () { cv().showPhoto = $("showPhoto").checked; save(); renderPreview(); };
    $("btnPdf").onclick = function () { window.print(); };
    $("btnTxt").onclick = function () {
      download(new Blob(["\ufeff" + atsText(cv())], { type: "text/plain;charset=utf-8" }), "cv-ats.txt");
    };
    $("btnDocx").onclick = function () {
      if (window.CVDocx && window.CVDocx.generate) {
        download(window.CVDocx.generate(cv(), store.lang), "cv.docx");
      } else toast("DOCX …");
    };
    $("btnExportJson").onclick = function () {
      download(new Blob([JSON.stringify(cv(), null, 2)], { type: "application/json" }), "cv-backup.json");
    };
    $("btnImportJson").onclick = function () { $("importFile").click(); };
    $("importFile").addEventListener("change", function () {
      var file = $("importFile").files[0]; if (!file) return;
      file.text().then(function (text) {
        try {
          var data = JSON.parse(text);
          if (!data || typeof data !== "object" || !data.personal) throw new Error("bad");
          var base = blankCV();
          var merged = Object.assign(base, data);
          merged.personal = Object.assign(base.personal, data.personal);
          merged.extras = Object.assign(base.extras, data.extras || {});
          merged.id = "cv" + Date.now();
          store.cvs.push(merged); store.activeId = merged.id; store.step = 0;
          save(); refreshCvSelect(); syncToolbar(); renderStep(); toast(t().done);
        } catch (e) { toast(t().badJson); }
      });
    });
    document.querySelector(".brand").addEventListener("click", function (e) {
      e.preventDefault(); show("home"); window.scrollTo({ top: 0, behavior: "smooth" });
    });
    if (location.hash === "#editor") openEditor();
  }
  document.addEventListener("DOMContentLoaded", init);
  window.SeeraCV = { analyze: analyze, keywords: keywords, atsText: atsText, blankCV: blankCV, sampleCV: sampleCV, reviewImport: reviewImport };
})();
