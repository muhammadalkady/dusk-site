// Dusk's pages in the reader's language. In <head>, after this file:
//   const pageWords = duskWords({ lang: { key: text } });
// takes the first of Safari's languages (or ?lang=) the page has, else
// English, which is the page's own text; sets the page's language and
// direction; and hides its text until duskPut(pageWords), just before
// </body>, puts the words in, so the English never shows first, even when
// Safari paints a page still loading. The words are i18n/site_strings.py's and
// i18n/support_strings.py's, written into each page by i18n/generate.py.
// Elements name their words with data-t (text), data-t-html (text with a link
// or bold words, written by us) or data-t-alt (an image's description).

globalThis.duskWords = (strings) => {
  const wanted = [new URLSearchParams(location.search).get("lang"), ...navigator.languages];
  const has = (tag) => {
    const [base, ...rest] = tag.split("-");
    if (base === "en") return "en";
    if (base === "zh") return /Hant|TW|HK|MO/i.test(rest.join("-")) ? "zh-Hant" : "zh-Hans";
    if (base === "pt") return "pt-BR";
    return strings[base] ? base : null;
  };
  const lang = wanted.filter(Boolean).map(has).find(Boolean);
  const words = strings[lang];
  if (!words) return null;
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === "ar" ? "rtl" : "ltr";
  root.classList.add("translating");
  document.title = words.title;
  return words;
};

globalThis.duskPut = (words) => {
  if (!words) return;
  for (const node of document.querySelectorAll("[data-t]")) node.textContent = words[node.dataset.t];
  for (const node of document.querySelectorAll("[data-t-html]")) node.innerHTML = words[node.dataset.tHtml];
  for (const node of document.querySelectorAll("[data-t-alt]")) node.alt = words[node.dataset.tAlt];
  document.documentElement.classList.remove("translating");
};
