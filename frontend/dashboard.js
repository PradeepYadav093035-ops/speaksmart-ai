/* ==========================================================================
   SpeakSmart AI — Student Dashboard JavaScript
   All datasets below are clearly labeled DEMO PLACEHOLDER DATA for UI preview.
   No real backend, database, authentication, or AI scoring is connected yet.
   ========================================================================== */

/* --------------------------------------------------------------------------
   Demo Placeholder Datasets
   -------------------------------------------------------------------------- */
const DEMO_WEEKLY_ACTIVITY = [
    { day: "Mon", minutes: 20 },
    { day: "Tue", minutes: 15 },
    { day: "Wed", minutes: 30 },
    { day: "Thu", minutes: 25 },
    { day: "Fri", minutes: 10 },
    { day: "Sat", minutes: 25 },
    { day: "Sun", minutes: 20 }
];

const DEMO_SKILLS = [
    {
        name: "Grammar",
        samplePercent: 68,
        sampleStage: "Sample stage: Developing",
        tone: "blue"
    },
    {
        name: "Vocabulary",
        samplePercent: 62,
        sampleStage: "Sample stage: Building",
        tone: "indigo"
    },
    {
        name: "Fluency",
        samplePercent: 55,
        sampleStage: "Sample stage: Practicing",
        tone: "blue"
    },
    {
        name: "Pronunciation",
        samplePercent: 50,
        sampleStage: "Sample stage: Early Stage",
        tone: "indigo"
    }
];

const DEMO_RECENT_ACTIVITY = [
    {
        title: "Self-Introduction Speaking Prompt",
        category: "Speaking",
        when: "Demo entry · Today",
        duration: "15 min"
    },
    {
        title: "HR Question: Tell Me About a Project",
        category: "Interview",
        when: "Demo entry · Yesterday",
        duration: "20 min"
    },
    {
        title: "Past vs. Present Perfect Review",
        category: "Grammar",
        when: "Demo entry · 2 days ago",
        duration: "10 min"
    },
    {
        title: "Workplace Communication Words Set 1",
        category: "Vocabulary",
        when: "Demo entry · 3 days ago",
        duration: "15 min"
    },
    {
        title: "Everyday Conversation Warm-up",
        category: "Speaking",
        when: "Demo entry · 4 days ago",
        duration: "10 min"
    },
    {
        title: "Technical Project Explanation Practice",
        category: "Interview",
        when: "Demo entry · 5 days ago",
        duration: "25 min"
    }
];

const MODULE_PREVIEWS = {
    speaking: {
        badge: "Planned — Phase 4 & 5",
        title: "Speaking Practice Module",
        description:
            "Interactive voice conversations and fluency exercises are not connected yet.",
        note: "This dashboard uses demo placeholder data. Live speaking feedback will arrive in later roadmap phases."
    },
    interview: {
        badge: "Planned — Phase 6",
        title: "Interview Preparation Module",
        description:
            "HR and technical mock interview sessions with answer evaluation have not been built yet.",
        note: "Check docs/PROJECT_ROADMAP.md for the planned interview simulator milestone."
    },
    grammar: {
        badge: "Planned — Phase 4",
        title: "Grammar Practice Module",
        description:
            "Automated grammar correction and sentence improvement exercises are not live yet.",
        note: "LLM-powered grammar feedback is scheduled for Phase 4 after backend APIs are ready."
    },
    vocabulary: {
        badge: "Planned — Phase 4",
        title: "Vocabulary Builder Module",
        description:
            "Personalized word lists, idioms, and usage quizzes are not connected to a backend yet.",
        note: "Vocabulary recommendations will be added alongside database persistence."
    }
};

/* --------------------------------------------------------------------------
   Initialize Dashboard When DOM Is Ready
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
    setupDashboardYear();
    setupSidebarDrawer();
    setupActiveSidebarLink();
    renderWeeklyChart();
    renderSkillCards();
    setupActivityFeed();
    setupModuleModal();
});

/* --------------------------------------------------------------------------
   1. Keep Footer Year Up to Date
   -------------------------------------------------------------------------- */
function setupDashboardYear() {
    const yearEl = document.getElementById("dashboard-year");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}

/* --------------------------------------------------------------------------
   2. Mobile Sidebar Drawer Toggle
   -------------------------------------------------------------------------- */
