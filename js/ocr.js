/* Seera CV — free on-device OCR (Tesseract.js, Arabic+English) and scanned-PDF
   rendering (PDF.js). Libraries load lazily from jsDelivr only when the user
   imports an image or a scanned PDF; the file itself never leaves the device.
   Cloud AI stays an optional, consent-only fallback in app.js. */
(function () {
  "use strict";
  var CDN = "https://cdn.jsdelivr.net/npm/";
  var TESS = CDN + "tesseract.js@5.1.1/dist/tesseract.min.js";
  var TESS_WORKER = CDN + "tesseract.js@5.1.1/dist/worker.min.js";
  var TESS_CORE = CDN + "tesseract.js-core@5.1.1";
  var TESS_LANG = "https://tessdata.projectnaptha.com/4.0.0";
  var PDFJS = CDN + "pdfjs-dist@3.11.174/build/pdf.min.js";
  var PDFJS_WORKER = CDN + "pdfjs-dist@3.11.174/build/pdf.worker.min.js";

  var loading = {};
  function loadScript(src) {
    if (loading[src]) return loading[src];
    loading[src] = new Promise(function (resolve, reject) {
      var el = document.createElement("script");
      el.src = src; el.async = true;
      el.onload = resolve;
      el.onerror = function () { delete loading[src]; reject(new Error("lib-load")); };
      document.head.appendChild(el);
    });
    return loading[src];
  }

  var workerPromise = null;
  function getWorker(onProgress) {
    if (!workerPromise) {
      workerPromise = loadScript(TESS).then(function () {
        if (!window.Tesseract) throw new Error("lib-load");
        return window.Tesseract.createWorker("ara+eng", 1, {
          workerPath: TESS_WORKER,
          corePath: TESS_CORE,
          langPath: TESS_LANG,
          logger: function (m) {
            if (onProgress && m && typeof m.progress === "number") {
              onProgress(m.status || "", m.progress);
            }
          }
        });
      }).catch(function (e) { workerPromise = null; throw e; });
    }
    return workerPromise;
  }

  /* Recognize one image File/Blob/canvas. onProgress(status, 0..1). */
  function recognizeImage(image, onProgress) {
    return getWorker(onProgress).then(function (worker) {
      return worker.recognize(image).then(function (res) {
        return (res && res.data && res.data.text) || "";
      });
    });
  }

  /* Scanned PDF: render up to 6 pages to canvas locally, OCR each page. */
  function recognizePdf(file, onProgress) {
    return loadScript(PDFJS).then(function () {
      if (!window.pdfjsLib) throw new Error("lib-load");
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
          var viewport = page.getViewport({ scale: 2 });
          var canvas = document.createElement("canvas");
          canvas.width = viewport.width; canvas.height = viewport.height;
          return page.render({ canvasContext: canvas.getContext("2d"), viewport: viewport }).promise
            .then(function () { return canvas; });
        });
      };
      for (var n = 1; n <= pages; n++) {
        (function (pageNo) {
          chain = chain.then(function () {
            if (onProgress) onProgress("page", (pageNo - 1) / pages);
            return renderPage(pageNo).then(function (canvas) {
              return recognizeImage(canvas, function (status, p) {
                if (onProgress) onProgress(status, ((pageNo - 1) + p) / pages);
              });
            }).then(function (text) { texts.push(text); });
          });
        })(n);
      }
      return chain.then(function () { return texts.join("\n"); });
    });
  }

  var api = { recognizeImage: recognizeImage, recognizePdf: recognizePdf };
  if (typeof window !== "undefined") window.CVOcr = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
