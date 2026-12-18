document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const store = {
        get(key, fallback) {
            try {
                const value = localStorage.getItem(key);
                return value === null ? fallback : JSON.parse(value);
            } catch { return fallback; }
        },
        set(key, value) {
            try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* negeren */ }
        }
    };

    function shuffle(list) {
        const copy = [...list];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    // ==========================================
    // 1. UITLEG DATABASE (compleet BCM-overzicht)
    // ==========================================

    const explanations = {
        // Three Lines & GRCA-kader
        three_lines: {
            title: "Three Lines Model (Drie verdedigingslinies)",
            text: "Het Three Lines-model borgt risicobeheersing en continuïteit in drie lijnen: de 1e lijn (lijnmanagement/uitvoering) is eigenaar van de risico's, de 2e lijn (risk & compliance/BCM-advies) ondersteunt en monitort, en de 3e lijn (interne audit) geeft onafhankelijke zekerheid."
        },
        grca_kader: {
            title: "GRCA-kader (Governance, Risk, Compliance & Audit)",
            text: "De piramide verbindt strategische sturing door het bestuur (CvB), tactische kaders en jaarlijkse herziening door directie/GRCA, en operationele uitvoering en monitoring binnen de hogeschool."
        },

        // BCM-kader
        beleid: {
            title: "BCM – 1. Beleid",
            text: "Het BCM-beleid legt vast waarom en hoe Hogeschool Rotterdam continuïteit borgt: reikwijdte, doelen, rollen en verantwoordelijkheden. Het wordt vastgesteld door het bestuur en periodiek herzien."
        },
        bia: {
            title: "BCM – 2. Business Impact Analyse",
            text: "De BIA brengt in kaart welke processen kritiek zijn, wat een verstoring kost in de tijd en welke middelen nodig zijn om deze processen te hervatten."
        },
        risicoanalyse: {
            title: "BCM – Risico-inventarisatie en -analyse",
            text: "Identificeert mogelijke dreigingen en verstoringen (zoals IT-uitval, gebouwschade of leveranciersuitval) en beoordeelt de kans en impact op kritieke processen."
        },
        businesscase: {
            title: "BCM – 3. Businesscase en batenlogica",
            text: "Per maatregel wordt onderbouwd wat het kost en wat het oplevert. Zo worden keuzes voor continuïteitsstrategieën transparant en verdedigbaar."
        },
        maatregelen: {
            title: "BCM – 4. Stelsel van maatregelen",
            text: "Het geheel van preventieve en herstelmaatregelen, plannen en procedures dat de continuïteit van de kritieke processen waarborgt."
        },
        testen: {
            title: "BCM – 5. Testen, onderhoud en kwaliteit",
            text: "Plannen worden getest via oefeningen, onderhouden en verbeterd op basis van de uitkomsten. Zo blijft BCM actueel en effectief."
        },

        // BCM-principes (herstelcurve)
        herstelpunt: {
            title: "Herstelpunt (RPO)",
            text: "Het punt in de tijd tot waar gegevens moeten kunnen worden hersteld na een verstoring (Recovery Point Objective). Het bepaalt hoeveel gegevensverlies maximaal acceptabel is."
        },
        verstoring: {
            title: "Verstoring",
            text: "Het moment waarop een incident de bedrijfsactiviteiten onderbreekt of sterk vermindert. Vanaf hier loopt de hersteltijd."
        },
        beoogd: {
            title: "Herstel beoogd (RTO)",
            text: "Het moment waarop de bedrijfsactiviteiten naar verwachting weer op het afgesproken minimumniveau zijn (Recovery Time Objective / herstelstreef)."
        },
        noodzakelijk: {
            title: "Herstel noodzakelijk (MTPD)",
            text: "Het uiterste moment waarop herstel moet zijn bereikt (Maximum Tolerable Period of Disruption). Daarna zijn de gevolgen voor de organisatie niet meer acceptabel."
        },

        // PDCA (ISO 22301, hoofdstuk 8)
        p81: {
            title: "8.1 Operationele planning en beheersing",
            text: "Het plannen, implementeren en beheersen van de processen die nodig zijn om aan de BCM-eisen te voldoen."
        },
        p82: {
            title: "8.2 Bedrijfsimpactanalyse en risicobeoordeling",
            text: "Het vaststellen van kritieke activiteiten, hersteltijden en verstoringrisico's. De basis voor alle verdere keuzes in het BCM-proces."
        },
        p83: {
            title: "8.3 Strategieën en oplossingen voor bedrijfscontinuïteit",
            text: "Het kiezen van strategieën en oplossingen om kritieke activiteiten te beschermen, te stabiliseren, voort te zetten of te hervatten."
        },
        p84: {
            title: "8.4 Plannen en procedures voor bedrijfscontinuïteit",
            text: "Het vastleggen van de plannen en procedures waarmee de organisatie reageert op een verstoring en weer herstelt."
        },
        p85: {
            title: "8.5 Oefenprogramma",
            text: "Een programma van oefeningen en tests waarmee wordt aangetoond dat de plannen werken en mensen weten wat zij moeten doen."
        },
        p86: {
            title: "8.6 Evaluatie van documentatie en capaciteiten",
            text: "Het evalueren van BCM-documentatie en -capaciteiten, zodat verbeteringen worden doorgevoerd (de Check- en Act-fase van PDCA)."
        },

        // Levenscyclus
        life_bia: {
            title: "Business Impact Analyse (Levenscyclus)",
            text: "Bepalen welke processen kritiek zijn en welke impact een verstoring heeft in de tijd."
        },
        life_risk: {
            title: "Risk Assessment (Risicobeoordeling)",
            text: "Analyseren van dreigingen en kwetsbaarheden die de kritieke bedrijfsprocessen kunnen verstoren."
        },
        life_strategies: {
            title: "Continuïteitsstrategieën",
            text: "Kiezen hoe kritieke processen tijdens en na een verstoring worden voortgezet of hersteld."
        },
        life_plans: {
            title: "Continuïteitsplannen",
            text: "Uitwerken van concrete plannen en procedures: wie doet wat, wanneer en met welke middelen."
        },
        life_testing: {
            title: "Testen en oefenen",
            text: "Plannen toetsen in oefeningen en tests om zwakke plekken vroeg te vinden."
        },
        life_improvement: {
            title: "Continu verbeteren",
            text: "Op basis van oefeningen, incidenten en audits het BCM structureel blijven verbeteren."
        },
        life_governance: {
            title: "BCM-governance",
            text: "Sturing, rollen, beleid en toezicht die zorgen dat BCM bestuurlijk is verankerd."
        },

        // BIA-proces (ISO/TS 22331)
        bia_prereq: {
            title: "Randvoorwaarden (clausule 4)",
            text: "Voordat een BIA start moeten context en scope duidelijk zijn, rollen en verantwoordelijkheden belegd en moet er commitment zijn van het management."
        },
        bia1: {
            title: "01 – BIA plannen (5.2)",
            text: "Het BIA-project plannen: doelen, planning, betrokkenen en benodigde middelen."
        },
        bia2: {
            title: "02 – Aanpak vaststellen (5.3)",
            text: "Overeenstemming bereiken over de aanpak en methode voor het uitvoeren van de BIA."
        },
        bia3: {
            title: "03 – Prioriteiten van het topmanagement (5.4)",
            text: "Bepalen welke producten en diensten het topmanagement als prioriteit ziet."
        },
        bia4: {
            title: "04 – Geprioriteerde activiteiten bepalen (5.5)",
            text: "Vaststellen welke activiteiten nodig zijn om de prioritaire producten en diensten te leveren, inclusief hersteltijden."
        },
        bia5: {
            title: "05 – Middelen en afhankelijkheden (5.6)",
            text: "In kaart brengen welke mensen, systemen, locaties en leveranciers nodig zijn en waar afhankelijkheden zitten."
        },
        bia6: {
            title: "06 – Resultaten analyseren en consolideren (5.7)",
            text: "De verzamelde gegevens analyseren en samenbrengen tot één overzicht van kritieke activiteiten en eisen."
        },
        bia7: {
            title: "07 – Goedkeuring door het topmanagement (5.8)",
            text: "De BIA-resultaten laten goedkeuren zodat ze als basis kunnen dienen voor strategieën."
        },
        bia_review: {
            title: "BIA evalueren (clausule 6)",
            text: "De BIA periodiek of na grote wijzigingen opnieuw beoordelen, zodat deze actueel blijft."
        },
        bia_result: {
            title: "Keuze van continuïteitsstrategieën",
            text: "Het eindresultaat van de BIA is de input voor het selecteren van strategieën en oplossingen voor bedrijfscontinuïteit (ISO/TS 22331)."
        }
    };

    const order = Object.keys(explanations);
    const total = order.length;

    // Categorie per begrip (afgeleid uit de kaart waarin het staat)
    const keyGroup = {};
    $$("[data-info]").forEach(element => {
        const key = element.dataset.info;
        if (!keyGroup[key]) {
            const heading = element.closest(".bcm-card")?.querySelector("h2");
            keyGroup[key] = heading ? heading.textContent.trim() : "BCM";
        }
    });
    order.forEach(key => { if (!keyGroup[key]) keyGroup[key] = "BCM"; });


    // ==========================================
    // 2. EXTRA STIJLEN VOOR DE INTERACTIE
    // ==========================================

    const style = document.createElement("style");

    style.textContent = `
        .js-progress { position: fixed; top: 0; left: 0; height: 4px; width: 0%; z-index: 99999;
            background: linear-gradient(90deg, #00d4ff, #a855f7, #ff4d9d); box-shadow: 0 0 14px #00d4ff; }

        .js-toolbar { position: fixed; right: 22px; bottom: 22px; z-index: 9998; display: flex; gap: 8px;
            flex-wrap: wrap; justify-content: flex-end; max-width: calc(100vw - 44px); }
        .js-toolbar button { width: 46px; height: 46px; border: 1px solid rgba(255,255,255,.2); border-radius: 15px;
            background: #17233c; color: white; font-size: 17px; font-family: inherit; font-weight: 700; cursor: pointer;
            box-shadow: 0 8px 25px rgba(0,0,0,.2); transition: .25s ease; }
        .js-toolbar button:hover { transform: translateY(-5px) scale(1.08); background: #2864d7; }
        .js-toolbar button:focus-visible { outline: 3px solid #f4b942; outline-offset: 3px; }

        .js-toast { position: fixed; left: 50%; bottom: 30px; transform: translate(-50%, 30px); opacity: 0;
            pointer-events: none; background: #17233c; color: white; padding: 13px 22px; border-radius: 14px;
            z-index: 100000; transition: .3s ease; box-shadow: 0 10px 35px rgba(0,0,0,.25); font-size: 14px;
            max-width: min(90vw, 520px); text-align: center; }
        .js-toast.visible { opacity: 1; transform: translate(-50%, 0); }

        .js-tip { position: fixed; z-index: 100001; pointer-events: none; background: #17233c; color: #fff;
            font-size: 12px; font-weight: 600; padding: 6px 10px; border-radius: 8px; opacity: 0;
            transform: translateY(4px); transition: opacity .15s, transform .15s; max-width: 260px; }
        .js-tip.on { opacity: 1; transform: none; }

        .js-overlay { position: fixed; inset: 0; z-index: 10001; background: rgba(5, 12, 27, .78);
            backdrop-filter: blur(12px); display: grid; place-items: start center; padding: 10vh 20px 20px;
            opacity: 0; visibility: hidden; transition: .25s ease; }
        .js-overlay.active { opacity: 1; visibility: visible; }
        .js-box { width: min(680px, 100%); background: #fff; color: #17233c; border-radius: 20px; padding: 24px;
            box-shadow: 0 25px 100px rgba(0,0,0,.4); max-height: 82vh; overflow-y: auto; }
        .js-box h2 { font-family: 'Outfit', sans-serif; margin-bottom: 8px; }
        .js-box input[type="text"], .js-box input[type="search"], .js-box input:not([type]) {
            width: 100%; padding: 15px; border: 1px solid #dce2ed; border-radius: 12px; outline: none;
            font-size: 15px; box-sizing: border-box; margin-top: 8px; }
        .js-box input:focus { border-color: #25b6c4; box-shadow: 0 0 0 4px rgba(37,182,196,.15); }

        .js-results { margin-top: 12px; max-height: 45vh; overflow-y: auto; }
        .js-result { display: block; width: 100%; text-align: left; padding: 13px; margin-top: 5px; border: 0;
            border-radius: 10px; background: #f3f6fb; color: #17233c; cursor: pointer; transition: .2s; }
        .js-result small { display: block; color: #78909c; font-size: 11px; margin-top: 2px; }
        .js-result.active, .js-result:hover { background: #dceaff; transform: translateX(4px); }
        .js-result mark { background: #ffe19a; border-radius: 3px; padding: 0 2px; }

        .js-reveal { opacity: 0; transform: translateY(28px); transition: opacity .7s ease, transform .7s ease; }
        .js-reveal.revealed { opacity: 1; transform: translateY(0); }
        .js-reveal.revealed .js-pop { animation: jsPop .55s ease backwards; animation-delay: var(--d, 0s); }
        @keyframes jsPop { from { opacity: 0; transform: translateY(16px) scale(.94); } }

        .bcm-card { background-image: radial-gradient(520px circle at var(--mx, 50%) var(--my, -200%), rgba(37,182,196,.12), transparent 45%); }

        .js-pulse { animation: jsPulse .6s ease; }
        @keyframes jsPulse { 0% { box-shadow: 0 0 0 0 rgba(232,60,112,.5); } 100% { box-shadow: 0 0 0 18px rgba(232,60,112,0); } }

        .js-visited { position: relative; }
        .js-visited::after { content: ""; position: absolute; left: 6px; top: 6px; width: 9px; height: 9px;
            border-radius: 50%; background: #60b77a; box-shadow: 0 0 0 2px rgba(255,255,255,.85); }

        .js-active { outline: 4px solid #25b6c4; outline-offset: 4px; box-shadow: 0 0 30px rgba(37,182,196,.55) !important;
            transform: scale(1.05); transition: .3s ease; }

        .js-spot { position: relative; z-index: 9990; box-shadow: 0 0 0 100vmax rgba(5,12,27,.68), 0 0 0 4px #25b6c4 !important; }

        .js-dark { background: #101827 !important; color: #edf3ff !important; }
        .js-dark .js-box { background: #17233c; color: white; }
        .js-dark .js-box input { background: #101827; color: white; border-color: #40516d; }
        .js-dark .js-result { background: #24334d; color: white; }
        .js-dark .js-result.active, .js-dark .js-result:hover { background: #2f4468; }
        .js-modal-open { overflow: hidden; }

        /* uitlegvenster */
        .js-badge { display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: .4px;
            text-transform: uppercase; color: #087e91; background: rgba(37,182,196,.14); padding: 4px 10px;
            border-radius: 999px; margin-bottom: 10px; }
        .js-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
        .js-chips button { border: 1px solid #dce9ed; background: #f1f7fa; color: #102f43; border-radius: 999px;
            padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer; transition: .2s; }
        .js-chips button:hover { background: #075064; color: #fff; transform: translateY(-2px); }
        .js-modal-nav { display: flex; align-items: center; justify-content: space-between; gap: 10px;
            margin-top: 22px; padding-top: 16px; border-top: 1px solid rgba(16,47,67,.1); }
        .js-modal-nav button { border: 0; background: #e83c70; color: #fff; border-radius: 12px; padding: 9px 16px;
            font-weight: 700; cursor: pointer; transition: .2s; }
        .js-modal-nav button:hover { background: #c9275b; transform: translateY(-2px); }
        .js-modal-nav span { font-size: 12px; color: #78909c; }
        .js-dark .js-chips button { background: #293d4d; color: #edf5fa; border-color: #3a5264; }

        /* ontdekt-teller */
        .js-discover { position: fixed; left: 22px; bottom: 22px; z-index: 9997; background: #17233c; color: #fff;
            padding: 10px 14px; border-radius: 14px; font-size: 12px; font-weight: 600; min-width: 150px;
            box-shadow: 0 8px 25px rgba(0,0,0,.2); }
        .js-discover .js-bar { margin-top: 6px; }

        .js-bar { height: 6px; background: rgba(120,144,156,.3); border-radius: 99px; overflow: hidden; }
        .js-bar span { display: block; height: 100%; width: 0%; background: linear-gradient(90deg, #25b6c4, #60b77a);
            border-radius: 99px; transition: width .5s ease; }

        /* navigatiepunten */
        .js-dots { position: fixed; left: 14px; top: 50%; transform: translateY(-50%); display: flex;
            flex-direction: column; gap: 12px; z-index: 9997; }
        .js-dots button { width: 12px; height: 12px; border-radius: 50%; border: 2px solid #087e91;
            background: transparent; cursor: pointer; padding: 0; transition: .25s; }
        .js-dots button:hover { transform: scale(1.4); }
        .js-dots button.on { background: #e83c70; border-color: #e83c70; transform: scale(1.3); }
        @media (max-width: 1250px) { .js-dots { display: none; } }
        @media (max-width: 700px) { .js-discover { display: none; } }

        /* herstelcurve */
        .js-curve-panel { display: flex; align-items: center; gap: 14px; margin-top: 18px; flex-wrap: wrap;
            justify-content: center; }
        .js-curve-panel input[type=range] { flex: 1 1 220px; accent-color: #e83c70; }
        .js-curve-status { width: 100%; font-size: 13px; font-weight: 600; background: #f1f7fa; border-radius: 12px;
            padding: 10px 14px; min-height: 42px; }
        .js-dark .js-curve-status { background: #293d4d; color: #edf5fa; }

        .js-btn { border: 0; background: #e83c70; color: #fff; border-radius: 12px; padding: 9px 16px;
            font-weight: 700; font-family: inherit; cursor: pointer; transition: .2s; }
        .js-btn:hover { background: #c9275b; transform: translateY(-2px); }
        .js-btn.ghost { background: #edf5f7; color: #075064; }
        .js-btn.ghost:hover { background: #d9ebef; }
        .js-btn.success { background: #60b77a; color: #fff; }
        .js-btn.success:hover { background: #4ca366; }
        .js-btn-row { margin: -8px 0 22px; display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }

        /* BIA-voortgang */
        .js-bia-progress { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; justify-content: center;
            margin-bottom: 18px; }
        .js-bia-progress .js-bar { flex: 1 1 240px; max-width: 360px; }
        .js-bia-progress small { font-weight: 700; }
        .js-check { position: absolute; right: 8px; top: 8px; width: 26px; height: 26px; border-radius: 50%;
            border: 2px solid #78909c; background: #fff; color: transparent; font-size: 14px; font-weight: 800;
            cursor: pointer; line-height: 1; transition: .2s; }
        .js-check:hover { border-color: #60b77a; transform: scale(1.15); }
        .bia-step.js-done { border-color: #60b77a; }
        .bia-step.js-done .js-check { background: #60b77a; border-color: #60b77a; color: #fff; }

        /* rondleiding */
        .js-tour { position: fixed; left: 50%; bottom: 26px; transform: translate(-50%, 40px); z-index: 100002;
            width: min(92vw, 520px); background: #fff; color: #17233c; border-radius: 18px; padding: 18px 20px;
            box-shadow: 0 20px 70px rgba(0,0,0,.4); opacity: 0; pointer-events: none; transition: .35s ease; }
        .js-tour.active { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
        .js-tour p { font-size: 14px; line-height: 1.6; margin: 6px 0 14px; }
        .js-tour small { color: #78909c; font-weight: 700; }
        .js-tour-actions { display: flex; gap: 8px; justify-content: flex-end; }
        .js-dark .js-tour { background: #17233c; color: #fff; }

        /* quiz */
        .js-quiz-meta { display: flex; justify-content: space-between; font-size: 12px; font-weight: 700;
            color: #78909c; margin-bottom: 8px; }
        .js-quiz-q { font-size: 15px; line-height: 1.7; margin: 14px 0; background: #f1f7fa; padding: 14px;
            border-radius: 12px; }
        .js-dark .js-quiz-q { background: #24334d; }
        .js-opt { display: block; width: 100%; text-align: left; margin-top: 8px; padding: 12px 14px;
            border-radius: 12px; border: 2px solid #dce9ed; background: transparent; color: inherit;
            font: inherit; font-weight: 600; cursor: pointer; transition: .2s; }
        .js-opt:hover:not(:disabled) { border-color: #25b6c4; transform: translateX(4px); }
        .js-opt.right { border-color: #60b77a; background: rgba(96,183,122,.18); }
        .js-opt.wrong { border-color: #e83c70; background: rgba(232,60,112,.14); }
        .js-feedback { margin-top: 12px; font-weight: 700; min-height: 24px; }
        .js-quiz-actions { margin-top: 14px; display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; }
        .js-help-list { list-style: none; margin-top: 12px; padding: 0; }
        .js-help-list li { display: flex; justify-content: space-between; gap: 18px; padding: 8px 0;
            border-bottom: 1px solid rgba(120,144,156,.25); font-size: 14px; }
        .js-help-list kbd { background: #edf5f7; color: #075064; padding: 2px 8px; border-radius: 6px;
            font-weight: 700; font-size: 12px; }

        /* extra leerfuncties */
        .js-feature-intro { color: #64748b; line-height: 1.65; margin: 8px 0 16px; }
        .js-feature-card { background: #f3f6fb; border: 1px solid #dce5ef; border-radius: 14px; padding: 14px; margin: 10px 0; }
        .js-feature-card h3 { margin: 0 0 7px; font-size: 16px; }
        .js-feature-card p { margin: 0; line-height: 1.6; }
        .js-feature-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; align-items: center; }
        .js-feature-actions button:not(.js-btn), .js-feature-option { border: 1px solid #d5e0eb; background: #f3f6fb; color: #17233c;
            border-radius: 11px; padding: 10px 13px; font: inherit; font-weight: 600; cursor: pointer; transition: .2s; }
        .js-feature-option { display: block; width: 100%; text-align: left; margin: 8px 0; line-height: 1.45; }
        .js-feature-option:hover:not(:disabled), .js-feature-actions button:not(.js-btn):hover { border-color: #25b6c4; background: #e4f6f7; }
        .js-feature-option:disabled { cursor: default; opacity: 1; }
        .js-feature-option.correct { border-color: #60b77a; background: #e5f6e9; }
        .js-feature-option.incorrect { border-color: #e83c70; background: #fff0f3; }
        .js-feature-search { margin: 10px 0 14px !important; }
        .js-feature-muted { color: #64748b; font-size: 13px; }
        .js-feature-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(185px, 1fr)); gap: 10px; }
        .js-feature-stat { background: #f3f6fb; border-radius: 13px; padding: 14px; }
        .js-feature-stat strong { display: block; font-size: 22px; color: #087e91; }
        .js-feature-stat span { font-size: 12px; color: #64748b; }
        .js-feature-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 12px; }
        .js-feature-table th, .js-feature-table td { border: 1px solid #dce5ef; padding: 10px; text-align: left; vertical-align: top; }
        .js-feature-table th { background: #edf5f7; }

        /* flashcards */
        .js-flashcard { min-height: 190px; background: linear-gradient(135deg, #f3f8fb, #e6f2f6); border: 2px solid #25b6c4;
            border-radius: 18px; padding: 24px; display: flex; flex-direction: column; justify-content: center;
            align-items: center; text-align: center; cursor: pointer; transition: transform .25s ease, box-shadow .25s ease;
            margin: 14px 0; user-select: none; }
        .js-flashcard:hover { transform: translateY(-3px); box-shadow: 0 12px 30px rgba(37,182,196,.2); }
        .js-flashcard.flipped { background: linear-gradient(135deg, #17233c, #24395c); color: #fff; border-color: #60b77a; }
        .js-flashcard h3 { font-size: 20px; margin: 8px 0; }
        .js-flashcard p { font-size: 15px; line-height: 1.65; margin: 6px 0; }

        /* koppelspel */
        .js-match-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
        .js-match-col { display: flex; flex-direction: column; gap: 8px; }
        .js-match-card { padding: 11px 13px; border-radius: 12px; border: 2px solid #dce5ef; background: #f8fafd;
            color: inherit; font: inherit; font-size: 13px; text-align: left; cursor: pointer; transition: .2s; }
        .js-match-card:hover:not(:disabled) { border-color: #25b6c4; }
        .js-match-card.selected { border-color: #2864d7; background: #dceaff; font-weight: 700; }
        .js-match-card.matched { border-color: #60b77a; background: rgba(96,183,122,.2); opacity: .75; cursor: default; }
        .js-match-card.shake { border-color: #e83c70; background: rgba(232,60,112,.15); }

        /* simulator & notities */
        .js-sim-row { margin: 12px 0; }
        .js-sim-row label { display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; margin-bottom: 4px; }
        .js-sim-row input[type="range"] { width: 100%; accent-color: #25b6c4; }
        .js-notes-area { width: 100%; min-height: 190px; padding: 14px; border-radius: 12px; border: 1px solid #dce2ed;
            font: inherit; font-size: 14px; line-height: 1.6; box-sizing: border-box; resize: vertical; }

        .js-dark .js-feature-intro, .js-dark .js-feature-muted { color: #b6c5d8; }
        .js-dark .js-feature-card, .js-dark .js-feature-stat, .js-dark .js-feature-option, .js-dark .js-match-card {
            background: #24334d; border-color: #40516d; color: #edf3ff; }
        .js-dark .js-match-card.selected { background: #2d4b7a; border-color: #00d4ff; }
        .js-dark .js-feature-option.correct { background: #174b39; border-color: #60b77a; }
        .js-dark .js-feature-option.incorrect { background: #54283b; border-color: #e83c70; }
        .js-dark .js-feature-table th { background: #293d4d; }
        .js-dark .js-feature-table td, .js-dark .js-feature-table th { border-color: #40516d; }
        .js-dark .js-flashcard:not(.flipped) { background: linear-gradient(135deg, #24334d, #1b2840); color: #edf3ff; }
        .js-dark .js-notes-area { background: #101827; color: #edf3ff; border-color: #40516d; }

        body.js-high-contrast { background: #000 !important; color: #fff !important; }
        body.js-high-contrast * { color: #fff !important; border-color: #ffeb3b !important; }
        body.js-high-contrast button, body.js-high-contrast input, body.js-high-contrast textarea { background: #000 !important; outline-color: #ffeb3b !important; }
        html.js-large-text { font-size: 112.5%; }
        html.js-larger-text { font-size: 125%; }
        html.js-no-motion *, html.js-no-motion *::before, html.js-no-motion *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }

        .js-confetti { position: fixed; inset: 0; z-index: 100003; pointer-events: none; }

        @media (max-width: 700px) {
            .js-toolbar { right: 10px; bottom: 10px; gap: 5px; }
            .js-toolbar button { width: 40px; height: 40px; border-radius: 12px; font-size: 15px; }
            .js-match-grid { grid-template-columns: 1fr; }
            .js-feature-table { font-size: 11px; }
            .js-feature-table th, .js-feature-table td { padding: 7px; }
        }
        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important;
                transition-duration: .01ms !important; }
        }
    `;

    document.head.appendChild(style);


    // ==========================================
    // 3. BASISELEMENTEN: voortgang, toolbar, toast, tooltip
    // ==========================================

    const progress = document.createElement("div");
    progress.className = "js-progress";
    document.body.appendChild(progress);

    const toolbar = document.createElement("div");
    toolbar.className = "js-toolbar";
    toolbar.innerHTML = `
        <button type="button" id="jsSearch" title="Zoeken (Ctrl + K)" aria-label="Zoeken">⌕</button>
        <button type="button" id="jsQuizBtn" title="Quiz (Q)" aria-label="Quiz">✎</button>
        <button type="button" id="jsFlashcardsBtn" title="Flashcards (F)" aria-label="Flashcards">🗂</button>
        <button type="button" id="jsMatchBtn" title="Koppelspel (M)" aria-label="Koppelspel">🧩</button>
        <button type="button" id="jsRtoBtn" title="RTO/RPO Simulator" aria-label="RTO/RPO Simulator">⏱</button>
        <button type="button" id="jsScenarioBtn" title="Risicoscenario's" aria-label="Risicoscenario's">◇</button>
        <button type="button" id="jsGlossaryBtn" title="Begrippenlijst" aria-label="Begrippenlijst">Aa</button>
        <button type="button" id="jsCompareBtn" title="Vergelijker" aria-label="Vergelijker">⇄</button>
        <button type="button" id="jsNotesBtn" title="Mijn notities (N)" aria-label="Mijn notities">📝</button>
        <button type="button" id="jsLearningBtn" title="Mijn leerbewijs" aria-label="Mijn leerbewijs">✓</button>
        <button type="button" id="jsTourBtn" title="Rondleiding (R)" aria-label="Rondleiding">➤</button>
        <button type="button" id="jsTheme" title="Donkere modus (T)" aria-label="Donkere modus">☾</button>
        <button type="button" id="jsAccessBtn" title="Toegankelijkheid" aria-label="Toegankelijkheid">◐</button>
        <button type="button" id="jsHelpBtn" title="Sneltoetsen (?)" aria-label="Sneltoetsen">?</button>
        <button type="button" id="jsTop" title="Terug naar boven" aria-label="Terug naar boven">↑</button>
    `;
    document.body.appendChild(toolbar);

    const toast = document.createElement("div");
    toast.className = "js-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);

    const tip = document.createElement("div");
    tip.className = "js-tip";
    document.body.appendChild(tip);

    let toastTimer;

    function showToast(message, duration = 2600) {
        toast.textContent = message;
        toast.classList.add("visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("visible"), duration);
    }

    function makeOverlay() {
        const overlay = document.createElement("div");
        overlay.className = "js-overlay";
        const box = document.createElement("div");
        box.className = "js-box";
        overlay.appendChild(box);
        document.body.appendChild(overlay);
        return { overlay, box };
    }

    function confetti() {
        if (reduceMotion) return;
        const canvas = document.createElement("canvas");
        canvas.className = "js-confetti";
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        document.body.appendChild(canvas);
        const ctx = canvas.getContext("2d");
        const colors = ["#e83c70", "#25b6c4", "#f4b942", "#60b77a", "#a855f7", "#2864d7"];
        const pieces = Array.from({ length: 150 }, () => ({
            x: Math.random() * canvas.width,
            y: -20 - Math.random() * canvas.height * 0.5,
            size: 4 + Math.random() * 6,
            vx: -2 + Math.random() * 4,
            vy: 2 + Math.random() * 4,
            rot: Math.random() * 6,
            vr: -0.2 + Math.random() * 0.4,
            color: colors[Math.floor(Math.random() * colors.length)]
        }));
        let frames = 0;
        (function frame() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            pieces.forEach(p => {
                p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.rot += p.vr;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size, -p.size / 2, p.size * 2, p.size);
                ctx.restore();
            });
            frames++;
            if (frames < 260) requestAnimationFrame(frame);
            else canvas.remove();
        })();
    }


    // ==========================================
    // 4. ONTDEKT-TELLER (gamification)
    // ==========================================

    const seen = new Set(store.get("bcm_seen", []).filter(key => explanations[key]));

    const discover = document.createElement("div");
    discover.className = "js-discover";
    discover.innerHTML = `<span id="jsDiscoverText"></span><div class="js-bar"><span id="jsDiscoverBar"></span></div>`;
    document.body.appendChild(discover);

    function updateDiscover() {
        $("#jsDiscoverText").textContent = `Ontdekt: ${seen.size} / ${total}`;
        $("#jsDiscoverBar").style.width = `${(seen.size / total) * 100}%`;
    }

    function markSeen(key) {
        if (!explanations[key]) return;

        $$(`[data-info="${key}"]`).forEach(element => element.classList.add("js-visited"));

        if (seen.has(key)) return;

        const before = seen.size / total;
        seen.add(key);
        store.set("bcm_seen", [...seen]);
        updateDiscover();

        const now = seen.size / total;
        const milestones = [
            [0.25, "Kwart van de begrippen ontdekt. Goed bezig!"],
            [0.5, "De helft ontdekt. Je bent al halverwege!"],
            [0.75, "Driekwart ontdekt. Bijna alles gezien!"],
            [1, "Alles ontdekt! Je kent nu het hele BCM-overzicht."]
        ];
        milestones.forEach(([threshold, message]) => {
            if (before < threshold && now >= threshold) {
                showToast(message, 3600);
                if (threshold === 1) confetti();
            }
        });
    }

    updateDiscover();
    seen.forEach(key => $$(`[data-info="${key}"]`).forEach(element => element.classList.add("js-visited")));


    // ==========================================
    // 5. UITLEGVENSTER MET NAVIGATIE
    // ==========================================

    const modal = $("#infoModal");
    const modalContent = modal ? $(".modal-content", modal) : null;
    const modalTitle = $("#modalTitle");
    const modalText = $("#modalText");
    const closeModal = $("#closeModal");

    const badge = document.createElement("span");
    badge.className = "js-badge";
    if (modalContent && modalTitle) modalContent.insertBefore(badge, modalTitle);

    const chips = document.createElement("div");
    chips.className = "js-chips";

    const modalNav = document.createElement("div");
    modalNav.className = "js-modal-nav";
    modalNav.innerHTML = `
        <button type="button" id="jsPrev">← Vorige</button>
        <span id="jsCount"></span>
        <button type="button" id="jsNext">Volgende →</button>
    `;
    if (modalContent) modalContent.append(chips, modalNav);

    let currentKey = null;
    let lastFocus = null;

    function isModalOpen() {
        return Boolean(modal && modal.classList.contains("show"));
    }

    function openInfo(key, { fromNav = false } = {}) {
        const info = explanations[key];

        if (!info || !modal) {
            showToast("Meer informatie volgt binnenkort!");
            return;
        }

        if (!fromNav && !isModalOpen()) lastFocus = document.activeElement;

        currentKey = key;
        badge.textContent = keyGroup[key];
        modalTitle.textContent = info.title;
        modalText.textContent = info.text;

        chips.replaceChildren();
        order
            .filter(other => other !== key && keyGroup[other] === keyGroup[key])
            .slice(0, 5)
            .forEach(other => {
                const chip = document.createElement("button");
                chip.type = "button";
                chip.textContent = explanations[other].title;
                chip.addEventListener("click", () => openInfo(other, { fromNav: true }));
                chips.appendChild(chip);
            });

        $("#jsCount").textContent = `${order.indexOf(key) + 1} / ${total}`;

        modal.classList.add("show", "active");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("js-modal-open");
        closeModal?.focus({ preventScroll: true });

        markSeen(key);

        try { history.replaceState(null, "", "#" + key); } catch { /* negeren */ }
    }

    function hideModal() {
        if (!isModalOpen()) return;

        modal.classList.remove("show", "active");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("js-modal-open");

        try { history.replaceState(null, "", location.pathname + location.search); } catch { /* negeren */ }

        if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    }

    function stepModal(direction) {
        if (!currentKey) return;
        const index = (order.indexOf(currentKey) + direction + total) % total;
        openInfo(order[index], { fromNav: true });
    }

    closeModal?.addEventListener("click", hideModal);
    $("#jsPrev")?.addEventListener("click", () => stepModal(-1));
    $("#jsNext")?.addEventListener("click", () => stepModal(1));

    modal?.addEventListener("click", event => {
        if (event.target === modal) hideModal();
    });


    // ==========================================
    // 6. ALLE KLIKBARE ONDERDELEN
    // ==========================================

    $$("[data-info]").forEach(element => {
        element.setAttribute("tabindex", "0");
        element.setAttribute("role", "button");

        element.addEventListener("click", () => {
            element.classList.remove("js-pulse");
            void element.offsetWidth;
            element.classList.add("js-pulse");
            openInfo(element.dataset.info);
        });

        element.addEventListener("keydown", event => {
            if (event.target !== element) return;
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openInfo(element.dataset.info);
            }
        });
    });

    // Tooltip bij de muis
    document.addEventListener("pointerover", event => {
        if (event.pointerType === "touch" || isModalOpen()) return;
        const element = event.target.closest?.("[data-info]");
        const info = element && explanations[element.dataset.info];
        if (info) {
            tip.textContent = info.title;
            tip.classList.add("on");
        } else {
            tip.classList.remove("on");
        }
    });

    document.addEventListener("pointermove", event => {
        if (!tip.classList.contains("on")) return;
        const x = Math.min(event.clientX + 16, window.innerWidth - tip.offsetWidth - 10);
        const y = Math.min(event.clientY + 18, window.innerHeight - tip.offsetHeight - 10);
        tip.style.left = `${Math.max(8, x)}px`;
        tip.style.top = `${Math.max(8, y)}px`;
    });

    document.addEventListener("pointerleave", () => tip.classList.remove("on"));

    // Lichtgevend effect dat de muis volgt op de kaarten
    $$(".bcm-card").forEach(card => {
        card.addEventListener("pointermove", event => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
            card.style.setProperty("--my", `${event.clientY - rect.top}px`);
        });
        card.addEventListener("pointerleave", () => {
            card.style.removeProperty("--mx");
            card.style.removeProperty("--my");
        });
    });


    // ==========================================
    // 7. ZOEKFUNCTIE MET TOETSENBORDNAVIGATIE
    // ==========================================

    const search = makeOverlay();
    search.box.innerHTML = `
        <h2>Zoeken</h2>
        <p>Zoek naar een begrip binnen BCM. Gebruik ↑ ↓ en Enter.</p>
        <input id="jsSearchInput" placeholder="Bijvoorbeeld: BIA, Three Lines, herstelpunt, oefenprogramma..." autocomplete="off">
        <div class="js-results" id="jsSearchResults"></div>
        <small>Druk op ESC om te sluiten</small>
    `;

    const searchInput = $("#jsSearchInput");
    const searchResults = $("#jsSearchResults");
    let searchIndex = 0;

    function highlight(text, query) {
        const fragment = document.createDocumentFragment();
        const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
        if (at < 0) {
            fragment.append(text);
            return fragment;
        }
        const mark = document.createElement("mark");
        mark.textContent = text.slice(at, at + query.length);
        fragment.append(text.slice(0, at), mark, text.slice(at + query.length));
        return fragment;
    }

    function setSearchIndex(index) {
        const items = $$(".js-result", searchResults);
        if (!items.length) return;
        searchIndex = (index + items.length) % items.length;
        items.forEach((item, i) => item.classList.toggle("active", i === searchIndex));
        items[searchIndex].scrollIntoView({ block: "nearest" });
    }

    function renderSearch(query = "") {
        searchResults.replaceChildren();
        searchIndex = 0;

        const filtered = order.filter(key => {
            const info = explanations[key];
            return `${key} ${info.title} ${info.text} ${keyGroup[key]}`.toLowerCase().includes(query.toLowerCase());
        });

        if (!filtered.length) {
            const empty = document.createElement("p");
            empty.textContent = "Geen resultaten gevonden. Probeer een ander zoekwoord.";
            searchResults.appendChild(empty);
            return;
        }

        filtered.forEach((key, i) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "js-result" + (i === 0 ? " active" : "");

            const title = document.createElement("span");
            title.appendChild(highlight(explanations[key].title, query));

            const group = document.createElement("small");
            group.textContent = keyGroup[key];

            button.append(title, group);
            button.addEventListener("mouseenter", () => setSearchIndex(i));
            button.addEventListener("click", () => {
                closeSearch();
                openInfo(key);
            });
            searchResults.appendChild(button);
        });
    }

    function openSearch() {
        closeAllOverlays();
        search.overlay.classList.add("active");
        searchInput.value = "";
        renderSearch();
        searchInput.focus();
    }

    function closeSearch() {
        search.overlay.classList.remove("active");
    }

    searchInput.addEventListener("input", () => renderSearch(searchInput.value.trim()));

    searchInput.addEventListener("keydown", event => {
        if (event.key === "ArrowDown") { event.preventDefault(); setSearchIndex(searchIndex + 1); }
        if (event.key === "ArrowUp") { event.preventDefault(); setSearchIndex(searchIndex - 1); }
        if (event.key === "Enter") { $$(".js-result", searchResults)[searchIndex]?.click(); }
    });

    search.overlay.addEventListener("click", event => {
        if (event.target === search.overlay) closeSearch();
    });

    $("#jsSearch").addEventListener("click", openSearch);


    // ==========================================
    // 8. HERSTELCURVE: SCHUIFBALK EN AFSPELEN
    // ==========================================

    const curveSvg = $(".curve-wrap svg");
    const curvePath = curveSvg && $('path[stroke="#60b77a"]', curveSvg);

    if (curvePath) {
        const NS = "http://www.w3.org/2000/svg";
        const length = curvePath.getTotalLength();

        curvePath.style.strokeDasharray = length;
        curvePath.style.strokeDashoffset = length;
        new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    curvePath.style.transition = "stroke-dashoffset 2.2s ease";
                    curvePath.style.strokeDashoffset = 0;
                    obs.disconnect();
                }
            });
        }, { threshold: 0.4 }).observe(curveSvg);

        const guide = document.createElementNS(NS, "line");
        guide.setAttribute("y1", 40);
        guide.setAttribute("y2", 250);
        guide.setAttribute("stroke", "#e83c70");
        guide.setAttribute("stroke-width", 1.5);
        guide.setAttribute("stroke-dasharray", "2 3");
        guide.setAttribute("opacity", 0.5);
        guide.style.pointerEvents = "none";

        const dot = document.createElementNS(NS, "circle");
        dot.setAttribute("r", 8);
        dot.setAttribute("fill", "#e83c70");
        dot.setAttribute("stroke", "white");
        dot.setAttribute("stroke-width", 2.5);
        dot.style.pointerEvents = "none";

        curveSvg.append(guide, dot);

        const panel = document.createElement("div");
        panel.className = "js-curve-panel";
        panel.innerHTML = `
            <button type="button" class="js-btn" id="jsPlay">▶ Afspelen</button>
            <input type="range" id="jsTime" min="0" max="1000" value="0" aria-label="Tijd op de herstelcurve">
            <button type="button" class="js-btn ghost" id="jsOpenSimInline">⏱ Open RTO/RPO Simulator</button>
            <div class="js-curve-status" id="jsStatus"></div>
        `;
        $(".curve-wrap").after(panel);

        const slider = $("#jsTime");
        const status = $("#jsStatus");
        const playButton = $("#jsPlay");
        let playing = false;
        let raf = null;

        function updateCurve(value) {
            const point = curvePath.getPointAtLength(length * value / 1000);
            dot.setAttribute("cx", point.x);
            dot.setAttribute("cy", point.y);
            guide.setAttribute("x1", point.x);
            guide.setAttribute("x2", point.x);

            const percent = Math.max(0, Math.min(100, Math.round((250 - point.y) / (250 - 75) * 100)));

            let phase;
            if (point.x < 240) phase = "Normaal bedrijf: de organisatie werkt op volle sterkte.";
            else if (point.x < 390) phase = "Verstoring: de activiteiten zijn onderbroken en het herstel loopt.";
            else if (point.x < 480) phase = "Herstel beoogd bereikt: de activiteiten zijn weer op minimumniveau.";
            else phase = "Herstel noodzakelijk gehaald: de activiteiten zijn terug op volledig niveau.";

            status.textContent = `Niveau: ${percent}%. ${phase}`;
        }

        function stopPlaying() {
            playing = false;
            cancelAnimationFrame(raf);
            playButton.textContent = "▶ Afspelen";
        }

        function startPlaying() {
            if (+slider.value >= 1000) slider.value = 0;
            playing = true;
            playButton.textContent = "❚❚ Pauze";
            let last = performance.now();

            const tick = now => {
                if (!playing) return;
                const delta = now - last;
                last = now;
                slider.value = Math.min(1000, +slider.value + delta / 6);
                updateCurve(+slider.value);
                if (+slider.value >= 1000) { stopPlaying(); return; }
                raf = requestAnimationFrame(tick);
            };

            raf = requestAnimationFrame(tick);
        }

        slider.addEventListener("input", () => {
            stopPlaying();
            updateCurve(+slider.value);
        });

        playButton.addEventListener("click", () => (playing ? stopPlaying() : startPlaying()));
        $("#jsOpenSimInline").addEventListener("click", () => openRtoSimulator());

        updateCurve(0);
    }


    // ==========================================
    // 9. PDCA: DOORLOOP DE CYCLUS
    // ==========================================

    const pdca = $(".pdca");

    if (pdca) {
        const pdcaCard = pdca.closest(".bcm-card");
        const row = document.createElement("div");
        row.className = "js-btn-row";
        row.innerHTML = `<button type="button" class="js-btn" id="jsCycle">▶ Doorloop de cyclus</button>`;
        $(".sub", pdcaCard)?.after(row);

        const sequence = ["p81", "p82", "p83", "p84", "p85", "p86"];
        const cycleButton = $("#jsCycle");
        let cycleTimer = null;
        let cycleRunning = false;

        function clearCycle() {
            $$(".js-active", pdca).forEach(element => element.classList.remove("js-active"));
        }

        function stopCycle() {
            cycleRunning = false;
            clearTimeout(cycleTimer);
            clearCycle();
            cycleButton.textContent = "▶ Doorloop de cyclus";
        }

        function runCycle(step = 0) {
            clearCycle();
            if (step >= sequence.length) {
                stopCycle();
                showToast("Cyclus doorlopen: plan, uitvoeren, controleren en verbeteren.");
                return;
            }

            const key = sequence[step];
            const element = $(`[data-info="${key}"]`, pdca);
            element?.classList.add("js-active");
            showToast(explanations[key].title, 1800);
            markSeen(key);

            cycleTimer = setTimeout(() => runCycle(step + 1), 1900);
        }

        cycleButton.addEventListener("click", () => {
            if (cycleRunning) { stopCycle(); return; }
            cycleRunning = true;
            cycleButton.textContent = "❚❚ Stop";
            runCycle(0);
        });
    }


    // ==========================================
    // 10. BIA-PROCES: STAPPEN AFVINKEN
    // ==========================================

    const biaGrid = $$(".bia-grid")[0];

    if (biaGrid) {
        const biaSteps = $$(".bia-step", biaGrid);
        const biaDone = new Set(store.get("bcm_bia_done", []));

        const biaPanel = document.createElement("div");
        biaPanel.className = "js-bia-progress";
        biaPanel.innerHTML = `
            <div class="js-bar"><span id="jsBiaBar"></span></div>
            <small id="jsBiaText"></small>
            <button type="button" class="js-btn ghost" id="jsBiaReset">Opnieuw beginnen</button>
        `;
        biaGrid.before(biaPanel);

        function renderBia() {
            biaSteps.forEach(step => {
                const done = biaDone.has(step.dataset.info);
                step.classList.toggle("js-done", done);
                const check = $(".js-check", step);
                check.textContent = "✓";
                check.setAttribute("aria-pressed", String(done));
                check.title = done ? "Markeer als niet afgerond" : "Markeer als afgerond";
            });
            $("#jsBiaBar").style.width = `${(biaDone.size / biaSteps.length) * 100}%`;
            $("#jsBiaText").textContent = `${biaDone.size} van ${biaSteps.length} onderdelen afgerond`;
            store.set("bcm_bia_done", [...biaDone]);
        }

        biaSteps.forEach(step => {
            const check = document.createElement("button");
            check.type = "button";
            check.className = "js-check";
            check.setAttribute("aria-label", "Markeer als afgerond");
            check.addEventListener("click", event => {
                event.stopPropagation();
                const key = step.dataset.info;
                if (biaDone.has(key)) {
                    biaDone.delete(key);
                } else {
                    biaDone.add(key);
                    if (biaDone.size === biaSteps.length) {
                        showToast("Alle stappen van het BIA-proces afgerond. Top!", 3600);
                        confetti();
                    }
                }
                renderBia();
            });
            step.appendChild(check);
        });

        $("#jsBiaReset").addEventListener("click", () => {
            biaDone.clear();
            renderBia();
            showToast("Voortgang gewist.");
        });

        renderBia();
    }


    // ==========================================
    // 11. QUIZ (8 vragen)
    // ==========================================

    const quizOverlay = makeOverlay();
    let quiz = null;

    function startQuiz() {
        closeAllOverlays();
        const keys = shuffle(order).slice(0, 8);

        quiz = {
            index: 0,
            score: 0,
            answered: false,
            questions: keys.map(key => {
                const sameGroup = order.filter(other => other !== key && keyGroup[other] === keyGroup[key]);
                const pool = sameGroup.length >= 3 ? sameGroup : order.filter(other => other !== key);
                const others = shuffle(pool).slice(0, 3);
                return { key, options: shuffle([key, ...others]) };
            })
        };

        renderQuiz();
        quizOverlay.overlay.classList.add("active");
    }

    function renderQuiz() {
        const box = quizOverlay.box;
        box.replaceChildren();

        if (quiz.index >= quiz.questions.length) {
            const percent = Math.round((quiz.score / quiz.questions.length) * 100);
            store.set("bcm_quiz_best", Math.max(store.get("bcm_quiz_best", 0), percent));
            const message = percent === 100 ? "Perfect! Je kent je BCM door en door."
                : percent >= 70 ? "Goed gedaan! Nog even oefenen voor de 100%."
                : "Neem de uitleg of flashcards nog eens door en probeer het opnieuw.";

            box.innerHTML = `
                <h2>Resultaat</h2>
                <p style="font-size:18px;font-weight:700;margin:10px 0">${quiz.score} van ${quiz.questions.length} goed (${percent}%)</p>
                <p>${message}</p>
                <div class="js-quiz-actions">
                    <button type="button" class="js-btn ghost" id="jsQuizClose">Sluiten</button>
                    <button type="button" class="js-btn" id="jsQuizAgain">Opnieuw</button>
                </div>
            `;
            $("#jsQuizClose").addEventListener("click", closeQuiz);
            $("#jsQuizAgain").addEventListener("click", startQuiz);
            if (percent === 100) confetti();
            return;
        }

        const question = quiz.questions[quiz.index];
        quiz.answered = false;

        const meta = document.createElement("div");
        meta.className = "js-quiz-meta";
        meta.innerHTML = `<span>Vraag ${quiz.index + 1} van ${quiz.questions.length}</span><span>Score: ${quiz.score}</span>`;

        const bar = document.createElement("div");
        bar.className = "js-bar";
        bar.innerHTML = `<span style="width:${(quiz.index / quiz.questions.length) * 100}%"></span>`;

        const heading = document.createElement("h2");
        heading.textContent = "Welk onderdeel hoort hierbij?";

        const hint = document.createElement("small");
        hint.textContent = `Categorie: ${keyGroup[question.key]}`;

        const prompt = document.createElement("div");
        prompt.className = "js-quiz-q";
        prompt.textContent = explanations[question.key].text;

        const feedback = document.createElement("div");
        feedback.className = "js-feedback";

        const actions = document.createElement("div");
        actions.className = "js-quiz-actions";

        box.append(meta, bar, heading, hint, prompt);

        question.options.forEach(optionKey => {
            const option = document.createElement("button");
            option.type = "button";
            option.className = "js-opt";
            option.textContent = explanations[optionKey].title;

            option.addEventListener("click", () => {
                if (quiz.answered) return;
                quiz.answered = true;

                const correct = optionKey === question.key;
                if (correct) quiz.score++;

                $$(".js-opt", box).forEach(button => {
                    button.disabled = true;
                    if (button.textContent === explanations[question.key].title) button.classList.add("right");
                });
                if (!correct) option.classList.add("wrong");

                feedback.textContent = correct ? "Goed! 🎉" : `Helaas, het juiste antwoord is: ${explanations[question.key].title}`;

                const next = document.createElement("button");
                next.type = "button";
                next.className = "js-btn";
                next.textContent = quiz.index + 1 >= quiz.questions.length ? "Bekijk resultaat" : "Volgende vraag";
                next.addEventListener("click", () => { quiz.index++; renderQuiz(); });
                actions.appendChild(next);
                next.focus();
            });

            box.appendChild(option);
        });

        box.append(feedback, actions);
    }

    function closeQuiz() {
        quizOverlay.overlay.classList.remove("active");
    }

    quizOverlay.overlay.addEventListener("click", event => {
        if (event.target === quizOverlay.overlay) closeQuiz();
    });

    $("#jsQuizBtn").addEventListener("click", startQuiz);


    // ==========================================
    // 12. RONDLEIDING
    // ==========================================

    const tourTargets = $$(".bcm-banner, .bcm-card");
    const tourTexts = [
        "Welkom! Deze rondleiding loopt langs de onderdelen van Business Continuity Management bij Hogeschool Rotterdam.",
        "De Three Lines en het GRCA-kader laten zien hoe sturing, uitvoering en onafhankelijke toetsing samenwerken.",
        "Het BCM-kader bestaat uit vijf onderdelen, van beleid tot testen. Klik op een blok voor uitleg.",
        "Zo herstellen bedrijfsactiviteiten na een verstoring (RPO, RTO en MTPD). Gebruik de schuifbalk of open de simulator.",
        "Het BCM-proces volgens ISO 22301 (hoofdstuk 8). Druk op 'Doorloop de cyclus' om de stappen te zien.",
        "De levenscyclus loopt van impactanalyse tot governance.",
        "Het BIA-proces in zeven stappen plus evaluatie. Vink af wat je hebt doorlopen."
    ];

    const tourBox = document.createElement("div");
    tourBox.className = "js-tour";
    tourBox.setAttribute("role", "dialog");
    tourBox.setAttribute("aria-label", "Rondleiding");
    tourBox.innerHTML = `
        <small id="jsTourStep"></small>
        <p id="jsTourText"></p>
        <div class="js-tour-actions">
            <button type="button" class="js-btn ghost" id="jsTourStop">Stoppen</button>
            <button type="button" class="js-btn ghost" id="jsTourPrev">← Vorige</button>
            <button type="button" class="js-btn" id="jsTourNext">Volgende →</button>
        </div>
    `;
    document.body.appendChild(tourBox);

    let tourIndex = -1;

    function clearSpot() {
        tourTargets.forEach(element => element.classList.remove("js-spot"));
    }

    function stopTour() {
        if (tourIndex < 0) return;
        tourIndex = -1;
        clearSpot();
        tourBox.classList.remove("active");
    }

    function showTour(index) {
        if (index < 0) return;
        if (index >= tourTargets.length) {
            stopTour();
            showToast("Rondleiding afgerond. Veel plezier met ontdekken!", 3200);
            return;
        }

        clearSpot();
        tourIndex = index;

        const element = tourTargets[index];
        element.classList.add("revealed", "js-spot");
        element.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });

        $("#jsTourStep").textContent = `Stap ${index + 1} van ${tourTargets.length}`;
        $("#jsTourText").textContent = tourTexts[index] || "";
        $("#jsTourNext").textContent = index === tourTargets.length - 1 ? "Klaar ✓" : "Volgende →";
        tourBox.classList.add("active");
    }

    function startTour() {
        closeAllOverlays();
        showTour(0);
    }

    $("#jsTourNext").addEventListener("click", () => showTour(tourIndex + 1));
    $("#jsTourPrev").addEventListener("click", () => showTour(Math.max(0, tourIndex - 1)));
    $("#jsTourStop").addEventListener("click", stopTour);
    $("#jsTourBtn").addEventListener("click", startTour);


    // ==========================================
    // 13. FLASHCARDS (met spatiebalk omdraaien)
    // ==========================================

    const flashOverlay = makeOverlay();
    let flashDeck = [...order];
    let flashIndex = 0;
    let flashFlipped = false;
    const mastered = new Set(store.get("bcm_flash_mastered", []).filter(k => explanations[k]));

    function renderFlashcards() {
        const box = flashOverlay.box;
        const key = flashDeck[flashIndex];
        const info = explanations[key];
        const isMastered = mastered.has(key);

        box.innerHTML = `
            <div class="js-quiz-meta">
                <span>Kaart ${flashIndex + 1} van ${flashDeck.length}</span>
                <span>Beheerst: ${mastered.size} / ${total}</span>
            </div>
            <div class="js-bar"><span style="width:${(mastered.size / total) * 100}%"></span></div>
            <div class="js-flashcard ${flashFlipped ? "flipped" : ""}" id="jsFlashCard" role="button" tabindex="0">
                <span class="js-badge">${flashFlipped ? "Uitleg" : keyGroup[key]}</span>
                ${flashFlipped ? `<p>${info.text}</p>` : `<h3>${info.title}</h3><small class="js-feature-muted">Klik of druk op Spatie om om te draaien</small>`}
            </div>
            <div class="js-feature-actions" style="justify-content:space-between">
                <div>
                    <button type="button" class="js-btn ghost" id="jsFlashPrev">← Vorige</button>
                    <button type="button" class="js-btn ghost" id="jsFlashNext">Volgende →</button>
                </div>
                <div>
                    <button type="button" class="js-btn ${isMastered ? "success" : "ghost"}" id="jsFlashMaster">${isMastered ? "✓ Beheerst" : "Markeer als gekend"}</button>
                    <button type="button" class="js-btn ghost" id="jsFlashShuffle">🔀 Schudden</button>
                </div>
            </div>
        `;

        const flip = () => {
            flashFlipped = !flashFlipped;
            markSeen(key);
            renderFlashcards();
        };

        $("#jsFlashCard", box).addEventListener("click", flip);
        $("#jsFlashPrev", box).addEventListener("click", () => {
            flashIndex = (flashIndex - 1 + flashDeck.length) % flashDeck.length;
            flashFlipped = false;
            renderFlashcards();
        });
        $("#jsFlashNext", box).addEventListener("click", () => {
            flashIndex = (flashIndex + 1) % flashDeck.length;
            flashFlipped = false;
            renderFlashcards();
        });
        $("#jsFlashMaster", box).addEventListener("click", () => {
            if (mastered.has(key)) mastered.delete(key);
            else {
                mastered.add(key);
                if (mastered.size === total) {
                    showToast("Alle flashcards beheerst! Geweldig!", 3600);
                    confetti();
                }
            }
            store.set("bcm_flash_mastered", [...mastered]);
            renderFlashcards();
        });
        $("#jsFlashShuffle", box).addEventListener("click", () => {
            flashDeck = shuffle(order);
            flashIndex = 0;
            flashFlipped = false;
            renderFlashcards();
            showToast("Kaarten geschud!");
        });
    }

    function openFlashcards() {
        closeAllOverlays();
        flashFlipped = false;
        renderFlashcards();
        flashOverlay.overlay.classList.add("active");
    }

    flashOverlay.overlay.addEventListener("click", e => { if (e.target === flashOverlay.overlay) flashOverlay.overlay.classList.remove("active"); });
    $("#jsFlashcardsBtn").addEventListener("click", openFlashcards);


    // ==========================================
    // 14. KOPPELSPEL (Matching Game)
    // ==========================================

    const matchOverlay = makeOverlay();
    let matchTimer = null;

    function startMatchGame() {
        closeAllOverlays();
        clearInterval(matchTimer);

        const roundKeys = shuffle(order).slice(0, 6);
        const leftTerms = shuffle(roundKeys);
        const rightDefs = shuffle(roundKeys);
        let selectedTerm = null;
        let selectedDef = null;
        const matched = new Set();
        let mistakes = 0;
        const startTime = Date.now();

        const box = matchOverlay.box;
        box.innerHTML = `
            <h2>Koppelspel: Begrip & Uitleg</h2>
            <p class="js-feature-intro">Klik links op een begrip en rechts op de bijbehorende omschrijving.</p>
            <div class="js-quiz-meta">
                <span id="jsMatchStats">Gekoppeld: 0 / ${roundKeys.length} · Fouten: 0</span>
                <span id="jsMatchTime">Tijd: 0s</span>
            </div>
            <div class="js-match-grid">
                <div class="js-match-col" id="jsMatchLeft"></div>
                <div class="js-match-col" id="jsMatchRight"></div>
            </div>
            <div class="js-feature-actions">
                <button type="button" class="js-btn ghost" id="jsMatchRestart">Nieuwe ronde</button>
                <button type="button" class="js-btn ghost" id="jsMatchClose">Sluiten</button>
            </div>
        `;

        matchTimer = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const timeEl = $("#jsMatchTime", box);
            if (timeEl) timeEl.textContent = `Tijd: ${elapsed}s`;
        }, 500);

        const leftCol = $("#jsMatchLeft", box);
        const rightCol = $("#jsMatchRight", box);

        function checkPair() {
            if (!selectedTerm || !selectedDef) return;
            const termKey = selectedTerm.dataset.key;
            const defKey = selectedDef.dataset.key;

            if (termKey === defKey) {
                matched.add(termKey);
                selectedTerm.classList.remove("selected");
                selectedDef.classList.remove("selected");
                selectedTerm.classList.add("matched");
                selectedDef.classList.add("matched");
                selectedTerm.disabled = true;
                selectedDef.disabled = true;
                markSeen(termKey);
            } else {
                mistakes++;
                const t = selectedTerm;
                const d = selectedDef;
                t.classList.add("shake");
                d.classList.add("shake");
                setTimeout(() => {
                    t.classList.remove("selected", "shake");
                    d.classList.remove("selected", "shake");
                }, 450);
            }
            selectedTerm = null;
            selectedDef = null;
            $("#jsMatchStats", box).textContent = `Gekoppeld: ${matched.size} / ${roundKeys.length} · Fouten: ${mistakes}`;

            if (matched.size === roundKeys.length) {
                clearInterval(matchTimer);
                const finalSec = Math.floor((Date.now() - startTime) / 1000);
                const prevBest = store.get("bcm_match_best", null);
                if (!prevBest || finalSec < prevBest) store.set("bcm_match_best", finalSec);
                showToast(`Alle paren gekoppeld in ${finalSec}s (${mistakes} fouten)!`, 3600);
                confetti();
            }
        }

        leftTerms.forEach(key => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "js-match-card";
            btn.dataset.key = key;
            btn.textContent = explanations[key].title;
            btn.addEventListener("click", () => {
                if (matched.has(key)) return;
                $$(".js-match-card", leftCol).forEach(b => b.classList.remove("selected"));
                btn.classList.add("selected");
                selectedTerm = btn;
                checkPair();
            });
            leftCol.appendChild(btn);
        });

        rightDefs.forEach(key => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "js-match-card";
            btn.dataset.key = key;
            btn.textContent = explanations[key].text;
            btn.addEventListener("click", () => {
                if (matched.has(key)) return;
                $$(".js-match-card", rightCol).forEach(b => b.classList.remove("selected"));
                btn.classList.add("selected");
                selectedDef = btn;
                checkPair();
            });
            rightCol.appendChild(btn);
        });

        $("#jsMatchRestart", box).addEventListener("click", startMatchGame);
        $("#jsMatchClose", box).addEventListener("click", () => {
            clearInterval(matchTimer);
            matchOverlay.overlay.classList.remove("active");
        });

        matchOverlay.overlay.classList.add("active");
    }

    matchOverlay.overlay.addEventListener("click", e => {
        if (e.target === matchOverlay.overlay) {
            clearInterval(matchTimer);
            matchOverlay.overlay.classList.remove("active");
        }
    });
    $("#jsMatchBtn").addEventListener("click", startMatchGame);


    // ==========================================
    // 15. RTO / RPO / MTPD SIMULATOR
    // ==========================================

    const rtoOverlay = makeOverlay();

    function openRtoSimulator() {
        closeAllOverlays();
        const box = rtoOverlay.box;
        box.innerHTML = `
            <h2>RTO / RPO / MTPD Simulator</h2>
            <p class="js-feature-intro">Simuleer een verstoring bij Hogeschool Rotterdam en bekijk direct het effect op dataverlies en bedrijfscontinuïteit.</p>
            <div class="js-feature-card">
                <div class="js-sim-row">
                    <label><span>Laatste back-up vóór verstoring (dataverlies)</span><span id="simLossVal">2 uur</span></label>
                    <input type="range" id="simLoss" min="0" max="24" value="2">
                </div>
                <div class="js-sim-row">
                    <label><span>Herstelpunt (RPO – maximaal acceptabel dataverlies)</span><span id="simRpoVal">4 uur</span></label>
                    <input type="range" id="simRpo" min="1" max="24" value="4">
                </div>
                <div class="js-sim-row">
                    <label><span>Werkelijke herstelduur van het incident</span><span id="simDownVal">5 uur</span></label>
                    <input type="range" id="simDown" min="1" max="48" value="5">
                </div>
                <div class="js-sim-row">
                    <label><span>Herstel beoogd (RTO)</span><span id="simRtoVal">6 uur</span></label>
                    <input type="range" id="simRto" min="1" max="36" value="6">
                </div>
                <div class="js-sim-row">
                    <label><span>Herstel noodzakelijk (MTPD)</span><span id="simMtpdVal">12 uur</span></label>
                    <input type="range" id="simMtpd" min="2" max="48" value="12">
                </div>
            </div>
            <div class="js-feature-grid" id="simOutput"></div>
            <div class="js-feature-actions">
                <button type="button" class="js-btn ghost" id="jsRtoClose">Sluiten</button>
            </div>
        `;

        const loss = $("#simLoss", box);
        const rpo = $("#simRpo", box);
        const down = $("#simDown", box);
        const rto = $("#simRto", box);
        const mtpd = $("#simMtpd", box);
        const output = $("#simOutput", box);

        function recalc() {
            const vLoss = +loss.value;
            const vRpo = +rpo.value;
            const vDown = +down.value;
            const vRto = +rto.value;
            const vMtpd = Math.max(vRto, +mtpd.value);
            mtpd.value = vMtpd;

            $("#simLossVal", box).textContent = `${vLoss} uur`;
            $("#simRpoVal", box).textContent = `${vRpo} uur`;
            $("#simDownVal", box).textContent = `${vDown} uur`;
            $("#simRtoVal", box).textContent = `${vRto} uur`;
            $("#simMtpdVal", box).textContent = `${vMtpd} uur`;

            const rpoOk = vLoss <= vRpo;
            const rtoOk = vDown <= vRto;
            const mtpdOk = vDown <= vMtpd;

            output.innerHTML = `
                <div class="js-feature-stat" style="border:2px solid ${rpoOk ? "#60b77a" : "#e83c70"}">
                    <strong>${rpoOk ? "Binnen RPO ✓" : "RPO Overschreden ✕"}</strong>
                    <span>${rpoOk ? `Slechts ${vLoss}u data opnieuw invoeren (limiet ${vRpo}u).` : `${vLoss - vRpo}u meer dataverlies dan toegestaan!`}</span>
                </div>
                <div class="js-feature-stat" style="border:2px solid ${rtoOk ? "#60b77a" : mtpdOk ? "#f4b942" : "#e83c70"}">
                    <strong>${rtoOk ? "Herstel beoogd gehaald ✓" : mtpdOk ? "Tussen RTO en MTPD ⚠" : "Kritieke grens (MTPD) voorbij ✕"}</strong>
                    <span>${rtoOk ? `Binnen streeftijd van ${vRto}u hersteld.` : mtpdOk ? `Streeftijd (${vRto}u) gemist, maar nog vóór uiterste grens (${vMtpd}u).` : `Schade is onacceptabel (${vDown}u > ${vMtpd}u)!`}</span>
                </div>
            `;
        }

        [loss, rpo, down, rto, mtpd].forEach(el => el.addEventListener("input", recalc));
        recalc();
        $("#jsRtoClose", box).addEventListener("click", () => rtoOverlay.overlay.classList.remove("active"));
        rtoOverlay.overlay.classList.add("active");
    }

    rtoOverlay.overlay.addEventListener("click", e => { if (e.target === rtoOverlay.overlay) rtoOverlay.overlay.classList.remove("active"); });
    $("#jsRtoBtn").addEventListener("click", openRtoSimulator);


    // ==========================================
    // 16. EIGEN NOTITIES
    // ==========================================

    const notesOverlay = makeOverlay();

    function openNotes() {
        closeAllOverlays();
        const box = notesOverlay.box;
        const savedNotes = store.get("bcm_user_notes", "");
        box.innerHTML = `
            <h2>Mijn BCM-notities</h2>
            <p class="js-feature-intro">Schrijf hier je eigen samenvatting, vragen of aantekeningen. Alles wordt automatisch opgeslagen in je browser.</p>
            <textarea class="js-notes-area" id="jsNotesText" placeholder="Bijvoorbeeld: Verschil tussen RPO (dataverlies) en RTO (hersteltijd)...">${savedNotes}</textarea>
            <div class="js-feature-actions">
                <button type="button" class="js-btn" id="jsNotesDownload">Download als .txt</button>
                <button type="button" class="js-btn ghost" id="jsNotesClear">Wissen</button>
                <button type="button" class="js-btn ghost" id="jsNotesClose">Sluiten</button>
            </div>
        `;
        const area = $("#jsNotesText", box);
        area.addEventListener("input", () => store.set("bcm_user_notes", area.value));
        $("#jsNotesDownload", box).addEventListener("click", () => {
            const blob = new Blob([area.value || "Geen notities ingevuld."], { type: "text/plain;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "bcm-notities.txt";
            a.click();
            URL.revokeObjectURL(url);
            showToast("Notities gedownload.");
        });
        $("#jsNotesClear", box).addEventListener("click", () => {
            area.value = "";
            store.set("bcm_user_notes", "");
            showToast("Notities gewist.");
        });
        $("#jsNotesClose", box).addEventListener("click", () => notesOverlay.overlay.classList.remove("active"));
        notesOverlay.overlay.classList.add("active");
        area.focus();
    }

    notesOverlay.overlay.addEventListener("click", e => { if (e.target === notesOverlay.overlay) notesOverlay.overlay.classList.remove("active"); });
    $("#jsNotesBtn").addEventListener("click", openNotes);


    // ==========================================
    // 17. SNELTOETSEN-OVERZICHT
    // ==========================================

    const help = makeOverlay();
    help.box.innerHTML = `
        <h2>Sneltoetsen</h2>
        <ul class="js-help-list">
            <li><span>Zoeken</span><kbd>Ctrl + K</kbd></li>
            <li><span>Vorige / volgende uitleg</span><kbd>← →</kbd></li>
            <li><span>Quiz starten</span><kbd>Q</kbd></li>
            <li><span>Flashcards openen</span><kbd>F</kbd></li>
            <li><span>Koppelspel starten</span><kbd>M</kbd></li>
            <li><span>Mijn notities</span><kbd>N</kbd></li>
            <li><span>Rondleiding starten</span><kbd>R</kbd></li>
            <li><span>Donkere modus</span><kbd>T</kbd></li>
            <li><span>Naar boven</span><kbd>Home</kbd></li>
            <li><span>Dit overzicht</span><kbd>?</kbd></li>
            <li><span>Alles sluiten</span><kbd>Esc</kbd></li>
        </ul>
    `;

    function openHelp() {
        closeAllOverlays();
        help.overlay.classList.add("active");
    }

    function closeHelp() {
        help.overlay.classList.remove("active");
    }

    help.overlay.addEventListener("click", event => {
        if (event.target === help.overlay) closeHelp();
    });

    $("#jsHelpBtn").addEventListener("click", openHelp);

    function closeAllOverlays() {
        hideModal();
        closeSearch();
        closeQuiz();
        closeHelp();
        stopTour();
        clearInterval(matchTimer);
        [flashOverlay, matchOverlay, rtoOverlay, notesOverlay, scenarioOverlay, glossaryOverlay, compareOverlay, learningOverlay, accessOverlay]
            .forEach(item => item?.overlay.classList.remove("active"));
    }


    // ==========================================
    // 18. DONKERE MODUS (wordt onthouden)
    // ==========================================

    const themeButton = $("#jsTheme");

    function applyTheme(dark) {
        document.body.classList.toggle("js-dark", dark);
        themeButton.textContent = dark ? "☀" : "☾";
        store.set("bcm_dark", dark);
    }

    function toggleTheme() {
        applyTheme(!document.body.classList.contains("js-dark"));
        showToast(document.body.classList.contains("js-dark") ? "Donkere modus ingeschakeld" : "Lichte modus ingeschakeld");
    }

    themeButton.addEventListener("click", toggleTheme);
    applyTheme(store.get("bcm_dark", false));


    // ==========================================
    // 19. SCROLLVOORTGANG, NAAR BOVEN, NAVIGATIEPUNTEN
    // ==========================================

    function updateProgress() {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
    }

    window.addEventListener("scroll", updateProgress, { passive: true });

    $("#jsTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    const dots = document.createElement("nav");
    dots.className = "js-dots";
    dots.setAttribute("aria-label", "Secties");
    document.body.appendChild(dots);

    const dotButtons = tourTargets.map((target, index) => {
        const button = document.createElement("button");
        button.type = "button";
        const label = index === 0 ? "Begin" : (target.querySelector("h2")?.textContent.trim() || `Sectie ${index}`);
        button.title = label;
        button.setAttribute("aria-label", label);
        button.addEventListener("click", () => {
            target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        });
        dots.appendChild(button);
        return button;
    });

    const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const index = tourTargets.indexOf(entry.target);
                dotButtons.forEach((button, i) => button.classList.toggle("on", i === index));
            }
        });
    }, { rootMargin: "-40% 0px -50% 0px" });

    tourTargets.forEach(target => spy.observe(target));


    // ==========================================
    // 20. ANIMATIES BIJ HET SCROLLEN
    // ==========================================

    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("revealed");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    tourTargets.forEach(element => {
        element.classList.add("js-reveal");
        revealObserver.observe(element);

        $$(".kader-block, .life-step, .bia-step, .pdca-box", element).forEach((item, i) => {
            item.classList.add("js-pop");
            item.style.setProperty("--d", `${Math.min(i * 0.07, 0.8)}s`);
        });
    });


    // ==========================================
    // 21. GLOBALE SNELTOETSEN
    // ==========================================

    document.addEventListener("keydown", event => {
        const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);

        if (event.key === "Escape") {
            closeAllOverlays();
            return;
        }

        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            openSearch();
            return;
        }

        if (typing || event.ctrlKey || event.metaKey || event.altKey) return;

        if (flashOverlay.overlay.classList.contains("active")) {
            if (event.key === " ") {
                event.preventDefault();
                flashFlipped = !flashFlipped;
                renderFlashcards();
            } else if (event.key === "ArrowRight") {
                flashIndex = (flashIndex + 1) % flashDeck.length;
                flashFlipped = false;
                renderFlashcards();
            } else if (event.key === "ArrowLeft") {
                flashIndex = (flashIndex - 1 + flashDeck.length) % flashDeck.length;
                flashFlipped = false;
                renderFlashcards();
            }
            return;
        }

        if (isModalOpen()) {
            if (event.key === "ArrowRight") { event.preventDefault(); stepModal(1); }
            if (event.key === "ArrowLeft") { event.preventDefault(); stepModal(-1); }
            return;
        }

        if (tourIndex >= 0) {
            if (event.key === "ArrowRight") showTour(tourIndex + 1);
            if (event.key === "ArrowLeft") showTour(Math.max(0, tourIndex - 1));
            return;
        }

        switch (event.key.toLowerCase()) {
            case "q": startQuiz(); break;
            case "f": openFlashcards(); break;
            case "m": startMatchGame(); break;
            case "n": openNotes(); break;
            case "r": startTour(); break;
            case "t": toggleTheme(); break;
            case "?": openHelp(); break;
            case "home": window.scrollTo({ top: 0, behavior: "smooth" }); break;
            default: break;
        }
    });


    // ==========================================
    // 22. EXTRA LEERFUNCTIES: scenario's (8x), begrippen,
    //     frameworkvergelijker, leerbewijs en toegankelijkheid
    // ==========================================

    const scenarioOverlay = makeOverlay();
    const glossaryOverlay = makeOverlay();
    const compareOverlay = makeOverlay();
    const learningOverlay = makeOverlay();
    const accessOverlay = makeOverlay();

    const scenarios = [
        {
            title: "Uitval van het studentinformatiesysteem",
            situation: "Het studentinformatiesysteem is tijdens een drukke inschrijfperiode niet beschikbaar. Medewerkers kunnen geen studentgegevens raadplegen en inschrijvingen lopen vertraging op.",
            question: "Wat is de verstandigste eerste stap binnen BCM?",
            options: [
                { text: "De storing negeren totdat het systeem vanzelf terugkomt.", correct: false, feedback: "Afwachten vergroot de impact. Een verstoring moet volgens de afgesproken procedure worden beoordeeld en opgevolgd." },
                { text: "De continuïteitsprocedure activeren en de impact op kritieke processen beoordelen.", correct: true, feedback: "Goed! Beoordeel de impact, betrek de verantwoordelijken en volg de afgesproken continuïteitsprocedure." },
                { text: "Alle medewerkers zelf een andere oplossing laten bedenken.", correct: false, feedback: "Zonder coördinatie ontstaan verschillende werkwijzen. Rollen, communicatie en procedures moeten duidelijk zijn." }
            ]
        },
        {
            title: "Een belangrijke leverancier valt uit",
            situation: "Een leverancier die een essentieel digitaal platform beheert, meldt dat de dienstverlening mogelijk meerdere dagen wordt onderbroken.",
            question: "Welk onderdeel helpt vooraf bepalen hoe kritisch deze afhankelijkheid is?",
            options: [
                { text: "De Business Impact Analyse (BIA).", correct: true, feedback: "Juist. De BIA brengt kritieke activiteiten, gevolgen van uitval, afhankelijkheden en benodigde hersteltijden in beeld." },
                { text: "Alleen de jaarlijkse medewerkerstevredenheidsmeting.", correct: false, feedback: "Die meting brengt de kritikaliteit van processen en leveranciersafhankelijkheden niet systematisch in kaart." },
                { text: "De huisstijlrichtlijnen.", correct: false, feedback: "Huisstijlrichtlijnen zijn niet bedoeld om bedrijfscontinuïteitsrisico's te beoordelen." }
            ]
        },
        {
            title: "Een continuïteitsplan is verouderd",
            situation: "Na een reorganisatie blijken contactpersonen en verantwoordelijkheden in het continuïteitsplan niet meer te kloppen.",
            question: "Welke aanpak past het beste bij continu verbeteren?",
            options: [
                { text: "Het plan bewaren en pas aanpassen na een incident.", correct: false, feedback: "Een plan moet actueel blijven. Wachten tot een incident kan onnodige schade veroorzaken." },
                { text: "Het plan actualiseren, verantwoordelijken betrekken en de werking opnieuw testen.", correct: true, feedback: "Precies. Documentatie onderhouden en testen zorgt dat plannen bruikbaar blijven." },
                { text: "Het plan verwijderen omdat de organisatie veranderd is.", correct: false, feedback: "De verandering is juist aanleiding om het plan te actualiseren, niet om continuïteitsafspraken weg te gooien." }
            ]
        },
        {
            title: "Een oefening brengt tekortkomingen aan het licht",
            situation: "Tijdens een ontruimings- en hersteltest blijkt dat medewerkers niet weten waar de actuele instructies staan.",
            question: "Wat is de beste vervolgstap?",
            options: [
                { text: "De bevinding vastleggen, verbeteren en opnieuw toetsen.", correct: true, feedback: "Goed! Dit sluit aan op Check en Act binnen PDCA: evalueren, verbeteren en controleren of de verbetering werkt." },
                { text: "De oefening niet documenteren om onrust te voorkomen.", correct: false, feedback: "Zonder vastlegging gaan leerpunten verloren en is opvolging niet aantoonbaar." },
                { text: "Alleen de oefening vaker uitvoeren zonder iets aan te passen.", correct: false, feedback: "Herhalen zonder de oorzaak aan te pakken lost het probleem niet op." }
            ]
        },
        {
            title: "Stroomstoring tijdens tentamenweek",
            situation: "Een onderwijsgebouw kampt met een langdurige stroomstoring vlak voor de start van digitale tentamens.",
            question: "Welk begrip uit de herstelcurve bepaalt hoe snel een uitwijklocatie operationeel moet zijn?",
            options: [
                { text: "Herstel beoogd (RTO) en Herstel noodzakelijk (MTPD).", correct: true, feedback: "Juist! Deze tijdslimieten geven aan wanneer de tentamenafname hervat moet zijn voordat de impact onacceptabel wordt." },
                { text: "Alleen het Herstelpunt (RPO).", correct: false, feedback: "RPO gaat over maximaal acceptabel gegevensverlies, niet over de hersteltijd van het proces." },
                { text: "De 3e verdedigingslinie (Interne Audit).", correct: false, feedback: "Interne Audit toetst achteraf onafhankelijk de opzet en werking, maar stuurt niet de directe uitwijk." }
            ]
        },
        {
            title: "Rollen binnen Three Lines",
            situation: "Een opleidingsteam twijfelt wie verantwoordelijk is voor het opstellen van hun eigen continuïteitsplan.",
            question: "Wie is volgens het Three Lines-model primair eigenaar?",
            options: [
                { text: "De 1e lijn (lijnmanagement en uitvoering van de opleiding).", correct: true, feedback: "Correct! De 1e lijn is eigenaar van processen en risico's; de 2e lijn adviseert en ondersteunt." },
                { text: "De 3e lijn (Interne Audit).", correct: false, feedback: "Interne Audit moet onafhankelijk blijven en stelt geen operationele plannen op." },
                { text: "De externe toezichthouder.", correct: false, feedback: "De externe toezichthouder houdt toezicht, maar beheert geen interne continuïteitsplannen." }
            ]
        },
        {
            title: "Ransomware en back-ups",
            situation: "Na een cyberincident blijkt dat de laatste bruikbare back-up van 6 uur geleden is, terwijl de RPO op 4 uur stond.",
            question: "Wat betekent dit voor het herstel?",
            options: [
                { text: "Het maximaal acceptabele gegevensverlies (RPO) is met 2 uur overschreden.", correct: true, feedback: "Juist. Er gaan 6 uur aan wijzigingen verloren, terwijl maximaal 4 uur acceptabel was bevonden." },
                { text: "Er is helemaal geen gegevensverlies opgetreden.", correct: false, feedback: "Alle mutaties tussen 6 uur geleden en het incident zijn niet meegenomen in de back-up." },
                { text: "Dit valt volledig binnen de afgesproken norm.", correct: false, feedback: "6 uur verlies is groter dan de norm van 4 uur (RPO)." }
            ]
        },
        {
            title: "Keuze tussen dure uitwijkoplossingen",
            situation: "Er zijn twee opties om een kritiek roosterproces te beschermen: een volledig dubbel systeem of een handmatige noodprocedure.",
            question: "Welk onderdeel uit het BCM-kader helpt om deze afweging onderbouwd te maken?",
            options: [
                { text: "3. Businesscase en batenlogica.", correct: true, feedback: "Helemaal goed! Hiermee weeg je kosten en opbrengsten van continuïteitsmaatregelen transparant tegen elkaar af." },
                { text: "Alleen het oefenprogramma (8.5).", correct: false, feedback: "Het oefenprogramma test gekozen oplossingen, maar onderbouwt vooraf niet de investeringskeuze." },
                { text: "De randvoorwaarden (clausule 4).", correct: false, feedback: "Clausule 4 gaat over scope, rollen en commitment voorafgaand aan de BIA." }
            ]
        }
    ];

    let scenarioIndex = 0;
    let scenarioScore = 0;
    let scenarioAnswered = false;

    function renderScenario() {
        const item = scenarios[scenarioIndex];
        const box = scenarioOverlay.box;
        box.replaceChildren();
        const heading = document.createElement("h2");
        heading.textContent = "Risicoscenario's";
        const intro = document.createElement("p");
        intro.className = "js-feature-intro";
        intro.textContent = `Scenario ${scenarioIndex + 1} van ${scenarios.length} · Kies de beste aanpak.`;
        const title = document.createElement("h3");
        title.textContent = item.title;
        const situation = document.createElement("div");
        situation.className = "js-feature-card";
        const situationText = document.createElement("p");
        situationText.textContent = item.situation;
        situation.appendChild(situationText);
        const question = document.createElement("h3");
        question.textContent = item.question;
        const feedback = document.createElement("p");
        feedback.className = "js-feature-intro";
        box.append(heading, intro, title, situation, question);

        item.options.forEach(optionData => {
            const option = document.createElement("button");
            option.type = "button";
            option.className = "js-feature-option";
            option.textContent = optionData.text;
            option.addEventListener("click", () => {
                if (scenarioAnswered) return;
                scenarioAnswered = true;
                if (optionData.correct) scenarioScore++;
                $$(".js-feature-option", box).forEach(button => {
                    button.disabled = true;
                    const matching = item.options.find(candidate => candidate.text === button.textContent);
                    if (matching?.correct) button.classList.add("correct");
                });
                if (!optionData.correct) option.classList.add("incorrect");
                feedback.textContent = `${optionData.correct ? "Goed gedaan! " : "Nog niet helemaal. "}${optionData.feedback}`;
                box.appendChild(feedback);
                const next = document.createElement("button");
                next.type = "button";
                next.className = "js-btn";
                next.textContent = scenarioIndex === scenarios.length - 1 ? "Bekijk resultaat" : "Volgend scenario";
                next.addEventListener("click", () => {
                    scenarioIndex++;
                    if (scenarioIndex < scenarios.length) {
                        scenarioAnswered = false;
                        renderScenario();
                    } else {
                        renderScenarioResult();
                    }
                });
                const actions = document.createElement("div");
                actions.className = "js-feature-actions";
                actions.appendChild(next);
                box.appendChild(actions);
            });
            box.appendChild(option);
        });
    }

    function renderScenarioResult() {
        const percent = Math.round(scenarioScore / scenarios.length * 100);
        scenarioOverlay.box.innerHTML = `
            <h2>Scenario's afgerond</h2>
            <div class="js-feature-stat"><strong>${scenarioScore} / ${scenarios.length}</strong><span>Juiste keuzes · ${percent}%</span></div>
            <p class="js-feature-intro">${percent === 100 ? "Uitstekend! Je hebt alle scenario's goed beoordeeld." : percent >= 50 ? "Goed gewerkt. Bekijk de feedback bij de keuzes om je kennis verder aan te scherpen." : "Neem de uitleg nog eens door en probeer de scenario's opnieuw."}</p>
            <div class="js-feature-actions"><button type="button" class="js-btn" id="jsScenarioAgain">Opnieuw oefenen</button><button type="button" class="js-btn ghost" id="jsScenarioClose">Sluiten</button></div>`;
        $("#jsScenarioAgain", scenarioOverlay.box).addEventListener("click", startScenarios);
        $("#jsScenarioClose", scenarioOverlay.box).addEventListener("click", () => scenarioOverlay.overlay.classList.remove("active"));
        store.set("bcm_scenario_score", { score: scenarioScore, total: scenarios.length, percent, completedAt: new Date().toISOString() });
        if (percent === 100) confetti();
    }

    function startScenarios() {
        closeAllOverlays();
        scenarioIndex = 0;
        scenarioScore = 0;
        scenarioAnswered = false;
        renderScenario();
        scenarioOverlay.overlay.classList.add("active");
    }
    scenarioOverlay.overlay.addEventListener("click", event => { if (event.target === scenarioOverlay.overlay) scenarioOverlay.overlay.classList.remove("active"); });
    $("#jsScenarioBtn").addEventListener("click", startScenarios);

    // Begrippenlijst
    function openGlossary() {
        closeAllOverlays();
        const box = glossaryOverlay.box;
        box.innerHTML = `
            <h2>Begrippenlijst</h2>
            <p class="js-feature-intro">Zoek een BCM-begrip en open direct de bijbehorende uitleg.</p>
            <input class="js-feature-search" id="jsGlossarySearch" type="search" placeholder="Zoek bijvoorbeeld BIA, Three Lines of herstelpunt..." aria-label="Zoek in begrippenlijst">
            <div class="js-results" id="jsGlossaryResults"></div>
            <small class="js-feature-muted">De begrippen komen uit de interactieve onderdelen van deze pagina.</small>`;
        const input = $("#jsGlossarySearch", box);
        const results = $("#jsGlossaryResults", box);
        function render(query = "") {
            results.replaceChildren();
            const matches = order.filter(key => `${explanations[key].title} ${explanations[key].text} ${keyGroup[key]}`.toLowerCase().includes(query.toLowerCase()));
            if (!matches.length) {
                const empty = document.createElement("p");
                empty.className = "js-feature-muted";
                empty.textContent = "Geen begrippen gevonden. Probeer een andere zoekterm.";
                results.appendChild(empty);
                return;
            }
            matches.forEach(key => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "js-result";
                const name = document.createElement("strong");
                name.textContent = explanations[key].title;
                const description = document.createElement("small");
                description.textContent = keyGroup[key];
                button.append(name, description);
                button.addEventListener("click", () => {
                    glossaryOverlay.overlay.classList.remove("active");
                    openInfo(key);
                });
                results.appendChild(button);
            });
        }
        input.addEventListener("input", () => render(input.value.trim()));
        render();
        glossaryOverlay.overlay.classList.add("active");
        input.focus();
    }
    glossaryOverlay.overlay.addEventListener("click", event => { if (event.target === glossaryOverlay.overlay) glossaryOverlay.overlay.classList.remove("active"); });
    $("#jsGlossaryBtn").addEventListener("click", openGlossary);

    // Vergelijker
    function openFrameworkComparison() {
        closeAllOverlays();
        const box = compareOverlay.box;
        box.innerHTML = `
            <h2>BCM-onderdelen vergelijken</h2>
            <p class="js-feature-intro">De onderdelen hebben elk een eigen functie. Samen helpen ze de organisatie voorbereid te blijven op verstoringen.</p>
            <div class="js-feature-grid">
                <div class="js-feature-card"><h3>Three Lines & GRCA</h3><p>Verankert eigenaarschap (1e lijn), kaderstelling en advies (2e lijn) en onafhankelijke audit (3e lijn).</p></div>
                <div class="js-feature-card"><h3>BCM-kader</h3><p>Legt beleid, BIA, businesscase, maatregelen en kwaliteitsbewaking vast.</p></div>
                <div class="js-feature-card"><h3>PDCA-cyclus</h3><p>Plan, Do, Check en Act. Zorgt dat BCM wordt uitgevoerd, geëvalueerd en steeds verbeterd.</p></div>
                <div class="js-feature-card"><h3>Business Impact Analyse</h3><p>Bepaalt welke activiteiten kritiek zijn, wat de gevolgen van uitval zijn en welke herstelbehoeften bestaan.</p></div>
            </div>
            <h3 style="margin-top:18px">In één oogopslag</h3>
            <div style="overflow-x:auto"><table class="js-feature-table"><thead><tr><th>Onderdeel</th><th>Hoofdvraag</th><th>Resultaat</th></tr></thead><tbody>
                <tr><td>Three Lines</td><td>Wie stuurt, voert uit en controleert?</td><td>Duidelijke rolverdeling en governance</td></tr>
                <tr><td>BCM-kader</td><td>Welke afspraken en maatregelen gelden?</td><td>Beleid, businesscase en beheersmaatregelen</td></tr>
                <tr><td>PDCA</td><td>Hoe houden we BCM effectief?</td><td>Evaluatie en continue verbetering</td></tr>
                <tr><td>BIA</td><td>Wat is kritiek en hoe lang mag uitval duren?</td><td>Prioriteiten, RPO, RTO en MTPD</td></tr>
            </tbody></table></div>
            <div class="js-feature-actions"><button type="button" class="js-btn ghost" id="jsCompareClose">Sluiten</button></div>`;
        $("#jsCompareClose", box).addEventListener("click", () => compareOverlay.overlay.classList.remove("active"));
        compareOverlay.overlay.classList.add("active");
    }
    compareOverlay.overlay.addEventListener("click", event => { if (event.target === compareOverlay.overlay) compareOverlay.overlay.classList.remove("active"); });
    $("#jsCompareBtn").addEventListener("click", openFrameworkComparison);

    // Persoonlijk leerbewijs
    function openLearningReport() {
        closeAllOverlays();
        const currentSeen = store.get("bcm_seen", []).filter(key => explanations[key]);
        const biaCompleted = store.get("bcm_bia_done", []);
        const scenarioResult = store.get("bcm_scenario_score", null);
        const quizBest = store.get("bcm_quiz_best", null);
        const matchBest = store.get("bcm_match_best", null);
        const seenPercent = Math.round(currentSeen.length / total * 100);
        const biaTotal = $$(".bia-step").length;
        const biaPercent = biaTotal ? Math.round(biaCompleted.length / biaTotal * 100) : 0;
        const box = learningOverlay.box;
        box.innerHTML = `
            <h2>Mijn leerbewijs</h2>
            <p class="js-feature-intro">Een persoonlijk overzicht van je voortgang op dit apparaat. Je gegevens worden lokaal in je browser bewaard.</p>
            <div class="js-feature-grid">
                <div class="js-feature-stat"><strong>${currentSeen.length}/${total}</strong><span>Begrippen ontdekt (${seenPercent}%)</span></div>
                <div class="js-feature-stat"><strong>${mastered.size}/${total}</strong><span>Flashcards beheerst</span></div>
                <div class="js-feature-stat"><strong>${biaCompleted.length}/${biaTotal || 0}</strong><span>BIA-stappen afgerond (${biaPercent}%)</span></div>
                <div class="js-feature-stat"><strong>${quizBest !== null ? `${quizBest}%` : "—"}</strong><span>Hoogste quizscore</span></div>
                <div class="js-feature-stat"><strong>${scenarioResult ? `${scenarioResult.score}/${scenarioResult.total}` : "—"}</strong><span>Laatste scenarioresultaat</span></div>
                <div class="js-feature-stat"><strong>${matchBest !== null ? `${matchBest}s` : "—"}</strong><span>Snelste koppelspel</span></div>
            </div>
            <div class="js-feature-card"><h3>Wat heb je al ontdekt?</h3><p>${currentSeen.length ? currentSeen.map(key => explanations[key].title).join(" · ") : "Je hebt nog geen begrippen geopend. Klik op onderdelen in de infographic om te beginnen."}</p></div>
            <div class="js-feature-actions"><button type="button" class="js-btn" id="jsExportLearning">Exporteer leerbewijs</button><button type="button" class="js-btn ghost" id="jsLearningClose">Sluiten</button></div>
            <p class="js-feature-muted">Let op: dit is een persoonlijk voortgangsoverzicht, geen officieel certificaat of bewijs van formele toetsing.</p>`;
        $("#jsLearningClose", box).addEventListener("click", () => learningOverlay.overlay.classList.remove("active"));
        $("#jsExportLearning", box).addEventListener("click", () => {
            const report = {
                titel: "Persoonlijk leerbewijs BCM",
                exportdatum: new Date().toLocaleString("nl-NL"),
                ontdekteBegrippen: currentSeen.map(key => explanations[key].title),
                totaalBegrippen: total,
                flashcardsBeheerst: [...mastered].map(key => explanations[key].title),
                biaStappenAfgerond: biaCompleted,
                totaalBiaStappen: biaTotal,
                hoogsteQuizscoreProcent: quizBest,
                snelsteKoppelspelSeconden: matchBest,
                laatsteScenarioresultaat: scenarioResult,
                eigenNotities: store.get("bcm_user_notes", ""),
                opmerking: "Persoonlijk voortgangsoverzicht; geen officieel certificaat."
            };
            const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "mijn-bcm-leerbewijs.json";
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
            showToast("Je leerbewijs is geëxporteerd.");
        });
        learningOverlay.overlay.classList.add("active");
    }
    learningOverlay.overlay.addEventListener("click", event => { if (event.target === learningOverlay.overlay) learningOverlay.overlay.classList.remove("active"); });
    $("#jsLearningBtn").addEventListener("click", openLearningReport);

    // Toegankelijkheid
    const accessSettings = store.get("bcm_accessibility", { text: "normal", contrast: false, motion: false });
    function applyAccessibility() {
        document.documentElement.classList.toggle("js-large-text", accessSettings.text === "large");
        document.documentElement.classList.toggle("js-larger-text", accessSettings.text === "larger");
        document.body.classList.toggle("js-high-contrast", Boolean(accessSettings.contrast));
        document.documentElement.classList.toggle("js-no-motion", Boolean(accessSettings.motion));
        store.set("bcm_accessibility", accessSettings);
    }
    function openAccessibility() {
        closeAllOverlays();
        const box = accessOverlay.box;
        box.innerHTML = `
            <h2>Toegankelijkheid</h2>
            <p class="js-feature-intro">Pas de weergave aan zodat de informatie prettiger leesbaar is.</p>
            <div class="js-feature-card"><h3>Tekstgrootte</h3><div class="js-feature-actions">
                <button type="button" data-text-size="normal">Standaard</button><button type="button" data-text-size="large">Groter</button><button type="button" data-text-size="larger">Extra groot</button>
            </div></div>
            <div class="js-feature-card"><h3>Contrast</h3><p>Maak tekst en onderdelen beter zichtbaar met een hoog-contrastweergave.</p><div class="js-feature-actions"><button type="button" id="jsContrastToggle">${accessSettings.contrast ? "Hoog contrast uitzetten" : "Hoog contrast aanzetten"}</button></div></div>
            <div class="js-feature-card"><h3>Beweging</h3><p>Schakel decoratieve animaties en overgangen uit.</p><div class="js-feature-actions"><button type="button" id="jsMotionToggle">${accessSettings.motion ? "Animaties inschakelen" : "Animaties uitschakelen"}</button></div></div>
            <div class="js-feature-actions"><button type="button" class="js-btn ghost" id="jsAccessClose">Sluiten</button></div>`;
        $$('[data-text-size]', box).forEach(button => button.addEventListener("click", () => {
            accessSettings.text = button.dataset.textSize;
            applyAccessibility();
            showToast("Tekstgrootte aangepast.");
        }));
        $("#jsContrastToggle", box).addEventListener("click", () => {
            accessSettings.contrast = !accessSettings.contrast;
            applyAccessibility();
            openAccessibility();
        });
        $("#jsMotionToggle", box).addEventListener("click", () => {
            accessSettings.motion = !accessSettings.motion;
            applyAccessibility();
            openAccessibility();
        });
        $("#jsAccessClose", box).addEventListener("click", () => accessOverlay.overlay.classList.remove("active"));
        accessOverlay.overlay.classList.add("active");
    }
    accessOverlay.overlay.addEventListener("click", event => { if (event.target === accessOverlay.overlay) accessOverlay.overlay.classList.remove("active"); });
    $("#jsAccessBtn").addEventListener("click", openAccessibility);
    applyAccessibility();


    // ==========================================
    // 23. STARTEN
    // ==========================================

    updateProgress();

    const hashKey = decodeURIComponent(location.hash.replace("#", ""));
    if (hashKey && explanations[hashKey]) {
        setTimeout(() => openInfo(hashKey), 400);
    } else {
        showToast("Welkom! Druk op ? voor alle sneltoetsen en leertools.", 3200);
    }
});