function setupSidebarDrawer() {
    const sidebar = document.getElementById("sidebar");
    const openBtn = document.getElementById("sidebar-toggle");
    const closeBtn = document.getElementById("sidebar-close");
    const overlay = document.getElementById("sidebar-overlay");

    if (!sidebar || !openBtn || !overlay) {
        return;
    }

    function openSidebar() {
        sidebar.classList.add("is-open");
        overlay.hidden = false;
        openBtn.setAttribute("aria-expanded", "true");
    }

    function closeSidebar() {
        sidebar.classList.remove("is-open");
        overlay.hidden = true;
        openBtn.setAttribute("aria-expanded", "false");
    }

    openBtn.addEventListener("click", function () {
        if (sidebar.classList.contains("is-open")) {
            closeSidebar();
        } else {
            openSidebar();
        }
    });

    if (closeBtn) {
        closeBtn.addEventListener("click", closeSidebar);
    }

    overlay.addEventListener("click", closeSidebar);

    // Close the drawer after selecting a section link on small screens
    const sidebarLinks = sidebar.querySelectorAll("a");
    sidebarLinks.forEach(function (link) {
        link.addEventListener("click", closeSidebar);
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
            closeSidebar();
        }
    });
}

/* --------------------------------------------------------------------------
   3. Highlight Active Sidebar Link on Click & Scroll
   -------------------------------------------------------------------------- */
function setupActiveSidebarLink() {
    const links = document.querySelectorAll(".sidebar-link");
    const sections = document.querySelectorAll("main section[id]");

    if (links.length === 0 || sections.length === 0) {
        return;
    }

    function setActive(sectionId) {
        links.forEach(function (link) {
            const isMatch = link.getAttribute("href") === "#" + sectionId;
            link.classList.toggle("active", isMatch);
        });
    }

    links.forEach(function (link) {
        link.addEventListener("click", function () {
            const href = link.getAttribute("href");
            if (href && href.startsWith("#")) {
                setActive(href.slice(1));
            }
        });
    });

    window.addEventListener("scroll", function () {
        const scrollPosition = window.scrollY + 140;
        let currentId = sections[0].id;

        sections.forEach(function (section) {
            if (scrollPosition >= section.offsetTop) {
                currentId = section.id;
            }
        });

        setActive(currentId);
    });
}

/* --------------------------------------------------------------------------
   4. Render Weekly Learning Activity Bar Chart (Demo Data)
   -------------------------------------------------------------------------- */
function renderWeeklyChart() {
    const chartEl = document.getElementById("weekly-chart");
    const readoutEl = document.getElementById("chart-readout");
    const totalEl = document.getElementById("chart-total-label");
    const welcomeTotalEl = document.getElementById("welcome-week-total");

    if (!chartEl) {
        return;
    }

    const totalMinutes = DEMO_WEEKLY_ACTIVITY.reduce(function (sum, item) {
        return sum + item.minutes;
    }, 0);

    const maxMinutes = Math.max.apply(
        null,
        DEMO_WEEKLY_ACTIVITY.map(function (item) {
            return item.minutes;
        })
    );

    if (totalEl) {
        totalEl.textContent = "Total: " + totalMinutes + " sample min";
    }
    if (welcomeTotalEl) {
        welcomeTotalEl.textContent = totalMinutes + " min";
    }

    chartEl.innerHTML = "";
    const barButtons = [];

    function selectDay(button, item) {
        barButtons.forEach(function (btn) {
            btn.classList.remove("is-selected");
        });
        button.classList.add("is-selected");
        if (readoutEl) {
            readoutEl.textContent =
                item.day + ": " + item.minutes + " sample minutes (demo data)";
        }
    }

    DEMO_WEEKLY_ACTIVITY.forEach(function (item) {
        const heightPercent = maxMinutes > 0 ? Math.round((item.minutes / maxMinutes) * 100) : 0;

        const colBtn = document.createElement("button");
        colBtn.type = "button";
        colBtn.className = "chart-column";
        colBtn.setAttribute(
            "aria-label",
            item.day + ": " + item.minutes + " sample minutes practiced"
        );

        const valueLabel = document.createElement("span");
        valueLabel.className = "chart-value-label";
        valueLabel.textContent = item.minutes + "m";

        const track = document.createElement("span");
        track.className = "chart-bar-track";
        track.setAttribute("aria-hidden", "true");

        const fill = document.createElement("span");
        fill.className = "chart-bar-fill";
        fill.style.height = heightPercent + "%";
        track.appendChild(fill);

        const dayLabel = document.createElement("span");
        dayLabel.className = "chart-day-label";
        dayLabel.textContent = item.day;

        colBtn.appendChild(valueLabel);
        colBtn.appendChild(track);
        colBtn.appendChild(dayLabel);

        colBtn.addEventListener("mouseenter", function () {
            selectDay(colBtn, item);
        });
        colBtn.addEventListener("focus", function () {
            selectDay(colBtn, item);
        });
        colBtn.addEventListener("click", function () {
            selectDay(colBtn, item);
        });

        barButtons.push(colBtn);
        chartEl.appendChild(colBtn);
    });

    // Highlight Wednesday initially as a clear example
    if (barButtons[2]) {
        selectDay(barButtons[2], DEMO_WEEKLY_ACTIVITY[2]);
    }
}

/* --------------------------------------------------------------------------
   5. Render Skill Progress Cards (Demo Placeholders)
   -------------------------------------------------------------------------- */
