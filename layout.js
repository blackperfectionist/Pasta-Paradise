const NAV_LINKS = [
  { page: "home", href: "index.html", label: "Acasa" },
  { page: "recipes", href: "recipes.html", label: "Retete &amp; Categorii" },
  { page: "tehnici", href: "tehnici.html", label: "Tehnici de Gatire" },
  { page: "ghid-paste", href: "ghid-paste.html", label: "Ghid de Paste" },
  { page: "contact", href: "contact.html", label: "Contact" }
];

function headerMarkup(currentPage) {
  const links = NAV_LINKS.map(
    (link) =>
      `<a class="${link.page === currentPage ? "active" : ""}" href="${link.href}">${link.label}</a>`
  ).join("\n        ");

  return `
    <a class="brand" href="index.html">Pasta Paradise</a>
    <nav class="menu">
      ${links}
    </nav>
  `;
}

function renderLayout() {
  const page = document.body.dataset.page;

  const header = document.querySelector("header.topbar");
  if (header) header.innerHTML = headerMarkup(page);

  const footerText = document.body.dataset.footer;
  const footer = document.querySelector("footer.footer");
  if (footer && footerText) footer.textContent = footerText;
}

renderLayout();
