/* ==========================================================================
   SpeakSmart AI — Landing Page JavaScript
   Clean, beginner-friendly vanilla JS with no external libraries.
   ========================================================================== */

// Wait until the HTML document has finished loading
document.addEventListener("DOMContentLoaded", function () {
    setupFooterYear();
    setupMobileMenu();
    setupHeaderScrollEffect();
    setupActiveNavHighlight();
    setupPreviewModal();
});

/* --------------------------------------------------------------------------
   1. Keep the Footer Copyright Year Up to Date
   -------------------------------------------------------------------------- */
function setupFooterYear() {
    const yearElement = document.getElementById("current-year");
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

/* --------------------------------------------------------------------------
   2. Mobile Hamburger Menu Toggle
   -------------------------------------------------------------------------- */
function setupMobileMenu() {
    const menuToggle = document.getElementById("menu-toggle");
    const navMenu = document.getElementById("nav-menu");

    if (!menuToggle || !navMenu) {
        return;
    }

    // Open or close the menu when the hamburger button is clicked
    menuToggle.addEventListener("click", function () {
        const isOpen = navMenu.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close the mobile menu after clicking any navigation link or button inside it
    const interactiveItems = navMenu.querySelectorAll("a, button");
    interactiveItems.forEach(function (item) {
        item.addEventListener("click", function () {
            navMenu.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

/* --------------------------------------------------------------------------
   3. Sticky Header Shadow on Scroll
   -------------------------------------------------------------------------- */
function setupHeaderScrollEffect() {
    const header = document.getElementById("site-header");
    if (!header) {
        return;
    }

    function updateHeaderStyle() {
        if (window.scrollY > 12) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    }

    updateHeaderStyle();
    window.addEventListener("scroll", updateHeaderStyle);
}

/* --------------------------------------------------------------------------
   4. Highlight the Active Navigation Link While Scrolling
   -------------------------------------------------------------------------- */
function setupActiveNavHighlight() {
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".nav-link");

    if (sections.length === 0 || navLinks.length === 0) {
        return;
    }

    function updateActiveLink() {
        // Offset accounts for the sticky header height
        const scrollPosition = window.scrollY + 120;
        let currentSectionId = sections[0].id;

        sections.forEach(function (section) {
            if (scrollPosition >= section.offsetTop) {
                currentSectionId = section.id;
            }
        });

        navLinks.forEach(function (link) {
            const matchesCurrent = link.getAttribute("href") === "#" + currentSectionId;
            link.classList.toggle("active", matchesCurrent);
        });
    }

    updateActiveLink();
    window.addEventListener("scroll", updateActiveLink);
}

/* --------------------------------------------------------------------------
   5. Honest "Coming Soon" Modal for Unbuilt Features
      (Avoids pretending that login, signup, or AI coaching already work.)
   -------------------------------------------------------------------------- */
function setupPreviewModal() {
    const modal = document.getElementById("info-modal");
    const modalBadge = document.getElementById("modal-badge");
    const modalTitle = document.getElementById("modal-title");
    const modalDescription = document.getElementById("modal-description");
    const modalNote = document.getElementById("modal-note");
    const closeButton = document.getElementById("modal-close");
    const okButton = document.getElementById("modal-ok-btn");
    const roadmapLink = document.getElementById("modal-roadmap-link");
    const triggerButtons = document.querySelectorAll("[data-modal]");

    if (!modal || !closeButton || !okButton) {
        return;
    }

    // Message shown for each button type
    const modalContent = {
        login: {
            badge: "Planned — Phase 2",
            title: "Login Is Coming Soon",
            description:
                "User accounts and secure authentication have not been built yet. No login data is collected on this page.",
            note: "Authentication is planned after the frontend UI and FastAPI backend foundations are ready."
        },
        signup: {
            badge: "Planned — Phase 1 & 2",
            title: "Account Registration Coming Soon",
            description:
                "Registration is not connected yet because this version is strictly the static landing page.",
            note: "Check docs/PROJECT_ROADMAP.md to follow progress toward login, registration, and the learner dashboard."
        },
        practice: {
            badge: "Planned — Phase 4 & 5",
            title: "AI Practice Workspace Coming Soon",
            description:
                "Interactive speaking sessions, grammar correction, and voice feedback are not live yet.",
            note: "This landing page is Phase 1 (Frontend Foundations). AI coaching and voice features will be added in later phases."
        }
    };

    // Remember which button opened the modal so we can return focus to it
    let lastFocusedButton = null;

    function openModal(type, triggerElement) {
        const content = modalContent[type] || modalContent.practice;

        modalBadge.textContent = content.badge;
        modalTitle.textContent = content.title;
        modalDescription.textContent = content.description;
        modalNote.textContent = content.note;

        lastFocusedButton = triggerElement;
        modal.hidden = false;
        closeButton.focus();
    }

    function closeModal() {
        modal.hidden = true;
        if (lastFocusedButton) {
            lastFocusedButton.focus();
        }
    }

    // Open modal when Login, Get Started, or Start Practicing is clicked
    triggerButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const type = button.getAttribute("data-modal");
            openModal(type, button);
        });
    });

    // Close modal via buttons
    closeButton.addEventListener("click", closeModal);
    okButton.addEventListener("click", closeModal);
    roadmapLink.addEventListener("click", closeModal);

    // Close modal when clicking the dark backdrop outside the box
    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    // Close modal when pressing the Escape key
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !modal.hidden) {
            closeModal();
        }
    });
}
