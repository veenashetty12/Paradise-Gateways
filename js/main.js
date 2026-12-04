const SLIDE_IMAGES = [
  "images/img1.jpg",
  "images/img2.jpg",
  "images/img3.jpg",
  "images/img4.jpg",
  "images/img5.jpg",
  "images/img6.jpeg",
  "images/img7.jpg",
  "images/img8.jpg",
  "images/img9.jpg",
  "images/img10.jpg",
];

class HeroSlideshow {
  constructor(root, images, intervalMs = 5000) {
    this.root = root;
    this.images = images;
    this.intervalMs = intervalMs;
    this.currentIndex = 0;
    this.timer = null;

    this.slidesContainer = root.querySelector(".hero-slides");
    this.dotsContainer = root.querySelector("#slideDots");
    this.prevBtn = root.querySelector("#prevSlide");
    this.nextBtn = root.querySelector("#nextSlide");

    this.init();
  }

  init() {
    if (!this.slidesContainer || this.images.length === 0) return;

    this.slides = this.images.map((src, index) => {
      const slide = document.createElement("div");
      slide.className = `hero-slide${index === 0 ? " active" : ""}`;
      slide.style.backgroundImage = `url('${src}')`;
      this.slidesContainer.appendChild(slide);
      return slide;
    });

    this.dots = this.images.map((_, index) => {
      const dot = document.createElement("button");
      dot.className = `slide-dot${index === 0 ? " active" : ""}`;
      dot.type = "button";
      dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
      dot.addEventListener("click", () => {
        this.goTo(index);
        this.restart();
      });
      this.dotsContainer?.appendChild(dot);
      return dot;
    });

    this.prevBtn?.addEventListener("click", () => {
      this.prev();
      this.restart();
    });

    this.nextBtn?.addEventListener("click", () => {
      this.next();
      this.restart();
    });

    this.root.addEventListener("mouseenter", () => this.stop());
    this.root.addEventListener("mouseleave", () => this.start());

    this.start();
  }

  goTo(index) {
    const total = this.slides.length;
    this.slides[this.currentIndex].classList.remove("active");
    this.dots[this.currentIndex]?.classList.remove("active");

    this.currentIndex = (index + total) % total;

    this.slides[this.currentIndex].classList.add("active");
    this.dots[this.currentIndex]?.classList.add("active");
  }

  next() {
    this.goTo(this.currentIndex + 1);
  }

  prev() {
    this.goTo(this.currentIndex - 1);
  }

  start() {
    this.stop();
    this.timer = window.setInterval(() => this.next(), this.intervalMs);
  }

  restart() {
    this.start();
  }

  stop() {
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

class QuickViewModal {
  constructor() {
    this.backdrop = document.createElement("div");
    this.backdrop.className = "modal-backdrop";
    this.backdrop.hidden = true;
    this.backdrop.setAttribute("role", "dialog");
    this.backdrop.setAttribute("aria-modal", "true");

    this.backdrop.innerHTML = `
      <div class="modal-dialog">
        <button type="button" class="modal-close" aria-label="Close modal">&times;</button>
        <div class="modal-media"><img src="" alt=""></div>
        <div class="modal-body">
          <h2></h2>
          <p></p>
        </div>
      </div>
    `;

    document.body.appendChild(this.backdrop);

    this.imgEl = this.backdrop.querySelector(".modal-media img");
    this.titleEl = this.backdrop.querySelector(".modal-body h2");
    this.descEl = this.backdrop.querySelector(".modal-body p");

    this.backdrop.querySelector(".modal-close").addEventListener("click", () => this.close());
    this.backdrop.addEventListener("click", (event) => {
      if (event.target === this.backdrop) this.close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !this.backdrop.hidden) this.close();
    });
  }

  open({ title, description, image }) {
    this.imgEl.src = image;
    this.imgEl.alt = title;
    this.titleEl.textContent = title;
    this.descEl.textContent = description;
    this.backdrop.hidden = false;
  }

  close() {
    this.backdrop.hidden = true;
  }
}

class TripPlanner {
  constructor(modal) {
    this.STORAGE_KEY = "paradise_gateways_trip";
    this.modal = modal;
    this.countBadge = document.querySelector("#tripCount");
    this.toggleBtn = document.querySelector("#tripToggle");
    this.saveButtons = new Map();

    this.createDrawer();
    this.enhanceCards();
    this.updateUI();
  }

