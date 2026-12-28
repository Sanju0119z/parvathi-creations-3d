/* English-only language configuration for Parvathi Creations. */
(function () {
  "use strict";
  document.documentElement.lang = "en";
  document.documentElement.setAttribute("data-language", "en");
  window.changeLanguage = function () {
    document.documentElement.lang = "en";
    document.documentElement.setAttribute("data-language", "en");
    try { localStorage.removeItem("parvathiLanguage"); } catch (error) {}
    return "en";
  };
  function initialiseEnglish() {
    window.changeLanguage();
    document.dispatchEvent(new Event("parvathi-language-changed"));
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialiseEnglish, { once: true });
  } else {
    initialiseEnglish();
  }
})();
