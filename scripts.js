document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".site-header");
    const button = document.getElementById("site_menu_button");
    const nav = document.querySelector(".site-nav");
    const mobile = window.matchMedia("(max-width: 800px)");

    /* ---- Menu (collapsed below the mobile breakpoint only) ---- */

    const setMenuOpen = (isOpen) => {
        nav.hidden = !isOpen;
        nav.dataset.open = String(isOpen);
        button.setAttribute("aria-expanded", String(isOpen));
        button.setAttribute("aria-label", isOpen ? "Close site menu" : "Open site menu");
    };

    const syncToViewport = () => {
        if (mobile.matches) {
            setMenuOpen(false);
        } else {
            nav.hidden = false;
            delete nav.dataset.open;
            button.setAttribute("aria-expanded", "false");
        }
    };

    syncToViewport();
    mobile.addEventListener("change", syncToViewport);

    button.addEventListener("click", () => setMenuOpen(nav.hidden));

    nav.addEventListener("click", (event) => {
        if (event.target.closest("a") && mobile.matches) {
            setMenuOpen(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && mobile.matches && !nav.hidden) {
            setMenuOpen(false);
            button.focus();
        }
    });

    /* ---- Tint the header with the colour of the section behind it ---- */

    const sections = Array.from(document.querySelectorAll("main section"));

    // Read the colours from the stylesheet so the palette stays in one place.
    const tints = new Map(
        sections.map((section) => [section, getComputedStyle(section).backgroundColor])
    );

    const updateTint = () => {
        // Reveal the nav only once the home panel has scrolled away, so the
        // photo is unobstructed at the top of the page.
        const home = document.getElementById("home");
        const pastHome = home ? home.getBoundingClientRect().bottom <= 80 : window.scrollY > 80;
        header.dataset.visible = String(pastHome);

        // Fixed probe line: the header collapses to zero height while hidden,
        // so its own box cannot be used to measure against.
        const probe = 40;
        const current =
            sections.find((section) => {
                const { top, bottom } = section.getBoundingClientRect();
                return top <= probe && bottom > probe;
            }) || sections[0];

        header.dataset.over = current.id;

        // The home section is a photo, not a flat colour, so there is nothing to
        // match: leave the gradient off entirely and let the image show through.
        const tint = tints.get(current);
        if (tint && tint !== "rgba(0, 0, 0, 0)") {
            header.style.setProperty("--header-tint", tint);
        } else {
            header.style.setProperty("--header-tint", "transparent");
        }
    };

    updateTint();

    // rAF-throttled: scroll fires far more often than we need to repaint.
    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            updateTint();
            ticking = false;
        });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
});
