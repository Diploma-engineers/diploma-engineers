/* Universal shared-header loader.
   Add <div id="header"></div> where the header should appear, then include:
   <script src="header-loader.js"></script>
*/
(() => {
  if (window.DiplomaEngineersHeader) return;

  async function load() {
    const target = document.getElementById("header");
    if (!target) return;

    try {
      const response = await fetch(new URL("./header.html", document.baseURI), {
        cache: "no-cache"
      });
      if (!response.ok) throw new Error("header.html returned " + response.status);

      const html = await response.text();
      const parsed = new DOMParser().parseFromString(html, "text/html");

      // Insert only header fragment and its scoped CSS.
      target.innerHTML = parsed.body.innerHTML;

      // Ensure Firebase/auth module is initialized only after markup exists.
      if (!window.__deHeaderAuthImport) {
        window.__deHeaderAuthImport = import(new URL("./header-auth.js", document.baseURI).href);
      }
      await window.__deHeaderAuthImport;

      // Reinitialize Bootstrap toggler if Bootstrap bundle is present.
      if (window.bootstrap) {
        target.querySelectorAll('[data-bs-toggle="collapse"]').forEach(el => {
          try { window.bootstrap.Collapse.getOrCreateInstance(
            document.querySelector(el.getAttribute("data-bs-target")),
            { toggle: false }
          ); } catch (_) {}
        });
      }
    } catch (error) {
      console.error("[Diploma Engineers Header]", error);
      target.innerHTML = '<div style="padding:10px;color:#b91c1c">Header could not load. Check header.html, header-loader.js and header-auth.js are in the same folder.</div>';
    }
  }

  window.DiplomaEngineersHeader = { load };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", load, { once: true });
  } else {
    load();
  }
})();