function renderSkillCards() {
    const grid = document.getElementById("skills-grid");
    if (!grid) {
        return;
    }

    grid.innerHTML = "";

    DEMO_SKILLS.forEach(function (skill) {
        const card = document.createElement("article");
        card.className = "card skill-card tone-" + skill.tone;

        const top = document.createElement("div");
        top.className = "skill-top";

        const name = document.createElement("h3");
        name.className = "skill-name";
        name.textContent = skill.name;

        const percent = document.createElement("span");
        percent.className = "skill-percent";
        percent.textContent = skill.samplePercent + "%*";

        top.appendChild(name);
        top.appendChild(percent);

        const track = document.createElement("div");
        track.className = "skill-progress-track";
        track.setAttribute("role", "progressbar");
        track.setAttribute("aria-label", skill.name + " sample placeholder progress");
        track.setAttribute("aria-valuemin", "0");
        track.setAttribute("aria-valuemax", "100");
        track.setAttribute("aria-valuenow", String(skill.samplePercent));

        const fill = document.createElement("div");
        fill.className = "skill-progress-fill";
        fill.style.width = skill.samplePercent + "%";
        track.appendChild(fill);

        const stage = document.createElement("p");
        stage.className = "skill-stage";
        stage.textContent = skill.sampleStage + " (*demo placeholder)";

        card.appendChild(top);
        card.appendChild(track);
        card.appendChild(stage);
        grid.appendChild(card);
    });
}

/* --------------------------------------------------------------------------
   6. Recent Learning Activity Feed + Category Filters
   -------------------------------------------------------------------------- */
function setupActivityFeed() {
    const listEl = document.getElementById("activity-list");
    const countEl = document.getElementById("welcome-session-count");
    const filterButtons = document.querySelectorAll("[data-filter]");

    if (!listEl) {
        return;
    }

    if (countEl) {
        countEl.textContent = DEMO_RECENT_ACTIVITY.length + " sessions";
    }

    function renderActivities(category) {
        listEl.innerHTML = "";

        const items =
            category === "All"
                ? DEMO_RECENT_ACTIVITY
                : DEMO_RECENT_ACTIVITY.filter(function (entry) {
                      return entry.category === category;
                  });

        if (items.length === 0) {
            const empty = document.createElement("li");
            empty.className = "activity-empty";
            empty.textContent = "No sample entries found for this category.";
            listEl.appendChild(empty);
            return;
        }

        items.forEach(function (entry) {
            const li = document.createElement("li");
            li.className = "activity-item";

            const main = document.createElement("div");
            main.className = "activity-main";

            const title = document.createElement("p");
            title.className = "activity-title";
            title.textContent = entry.title;

            const meta = document.createElement("p");
            meta.className = "activity-meta";
            meta.textContent = entry.when;

            main.appendChild(title);
            main.appendChild(meta);

            const right = document.createElement("div");
            right.className = "activity-right";

            const badge = document.createElement("span");
            badge.className =
                "activity-category cat-" + entry.category.toLowerCase();
            badge.textContent = entry.category;

            const duration = document.createElement("span");
            duration.className = "activity-duration";
            duration.textContent = entry.duration;

            right.appendChild(badge);
            right.appendChild(duration);

            li.appendChild(main);
            li.appendChild(right);
            listEl.appendChild(li);
        });
    }

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            filterButtons.forEach(function (btn) {
                btn.classList.remove("is-active");
            });
            button.classList.add("is-active");
            renderActivities(button.getAttribute("data-filter"));
        });
    });

    renderActivities("All");
}

/* --------------------------------------------------------------------------
   7. Honest "Planned Module" Preview Modal
   -------------------------------------------------------------------------- */
function setupModuleModal() {
    const modal = document.getElementById("module-modal");
    const badgeEl = document.getElementById("module-modal-badge");
    const titleEl = document.getElementById("module-modal-title");
    const descEl = document.getElementById("module-modal-description");
    const noteEl = document.getElementById("module-modal-note");
    const closeBtn = document.getElementById("module-modal-close");
    const okBtn = document.getElementById("module-modal-ok");
    const triggerButtons = document.querySelectorAll("[data-module]");

    if (!modal || !closeBtn || !okBtn) {
        return;
    }

    let lastFocused = null;

    function openModal(moduleKey, triggerEl) {
        const content = MODULE_PREVIEWS[moduleKey] || MODULE_PREVIEWS.speaking;
        badgeEl.textContent = content.badge;
        titleEl.textContent = content.title;
        descEl.textContent = content.description;
        noteEl.textContent = content.note;

        lastFocused = triggerEl;
        modal.hidden = false;
        closeBtn.focus();
    }

    function closeModal() {
        modal.hidden = true;
        if (lastFocused) {
            lastFocused.focus();
        }
    }

    triggerButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            openModal(button.getAttribute("data-module"), button);
        });
    });

    closeBtn.addEventListener("click", closeModal);
    okBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !modal.hidden) {
            closeModal();
        }
    });
}
