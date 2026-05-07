(function () {
  const body = document.body;
  const modal = document.getElementById("media-modal");
  const modalBackdrop = modal.querySelector(".modal-backdrop");
  const closeButton = modal.querySelector(".modal-close");
  const videoWrap = modal.querySelector(".modal-video-wrap");
  const galleryWrap = modal.querySelector(".modal-gallery-wrap");
  const modalVideo = modal.querySelector(".modal-video");
  const modalTitles = modal.querySelectorAll(".modal-title");
  const modalMetas = modal.querySelectorAll(".modal-meta");
  const galleryImage = modal.querySelector(".gallery-image");
  const galleryCounter = modal.querySelector(".gallery-counter");
  const prevButton = modal.querySelector(".gallery-nav.prev");
  const nextButton = modal.querySelector(".gallery-nav.next");
  const heroTime = document.getElementById("hero-time");
  const heroVideo = document.querySelector(".hero__video");
  const cursor = document.querySelector(".cursor-dot");
  const interactiveTargets = document.querySelectorAll(".interactive-target");
  const workCards = document.querySelectorAll(".work-card");
  const photoCards = document.querySelectorAll(".photo-card");
  const revealItems = document.querySelectorAll(".reveal");
  const denoiseTargets = document.querySelectorAll(".denoise-target");

  let activeType = null;
  let activeGallery = { images: [], index: 0, title: "", meta: "" };
  let isTouchLike = window.matchMedia("(max-width: 640px)").matches;

  function setModalText(title, meta) {
    modalTitles.forEach((node) => {
      node.textContent = title;
    });
    modalMetas.forEach((node) => {
      node.textContent = meta;
    });
  }

  function openModal() {
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    body.classList.add("modal-open");
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    body.classList.remove("modal-open");

    if (activeType === "video") {
      modalVideo.pause();
      modalVideo.removeAttribute("src");
      modalVideo.load();
    }

    activeType = null;
    videoWrap.hidden = true;
    galleryWrap.hidden = true;
  }

  function openVideoModal(videoSrc, title, meta) {
    activeType = "video";
    setModalText(title, meta);
    videoWrap.hidden = false;
    galleryWrap.hidden = true;
    modalVideo.src = videoSrc;
    modalVideo.volume = 1;
    modalVideo.currentTime = 0;
    openModal();
    modalVideo.play().catch(() => {});
  }

  function updateGalleryFrame() {
    const { images, index, title, meta } = activeGallery;
    if (!images.length) return;
    galleryImage.src = images[index];
    galleryImage.alt = `${title} image ${index + 1}`;
    galleryCounter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(images.length).padStart(2, "0")}`;
    setModalText(title, meta);
  }

  function openGalleryModal(images, title, meta, startIndex) {
    activeType = "gallery";
    activeGallery = {
      images,
      index: startIndex || 0,
      title,
      meta
    };

    videoWrap.hidden = true;
    galleryWrap.hidden = false;
    updateGalleryFrame();
    openModal();
  }

  function stepGallery(direction) {
    if (activeType !== "gallery") return;
    const length = activeGallery.images.length;
    activeGallery.index = (activeGallery.index + direction + length) % length;
    updateGalleryFrame();
  }

  function bindModalEvents() {
    closeButton.addEventListener("click", closeModal);
    modalBackdrop.addEventListener("click", closeModal);
    prevButton.addEventListener("click", () => stepGallery(-1));
    nextButton.addEventListener("click", () => stepGallery(1));

    document.addEventListener("keydown", (event) => {
      if (!modal.classList.contains("is-open")) return;

      if (event.key === "Escape") {
        closeModal();
      } else if (event.key === "ArrowRight") {
        stepGallery(1);
      } else if (event.key === "ArrowLeft") {
        stepGallery(-1);
      }
    });
  }

  function setupTicker() {
    if (!heroTime) return;

    function tick() {
      const now = new Date();
      const time = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Europe/Moscow"
      });
      heroTime.textContent = time;
    }

    tick();
    setInterval(tick, 60000);
  }

  function setupScrollParallax() {
    if (!heroVideo) return;

    let lastY = window.scrollY;
    let current = 0;
    let rafId = null;

    function animate() {
      current += (lastY - current) * 0.08;
      heroVideo.style.transform = `translate3d(0, ${current * 0.12}px, 0) scale(1.02)`;
      rafId = requestAnimationFrame(animate);
    }

    window.addEventListener("scroll", () => {
      lastY = window.scrollY;
    }, { passive: true });

    rafId = requestAnimationFrame(animate);

    window.addEventListener("beforeunload", () => {
      if (rafId) cancelAnimationFrame(rafId);
    });
  }

  function setupCursor() {
    if (!cursor || isTouchLike) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let currentX = mouseX;
    let currentY = mouseY;

    document.addEventListener("mousemove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
    });

    interactiveTargets.forEach((target) => {
      target.addEventListener("mouseenter", () => cursor.classList.add("is-active"));
      target.addEventListener("mouseleave", () => cursor.classList.remove("is-active"));
    });

    function loop() {
      currentX += (mouseX - currentX) * 0.16;
      currentY += (mouseY - currentY) * 0.16;
      cursor.style.left = `${currentX}px`;
      cursor.style.top = `${currentY}px`;
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  function setupReveals() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const revealParent = entry.target;
        const siblings = Array.from(revealParent.parentElement.children).filter((node) =>
          node.classList && node.classList.contains("reveal")
        );
        const index = Math.max(0, siblings.indexOf(revealParent));
        revealParent.style.transitionDelay = `${index * 60}ms`;
        revealParent.classList.add("is-visible");
        observer.unobserve(revealParent);
      });
    }, {
      threshold: 0.2,
      rootMargin: "0px 0px -10% 0px"
    });

    revealItems.forEach((item) => observer.observe(item));
  }

  function setupVideoCards() {
    workCards.forEach((card) => {
      const previewVideo = card.querySelector("video");
      const src = card.dataset.videoSrc;
      const title = card.dataset.title;
      const meta = card.dataset.meta;

      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Open video project ${title}`);

      if (!isTouchLike) {
        card.addEventListener("mouseenter", () => {
          card.classList.add("is-playing");
          previewVideo.play().catch(() => {});
        });
        card.addEventListener("mouseleave", () => {
          card.classList.remove("is-playing");
          previewVideo.pause();
          previewVideo.currentTime = 0;
        });
      }

      card.addEventListener("click", () => {
        openVideoModal(src, title, meta);
      });

      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openVideoModal(src, title, meta);
        }
      });
    });
  }

  function setupPhotoCards() {
    photoCards.forEach((card) => {
      const series = card.dataset.series;
      const description = card.dataset.description;
      const images = JSON.parse(card.dataset.images || "[]");

      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Open photo series ${series}`);

      card.addEventListener("click", () => {
        openGalleryModal(images, series, description, 0);
      });

      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openGalleryModal(images, series, description, 0);
        }
      });
    });
  }

  function setupSwipe() {
    let touchStartX = 0;
    let touchEndX = 0;

    galleryImage.addEventListener("touchstart", (event) => {
      touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });

    galleryImage.addEventListener("touchend", (event) => {
      touchEndX = event.changedTouches[0].screenX;
      const delta = touchEndX - touchStartX;
      if (Math.abs(delta) < 40) return;
      if (delta < 0) stepGallery(1);
      if (delta > 0) stepGallery(-1);
    }, { passive: true });
  }

  function setupResizeMode() {
    const media = window.matchMedia("(max-width: 640px)");
    media.addEventListener("change", (event) => {
      isTouchLike = event.matches;
    });
  }

  function setupDenoiseReveal() {
    if (!denoiseTargets.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        if (target.dataset.revealed === "true") return;
        target.dataset.revealed = "true";
        target.classList.add("is-denoised");
        observer.unobserve(target);
      });
    }, { threshold: 0.2 });

    denoiseTargets.forEach((node) => observer.observe(node));
  }

  function setupTitleSweep() {
    const targets = document.querySelectorAll('.title-sweep');
    if (!targets.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        if (target.dataset.swept === "1") return;
        target.dataset.swept = "1";
        target.classList.add('is-sweeping');
        target.addEventListener('animationend', function onEnd() {
          target.classList.remove('is-sweeping');
          target.classList.add('is-swept');
          target.removeEventListener('animationend', onEnd);
        });
        observer.unobserve(target);
      });
    }, {
      threshold: 0.4,
      rootMargin: '0px 0px -10% 0px'
    });
    targets.forEach((target) => observer.observe(target));
  }

  bindModalEvents();
  setupTicker();
  setupScrollParallax();
  setupCursor();
  setupReveals();
  setupVideoCards();
  // Photo cards now use the dedicated lightbox binding.
  setupSwipe();
  setupResizeMode();
  setupDenoiseReveal();
  setupTitleSweep();
})();

/* ===== Появление блоков при скролле ===== */
(function () {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  items.forEach((el) => io.observe(el));
})();

/* ===== Reveal on scroll ===== */
(function () {
  const auto = document.querySelectorAll('main > section:not(#hero)');
  auto.forEach(el => {
    if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
})();

/* ===== Underline headings on scroll-in ===== */
(function () {
  const heads = document.querySelectorAll('h1, h2, h3');
  if (!heads.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-underlined');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  heads.forEach(h => io.observe(h));
})();

/* ===== Light parallax for images ===== */
(function () {
  if (window.matchMedia('(max-width: 768px)').matches) return;
  const items = document.querySelectorAll('.photoshoots img, .photo img, .about img');
  if (!items.length) return;

  let ticking = false;
  function update() {
    const vh = window.innerHeight;
    items.forEach(img => {
      const r = img.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const progress = (r.top + r.height / 2 - vh / 2) / vh;
      const shift = progress * -18;
      // не трогаем картинки, которые ещё анимируются reveal'ом
      if (img.closest('[data-reveal]:not(.is-visible)')) return;
      img.style.transform = `translate3d(0, ${shift}px, 0) scale(1.06)`;
    });
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
})();

/* ===== Hover preview для видео работ ===== */
(function () {
  const videos = document.querySelectorAll('.work-card video');
  if (!videos.length) return;

  videos.forEach(v => {
    const originalPoster = v.getAttribute('poster');
    const card = v.closest('.work-card');
    if (!card) return;

    card.addEventListener('mouseenter', () => {
      v.play().catch(() => {});
    });

    card.addEventListener('mouseleave', () => {
      v.pause();
      v.currentTime = 0;
      if (originalPoster) {
        v.removeAttribute('poster');
        v.load();
        v.setAttribute('poster', originalPoster);
      }
    });
  });
})();

/* ===== Process cards toggle (top + bottom buttons) ===== */
(function () {
  const cards = document.querySelectorAll('.process .pcard');
  if (!cards.length) return;

  function setLabel(card, isOpen) {
    const top = card.querySelector('.pcard__toggle');
    if (top && top.firstChild) {
      top.firstChild.nodeValue = isOpen ? 'Свернуть ' : 'Развернуть ';
    }
    const head = card.querySelector('.pcard__head');
    if (head) head.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  function toggle(card, anchor) {
    const beforeY = (anchor || card).getBoundingClientRect().top;
    card.classList.toggle('is-open');
    setLabel(card, card.classList.contains('is-open'));
    requestAnimationFrame(() => {
      const afterY = (anchor || card).getBoundingClientRect().top;
      const delta = afterY - beforeY;
      if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'auto' });
    });
  }

  cards.forEach(card => {
    const head = card.querySelector('.pcard__head');
    if (head) {
      head.addEventListener('click', e => {
        e.preventDefault();
        toggle(card, head);
      });
    }

    const bottom = card.querySelector('.pcard__toggleBottom');
    if (bottom) {
      bottom.addEventListener('click', e => {
        e.stopPropagation();
        e.preventDefault();
        toggle(card, head);
        requestAnimationFrame(() => {
          card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    }
  });

  // начальное состояние
  cards.forEach(c => setLabel(c, false));
})();

/* ===== Плавная прокрутка по якорям ===== */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ===== Плавающая кнопка "Наверх" ===== */
(function () {
  const btn = document.getElementById('scroll-top');
  if (!btn) return;

  const onScroll = () => {
    if (window.scrollY > window.innerHeight * 0.8) {
      btn.classList.add('is-visible');
    } else {
      btn.classList.remove('is-visible');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ===== Magnetic buttons ===== */
(function () {
  if (window.matchMedia('(hover: none)').matches) return;

  const magnets = document.querySelectorAll('.magnetic');
  const STRENGTH = 0.35;
  const INNER_STRENGTH = 0.6;

  magnets.forEach((btn) => {
    const inner = btn.firstElementChild;
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * STRENGTH}px, ${y * STRENGTH}px)`;
      if (inner) {
        inner.style.transform = `translate(${x * STRENGTH * INNER_STRENGTH}px, ${y * STRENGTH * INNER_STRENGTH}px)`;
      }
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
      if (inner) inner.style.transform = '';
    });
  });
})();