  loadItems() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  saveItems(items) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
  }

  createDrawer() {
    this.backdrop = document.createElement("div");
    this.backdrop.className = "drawer-backdrop";
    this.backdrop.hidden = true;

    this.backdrop.innerHTML = `
      <aside class="trip-drawer" aria-label="Saved Trip Itinerary">
        <div class="drawer-header">
          <h2>My Lakshadweep Trip</h2>
          <button type="button" class="btn-sm" id="closeDrawer">Close</button>
        </div>
        <div class="drawer-list" id="drawerList"></div>
        <div class="drawer-footer">
          <span class="form-subtitle" id="drawerSummary"></span>
          <button type="button" class="btn-sm" id="clearTripBtn">Clear All</button>
        </div>
      </aside>
    `;

    document.body.appendChild(this.backdrop);

    this.drawerList = this.backdrop.querySelector("#drawerList");
    this.drawerSummary = this.backdrop.querySelector("#drawerSummary");

    this.toggleBtn?.addEventListener("click", () => {
      this.renderDrawer();
      this.backdrop.hidden = false;
    });

    this.backdrop.querySelector("#closeDrawer").addEventListener("click", () => {
      this.backdrop.hidden = true;
    });

    this.backdrop.addEventListener("click", (event) => {
      if (event.target === this.backdrop) this.backdrop.hidden = true;
    });

    this.backdrop.querySelector("#clearTripBtn").addEventListener("click", () => {
      this.saveItems([]);
      this.updateUI();
      this.renderDrawer();
    });
  }

  enhanceCards() {
    const items = document.querySelectorAll(".card, .island-row");
    const pageCategory = document.title.split("|")[0].trim();

    items.forEach((el) => {
      const titleEl = el.querySelector("h2, h3");
      const descEl = el.querySelector("p");
      const imgEl = el.querySelector("img");
      const container = el.querySelector(".card-body, .island-info");
      if (!titleEl || !descEl || !imgEl || !container) return;

      const itemData = {
        title: titleEl.textContent.trim(),
        description: descEl.textContent.trim(),
        image: imgEl.getAttribute("src"),
        category: pageCategory,
      };

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "btn-sm";
      viewBtn.textContent = "Quick View";
      viewBtn.addEventListener("click", () => this.modal.open(itemData));

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn-sm";
      saveBtn.addEventListener("click", () => this.toggleItem(itemData));

      this.saveButtons.set(itemData.title, saveBtn);
      actions.append(viewBtn, saveBtn);
      container.appendChild(actions);
    });
  }

  toggleItem(itemData) {
    const items = this.loadItems();
    const exists = items.some((item) => item.title === itemData.title);
    const updated = exists
      ? items.filter((item) => item.title !== itemData.title)
      : [...items, itemData];

    this.saveItems(updated);
    this.updateUI();
  }

  updateUI() {
    const items = this.loadItems();
    const savedTitles = new Set(items.map((item) => item.title));

    if (this.countBadge) {
      this.countBadge.textContent = String(items.length);
    }

    this.saveButtons.forEach((btn, title) => {
      const isSaved = savedTitles.has(title);
      btn.classList.toggle("saved", isSaved);
      btn.textContent = isSaved ? "Saved ✓" : "+ Save to Trip";
    });
  }

  renderDrawer() {
    const items = this.loadItems();
    this.drawerList.innerHTML = "";
    this.drawerSummary.textContent = `${items.length} saved`;

    if (items.length === 0) {
      const empty = document.createElement("p");
      empty.className = "form-subtitle";
      empty.textContent = "Your trip list is empty. Save islands, activities, or resorts to plan your itinerary!";
      this.drawerList.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "trip-item";

      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.title;

      const info = document.createElement("div");
      info.className = "trip-item-info";

      const title = document.createElement("h4");
      title.textContent = item.title;

      const cat = document.createElement("span");
      cat.textContent = item.category;

      info.append(title, cat);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn-sm";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        this.toggleItem(item);
        this.renderDrawer();
      });

      row.append(img, info, removeBtn);
      this.drawerList.appendChild(row);
    });
  }
}

