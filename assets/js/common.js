(() => {
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-navigation");

  if (menuToggle && navigation) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    };

    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      navigation.classList.toggle("is-open", !isExpanded);
    });

    navigation.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 861px)").matches) {
        closeMenu();
      }
    });
  }

  const year = document.querySelector("#current-year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  document.querySelectorAll("[data-min-today]").forEach((input) => {
    const today = new Date();
    const localDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    input.min = localDate;
  });

  document.querySelectorAll("[data-mailto-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) {
        return;
      }

      const body = Array.from(new FormData(form), ([name, value]) => `${name}: ${value}`).join("\n");
      const subject = form.dataset.mailtoSubject || "Coovum enquiry";
      const status = form.querySelector("[data-form-status]");
      if (status) {
        status.textContent = "Your email app should open with your request ready. Send the email to complete your enquiry.";
      }
      window.location.href = `mailto:info@coovum.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  });

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const dashboardCarousel = document.querySelector("[data-dashboard-carousel]");
  if (dashboardCarousel) {
    const slides = Array.from(dashboardCarousel.querySelectorAll("[data-dashboard-slide]"));
    const track = dashboardCarousel.querySelector(".dashboard-slides");
    const picker = dashboardCarousel.querySelector("[data-dashboard-picker]");
    const counter = dashboardCarousel.querySelector("[data-dashboard-counter]");
    const announcement = dashboardCarousel.querySelector("[data-dashboard-announcement]");
    const previousButton = dashboardCarousel.querySelector("[data-dashboard-previous]");
    const nextButton = dashboardCarousel.querySelector("[data-dashboard-next]");
    const autoplayButton = dashboardCarousel.querySelector("[data-dashboard-autoplay]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (slides.length && track && picker && counter && announcement && previousButton && nextButton && autoplayButton) {
      let activeIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));
      let manuallyPaused = false;
      let pointerInside = false;
      let focusInside = false;
      let touchStartX = null;
      let autoplayTimer;

      slides.forEach((slide, index) => {
        const caption = slide.querySelector("figcaption");
        const image = slide.querySelector("img");
        const button = document.createElement("button");
        const dot = document.createElement("span");

        button.type = "button";
        button.className = "dashboard-slide-dot";
        button.setAttribute("aria-label", `Show dashboard image ${index + 1}${caption ? `: ${caption.textContent.trim()}` : ""}`);
        button.setAttribute("aria-current", "false");
        button.appendChild(dot);
        button.addEventListener("click", () => showSlide(index, true));
        picker.appendChild(button);

        if (image && index > 0) {
          image.loading = "lazy";
        }
      });

      const pickerButtons = Array.from(picker.querySelectorAll(".dashboard-slide-dot"));

      function stopAutoplay() {
        window.clearTimeout(autoplayTimer);
        autoplayTimer = undefined;
      }

      function scheduleAutoplay() {
        stopAutoplay();
        if (slides.length < 2 || manuallyPaused || pointerInside || focusInside || document.hidden || reducedMotion.matches) {
          return;
        }

        autoplayTimer = window.setTimeout(() => {
          showSlide(activeIndex + 1, false);
        }, 6000);
      }

      function showSlide(index, announceChange) {
        activeIndex = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
          const isActive = slideIndex === activeIndex;
          slide.classList.toggle("is-active", isActive);
          slide.setAttribute("aria-hidden", String(!isActive));
          pickerButtons[slideIndex].setAttribute("aria-current", String(isActive));
        });

        track.style.transform = `translate3d(-${activeIndex * 100}%, 0, 0)`;
        counter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
        previousButton.disabled = slides.length < 2;
        nextButton.disabled = slides.length < 2;

        if (announceChange) {
          const caption = slides[activeIndex].querySelector("figcaption");
          announcement.textContent = `Dashboard image ${activeIndex + 1} of ${slides.length}${caption ? `: ${caption.textContent.trim()}` : ""}`;
        }

        scheduleAutoplay();
      }

      function updateAutoplayButton() {
        const isPaused = manuallyPaused;
        autoplayButton.setAttribute("aria-label", isPaused ? "Play dashboard slideshow" : "Pause dashboard slideshow");
        autoplayButton.setAttribute("aria-pressed", String(isPaused));
        autoplayButton.firstElementChild.textContent = isPaused ? "▶" : "Ⅱ";
        dashboardCarousel.classList.toggle("is-paused", isPaused);
      }

      previousButton.addEventListener("click", () => showSlide(activeIndex - 1, true));
      nextButton.addEventListener("click", () => showSlide(activeIndex + 1, true));

      autoplayButton.addEventListener("click", () => {
        manuallyPaused = !manuallyPaused;
        updateAutoplayButton();
        scheduleAutoplay();
      });

      dashboardCarousel.addEventListener("keydown", (event) => {
        if (slides.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) {
          return;
        }

        event.preventDefault();
        showSlide(activeIndex + (event.key === "ArrowRight" ? 1 : -1), true);
      });

      dashboardCarousel.addEventListener("pointerenter", () => {
        pointerInside = true;
        stopAutoplay();
      });

      dashboardCarousel.addEventListener("pointerleave", () => {
        pointerInside = false;
        scheduleAutoplay();
      });

      dashboardCarousel.addEventListener("focusin", () => {
        focusInside = true;
        stopAutoplay();
      });

      dashboardCarousel.addEventListener("focusout", (event) => {
        if (!dashboardCarousel.contains(event.relatedTarget)) {
          focusInside = false;
          scheduleAutoplay();
        }
      });

      track.addEventListener("pointerdown", (event) => {
        touchStartX = event.pointerType === "touch" ? event.clientX : null;
      });

      track.addEventListener("pointerup", (event) => {
        if (touchStartX === null) {
          return;
        }

        const distance = event.clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(distance) > 45 && slides.length > 1) {
          showSlide(activeIndex + (distance < 0 ? 1 : -1), true);
        }
      });

      track.addEventListener("pointercancel", () => {
        touchStartX = null;
      });

      document.addEventListener("visibilitychange", scheduleAutoplay);
      reducedMotion.addEventListener("change", scheduleAutoplay);

      showSlide(activeIndex, false);
      updateAutoplayButton();
    }
  }
})();