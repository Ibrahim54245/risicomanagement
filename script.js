
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ==========================================
    // 1. UITLEG DATABASE
    // ==========================================

    const explanations = {
        coso: {
            title: "COSO ERM-model",
            text: "Het COSO Enterprise Risk Management-model helpt organisaties bij het identificeren, beoordelen en beheersen van risico's. Het verbindt risicomanagement met strategie, prestaties en besluitvorming."
        },
        governance: {
            title: "Bestuur en cultuur",
            text: "Bestuur bepaalt de normen, waarden en verantwoordelijkheden binnen een organisatie. Een sterke risicocultuur stimuleert medewerkers om risico's te herkennen en verantwoord te handelen."
        },
        strategy: {
            title: "Strategie en doelstellingen",
            text: "Risicomanagement begint bij het bepalen van de strategie. Doelstellingen moeten aansluiten bij de missie, visie en risicobereidheid van de organisatie."
        },
        performance: {
            title: "Prestaties",
            text: "Organisaties identificeren risico's die hun doelstellingen kunnen beïnvloeden. Vervolgens beoordelen en prioriteren zij deze risico's om passende maatregelen te nemen."
        },
        review: {
            title: "Evaluatie en verbetering",
            text: "Risicomanagement is een continu proces. Organisaties evalueren hun prestaties, herkennen veranderingen en verbeteren hun aanpak waar nodig."
        },
        information: {
            title: "Informatie, communicatie en rapportage",
            text: "De juiste informatie moet op het juiste moment bij de juiste personen terechtkomen. Goede communicatie en rapportage ondersteunen onderbouwde beslissingen."
        },
        management: {
            title: "Risicomanagement",
            text: "Risicomanagement is het proces waarbij organisaties onzekerheden identificeren, analyseren, beoordelen en beheersen die invloed kunnen hebben op hun doelstellingen."
        },
        strategic: {
            title: "Strategisch management",
            text: "Strategische risico's hebben invloed op de langetermijnrichting van een organisatie. Denk aan marktveranderingen, concurrentie en belangrijke bedrijfsbeslissingen."
        },
        tactical: {
            title: "Tactisch management",
            text: "Tactische risico's hebben betrekking op afdelingen, projecten en teams. Managers vertalen strategische doelstellingen naar concrete plannen."
        },
        operational: {
            title: "Operationeel management",
            text: "Operationele risico's ontstaan tijdens dagelijkse werkzaamheden, processen en activiteiten. Voorbeelden zijn menselijke fouten, technische storingen en procesproblemen."
        },
        sessions: {
            title: "Het risicomanagementproces",
            text: "Het risicomanagementproces is een doorlopende cyclus. Organisaties identificeren risico's, analyseren deze, beoordelen de gevolgen, nemen maatregelen en controleren de resultaten."
        },
        identification: {
            title: "1. Risico-identificatie",
            text: "Breng alle mogelijke gebeurtenissen in kaart die het behalen van organisatiedoelstellingen kunnen belemmeren. Kijk hierbij naar interne en externe factoren."
        },
        analysis: {
            title: "2. Risicoanalyse",
            text: "Onderzoek hoe groot de kans is dat een risico zich voordoet en wat de mogelijke gevolgen zijn voor de organisatie."
        },
        control: {
            title: "3. Risicobeoordeling",
            text: "Vergelijk de risico's met de vastgestelde criteria. Bepaal welke risico's direct aandacht nodig hebben en welke risico's gemonitord kunnen worden."
        },
        reaction: {
            title: "4. Risicobehandeling",
            text: "Kies een passende maatregel: vermijd het risico, verklein het risico, draag het over of accepteer het. Controleer vervolgens of de maatregel effectief is."
        },
        pdca: {
            title: "Continu verbeteren",
            text: "Plan, Do, Check, Act. Deze verbetercyclus helpt organisaties om processen en risicomanagement voortdurend te evalueren en te verbeteren."
        }
    };


    // ==========================================
    // 2. INTERACTIEVE ELEMENTEN
    // ==========================================

    const style = document.createElement("style");

    style.textContent = `
        html { scroll-behavior: smooth; }

        .js-progress {
            position: fixed;
            top: 0;
            left: 0;
            height: 4px;
            width: 0%;
            z-index: 99999;
            background: linear-gradient(90deg, #00d4ff, #a855f7, #ff4d9d);
            box-shadow: 0 0 14px #00d4ff;
        }

        .js-toolbar {
            position: fixed;
            right: 22px;
            bottom: 22px;
            z-index: 9998;
            display: flex;
            gap: 9px;
        }

        .js-toolbar button {
            width: 48px;
            height: 48px;
            border: 1px solid rgba(255,255,255,.2);
            border-radius: 16px;
            background: #17233c;
            color: white;
            font-size: 19px;
            cursor: pointer;
            box-shadow: 0 8px 25px rgba(0,0,0,.2);
            transition: .25s ease;
        }

        .js-toolbar button:hover {
            transform: translateY(-5px) scale(1.08);
            background: #2864d7;
        }

        .js-toast {
            position: fixed;
            left: 50%;
            bottom: 30px;
            transform: translate(-50%, 30px);
            opacity: 0;
            pointer-events: none;
            background: #17233c;
            color: white;
            padding: 13px 22px;
            border-radius: 14px;
            z-index: 100000;
            transition: .3s ease;
            box-shadow: 0 10px 35px rgba(0,0,0,.25);
            font-size: 14px;
        }

        .js-toast.visible {
            opacity: 1;
            transform: translate(-50%, 0);
        }

        .js-search-overlay {
            position: fixed;
            inset: 0;
            z-index: 10001;
            background: rgba(5, 12, 27, .78);
            backdrop-filter: blur(12px);
            display: grid;
            place-items: start center;
            padding: 15vh 20px 20px;
            opacity: 0;
            visibility: hidden;
            transition: .25s ease;
        }

        .js-search-overlay.active {
            opacity: 1;
            visibility: visible;
        }

        .js-search-box {
            width: min(600px, 100%);
            background: #fff;
            border-radius: 20px;
            padding: 22px;
            box-shadow: 0 25px 100px rgba(0,0,0,.4);
            color: #17233c;
        }

        .js-search-box input {
            width: 100%;
            padding: 17px;
            border: 1px solid #dce2ed;
            border-radius: 12px;
            outline: none;
            font-size: 16px;
            box-sizing: border-box;
        }

        .js-search-results {
            margin-top: 12px;
            max-height: 45vh;
            overflow-y: auto;
        }

        .js-search-result {
            display: block;
            width: 100%;
            text-align: left;
            padding: 13px;
            margin-top: 5px;
            border: 0;
            border-radius: 10px;
            background: #f3f6fb;
            color: #17233c;
            cursor: pointer;
            transition: .2s;
        }

        .js-search-result:hover {
            background: #dceaff;
            transform: translateX(4px);
        }

        .js-reveal {
            opacity: 0;
            transform: translateY(28px);
            transition: opacity .7s ease, transform .7s ease;
        }

        .js-reveal.revealed {
            opacity: 1;
            transform: translateY(0);
        }

        .js-interactive {
            cursor: pointer;
            transition: transform .25s ease, filter .25s ease;
        }

        .js-interactive:hover {
            transform: translateY(-5px);
            filter: drop-shadow(0 10px 18px rgba(30, 100, 220, .2));
        }

        .js-dark {
            background: #101827 !important;
            color: #edf3ff !important;
        }

        .js-dark .js-search-box {
            background: #17233c;
            color: white;
        }

        .js-dark .js-search-result {
            background: #24334d;
            color: white;
        }

        .js-dark .js-search-box input {
            background: #101827;
            color: white;
            border-color: #40516d;
        }

        .js-modal-open {
            overflow: hidden;
        }

        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
                scroll-behavior: auto !important;
                animation-duration: .01ms !important;
                transition-duration: .01ms !important;
            }
        }
    `;

    document.head.appendChild(style);

    const progress = document.createElement("div");
    progress.className = "js-progress";
    document.body.appendChild(progress);

    const toolbar = document.createElement("div");
    toolbar.className = "js-toolbar";
    toolbar.innerHTML = `
        <button id="jsSearch" title="Zoeken (Ctrl + K)">⌕</button>
        <button id="jsTheme" title="Donkere modus">☾</button>
        <button id="jsTop" title="Terug naar boven">↑</button>
    `;
    document.body.appendChild(toolbar);

    const toast = document.createElement("div");
    toast.className = "js-toast";
    document.body.appendChild(toast);

    const searchOverlay = document.createElement("div");
    searchOverlay.className = "js-search-overlay";
    searchOverlay.innerHTML = `
        <div class="js-search-box">
            <h2>Ontdek de website</h2>
            <p>Zoek naar een begrip binnen risicomanagement...</p>
            <input id="jsSearchInput" placeholder="Bijvoorbeeld: COSO, strategie, operationeel risico..." autocomplete="off">
            <div class="js-search-results" id="jsSearchResults"></div>
            <small>Druk op ESC om te sluiten</small>
        </div>
    `;
    document.body.appendChild(searchOverlay);


    // ==========================================
    // 3. MELDINGEN
    // ==========================================

    let toastTimer;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("visible");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.classList.remove("visible");
        }, 2400);
    }


    // ==========================================
    // 4. INTERACTIEF UITLEGVENSTER
    // ==========================================

    const modal = document.getElementById("infoModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalText = document.getElementById("modalText");
    const closeModal = document.getElementById("closeModal");

    function openInfo(key) {
        const info = explanations[key];

        if (!info) {
            showToast("Meer informatie volgt binnenkort!");
            return;
        }

        if (!modal || !modalTitle || !modalText) return;

        modalTitle.textContent = info.title;
        modalText.textContent = info.text;

        modal.classList.add("active");
        modal.classList.add("show");
        document.body.classList.add("js-modal-open");

        showToast("Je bekijkt nu: " + info.title);
    }

    function hideModal() {
        if (!modal) return;

        modal.classList.remove("active", "show");
        document.body.classList.remove("js-modal-open");
    }

    closeModal?.addEventListener("click", hideModal);

    modal?.addEventListener("click", event => {
        if (event.target === modal) hideModal();
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            hideModal();
            closeSearch();
        }
    });


    // ==========================================
    // 5. DIAGRAMMEN INTERACTIEF MAKEN
    // ==========================================

    document.querySelectorAll("[data-info]").forEach(element => {
        element.classList.add("js-interactive");

        element.addEventListener("click", () => {
            openInfo(element.dataset.info);
        });
    });

    document.querySelectorAll(".info").forEach(button => {
        button.addEventListener("click", event => {
            event.stopPropagation();

            const parent = button.closest("[data-info]");
            const key = button.dataset.info || parent?.dataset.info;

            if (key) openInfo(key);
        });
    });

    document.querySelectorAll(".coso-item, .level, .side-label, .process-step, .outer-ring")
        .forEach(element => {
            element.classList.add("js-interactive");

            element.addEventListener("click", () => {
                const key = element.dataset.info;

                if (key) openInfo(key);
            });
        });


    // ==========================================
    // 6. ZOEKFUNCTIE
    // ==========================================

    const searchInput = document.getElementById("jsSearchInput");
    const searchResults = document.getElementById("jsSearchResults");

    function openSearch() {
        searchOverlay.classList.add("active");
        searchInput.focus();
    }

    function closeSearch() {
        searchOverlay.classList.remove("active");
    }

    function renderSearch(query = "") {
        searchResults.innerHTML = "";

        const filtered = Object.entries(explanations).filter(([key, info]) => {
            const content = `${key} ${info.title} ${info.text}`.toLowerCase();
            return content.includes(query.toLowerCase());
        });

        if (!filtered.length) {
            searchResults.innerHTML = "<p>Geen resultaten gevonden. Probeer een ander zoekwoord.</p>";
            return;
        }

        filtered.forEach(([key, info]) => {
            const button = document.createElement("button");
            button.className = "js-search-result";
            button.textContent = info.title;

            button.addEventListener("click", () => {
                closeSearch();
                openInfo(key);
            });

            searchResults.appendChild(button);
        });
    }

    searchInput.addEventListener("input", () => {
        renderSearch(searchInput.value.trim());
    });

    document.getElementById("jsSearch").addEventListener("click", openSearch);

    searchOverlay.addEventListener("click", event => {
        if (event.target === searchOverlay) closeSearch();
    });

    searchInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            const firstResult = searchResults.querySelector("button");
            firstResult?.click();
        }
    });

    renderSearch();

    document.addEventListener("keydown", event => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            openSearch();
        }
    });


    // ==========================================
    // 7. DONKERE MODUS
    // ==========================================

    const themeButton = document.getElementById("jsTheme");

    themeButton.addEventListener("click", () => {
        document.body.classList.toggle("js-dark");

        const dark = document.body.classList.contains("js-dark");

        themeButton.textContent = dark ? "☀" : "☾";

        showToast(dark ? "Donkere modus ingeschakeld" : "Lichte modus ingeschakeld");
    });


    // ==========================================
    // 8. SCROLLVOORTGANG
    // ==========================================

    function updateProgress() {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;

        const percentage = scrollable > 0
            ? (window.scrollY / scrollable) * 100
            : 0;

        progress.style.width = `${percentage}%`;
    }

    window.addEventListener("scroll", updateProgress, { passive: true });

    document.getElementById("jsTop").addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });


    // ==========================================
    // 9. ANIMATIES BIJ HET SCROLLEN
    // ==========================================

    const revealElements = document.querySelectorAll(
        "section, .top-grid, .coso-item, .level, .process-step, .hero"
    );

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("revealed");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    revealElements.forEach(element => {
        element.classList.add("js-reveal");
        observer.observe(element);
    });


    // ==========================================
    // 10. HOVER-EFFECTEN
    // ==========================================

    document.querySelectorAll(".coso-item, .level, .process-step").forEach(element => {
        element.addEventListener("mouseenter", () => {
            element.style.zIndex = "5";
        });

        element.addEventListener("mouseleave", () => {
            element.style.zIndex = "";
        });
    });


    // ==========================================
    // 11. GEANIMEERDE TELLERS
    // ==========================================

    function animateCounter(element) {
        const target = Number(element.dataset.count);

        if (!Number.isFinite(target)) return;

        const duration = 1400;
        const start = performance.now();

        function update(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);

            element.textContent = Math.round(target * eased);

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    const counterObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    });

    document.querySelectorAll("[data-count]").forEach(counter => {
        counterObserver.observe(counter);
    });


    // ==========================================
    // 12. SNELTOETSEN
    // ==========================================

    document.addEventListener("keydown", event => {
        if (event.key === "Home" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    });


    // ==========================================
    // 13. WEBSITE STARTEN
    // ==========================================

    updateProgress();

    console.log(
        "%c RISICOMANAGEMENT ERVARING ",
        "background:#17233c;color:#00d4ff;padding:12px;font-size:16px;font-weight:bold;"
    );

    console.log("Alle interactieve functies zijn succesvol geladen.");

    showToast("Welkom! Ontdek de interactieve website over risicomanagement.");
});
