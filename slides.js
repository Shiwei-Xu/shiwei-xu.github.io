const track = document.querySelector(".track");
if (track) {
  const dots = document.querySelector(".dots");
  const slides = Array.from(track.querySelectorAll(":scope > a > img"), photo => photo.parentElement);
  let active = 0;
  let timer;
  function show(index) {
    active = index;
    track.style.transform = "translateX(-" + index * 100 + "%)";
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      dots.children[i].setAttribute("aria-pressed", String(i === index));
    });
  }
  function play() {
    clearInterval(timer);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      timer = setInterval(() => show((active + 1) % slides.length), 5000);
  }
  slides.forEach((slide, i) => {
    const photo = slide.querySelector("img");
    const backing = document.createElement("canvas");
    backing.setAttribute("aria-hidden", "true");
    slide.prepend(backing);

    function extendEdges() {
      const w = photo.naturalWidth, h = photo.naturalHeight;
      if (!w || !slide.clientWidth) return;
      const width = backing.width = slide.clientWidth;
      const height = backing.height = slide.clientHeight;
      const scale = Math.min(width / w, height / h, 1);
      const x = (width - w * scale) / 2, y = (height - h * scale) / 2;
      const ctx = backing.getContext("2d");
      // Flat diagram backgrounds need no photographic texture.
      if (slide.dataset.backdrop) {
        ctx.fillStyle = slide.dataset.backdrop;
        ctx.fillRect(0, 0, width, height);
        return;
      }

      const pw = w * scale, ph = h * scale;
      // Average a narrow border band into a low-frequency colour field.
      const band = document.createElement("canvas");
      const painter = band.getContext("2d");
      function extend(sx, sy, sw, sh, dx, dy, dw, dh, vertical) {
        if (dw <= 0 || dh <= 0) return;
        band.width = vertical ? 1 : 8;
        band.height = vertical ? 8 : 1;
        painter.imageSmoothingQuality = "high";
        painter.drawImage(photo, sx, sy, sw, sh, 0, 0, band.width, band.height);
        ctx.drawImage(band, dx, dy, dw, dh);
      }
      ctx.drawImage(photo, x, y, pw, ph);
      const bw = Math.max(1, Math.round(w * 0.035));
      const bh = Math.max(1, Math.round(h * 0.035));
      if (x > 0) {
        extend(0, 0, bw, h, 0, 0, x + 10, height, true);
        extend(w - bw, 0, bw, h, width - x - 10, 0, x + 10, height, true);
      }
      if (y > 0) {
        extend(0, 0, w, bh, 0, 0, width, y + 3, false);
        extend(0, h - bh, w, bh, 0, height - y - 3, width, y + 3, false);
      }
    }
    photo.addEventListener("load", extendEdges);
    new ResizeObserver(extendEdges).observe(slide);
    extendEdges();
    const button = document.createElement("button");
    button.setAttribute("aria-label", slide.querySelector("img").alt);
    button.onclick = () => { show(i); play(); };
    dots.append(button);
  });
  show(0);
  play();
}
