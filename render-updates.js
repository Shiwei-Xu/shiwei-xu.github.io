(() => {
  const data = window.siteUpdates;
  if (!data) return;
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function link(text, url) {
    const node = element("a", text);
    node.href = url;
    return node;
  }
  function image(src, alt) {
    const node = element("img");
    node.src = src;
    node.alt = alt;
    return node;
  }
  function citation(paper) {
    const fragment = document.createDocumentFragment();
    for (const part of paper.authors.split(/(\bXu S[†*]*)/)) {
      fragment.append(/^Xu S[†*]*$/.test(part) ? element("strong", part) : part);
    }
    fragment.append(". " + paper.journal + ", " + paper.year);
    return fragment;
  }
  const track = document.querySelector(".track");
  if (track) {
    track.replaceChildren(...data.slides.map(slide => {
      const anchor = link("", slide.url || slide.image);
      if (slide.backdrop) anchor.dataset.backdrop = slide.backdrop;
      anchor.append(image(slide.image, slide.alt));
      return anchor;
    }));
    const heading = document.querySelector(".fp_news_box h4");
    const news = document.createDocumentFragment();
    for (const item of data.news) {
      const section = element("section", "", "news-item");
      section.append(element("div", item.date, "fp_news_date"), item.text);
      if (item.url) section.append(" ", link(item.linkText || "Read more", item.url));
      news.append(section, element("div", "", "h15"));
    }
    heading.after(news);
  }
  const list = document.querySelector("#selected-papers");
  const archive = document.querySelector("#publications");
  for (const p of [...data.papers].reverse()) {
    if (list && p.featured) {
      const row = element("li");
      row.append(link(p.title, p.url), element("br"), citation(p));
      const next = [...list.children].find(item => Number(item.textContent.match(/(\d{4})$/)?.[1]) <= p.year);
      list.insertBefore(row, next || null);
    }
    if (!archive) continue;
    const years = [...document.querySelectorAll(".publication-year")];
    let section = years.find(node => Number(node.firstElementChild.textContent) === p.year);
    if (!section) {
      section = element("section", "", "publication-year");
      section.append(element("h3", String(p.year)));
      const next = years.find(node => Number(node.firstElementChild.textContent) < p.year);
      if (next) next.before(section);
      else years.at(-1).after(section);
    }
    const box = element("div", "", "paper-box");
    const figure = element("div", "", "paper-box-image");
    figure.append(element("div", p.shortJournal, "badge"));
    if (p.image) {
      const img = image(p.image, p.title);
      img.style.width = "100%";
      figure.append(img);
    }
    const body = element("div", "", "paper-box-text");
    const title = element("p"), authors = element("p");
    title.append(link(p.title, p.url));
    authors.append(citation(p));
    body.append(title, authors);
    box.append(figure, body);
    section.firstElementChild.after(box);
  }
})();
