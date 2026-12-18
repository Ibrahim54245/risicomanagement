document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ==========================================
    // 1. BCM UITLEG-DATABASE (NEDERLANDS)
    // ==========================================

    const explanations = {
        // Herstelcurve
        herstelpunt: {
            title: "Herstelpunt – RPO (Recovery Point Objective)",
            text: "De RPO geeft aan hoeveel gegevensverlies (uitgedrukt in tijd) maximaal acceptabel is bij een verstoring. Dit bepaalt hoe vaak back-ups of replicaties gemaakt moeten worden."
        },
        verstoring: {
            title: "Moment van verstoring",
            text: "Het tijdstip waarop een incident plaatsvindt en de reguliere dienstverlening of bedrijfsvoering plotseling terugvalt."
        },
        beoogd: {
            title: "Herstel beoogd – RTO (Recovery Time Objective)",
            text: "De beoogde maximale tijdsduur waarbinnen een proces, systeem of dienst na een verstoring weer op een acceptabel minimumniveau hersteld moet zijn."
        },
        noodzakelijk: {
            title: "Herstel noodzakelijk – MTPD (Maximum Tolerable Period of Disruption)",
            text: "De absolute maximale tijdsduur die een verstoring mag duren voordat de schade voor de organisatie onacceptabel of onomkeerbaar wordt."
        },

        // BCM-kader
        beleid: {
            title: "1. Beleid",
            text: "Het BCM-beleid legt de doelstellingen, reikwijdte, rollen, verantwoordelijkheden en de risicobereidheid van het bestuur vast."
        },
        bia: {
            title: "2. Business Impact Analyse (BIA)",
            text: "Brengt in kaart welke bedrijfsprocessen kritiek zijn, welke impact een uitval heeft en welke hersteltijden (RTO/RPO/MTPD) noodzakelijk zijn."
        },
        businesscase: {
            title: "3. Businesscase en batenlogica",
            text: "Onderbouwt de benodigde investeringen in continuïteitsmaatregelen door de kosten af te wegen tegen de vermeden schade en baten."
        },
        maatregelen: {
            title: "4. Stelsel van maatregelen",
            text: "Preventieve, detectieve en herstellende maatregelen (zoals uitwijklocaties, back-ups en draaiboeken) om kritieke processen te beschermen."
        },
        testen: {
            title: "5. Testen, onderhoud en kwaliteit",
            text: "Door regelmatig te oefenen, plannen te actualiseren en audits uit te voeren blijft het BCM-stelsel actueel en effectief."
        },

        // PDCA ISO 22301 Hoofdstuk 8
        p81: {
            title: "8.1 Operationele planning en beheersing",
            text: "Het plannen, uitvoeren en beheersen van de processen die nodig zijn om aan de eisen van het Business Continuity Management System (BCMS) te voldoen."
        },
        p82: {
            title: "8.2 Bedrijfsimpactanalyse en risicobeoordeling",
            text: "Het systematisch uitvoeren van een BIA en risicobeoordeling om prioriteiten en hersteldoelstellingen vast te stellen."
        },
        p83: {
            title: "8.3 Continuïteitsstrategieën en -oplossingen",
            text: "Het selecteren en implementeren van strategieën om kritieke activiteiten binnen de gestelde hersteltijden voort te zetten en te herstellen."
        },
        p84: {
            title: "8.4 Plannen en procedures voor bedrijfscontinuïteit",
            text: "Het opstellen van concrete responsstructuren, crisiscommunicatieplannen en bedrijfscontinuïteitsplannen (BCP's) voor tijdens een incident."
        },
        p85: {
            title: "8.5 Oefenprogramma",
            text: "Het plannen en uitvoeren van realistische oefeningen en testen om te controleren of plannen en teams in de praktijk werken."
        },
        p86: {
            title: "8.6 Evaluatie van documentatie en capaciteiten",
            text: "Het beoordelen van de geschiktheid, toereikendheid en doeltreffendheid van de BCM-documentatie, procedures en herstelcapaciteiten."
        },

        // BCM-levenscyclus
        life_governance: {
            title: "BCM-governance",
            text: "Aanwijzen van eigenaarschap, beleidsregels en besluitvorming zodat BCM structureel verankerd is in de organisatie."
        },
        life_bia: {
            title: "Business Impact Analyse",
            text: "Identificeren van kritieke producten, diensten, processen en hun onderlinge afhankelijkheden."
        },
        life_strategies: {
            title: "Continuïteitsstrategieën",
            text: "Bepalen hoe mensen, locaties, IT, leveranciers en informatie bij uitval opgevangen en hersteld worden."
        },
        life_plans: {
            title: "Continuïteitsplannen",
            text: "Vastleggen van heldere stappenplannen, contactlijsten en taakverdelingen voor crisisteams en herstelteams."
        },
        life_testing: {
            title: "Testen en oefenen",
            text: "Valideren van plannen via tabletop-oefeningen, simulaties en technische uitwijktesten."
        },
        life_improvement: {
            title: "Continu verbeteren",
            text: "Leerpunten uit oefeningen, audits en echte incidenten verwerken om de weerbaarheid voortdurend te verhogen."
        },

        // BIA-proces (ISO/TS 22331)
        bia_prereq: {
            title: "Randvoorwaarden (clausule 4)",
            text: "Zorgen voor mandaat van het topmanagement, duidelijke rollen, beschikbare middelen en heldere scope voordat de BIA start."
        },
        bia1: {
            title: "01 – BIA plannen (5.2)",
            text: "Opstellen van een projectplan met doelstellingen, tijdpad, betrokken afdelingen en benodigde informatiebronnen."
        },
        bia2: {
            title: "02 – Aanpak vaststellen (5.3)",
            text: "Kiezen van de methode voor gegevensverzameling (zoals vragenlijsten, workshops of interviews) en impactcriteria."
        },
        bia3: {
            title: "03 – Prioriteiten van het topmanagement (5.4)",
            text: "Vaststellen welke producten, diensten en strategische doelen voor de organisatie het zwaarst wegen."
        },
        bia4: {
            title: "04 – Geprioriteerde activiteiten bepalen (5.5)",
            text: "Identificeren van de activiteiten die nodig zijn voor de belangrijkste diensten en het vaststellen van hun MTPD en RTO."
        },
        bia5: {
            title: "05 – Middelen en afhankelijkheden (5.6)",
            text: "In kaart brengen welke mensen, huisvesting, IT-systemen, data en externe leveranciers nodig zijn voor deze activiteiten."
        },
        bia6: {
            title: "06 – Resultaten analyseren en consolideren (5.7)",
            text: "Samenvoegen van alle verzamelde gegevens, oplossen van tegenstrijdigheden en opstellen van het BIA-rapport."
        },
        bia7: {
            title: "07 – Goedkeuring door het topmanagement (5.8)",
            text: "Formele bekrachtiging van de BIA-uitkomsten en hersteldoelstellingen door het bestuur."
        },
        bia_review: {
            title: "BIA evalueren (clausule 6)",
            text: "Periodiek of bij grote organisatie- en systeemwijzigingen opnieuw beoordelen of de BIA nog actueel is."
        },
        bia_result: {
            title: "Keuze van continuïteitsstrategieën",
            text: "Op basis van de goedgekeurde BIA-resultaten de meest passende en kosteneffectieve herstelstrategieën selecteren."
        }
    };

    // ==========================================
    // 2. INTERACTIEVE UI-ELEMENTEN
    // ==========================================

    const style = document.createElement("style");
    style.textContent = `
        .js-progress {
            position: fixed;
            top: 0;
            left: 0;
            height: 4px;
            width: 0%;
            z-index: 99999;
            background: linear-gradient(90deg, #25b6c4, #e83c70);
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
            width: 46px;
            height: 46px;
            border: 1px solid rgba(255,255,255,.2);
            border-radius: 14px;
            background: #102f43;
            color: white;
            font-size: 18px;
            cursor: pointer;
            box-shadow: 0 8px 25px rgba(0,0,0,.2);
            transition: .2s ease;
        }

        .js-toolbar button:hover {
            transform: translateY(-4px);
            background: #087e91;
        }

        .js-toast {
            position: fixed;
            left: 50%;
            bottom: 28px;
            transform: translate(-50%, 30px);
            opacity: 0;
            pointer-events: none;
            background: #102f43;
            color: white;
            padding: 12px 20px;
            border-radius: 12px;
            z-index: 100000;
            transition: .25s ease;
            box-shadow: 0 10px 30px rgba(0,0,0,.25);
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
            background: rgba(7, 35, 51, .75);
            backdrop-filter: blur(10px);
            display: grid;
            place-items: start center;
            padding: 14vh 20px 20px;
            opacity: 0;
            visibility: hidden;
            transition: .2s ease;
        }

        .js-search-overlay.active {
            opacity: 1;
            visibility: visible;
        }

        .js-search-box {
            width: min(580px, 100%);
            background: #fff;
            border-radius: 20px;
            padding: 24px;
            box-shadow: 0 25px 90px rgba(0,0,0,.35);
            color: #102f43;
        }

        .js-search-box h2 {
            font-family: 'Outfit', sans-serif;
            margin-bottom: 4px;
        }

        .js-search-box p {
            font-size: 14px;
            color: #5c7684;
            margin-bottom: 12px;
        }

        .js-search-box input {
            width: 100%;
            padding: 14px 16px;
            border: 1px solid #d4e0e6;
            border-radius: 12px;
            outline: none;
            font-size: 15px;
        }

        .js-search-results {
            margin-top: 12px;
            max-height: 42vh;
            overflow-y: auto;
        }

        .js-search-result {
            display: block;
            width: 100%;
            text-align: left;
            padding: 12px 14px;
            margin-top: 6px;
            border: 0;
            border-radius: 10px;
            background: #f1f7fa;
            color: #102f43;
            font-weight: 600;
            cursor: pointer;
            transition: .18s;
        }

        .js-search-result:hover {
            background: #d8eef3;
            transform: translateX(4px);
        }

        body.js-dark .js-search-box {
            background: #182438;
            color: #edf4ff;
        }

        body.js-dark .js-search-box input {
            background: #0f1726;
            color: #edf4ff;
            border-color: #344966;
        }

        body.js-dark .js-search-result {
            background: #23334d;
            color: #edf4ff;
        }

        .js-modal-open {
            overflow: hidden;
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
        <button id="jsTheme" title="Donkere modus wisselen">☾</button>
        <button id="jsTop" title="Naar boven">↑</button>
    `;
    document.body.appendChild(toolbar);

    const toast = document.createElement("div");
    toast.className = "js-toast";
    document.body.appendChild(toast);

    const searchOverlay = document.createElement("div");
    searchOverlay.className = "js-search-overlay";
    searchOverlay.innerHTML = `
        <div class="js-search-box">
            <h2>Zoek in BCM-overzicht</h2>
            <p>Zoek op begrip (bijv. RPO, RTO, BIA, PDCA, ISO 22301)...</p>
            <input id="jsSearchInput" placeholder="Typ een zoekterm..." autocomplete="off">
            <div class="js-search-results" id="jsSearchResults"></div>
            <small>Druk op ESC om te sluiten</small>
        </div>
    `;
    document.body.appendChild(searchOverlay);

    // ==========================================
    // 3. TOAST MELDINGEN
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
    // 4. MODAL SYSTEEM
    // ==========================================

    const modal = document.getElementById("infoModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalText = document.getElementById("modalText");
    const closeModal = document.getElementById("closeModal");

    function openInfo(key) {
        const info = explanations[key];
        if (!info || !modal || !modalTitle || !modalText) {
            showToast("Geen uitleg gevonden voor dit onderdeel.");
            return;
        }

        modalTitle.textContent = info.title;
        modalText.textContent = info.text;

        modal.classList.add("show");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("js-modal-open");
    }

    function hideModal() {
        if (!modal) return;
        modal.classList.remove("show");
        modal.setAttribute("aria-hidden", "true");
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
    // 5. KLIKBARE ONDERDELEN KOPPELEN
    // ==========================================

    document.querySelectorAll("[data-info]").forEach(element => {
        element.addEventListener("click", () => {
            openInfo(element.dataset.info);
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
            searchResults.innerHTML = "<p>Geen resultaten gevonden.</p>";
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
            searchResults.querySelector("button")?.click();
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
    // 7. DONKERE MODUS & SCROLL
    // ==========================================

    const themeButton = document.getElementById("jsTheme");
    themeButton.addEventListener("click", () => {
        document.body.classList.toggle("js-dark");
        const dark = document.body.classList.contains("js-dark");
        themeButton.textContent = dark ? "☀" : "☾";
        showToast(dark ? "Donkere modus ingeschakeld" : "Lichte modus ingeschakeld");
    });

    function updateProgress() {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
        progress.style.width = `${percentage}%`;
    }

    window.addEventListener("scroll", updateProgress, { passive: true });
    document.getElementById("jsTop").addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    updateProgress();
});