const initThemeToggle = () => {
  const THEME_KEY = "paradise_gateways_theme";
  const toggleBtn = document.querySelector("#themeToggle");
  const iconEl = document.querySelector("#themeIcon");

  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    if (iconEl) {
      iconEl.textContent = theme === "dark" ? "\u2600" : "\u263E";
    }
  };

  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(savedTheme);

  toggleBtn?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });
};

const initMobileNav = () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
};

const initScrollReveal = () => {
  const targets = document.querySelectorAll(".card, .island-row, .info-card");
  if (targets.length === 0) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  targets.forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
};

const initIslandFilter = () => {
  const searchInput = document.querySelector("#islandSearch");
  const emptyState = document.querySelector("#emptyState");
  if (!searchInput) return;

  const rows = Array.from(document.querySelectorAll(".island-row"));

  searchInput.addEventListener("input", (event) => {
    const query = event.target.value.trim().toLowerCase();
    let visibleCount = 0;

    rows.forEach((row) => {
      const text = row.textContent.toLowerCase();
      const matches = text.includes(query);
      row.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  });
};

const initCategoryFilters = () => {
  const pills = document.querySelectorAll(".filter-pills .pill-btn");
  if (pills.length === 0) return;

  const cards = Array.from(document.querySelectorAll(".card[data-category]"));

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((btn) => btn.classList.remove("active"));
      pill.classList.add("active");

      const filter = pill.dataset.filter;
      cards.forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.category !== filter;
      });
    });
  });
};

const initComments = () => {
  const form = document.querySelector("#commentForm");
  const list = document.querySelector("#commentsList");
  const feedback = document.querySelector("#formFeedback");
  if (!form || !list) return;

  const STORAGE_KEY = "paradise_gateways_comments";
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const loadComments = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const saveComments = (comments) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
  };

  const createCommentElement = ({ name, text, date }) => {
    const item = document.createElement("article");
    item.className = "comment-item";

    const meta = document.createElement("div");
    meta.className = "comment-meta";

    const authorEl = document.createElement("span");
    authorEl.className = "comment-author";
    authorEl.textContent = name;

    const dateEl = document.createElement("span");
    dateEl.className = "comment-date";
    dateEl.textContent = date;

    const bodyEl = document.createElement("p");
    bodyEl.className = "comment-text";
    bodyEl.textContent = text;

    meta.append(authorEl, dateEl);
    item.append(meta, bodyEl);
    return item;
  };

  const renderComments = () => {
    const comments = loadComments();
    list.innerHTML = "";

    if (comments.length === 0) {
      const empty = document.createElement("p");
      empty.className = "form-subtitle";
      empty.textContent = "No comments yet. Be the first to share your thoughts!";
      list.appendChild(empty);
      return;
    }

    comments.forEach((comment) => {
      list.appendChild(createCommentElement(comment));
    });
  };

  const setFeedback = (message, type) => {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = `form-feedback ${type}`;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.visitorName.value.trim();
    const email = form.visitorEmail.value.trim();
    const text = form.visitorComment.value.trim();

    if (!name) {
      setFeedback("Please enter your name.", "error");
      form.visitorName.focus();
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setFeedback("Please enter a valid email address.", "error");
      form.visitorEmail.focus();
      return;
    }

    if (!text) {
      setFeedback("Please write a comment before submitting.", "error");
      form.visitorComment.focus();
      return;
    }

    const newComment = {
      name,
      text,
      date: new Date().toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    };

    const updated = [newComment, ...loadComments()];
    saveComments(updated);
    renderComments();
    form.reset();
    setFeedback("Thanks for your comment!", "success");
  });

  renderComments();
};

const initBackToTop = () => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "back-to-top";
  btn.setAttribute("aria-label", "Back to top");
  btn.textContent = "\u2191";
  document.body.appendChild(btn);

  window.addEventListener("scroll", () => {
    btn.classList.toggle("visible", window.scrollY > 360);
  });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
};

const setFooterYear = () => {
  const yearEl = document.querySelector("#currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const slideshowEl = document.querySelector("#heroSlideshow");
  if (slideshowEl) {
    new HeroSlideshow(slideshowEl, SLIDE_IMAGES);
  }

  const modal = new QuickViewModal();
  new TripPlanner(modal);

  initThemeToggle();
  initMobileNav();
  initScrollReveal();
  initIslandFilter();
  initCategoryFilters();
  initComments();
  initBackToTop();
  setFooterYear();
});
