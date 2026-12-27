/* Seera CV — free on-device OCR (Tesseract.js, Arabic+English) and scanned-PDF
   rendering (PDF.js). Libraries load lazily from jsDelivr only when the user
   imports an image or a scanned PDF; the file itself never leaves the device.
   Cloud AI stays an optional, consent-only fallback in app.js.

   iPhone/Safari hardening (Yehya's phone hung silently before this):
   - Language data uses Tesseract.js v5's default jsDelivr "best_int" packs
     (ara 1.7MB + eng 3.0MB) instead of tessdata.projectnaptha.com full packs
     (ara 1.7MB + eng 10.9MB) — first load is ~8MB smaller on mobile data.
   - Camera photos are decoded and downscaled locally to a phone-safe size
     before OCR, so a 4032px image cannot exhaust Safari worker memory.
   - Every stage has an inactivity timeout and rejects with a coded error;
     a dead worker is terminated and forgotten so a retry starts fresh.
     Nothing here may hang forever or fail silently. */
(function () {
  "use strict";
  var CDN = "https://cdn.jsdelivr.net/npm/";
  var TESS = CDN + "tesseract.js@5.1.1/dist/tesseract.min.js";
  var TESS_WORKER = CDN + "tesseract.js@5.1.1/dist/worker.min.js";
  var TESS_CORE = CDN + "tesseract.js-core@5.1.1";
  var PDFJS = CDN + "pdfjs-dist@3.11.174/build/pdf.min.js";
  var PDFJS_WORKER = CDN + "pdfjs-dist@3.11.174/build/pdf.worker.min.js";
  var MAX_DIM = 2000;          /* longest side handed to OCR */
  var MIN_WIDTH = 1100;        /* upscale tiny screenshots a little */
  var IDLE_MS = 60000;         /* no progress for this long => fail loudly */
  var TOTAL_MS = 300000;       /* absolute cap per image/page */

  function coded(code) { var e = new Error(code); e.code = code; return e; }

  var loading = {};
  function loadScript(src) {
    if (loading[src]) return loading[src];
    loading[src] = new Promise(function (resolve, reject) {
      var el = document.createElement("script");
      var timer = setTimeout(function () {
        delete loading[src]; reject(coded("lib-load"));
      }, 45000);
      el.src = src; el.async = true;
      el.onload = function () { clearTimeout(timer); resolve(); };
      el.onerror = function () {
        clearTimeout(timer); delete loading[src]; reject(coded("lib-load"));
      };
      document.head.appendChild(el);
    });
    return loading[src];
  }

  /* Reject if `promise` makes no progress (via touch()) for IDLE_MS, or runs
     past TOTAL_MS. onTimeout lets the caller kill a wedged worker. */
  function watchdog(promise, onTimeout) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var idle = null, total = null;
      function arm() {
        clearTimeout(idle);
        idle = setTimeout(function () { fail(coded("timeout")); }, IDLE_MS);
      }
      function done(fn, v) {
        if (settled) return; settled = true;
        clearTimeout(idle); clearTimeout(total); fn(v);
      }
      function fail(e) {
        if (settled) return;
        if (onTimeout) { try { onTimeout(); } catch (_) {} }
        done(reject, e);
      }
      arm();
      total = setTimeout(function () { fail(coded("timeout")); }, TOTAL_MS);
      watchdog.touch = function () { if (!settled) arm(); };
      promise.then(function (v) { done(resolve, v); },
                   function (e) { done(reject, e); });
    });
  }

  var workers = {}, progressCb = null;
  function killWorker() {
    Object.keys(workers).forEach(function (k) {
      var w = workers[k];
      if (w && w.then) w.then(function (ww) { try { ww.terminate(); } catch (_) {} });
    });
    workers = {};
  }
  function getWorker(onProgress, langs) {
    progressCb = onProgress || progressCb;
    langs = langs || "ara+eng";
    if (!workers[langs]) {
      workers[langs] = loadScript(TESS).then(function () {
        if (!window.Tesseract) throw coded("lib-load");
        return window.Tesseract.createWorker(langs, 1, {
          workerPath: TESS_WORKER,
          corePath: TESS_CORE,
          /* no langPath: default jsDelivr best_int packs (much smaller) */
          logger: function (m) {
            watchdog.touch && watchdog.touch();
            if (progressCb && m && typeof m.progress === "number") {
              progressCb(m.status || "", m.progress);
            }
          }
        });
      }).catch(function (e) { delete workers[langs]; throw e; });
    }
    return workers[langs];
  }

  function isHeic(file) {
    return /heic|heif/i.test((file && file.type) || "") ||
           /\.(heic|heif)$/i.test((file && file.name) || "");
  }

  /* Decode any image the browser can show (Safari decodes HEIC natively),
     apply EXIF orientation, downscale to a phone-safe canvas. */
  function prepareImage(file) {
    var decode;
    if (typeof createImageBitmap !== "undefined") {
      decode = createImageBitmap(file, { imageOrientation: "from-image" })
        .catch(function () { return createImageBitmap(file); });
    } else {
      decode = Promise.reject(coded("decode"));
    }
    decode = decode.catch(function () {
      return new Promise(function (resolve, reject) {
        var url = URL.createObjectURL(file);
        var img = new Image();
        img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          reject(coded(isHeic(file) ? "heic" : "decode"));
        };
        img.src = url;
      });
    });
    return decode.then(function (bmp) {
      var w = bmp.naturalWidth || bmp.width, h = bmp.naturalHeight || bmp.height;
      if (!w || !h) throw coded(isHeic(file) ? "heic" : "decode");
      var scale = Math.min(1, MAX_DIM / Math.max(w, h));
      if (w * scale < MIN_WIDTH && w < MIN_WIDTH) scale = Math.min(2, MIN_WIDTH / w);
      var canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      if (bmp.close) bmp.close();
      return canvas;
    });
  }

  /* Recognize one image File/Blob. onProgress(status, 0..1). Rejects with a
     coded error (heic/decode/lib-load/timeout/ocr-failed/empty) — never hangs. */
  function recognizeImage(image, onProgress, langs) {
    var job = prepareImage(image).then(function (canvas) {
      if (onProgress) onProgress("preparing", 0.02);
      return getWorker(onProgress, langs).then(function (worker) {
        return worker.recognize(canvas);
      });
    }).then(function (res) {
      var text = (res && res.data && res.data.text) || "";
      if (!text.trim()) throw coded("empty");
      return text;
    }).catch(function (e) {
      if (e && e.code) throw e;
      throw coded("ocr-failed");
    });
    return watchdog(job, killWorker);
  }

  /* Scanned PDF: render up to 6 pages to canvas locally, OCR each page.
     Page canvases are capped near OCR width so Safari memory stays safe. */
  function recognizePdf(file, onProgress) {
    var job = loadScript(PDFJS).then(function () {
      if (!window.pdfjsLib) throw coded("lib-load");
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      return file.arrayBuffer();
    }).then(function (buf) {
      return window.pdfjsLib.getDocument({ data: buf }).promise;
    }).then(function (pdf) {
      var pages = Math.min(pdf.numPages, 6);
      var texts = [];
      var chain = Promise.resolve();
      var renderPage = function (n) {
        return pdf.getPage(n).then(function (page) {
          var base = page.getViewport({ scale: 1 });
          var scale = Math.min(2.2, 1700 / base.width);
          var viewport = page.getViewport({ scale: scale });
          var canvas = document.createElement("canvas");
          canvas.width = Math.round(viewport.width);
          canvas.height = Math.round(viewport.height);
          return page.render({ canvasContext: canvas.getContext("2d"), viewport: viewport }).promise
            .then(function () { return canvas; });
        });
      };
      for (var n = 1; n <= pages; n++) {
        (function (pageNo) {
          chain = chain.then(function () {
            if (onProgress) onProgress("page", (pageNo - 1) / pages);
            return renderPage(pageNo).then(function (canvas) {
              return getWorker(function (status, p) {
                if (onProgress) onProgress(status, ((pageNo - 1) + p) / pages);
              }).then(function (worker) { return worker.recognize(canvas); });
            }).then(function (res) {
              texts.push((res && res.data && res.data.text) || "");
            });
          });
        })(n);
      }
      return chain.then(function () {
        var text = texts.join("\n");
        if (!text.trim()) throw coded("empty");
        return text;
      });
    }).catch(function (e) {
      if (e && e.code) throw e;
      throw coded("ocr-failed");
    });
    return watchdog(job, killWorker);
  }

  var api = { recognizeImage: recognizeImage, recognizePdf: recognizePdf,
              prepareImage: prepareImage, killWorker: killWorker };
  if (typeof window !== "undefined") window.CVOcr = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
