async function loadComponent(elementId, filePath) {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const response = await fetch(filePath);
    if (response.ok) {
      element.innerHTML = await response.text();
    }
  } catch (error) {
    console.error(`Error loading ${filePath}:`, error);
  }
}

// Apply saved theme immediately to avoid flash
(function applySavedTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "grey") {
    document.body.classList.add("grey-theme");
  }
})();

document.addEventListener("DOMContentLoaded", () => {

  /* =================================
     CONTACT FORM -> DIRECT EMAIL
     (via FormSubmit.co — no backend needed)
  ================================= */
  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("#contact-form");
    if (!form) return;

    event.preventDefault();

    const name = (form.querySelector('[name="name"]')?.value || "").trim();
    const email = (form.querySelector('[name="email"]')?.value || "").trim();
    const service = (form.querySelector('[name="service"]')?.value || "General Inquiry").trim();
    const message = (form.querySelector('[name="message"]')?.value || "").trim();

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.textContent : "Send Message";

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }

    try {
      const response = await fetch("https://formsubmit.co/ajax/mtandaoniusajili@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          _subject: `New Website Inquiry — ${service}`,
          Name: name,
          Email: email,
          Service: service,
          Message: message
        })
      });

      if (!response.ok) throw new Error("Network error");

      form.reset();

      if (submitBtn) {
        submitBtn.textContent = "Message Sent ✓";
        setTimeout(() => {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        }, 3000);
      }
    } catch (error) {
      console.error("Email send failed:", error);

      // Fallback: open the user's email app with everything pre-filled
      const mailtoUrl =
        `mailto:mtandaoniusajili@gmail.com` +
        `?subject=${encodeURIComponent(`Website Inquiry — ${service}`)}` +
        `&body=${encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\nService: ${service}\n\nMessage:\n${message}`
        )}`;

      window.location.href = mailtoUrl;

      if (submitBtn) {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    }
  });

  /* =================================
     THEME TOGGLE (delegation)
     Works even if header loads after this script runs
  ================================= */
  document.addEventListener("click", (event) => {
    const toggle = event.target.closest("#theme-toggle, .theme-btn");
    if (!toggle) return;

    document.body.classList.toggle("grey-theme");
    const isGrey = document.body.classList.contains("grey-theme");
    localStorage.setItem("theme", isGrey ? "grey" : "blue");
  });

    /* =================================
     MOBILE MENU TOGGLE
  ================================= */
  document.addEventListener("click", (event) => {
    const menuToggle = event.target.closest("#menu-toggle");
    const navMenu = document.getElementById("primary-nav");

    if (menuToggle && navMenu) {
      const isOpen = navMenu.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      menuToggle.textContent = isOpen ? "✕" : "☰";
      return;
    }

    const navLink = event.target.closest("#primary-nav a");
    if (navLink && navMenu) {
      navMenu.classList.remove("open");
      const toggle = document.getElementById("menu-toggle");
      if (toggle) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰";
      }
    }
  });
  
  /* =================================
     LOAD SHARED COMPONENTS
  ================================= */
  (async () => {
    await loadComponent("headertop-placeholder", "components/headertop.html");
    await loadComponent("footer-placeholder", "components/footer.html");

    /* =================================
       ACTIVE NAV LINK (after header is loaded)
    ================================= */
    
    let currentPage = window.location.pathname.split("/").pop();
    if (!currentPage) currentPage = "index.html";
    currentPage = decodeURIComponent(currentPage).toLowerCase();

    document.querySelectorAll(".nav nav a").forEach((link) => {
      const href = (link.getAttribute("href") || "").toLowerCase();
      if (href === currentPage) {
        link.classList.add("active");
      }
    });
  })();

});