/* ===== Lightbox для досок Process ===== */
(function () {
  const lb = document.getElementById("lightbox");
  if (!lb) return;

  const img = document.getElementById("lb-img");
  const stage = lb.querySelector(".lightbox__stage");
  const btnClose = lb.querySelector(".lightbox__close");
  const btnPrev = lb.querySelector(".lightbox__nav--prev");
  const btnNext = lb.querySelector(".lightbox__nav--next");
  const elCurrent = document.getElementById("lb-current");
  const elTotal = document.getElementById("lb-total");

  let group = [];
  let index = 0;
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let isOpen = false;
  let isDragging = false;
  let dragStart = { x: 0, y: 0, tx: 0, ty: 0 };
  let touchState = null;
  let openTimer = null;
  let clickTimer = null;
  let previousBodyOverflow = "";

  const MIN_SCALE = 1;
  const MAX_SCALE = 5;
  const CLICK_DELAY = 250;

  function getBaseSize() {
    const stageRect = stage.getBoundingClientRect();
    const nw = img.naturalWidth || 1;
    const nh = img.naturalHeight || 1;
    const fit = Math.min((stageRect.width * 0.92) / nw, (stageRect.height * 0.92) / nh, 1);
    return {
      stageW: stageRect.width,
      stageH: stageRect.height,
      baseW: nw * fit,
      baseH: nh * fit
    };
  }

  function clampPan() {
    if (scale <= 1) {
      tx = 0;
      ty = 0;
      return;
    }
    const { stageW, stageH, baseW, baseH } = getBaseSize();
    const scaledW = baseW * scale;
    const scaledH = baseH * scale;
    const maxAbsX = stageW / 2 + scaledW * 0.3;
    const maxAbsY = stageH / 2 + scaledH * 0.3;
    tx = Math.max(-maxAbsX, Math.min(maxAbsX, tx));
    ty = Math.max(-maxAbsY, Math.min(maxAbsY, ty));
  }

  function applyTransform() {
    img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    lb.classList.toggle("is-zoomed", scale > 1);
  }

  function resetZoom() {
    scale = 1;
    tx = 0;
    ty = 0;
    applyTransform();
  }

  function updateCounter() {
    elCurrent.textContent = String(index + 1);
    elTotal.textContent = String(group.length);
    const hideNav = group.length < 2;
    btnPrev.hidden = hideNav;
    btnNext.hidden = hideNav;
  }

  function loadImage(item, animateIn) {
    img.style.opacity = "0";
    const nextSrc = item.full || item.src;

    const onLoadDone = () => {
      resetZoom();
      if (animateIn) {
        img.style.transform = "translate(0px, 0px) scale(0.95)";
        requestAnimationFrame(() => {
          img.style.opacity = "1";
          applyTransform();
        });
      } else {
        requestAnimationFrame(() => {
          img.style.opacity = "1";
        });
      }
    };

    img.onload = onLoadDone;
    img.alt = item.alt || "";
    img.src = nextSrc;
  }

  function show(nextIndex) {
    if (!group.length) return;
    index = (nextIndex + group.length) % group.length;
    lb.classList.remove("is-fullscreen");
    updateCounter();
    loadImage(group[index], false);
  }

  function open(items, startIndex) {
    if (!items.length) return;
    group = items;
    index = startIndex;
    isOpen = true;

    if (openTimer) clearTimeout(openTimer);
    lb.style.display = "block";
    requestAnimationFrame(() => lb.classList.add("is-open"));
    lb.setAttribute("aria-hidden", "false");
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    updateCounter();
    loadImage(group[index], true);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    isDragging = false;
    if (clickTimer) {
      clearTimeout(clickTimer);
      clickTimer = null;
    }
    lb.classList.remove("is-dragging", "is-zoomed", "is-open", "is-fullscreen");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = previousBodyOverflow;
    resetZoom();
    openTimer = window.setTimeout(() => {
      lb.style.display = "none";
    }, 200);
  }

  function zoomAt(factor, clientX, clientY) {
    const prevScale = scale;
    scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * factor));
    if (scale === prevScale) return;

    const rect = img.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const ratio = scale / prevScale;
    tx = (tx - dx) * ratio + dx;
    ty = (ty - dy) * ratio + dy;

    clampPan();
    applyTransform();
  }

  function toggleFullscreen() {
    lb.classList.toggle("is-fullscreen");
  }

  function bindZoomable() {
    document.querySelectorAll("[data-lightbox-group]").forEach((groupNode) => {
      const imgs = Array.from(groupNode.querySelectorAll("img"));
      if (!imgs.length) return;

      let items = [];
      const dataImages = groupNode.dataset.images;
      if (dataImages) {
        try {
          const parsed = JSON.parse(dataImages);
          if (Array.isArray(parsed) && parsed.length) {
            const fallbackAlt = imgs[0]?.getAttribute("alt") || "";
            items = parsed.map((src) => ({
              src: String(src),
              full: "",
              alt: fallbackAlt
            }));
          }
        } catch (_) {
          items = [];
        }
      }

      if (!items.length) {
        items = imgs.map((el) => ({
          src: el.getAttribute("src") || "",
          full: el.dataset.full || "",
          alt: el.getAttribute("alt") || ""
        }));
      }

      imgs.forEach((el, i) => {
        const fullSrc = el.dataset.full || el.getAttribute("src") || "";
        const startIndex = items.findIndex((item) => (item.full || item.src) === fullSrc);
        const targetIndex = startIndex >= 0 ? startIndex : Math.min(i, items.length - 1);
        el.classList.add("zoomable");
        el.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          open(items, targetIndex);
        });
      });
    });
  }

  bindZoomable();

  btnClose.addEventListener("click", close);
  btnPrev.addEventListener("click", () => show(index - 1));
  btnNext.addEventListener("click", () => show(index + 1));

  lb.addEventListener("click", (event) => {
    if (event.target === lb || event.target === stage) close();
  });

  document.addEventListener("keydown", (event) => {
    if (!isOpen) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });

  stage.addEventListener("wheel", (event) => {
    if (!isOpen) return;
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.2 : 1 / 1.2;
    zoomAt(factor, event.clientX, event.clientY);
  }, { passive: false });

  stage.addEventListener("dblclick", (event) => {
    if (!isOpen) return;
    if (clickTimer) {
      clearTimeout(clickTimer);
      clickTimer = null;
    }
    if (scale === 1) zoomAt(2, event.clientX, event.clientY);
    else resetZoom();
  });

  img.addEventListener("click", () => {
    if (!isOpen) return;
    if (scale > 1) return;
    if (clickTimer) return;
    clickTimer = setTimeout(() => {
      clickTimer = null;
      toggleFullscreen();
    }, CLICK_DELAY);
  });

  stage.addEventListener("mousedown", (event) => {
    if (!isOpen || scale <= 1) return;
    isDragging = true;
    lb.classList.add("is-dragging");
    dragStart = { x: event.clientX, y: event.clientY, tx, ty };
  });

  window.addEventListener("mousemove", (event) => {
    if (!isDragging) return;
    tx = dragStart.tx + (event.clientX - dragStart.x);
    ty = dragStart.ty + (event.clientY - dragStart.y);
    clampPan();
    applyTransform();
  });

  window.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    lb.classList.remove("is-dragging");
  });

  stage.addEventListener("touchstart", (event) => {
    if (!isOpen) return;
    if (event.touches.length === 2) {
      const [a, b] = event.touches;
      touchState = {
        mode: "pinch",
        startDist: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
        startScale: scale,
        cx: (a.clientX + b.clientX) / 2,
        cy: (a.clientY + b.clientY) / 2
      };
    } else if (event.touches.length === 1 && scale > 1) {
      touchState = {
        mode: "drag",
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
        startTx: tx,
        startTy: ty
      };
    } else {
      touchState = null;
    }
  }, { passive: true });

  stage.addEventListener("touchmove", (event) => {
    if (!isOpen || !touchState) return;
    if (touchState.mode === "pinch" && event.touches.length === 2) {
      const [a, b] = event.touches;
      const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, touchState.startScale * (dist / touchState.startDist)));
      const ratio = newScale / scale;
      const rect = img.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = touchState.cx - cx;
      const dy = touchState.cy - cy;
      tx = (tx - dx) * ratio + dx;
      ty = (ty - dy) * ratio + dy;
      scale = newScale;
      if (scale === 1) {
        tx = 0;
        ty = 0;
      }
      clampPan();
      applyTransform();
      event.preventDefault();
    } else if (touchState.mode === "drag" && event.touches.length === 1) {
      tx = touchState.startTx + (event.touches[0].clientX - touchState.x);
      ty = touchState.startTy + (event.touches[0].clientY - touchState.y);
      clampPan();
      applyTransform();
      event.preventDefault();
    }
  }, { passive: false });

  stage.addEventListener("touchend", () => {
    touchState = null;
    isDragging = false;
    lb.classList.remove("is-dragging");
  });

  window.addEventListener("resize", () => {
    if (!isOpen) return;
    clampPan();
    applyTransform();
  });
})();
