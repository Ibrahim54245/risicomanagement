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
            } catch {
                return fallback;
            }
        },
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch {
                /* negeren */
            }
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

    // Subtiele UI-geluidjes (Web Audio API, optioneel aan/uit)
    let soundOn = store.get("bcm_sound", false);
    let audioCtx = null;

    function playTone(freq = 520, duration = 0.06, type = "sine", vol = 0.04) {
        if (!soundOn || reduceMotion) return;
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === "suspended") audioCtx.resume();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(vol, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch {
            /* negeren */
        }
    }


    // ==========================================
    // 1. UITLEG DATABASE (alleen BCM)
    // ==========================================

    const explanations = {
        // BCM-kader
        beleid: {
            title: "BCM – 1. Beleid",
            text: "Het BCM-beleid legt vast waarom en hoe Hogeschool Rotterdam continuïteit borgt: reikwijdte, doelen, rollen en verantwoordelijkheden. Het wordt vastgesteld door het bestuur en periodiek herzien."
        },
        bia: {
            title: "BCM – 2. Business Impact Analyse",
            text: "De BIA brengt in kaart welke processen kritiek zijn, wat een verstoring kost in de tijd en welke middelen nodig zijn om deze processen te hervatten."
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
            text: "Het punt in de tijd tot waar gegevens moeten kunnen worden hersteld na een verstoring. Het bepaalt hoeveel gegevensverlies acceptabel is."
        },
        verstoring: {
            title: "Verstoring",
            text: "Het moment waarop een incident de bedrijfsactiviteiten onderbreekt of sterk vermindert. Vanaf hier loopt de hersteltijd."
        },
        beoogd: {
            title: "Herstel beoogd",
            text: "Het moment waarop de bedrijfsactiviteiten naar verwachting weer op het afgesproken minimumniveau zijn (herstelstreef)."
        },
        noodzakelijk: {
            title: "Herstel noodzakelijk",
            text: "Het uiterste moment waarop herstel moet zijn bereikt. Daarna zijn de gevolgen voor de organisatie niet meer acceptabel (maximaal toelaatbare verstoringsduur)."
        },

        // PDCA (ISO 22301, hoofdstuk 8)
        p81: {
            title: "8.1 Operationele planning en beheersing",
            text: "Het plannen, implementeren en beheersen van de processen die nodig zijn om aan de BCM-eisen te voldoen."
        },
        p82: {
            title: "8.2 Bedrijfsimpactanalyse",
            text: "Het vaststellen van kritieke activiteiten en hersteltijden. De basis voor alle verdere keuzes in het BCM-proces."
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
            title: "Business Impact Analyse",
            text: "Bepalen welke processen kritiek zijn en welke impact een verstoring heeft in de tijd."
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
    order.forEach(key => {
        if (!keyGroup[key]) keyGroup[key] = "BCM";
    });


    // ==========================================
    // 2. EXTRA STIJLEN VOOR DE INTERACTIE
    // ==========================================

    const style = document.createElement("style");
    style.textContent = `
        .js-progress {
            position: fixed; top: 0; left: 0; height: 4px; width: 0%; z-index: 99999;
            background: linear-gradient(90deg, #00d4ff, #a855f7, #ff4d9d);
            box-shadow: 0 0 14px #00d4ff;
            transition: width .08s linear;
        }

        .js-toolbar {
            position: fixed; right: 22px; bottom: 22px; z-index: 9998;
            display: flex; gap: 9px; flex-wrap: wrap; justify-content: flex-end;
            max-width: calc(100vw - 44px);
        }
        .js-toolbar button {
            width: 48px; height: 48px;
            border: 1px solid rgba(255,255,255,.2);
            border-radius: 16px;
            background: #17233c; color: #fff;
            font-size: 19px; cursor: pointer;
            box-shadow: 0 8px 25px rgba(0,0,0,.22);
            transition: transform .25s ease, background .25s ease;
        }
        .js-toolbar button:hover { transform: translateY(-5px) scale(1.08); background: #2864d7; }
        .js-toolbar button:focus-visible { outline: 3px solid #f4b942; outline-offset: 3px; }
        .js-toolbar button.is-on { background: #087e91; }

        .js-toast {
            position: fixed; left: 50%; bottom: 30px;
            transform: translate(-50%, 30px); opacity: 0; pointer-events: none;
            background: #17233c; color: #fff;
            padding: 13px 22px; border-radius: 14px;
            z-index: 100000; transition: .3s ease;
            box-shadow: 0 10px 35px rgba(0,0,0,.28);
            font-size: 14px; max-width: min(90vw, 520px); text-align: center;
        }
        .js-toast.visible { opacity: 1; transform: translate(-50%, 0); }

        .js-tip {
            position: fixed; z-index: 100001; pointer-events: none;
            background: #17233c; color: #fff;
            font-size: 12px; font-weight: 600;
            padding: 6px 10px; border-radius: 8px;
            opacity: 0; transform: translateY(4px);
            transition: opacity .15s ease, transform .15s ease;
            max-width: 260px; box-shadow: 0 6px 18px rgba(0,0,0,.25);
        }
        .js-tip.on { opacity: 1; transform: none; }

        .js-overlay {
            position: fixed; inset: 0; z-index: 10001;
            background: rgba(5, 12, 27, .78);
            backdrop-filter: blur(12px);
            display: grid; place-items: start center;
            padding: 10vh 20px 20px;
            opacity: 0; visibility: hidden; transition: .25s ease;
        }
        .js-overlay.active { opacity: 1; visibility: visible; }
        .js-box {
            width: min(620px, 100%);
            background: #fff; color: #17233c;
            border-radius: 20px; padding: 24px;
            box-shadow: 0 25px 100px rgba(0,0,0,.4);
            max-height: 82vh; overflow-y: auto;
            transform: translateY(14px) scale(.98);
            transition: transform .25s ease;
        }
        .js-overlay.active .js-box { transform: translateY(0) scale(1); }
        .js-box h2 { font-family: 'Outfit', sans-serif; margin-bottom: 8px; }
        .js-box input {
            width: 100%; padding: 16px; border: 1px solid #dce2ed;
            border-radius: 12px; outline: none; font-size: 16px;
            box-sizing: border-box; margin-top: 8px;
        }
        .js-box input:focus {
            border-color: #25b6c4;
            box-shadow: 0 0 0 4px rgba(37,182,196,.15);
        }

        .js-results { margin-top: 12px; max-height: 45vh; overflow-y: auto; }
        .js-result {
            display: block; width: 100%; text-align: left;
            padding: 13px; margin-top: 6px; border: 0;
            border-radius: 10px; background: #f3f6fb; color: #17233c;
            cursor: pointer; transition: .2s ease;
        }
        .js-result small { display: block; color: #78909c; font-size: 11px; margin-top: 2px; }
        .js-result.active, .js-result:hover { background: #dceaff; transform: translateX(4px); }
        .js-result mark { background: #ffe19a; border-radius: 3px; padding: 0 2px; }

        .js-reveal { opacity: 0; transform: translateY(28px); transition: opacity .7s ease, transform .7s ease; }
        .js-reveal.revealed { opacity: 1; transform: translateY(0); }

        .bcm-card {
            background-image: radial-gradient(520px circle at var(--mx, 50%) var(--my, -200%), rgba(37,182,196,.12), transparent 45%);
            transition: transform .2s ease, box-shadow .25s ease;
            will-change: transform;
        }

        .js-pulse { animation: jsPulse .6s ease; }
        @keyframes jsPulse {
            0% { box-shadow: 0 0 0 0 rgba(232,60,112,.55); }
            100% { box-shadow: 0 0 0 18px rgba(232,60,112,0); }
        }

        .js-visited { position: relative; }
        .js-visited::after {
            content: ""; position: absolute; left: 6px; top: 6px;
            width: 9px; height: 9px; border-radius: 50%;
            background: #60b77a;
            box-shadow: 0 0 0 2px rgba(255,255,255,.85);
        }

        .js-active {
            outline: 4px solid #25b6c4; outline-offset: 4px;
            box-shadow: 0 0 30px rgba(37,182,196,.55) !important;
            transform: scale(1.04); transition: .3s ease;
        }

        .js-spot {
            position: relative; z-index: 9990;
            box-shadow: 0 0 0 100vmax rgba(5,12,27,.68), 0 0 0 4px #25b6c4 !important;
        }

        .js-dark { background: #101827 !important; color: #edf3ff !important; }
        .js-dark .js-box { background: #17233c; color: #fff; }
        .js-dark .js-box input { background: #101827; color: #fff; border-color: #40516d; }
        .js-dark .js-result { background: #24334d; color: #fff; }
        .js-dark .js-result.active, .js-dark .js-result:hover { background: #2f4468; }
        .js-modal-open { overflow: hidden; }

        .js-badge {
            display: inline-block; font-size: 11px; font-weight: 700;
            letter-spacing: .4px; text-transform: uppercase;
            color: #087e91; background: rgba(37,182,196,.14);
            padding: 4px 10px; border-radius: 999px; margin-bottom: 10px;
        }
        .js-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
        .js-chips button {
            border: 1px solid #dce9ed; background: #f1f7fa; color: #102f43;
            border-radius: 999px; padding: 6px 12px; font-size: 12px;
            font-weight: 600; cursor: pointer; transition: .2s ease;
        }
        .js-chips button:hover { background: #075064; color: #fff; transform: translateY(-2px); }
        .js-modal-nav {
            display: flex; align-items: center; justify-content: space-between; gap: 10px;
            margin-top: 22px; padding-top: 16px;
            border-top: 1px solid rgba(16,47,67,.1);
        }
        .js-modal-nav button {
            border: 0; background: #e83c70; color: #fff;
            border-radius: 12px; padding: 9px 16px; font-weight: 700;
            cursor: pointer; transition: .2s ease;
        }
        .js-modal-nav button:hover { background: #c9275b; transform: translateY(-2px); }
        .js-modal-nav span { font-size: 12px; color: #78909c; }
        .js-dark .js-chips button { background: #293d4d; color: #edf5fa; border-color: #3a5264; }

        .js-discover {
            position: fixed; left: 22px; bottom: 22px; z-index: 9997;
            background: #17233c; color: #fff;
            padding: 10px 14px; border-radius: 14px;
            font-size: 12px; font-weight: 600; min-width: 165px;
            box-shadow: 0 8px 25px rgba(0,0,0,.22);
        }
        .js-discover .js-bar { margin-top: 6px; }
        .js-discover button {
            margin-top: 8px; border: 0; background: rgba(255,255,255,.12);
            color: #fff; border-radius: 8px; padding: 4px 8px;
            font-size: 11px; cursor: pointer; width: 100%;
        }
        .js-discover button:hover { background: rgba(255,255,255,.22); }

        .js-bar { height: 6px; background: rgba(120,144,156,.3); border-radius: 99px; overflow: hidden; }
        .js-bar span {
            display: block; height: 100%; width: 0%;
            background: linear-gradient(90deg, #25b6c4, #60b77a);
            border-radius: 99px; transition: width .5s ease;
        }

        .js-dots {
            position: fixed; left: 14px; top: 50%; transform: translateY(-50%);
            display: flex; flex-direction: column; gap: 12px; z-index: 9997;
        }
        .js-dots button {
            width: 12px; height: 12px; border-radius: 50%;
            border: 2px solid #087e91; background: transparent;
            cursor: pointer; padding: 0; transition: .25s ease;
        }
        .js-dots button:hover { transform: scale(1.4); }
        .js-dots button.on { background: #e83c70; border-color: #e83c70; transform: scale(1.3); }
        @media (max-width: 1250px) { .js-dots { display: none; } }
        @media (max-width: 700px) { .js-discover { display: none; } }

        .js-curve-panel {
            display: flex; align-items: center; gap: 14px; margin-top: 18px;
            flex-wrap: wrap; justify-content: center;
        }
        .js-curve-panel input[type=range] { flex: 1 1 220px; accent-color: #e83c70; }
        .js-curve-status {
            width: 100%; font-size: 13px; font-weight: 600;
            background: #f1f7fa; color: #17233c;
            border-radius: 12px; padding: 12px 14px; min-height: 44px;
            display: flex; align-items: center;
        }
        .js-dark .js-curve-status { background: #293d4d; color: #edf5fa; }

        .js-btn {
            border: 0; background: #e83c70; color: #fff;
            border-radius: 12px; padding: 9px 16px;
            font-weight: 700; font-family: inherit; cursor: pointer;
            transition: .2s ease;
        }
        .js-btn:hover { background: #c9275b; transform: translateY(-2px); }
        .js-btn.ghost { background: #edf5f7; color: #075064; }
        .js-btn.ghost:hover { background: #d9ebef; }

        .js-bia-progress {
            display: flex; align-items: center; gap: 14px;
            flex-wrap: wrap; justify-content: center; margin-bottom: 18px;
        }
        .js-bia-progress .js-bar { flex: 1 1 240px; max-width: 360px; }
        .js-bia-progress small { font-weight: 700; }
        .js-check {
            position: absolute; right: 8px; top: 8px;
            width: 26px; height: 26px; border-radius: 50%;
            border: 2px solid #78909c; background: #fff; color: transparent;
            font-size: 14px; font-weight: 800; cursor: pointer;
            line-height: 1; transition: .2s ease;
        }
        .js-check:hover { border-color: #60b77a; transform: scale(1.15); }
        .bia-step.js-done { border-color: #60b77a; }
        .bia-step.js-done .js-check { background: #60b77a; border-color: #60b77a; color: #fff; }

        .js-tour {
            position: fixed; left: 50%; bottom: 26px;
            transform: translate(-50%, 40px); z-index: 100002;
            width: min(92vw, 520px); background: #fff; color: #17233c;
            border-radius: 18px; padding: 18px 20px;
            box-shadow: 0 20px 70px rgba(0,0,0,.4);
            opacity: 0; pointer-events: none; transition: .35s ease;
        }
        .js-tour.active { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
        .js-tour p { font-size: 14px; line-height: 1.6; margin: 6px 0 14px; }
        .js-tour small { color: #78909c; font-weight: 700; }
        .js-tour-actions { display: flex; gap: 8px; justify-content: flex-end; }
        .js-dark .js-tour { background: #17233c; color: #fff; }

        .js-quiz-meta {
            display: flex; justify-content: space-between;
            font-size: 12px; font-weight: 700; color: #78909c; margin-bottom: 8px;
        }
        .js-quiz-q {
            font-size: 15px; line-height: 1.7; margin: 14px 0;
            background: #f1f7fa; padding: 14px; border-radius: 12px;
        }
        .js-dark .js-quiz-q { background: #24334d; }
        .js-opt {
            display: block; width: 100%; text-align: left;
            margin-top: 8px; padding: 12px 14px;
            border-radius: 12px; border: 2px solid #dce9ed;
            background: transparent; color: inherit;
            font: inherit; font-weight: 600; cursor: pointer;
            transition: .2s ease;
        }
        .js-opt:hover:not(:disabled) { border-color: #25b6c4; transform: translateX(4px); }
        .js-opt.right { border-color: #60b77a; background: rgba(96,183,122,.18); }
        .js-opt.wrong { border-color: #e83c70; background: rgba(232,60,112,.14); }
        .js-feedback { margin-top: 12px; font-weight: 700; min-height: 24px; }
        .js-quiz-actions { margin-top: 14px; display: flex; gap: 8px; justify-content: flex-end; }

        .js-help-list { list-style: none; padding: 0; margin: 12px 0 0; }
        .js-help-list li {
            display: flex; justify-content: space-between; gap: 18px;
            padding: 8px 0; border-bottom: 1px solid rgba(120,144,156,.25); font-size: 14px;
        }
        .js-help-list kbd {
            background: #edf5f7; color: #075064;
            padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 12px;
        }

        .js-confetti { position: fixed; inset: 0; z-index: 100003; pointer-events: none; }

        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
                scroll-behavior: auto !important;
                animation-duration: .01ms !important;
                transition-duration: .01ms !important;
            }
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
        <button type="button" id="jsTourBtn" title="Rondleiding (R)" aria-label="Rondleiding">➤</button>
        <button type="button" id="jsSoundBtn" title="Geluid aan/uit (M)" aria-label="Geluid">🔇</button>
        <button type="button" id="jsTheme" title="Donkere modus (T)" aria-label="Donkere modus">☾</button>
        <button type="button" id="jsHelpBtn" title="Sneltoetsen (?)" aria-label="Sneltoetsen">?</button>
        <button type="button" id="jsTop" title="Terug naar boven" aria-label="Terug naar boven">↑</button>
    `;
    document.body.appendChild(toolbar);

    const soundBtn = $("#jsSoundBtn", toolbar);
    function syncSoundBtn() {
        soundBtn.textContent = soundOn ? "🔊" : "🔇";
        soundBtn.classList.toggle("is-on", soundOn);
    }
    syncSoundBtn();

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
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.04;
                p.rot += p.vr;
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
    discover.innerHTML = `
        <span id="jsDiscoverText"></span>
        <div class="js-bar"><span id="jsDiscoverBar"></span></div>
        <button type="button" id="jsResetProgress">Reset voortgang</button>
    `;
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
                playTone(740, 0.14, "triangle", 0.06);
                if (threshold === 1) confetti();
            }
        });
    }

    $("#jsResetProgress", discover).addEventListener("click", () => {
        seen.clear();
        store.set("bcm_seen", []);
        $$(".js-visited").forEach(el => el.classList.remove("js-visited"));
        updateDiscover();
        showToast("Voortgang gereset.");
    });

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

    let currentKey = null;
    let lastFocus = null;
    let badge, chips, modalNav;

    if (modal && modalContent && modalTitle && modalText && closeModal) {
        badge = document.createElement("span");
        badge.className = "js-badge";
        modalContent.insertBefore(badge, modalTitle);

        chips = document.createElement("div");
        chips.className = "js-chips";

        modalNav = document.createElement("div");
        modalNav.className = "js-modal-nav";
        modalNav.innerHTML = `
            <button type="button" id="jsPrev">← Vorige</button>
            <span id="jsCount"></span>
            <button type="button" id="jsNext">Volgende →</button>
        `;
        modalContent.append(chips, modalNav);

        closeModal.addEventListener("click", hideModal);
        $("#jsPrev", modalNav).addEventListener("click", () => stepModal(-1));
        $("#jsNext", modalNav).addEventListener("click", () => stepModal(1));
        modal.addEventListener("click", event => {
            if (event.target === modal) hideModal();
        });
    }

    function isModalOpen() {
        return Boolean(modal && modal.classList.contains("show"));
    }

    function openInfo(key, { fromNav = false } = {}) {
        const info = explanations[key];
        if (!info) {
            showToast("Meer informatie volgt binnenkort!");
            return;
        }
        if (!modal) {
            showToast(`${info.title}: ${info.text}`, 4500);
            markSeen(key);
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
                chip.addEventListener("click", () => {
                    playTone(580, 0.05);
                    openInfo(other, { fromNav: true });
                });
                chips.appendChild(chip);
            });

        $("#jsCount", modalNav).textContent = `${order.indexOf(key) + 1} / ${total}`;

        modal.classList.add("show", "active");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("js-modal-open");
        closeModal.focus({ preventScroll: true });

        playTone(500, 0.06);
        markSeen(key);

        try {
            history.replaceState(null, "", "#" + key);
        } catch {
            /* negeren */
        }
    }

    function hideModal() {
        if (!isModalOpen()) return;
        modal.classList.remove("show", "active");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("js-modal-open");

        try {
            history.replaceState(null, "", location.pathname + location.search);
        } catch {
            /* negeren */
        }

        if (lastFocus && document.contains(lastFocus)) {
            lastFocus.focus({ preventScroll: true });
        }
    }

    function stepModal(direction) {
        if (!currentKey) return;
        const index = (order.indexOf(currentKey) + direction + total) % total;
        playTone(direction > 0 ? 560 : 440, 0.05);
        openInfo(order[index], { fromNav: true });
    }


    // ==========================================
    // 6. ALLE KLIKBARE ONDERDELEN + 3D TILT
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

    // Lichtgevend effect + subtiele 3D tilt op de kaarten
    $$(".bcm-card").forEach(card => {
        card.addEventListener("pointermove", event => {
            const rect = card.getBoundingClientRect();
            const px = event.clientX - rect.left;
            const py = event.clientY - rect.top;
            card.style.setProperty("--mx", `${px}px`);
            card.style.setProperty("--my", `${py}px`);

            if (!reduceMotion && event.pointerType === "mouse") {
                const rx = ((py / rect.height) - 0.5) * -3;
                const ry = ((px / rect.width) - 0.5) * 3;
                card.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
            }
        });
        card.addEventListener("pointerleave", () => {
            card.style.removeProperty("--mx");
            card.style.removeProperty("--my");
            card.style.transform = "";
        });
    });


    // ==========================================
    // 7. ZOEKFUNCTIE MET TOETSENBORDNAVIGATIE
    // ==========================================

    const search = makeOverlay();
    search.box.innerHTML = `
        <h2>Zoeken</h2>
        <p>Zoek naar een begrip binnen BCM. Gebruik ↑ ↓ en Enter.</p>
        <input id="jsSearchInput" placeholder="Bijvoorbeeld: BIA, herstelpunt, oefenprogramma..." autocomplete="off">
        <div class="js-results" id="jsSearchResults"></div>
        <small style="display:block;margin-top:10px;color:#78909c;">Esc om te sluiten</small>
    `;

    const searchInput = $("#jsSearchInput", search.box);
    const searchResults = $("#jsSearchResults", search.box);
    let activeSearchIndex = 0;

    function highlight(text, query) {
        if (!query) return text;
        const safe = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return text.replace(new RegExp(`(${safe})`, "gi"), "<mark>$1</mark>");
    }

    function renderSearch(query = "") {
        const q = query.trim().toLowerCase();
        const matches = order.filter(key => {
            const info = explanations[key];
            return !q ||
                info.title.toLowerCase().includes(q) ||
                info.text.toLowerCase().includes(q) ||
                keyGroup[key].toLowerCase().includes(q);
        });

        activeSearchIndex = 0;
        searchResults.innerHTML = matches.length
            ? ""
            : `<p style="padding:12px;color:#78909c;">Geen resultaten voor "${query}".</p>`;

        matches.forEach((key, idx) => {
            const info = explanations[key];
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "js-result" + (idx === 0 ? " active" : "");
            btn.innerHTML = `
                <strong>${highlight(info.title, q)}</strong>
                <small>${keyGroup[key]} • ${seen.has(key) ? "✓ Ontdekt" : "Nieuw"}</small>
            `;
            btn.addEventListener("click", () => selectSearchResult(key));
            searchResults.appendChild(btn);
        });
    }

    function selectSearchResult(key) {
        search.overlay.classList.remove("active");
        const target = $(`[data-info="${key}"]`);
        if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
            target.classList.add("js-active");
            setTimeout(() => target.classList.remove("js-active"), 1800);
        }
        openInfo(key);
    }

    function openSearch() {
        search.overlay.classList.add("active");
        searchInput.value = "";
        renderSearch("");
        setTimeout(() => searchInput.focus(), 50);
    }

    searchInput.addEventListener("input", e => renderSearch(e.target.value));
    searchInput.addEventListener("keydown", e => {
        const items = $$(".js-result", searchResults);
        if (!items.length) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            activeSearchIndex = (activeSearchIndex + 1) % items.length;
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            activeSearchIndex = (activeSearchIndex - 1 + items.length) % items.length;
        } else if (e.key === "Enter") {
            e.preventDefault();
            items[activeSearchIndex]?.click();
            return;
        }
        items.forEach((el, i) => el.classList.toggle("active", i === activeSearchIndex));
        items[activeSearchIndex]?.scrollIntoView({ block: "nearest" });
    });

    search.overlay.addEventListener("click", e => {
        if (e.target === search.overlay) search.overlay.classList.remove("active");
    });


    // ==========================================
    // 8. INTERACTIEVE HERSTELCURVE SIMULATOR
    // ==========================================

    const curveHost = $('[data-info="verstoring"]')?.closest(".bcm-card");
    if (curveHost) {
        const panel = document.createElement("div");
        panel.className = "js-curve-panel";
        panel.innerHTML = `
            <strong style="font-size:13px;">⏱ Simuleer verstoring:</strong>
            <input type="range" id="jsCurveSlider" min="0" max="100" value="25" aria-label="Tijdlijn van verstoring">
            <button type="button" class="js-btn ghost" id="jsCurvePlay">▶ Speel af</button>
            <div class="js-curve-status" id="jsCurveStatus"></div>
        `;
        curveHost.appendChild(panel);

        const slider = $("#jsCurveSlider", panel);
        const status = $("#jsCurveStatus", panel);
        const playBtn = $("#jsCurvePlay", panel);
        let playTimer = null;

        function updateCurve(val) {
            const v = Number(val);
            let phaseKey = "herstelpunt";
            let label = "Normale operatie — laatste back-up / herstelpunt (RPO).";
            if (v >= 20 && v < 45) {
                phaseKey = "verstoring";
                label = "⚠️ Verstoring! De dienstverlening valt uit. De hersteltijd loopt.";
            } else if (v >= 45 && v < 75) {
                phaseKey = "beoogd";
                label = "🛠️ Herstel beoogd (RTO): activiteiten komen terug op het minimumniveau.";
            } else if (v >= 75) {
                phaseKey = "noodzakelijk";
                label = "🚨 Herstel noodzakelijk (MTPD): na dit punt is de schade onacceptabel!";
            }
            status.textContent = label;
            $$('[data-info="herstelpunt"],[data-info="verstoring"],[data-info="beoogd"],[data-info="noodzakelijk"]')
                .forEach(el => el.classList.toggle("js-active", el.dataset.info === phaseKey));
        }

        slider.addEventListener("input", e => updateCurve(e.target.value));
        playBtn.addEventListener("click", () => {
            if (playTimer) {
                clearInterval(playTimer);
                playTimer = null;
                playBtn.textContent = "▶ Speel af";
                return;
            }
            if (Number(slider.value) >= 100) slider.value = 0;
            playBtn.textContent = "⏸ Pauze";
            playTimer = setInterval(() => {
                slider.value = Math.min(100, Number(slider.value) + 2);
                updateCurve(slider.value);
                if (Number(slider.value) >= 100) {
                    clearInterval(playTimer);
                    playTimer = null;
                    playBtn.textContent = "▶ Opnieuw";
                }
            }, 90);
        });
        updateCurve(slider.value);
    }


    // ==========================================
    // 9. BIA-CHECKLIST MET VOORTGANG
    // ==========================================

    const biaSteps = $$(".bia-step");
    if (biaSteps.length) {
        const done = new Set(store.get("bcm_bia_done", []));
        const container = biaSteps[0].closest(".bcm-card") || biaSteps[0].parentElement;
        const barWrap = document.createElement("div");
        barWrap.className = "js-bia-progress";
        barWrap.innerHTML = `<small id="jsBiaText"></small><div class="js-bar"><span id="jsBiaBar"></span></div>`;
        container.insertBefore(barWrap, container.querySelector("h2")?.nextSibling || container.firstChild);

        function syncBia() {
            const pct = (done.size / biaSteps.length) * 100;
            $("#jsBiaText", barWrap).textContent = `BIA-stappen afgerond: ${done.size} / ${biaSteps.length}`;
            $("#jsBiaBar", barWrap).style.width = `${pct}%`;
            if (done.size === biaSteps.length) {
                showToast("Alle BIA-stappen afgerond! Klaar voor de continuïteitsstrategieën.", 3500);
                confetti();
            }
        }

        biaSteps.forEach((step, idx) => {
            const id = step.dataset.info || `step_${idx}`;
            step.style.position = "relative";
            const check = document.createElement("button");
            check.type = "button";
            check.className = "js-check";
            check.textContent = "✓";
            check.title = "Markeer als afgerond";
            check.setAttribute("aria-label", "Markeer stap als afgerond");
            if (done.has(id)) step.classList.add("js-done");

            check.addEventListener("click", e => {
                e.stopPropagation();
                if (done.has(id)) {
                    done.delete(id);
                    playTone(360, 0.05);
                } else {
                    done.add(id);
                    playTone(680, 0.08, "triangle");
                }
                step.classList.toggle("js-done", done.has(id));
                store.set("bcm_bia_done", [...done]);
                syncBia();
            });
            step.appendChild(check);
        });
        syncBia();
    }


    // ==========================================
    // 10. INTERACTIEVE BCM QUIZ (met streak)
    // ==========================================

    const quiz = makeOverlay();
    let quizState = { questions: [], index: 0, score: 0, streak: 0 };

    function startQuiz() {
        const keys = shuffle(order).slice(0, 6);
        quizState = {
            questions: keys.map(key => ({
                key,
                q: explanations[key].text,
                options: shuffle([key, ...shuffle(order.filter(k => k !== key)).slice(0, 3)])
            })),
            index: 0,
            score: 0,
            streak: 0
        };
        quiz.overlay.classList.add("active");
        renderQuizQuestion();
    }

    function renderQuizQuestion() {
        const { questions, index, score, streak } = quizState;
        if (index >= questions.length) {
            const high = score >= questions.length - 1;
            if (high) confetti();
            quiz.box.innerHTML = `
                <h2>Resultaat: ${score} / ${questions.length}</h2>
                <p>${high ? "Geweldig! Je beheerst het BCM-overzicht uitstekend." : "Goed geprobeerd! Klik op de begrippen op de pagina en probeer het nog eens."}</p>
                <div class="js-quiz-actions">
                    <button type="button" class="js-btn ghost" id="jsQuizClose">Sluiten</button>
                    <button type="button" class="js-btn" id="jsQuizRetry">Opnieuw spelen</button>
                </div>
            `;
            $("#jsQuizClose", quiz.box).addEventListener("click", () => quiz.overlay.classList.remove("active"));
            $("#jsQuizRetry", quiz.box).addEventListener("click", startQuiz);
            return;
        }

        const current = questions[index];
        quiz.box.innerHTML = `
            <div class="js-quiz-meta">
                <span>Vraag ${index + 1} / ${questions.length}</span>
                <span>Score: ${score} ${streak > 1 ? `• 🔥 ${streak} op rij` : ""}</span>
            </div>
            <h2>Welk begrip hoort hierbij?</h2>
            <div class="js-quiz-q">${current.q}</div>
            <div id="jsQuizOpts"></div>
            <div class="js-feedback" id="jsQuizFb"></div>
            <div class="js-quiz-actions">
                <button type="button" class="js-btn ghost" id="jsQuizExit">Stoppen</button>
                <button type="button" class="js-btn" id="jsQuizNext" style="display:none;">Volgende →</button>
            </div>
        `;

        const opts = $("#jsQuizOpts", quiz.box);
        const fb = $("#jsQuizFb", quiz.box);
        const nextBtn = $("#jsQuizNext", quiz.box);

        current.options.forEach(optKey => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "js-opt";
            btn.textContent = explanations[optKey].title;
            btn.addEventListener("click", () => {
                $$(".js-opt", opts).forEach(b => b.disabled = true);
                if (optKey === current.key) {
                    btn.classList.add("right");
                    quizState.score++;
                    quizState.streak++;
                    playTone(700, 0.1, "triangle");
                    fb.textContent = "✅ Helemaal goed!";
                } else {
                    btn.classList.add("wrong");
                    quizState.streak = 0;
                    playTone(220, 0.14, "sawtooth", 0.03);
                    const rightBtn = $$(".js-opt", opts).find(b => b.textContent === explanations[current.key].title);
                    rightBtn?.classList.add("right");
                    fb.textContent = `❌ Niet helemaal — het juiste antwoord is: ${explanations[current.key].title}`;
                }
                nextBtn.style.display = "inline-block";
            });
            opts.appendChild(btn);
        });

        $("#jsQuizExit", quiz.box).addEventListener("click", () => quiz.overlay.classList.remove("active"));
        nextBtn.addEventListener("click", () => {
            quizState.index++;
            renderQuizQuestion();
        });
    }

    quiz.overlay.addEventListener("click", e => {
        if (e.target === quiz.overlay) quiz.overlay.classList.remove("active");
    });


    // ==========================================
    // 11. RONDLEIDING (SPOTLIGHT TOUR)
    // ==========================================

    const cards = $$(".bcm-card");
    const tourCard = document.createElement("div");
    tourCard.className = "js-tour";
    tourCard.innerHTML = `
        <small id="jsTourStep"></small>
        <h3 id="jsTourTitle" style="margin-top:4px;"></h3>
        <p id="jsTourDesc"></p>
        <div class="js-tour-actions">
            <button type="button" class="js-btn ghost" id="jsTourEnd">Sluiten</button>
            <button type="button" class="js-btn ghost" id="jsTourPrev">←</button>
            <button type="button" class="js-btn" id="jsTourNext">Volgende →</button>
        </div>
    `;
    document.body.appendChild(tourCard);

    let tourIdx = -1;
    function setTour(index) {
        $$(".js-spot").forEach(el => el.classList.remove("js-spot"));
        if (index < 0 || index >= cards.length) {
            tourIdx = -1;
            tourCard.classList.remove("active");
            return;
        }
        tourIdx = index;
        const card = cards[tourIdx];
        card.classList.add("js-spot");
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        $("#jsTourStep", tourCard).textContent = `Stap ${tourIdx + 1} van ${cards.length}`;
        $("#jsTourTitle", tourCard).textContent = card.querySelector("h2")?.textContent.trim() || "BCM-onderdeel";
        $("#jsTourDesc", tourCard).textContent = "Klik op de onderdelen in dit blok om de volledige uitleg te bekijken en je voortgang op te bouwen.";
        tourCard.classList.add("active");
        playTone(480 + tourIdx * 40, 0.06);
    }

    $("#jsTourEnd", tourCard).addEventListener("click", () => setTour(-1));
    $("#jsTourPrev", tourCard).addEventListener("click", () => setTour(Math.max(0, tourIdx - 1)));
    $("#jsTourNext", tourCard).addEventListener("click", () => setTour(tourIdx + 1));


    // ==========================================
    // 12. SNELTOETSEN-OVERZICHT
    // ==========================================

    const help = makeOverlay();
    help.box.innerHTML = `
        <h2>Sneltoetsen</h2>
        <ul class="js-help-list">
            <li><span>Zoeken</span><kbd>Ctrl + K</kbd></li>
            <li><span>Quiz starten</span><kbd>Q</kbd></li>
            <li><span>Rondleiding starten</span><kbd>R</kbd></li>
            <li><span>Geluid aan/uit</span><kbd>M</kbd></li>
            <li><span>Donkere modus</span><kbd>T</kbd></li>
            <li><span>Navigeren in uitleg</span><kbd>← / →</kbd></li>
            <li><span>Venster sluiten</span><kbd>Esc</kbd></li>
        </ul>
        <div class="js-quiz-actions"><button type="button" class="js-btn" id="jsHelpClose">Begrepen</button></div>
    `;
    $("#jsHelpClose", help.box).addEventListener("click", () => help.overlay.classList.remove("active"));
    help.overlay.addEventListener("click", e => {
        if (e.target === help.overlay) help.overlay.classList.remove("active");
    });


    // ==========================================
    // 13. DONKERE MODUS, SCROLL-SPY & REVEAL
    // ==========================================

    function setDark(on) {
        document.body.classList.toggle("js-dark", on);
        $("#jsTheme").textContent = on ? "☀" : "☾";
        store.set("bcm_dark", on);
    }
    setDark(store.get("bcm_dark", false));

    if (cards.length > 1) {
        const dots = document.createElement("div");
        dots.className = "js-dots";
        cards.forEach((card, i) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.title = card.querySelector("h2")?.textContent.trim() || `Sectie ${i + 1}`;
            dot.addEventListener("click", () => card.scrollIntoView({ behavior: "smooth", block: "center" }));
            dots.appendChild(dot);
        });
        document.body.appendChild(dots);

        const spy = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const idx = cards.indexOf(entry.target);
                    $$("button", dots).forEach((d, i) => d.classList.toggle("on", i === idx));
                }
            });
        }, { threshold: 0.45 });
        cards.forEach(card => spy.observe(card));
    }

    window.addEventListener("scroll", () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        progress.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : "0%";
    }, { passive: true });

    cards.forEach(card => card.classList.add("js-reveal"));
    const revealObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("revealed");
                revealObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    cards.forEach(card => revealObs.observe(card));

    // Toolbar knoppen
    $("#jsSearch").addEventListener("click", openSearch);
    $("#jsQuizBtn").addEventListener("click", startQuiz);
    $("#jsTourBtn").addEventListener("click", () => setTour(0));
    soundBtn.addEventListener("click", () => {
        soundOn = !soundOn;
        store.set("bcm_sound", soundOn);
        syncSoundBtn();
        showToast(soundOn ? "Geluidseffecten ingeschakeld." : "Geluidseffecten uitgeschakeld.");
        if (soundOn) playTone(600, 0.08);
    });
    $("#jsTheme").addEventListener("click", () => setDark(!document.body.classList.contains("js-dark")));
    $("#jsHelpBtn").addEventListener("click", () => help.overlay.classList.add("active"));
    $("#jsTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    // Globale sneltoetsen
    document.addEventListener("keydown", e => {
        const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName);
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            openSearch();
            return;
        }
        if (e.key === "Escape") {
            hideModal();
            search.overlay.classList.remove("active");
            quiz.overlay.classList.remove("active");
            help.overlay.classList.remove("active");
            setTour(-1);
            return;
        }
        if (typing) return;
        if (isModalOpen()) {
            if (e.key === "ArrowLeft") stepModal(-1);
            if (e.key === "ArrowRight") stepModal(1);
            return;
        }
        if (e.key.toLowerCase() === "q") startQuiz();
        if (e.key.toLowerCase() === "r") setTour(0);
        if (e.key.toLowerCase() === "m") soundBtn.click();
        if (e.key.toLowerCase() === "t") setDark(!document.body.classList.contains("js-dark"));
        if (e.key === "?") help.overlay.classList.add("active");
    });

    // Open direct via URL-hash (bv. #bia1)
    const initialHash = location.hash.replace("#", "");
    if (explanations[initialHash]) setTimeout(() => openInfo(initialHash), 300);
});