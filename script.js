(() => {
  const header = document.getElementById("header");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const bookingModal = document.getElementById("bookingModal");
  const bookingForm = document.getElementById("bookingForm");
  const bookingFormWrap = document.getElementById("bookingFormWrap");
  const bookingSuccess = document.getElementById("bookingSuccess");
  const bookingSummary = document.getElementById("bookingSummary");

  // 1. Scroll header styling
  const handleScroll = () => {
    if (window.scrollY > 36) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // 2. Cursor-reactive Liquid Glass sheen (desktop only)
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".liquid-glass, .liquid-glass-strong").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", `${x.toFixed(1)}%`);
        card.style.setProperty("--my", `${y.toFixed(1)}%`);
      });
    });
  }

  // 3. Scroll reveal observer
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.dataset.delay || 0);
            window.setTimeout(() => {
              entry.target.classList.add("is-visible");
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 4. Sliding Liquid Tabs for Menu
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const tabIndicator = document.getElementById("tabIndicator");
  const panels = Array.from(document.querySelectorAll(".menu-panel"));

  function positionIndicator(activeBtn) {
    if (!tabIndicator || !activeBtn) return;
    tabIndicator.style.width = `${activeBtn.offsetWidth}px`;
    tabIndicator.style.transform = `translateX(${activeBtn.offsetLeft - 5}px)`;
  }

  function activateTab(key) {
    const activeBtn = tabButtons.find((b) => b.dataset.tab === key);
    if (!activeBtn) return;

    tabButtons.forEach((btn) => {
      const selected = btn === activeBtn;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-selected", String(selected));
    });

    panels.forEach((panel) => {
      const isMatch = panel.id === `panel-${key}`;
      panel.hidden = !isMatch;
      panel.classList.toggle("is-active", isMatch);
    });

    positionIndicator(activeBtn);
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab));
  });

  window.addEventListener("resize", () => {
    const current = tabButtons.find((b) => b.classList.contains("is-active"));
    positionIndicator(current);
  });

  requestAnimationFrame(() => {
    positionIndicator(tabButtons[0]);
  });

  // 5. Mobile Drawer
  function openDrawer() {
    mobileDrawer.classList.add("is-open");
    mobileDrawer.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    if (!bookingModal.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  menuToggle.addEventListener("click", openDrawer);
  document.querySelectorAll("[data-close-drawer]").forEach((el) => {
    el.addEventListener("click", closeDrawer);
  });

  // 6. Booking Modal
  const dateInput = bookingForm.querySelector('input[name="date"]');
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today;
    dateInput.value = today;
  }

  function openBooking() {
    bookingFormWrap.hidden = false;
    bookingSuccess.hidden = true;
    bookingModal.classList.add("is-open");
    bookingModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeBooking() {
    bookingModal.classList.remove("is-open");
    bookingModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-booking]").forEach((btn) => {
    btn.addEventListener("click", openBooking);
  });

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeBooking);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (bookingModal.classList.contains("is-open")) closeBooking();
      if (mobileDrawer.classList.contains("is-open")) closeDrawer();
    }
  });

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(bookingForm);
    const name = String(data.get("name") || "").trim();
    const date = String(data.get("date") || "");
    const time = String(data.get("time") || "");
    const zone = String(data.get("zone") || "");
    const guests = String(data.get("guests") || "");

    bookingSummary.textContent = `${name}, ждём вас ${date} в ${time}. Зона: ${zone} (${guests} чел.). Консьерж перезвонит для подтверждения.`;
    bookingFormWrap.hidden = true;
    bookingSuccess.hidden = false;
    bookingForm.reset();
    if (dateInput) {
      dateInput.value = new Date().toISOString().split("T")[0];
    }
  });
})();
