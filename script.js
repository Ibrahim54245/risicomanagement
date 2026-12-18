
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ==========================================
    // 1. DATA: ONDERWERPEN
    // ==========================================

    const topics = {
        "three-lines": {
            title: "Three Lines",
            category: "Governance",
            text: "Het Three Lines-model maakt duidelijk hoe verantwoordelijkheden rondom risicobeheersing verdeeld kunnen zijn. De eerste lijn voert activiteiten uit en beheert risico's in het dagelijkse werk. De tweede lijn ondersteunt, adviseert en houdt toezicht op de inrichting van risicomanagement. De derde lijn geeft onafhankelijke assurance, bijvoorbeeld via audit.",
            example: "Een opleiding voert een nieuw digitaal systeem in. De medewerkers die ermee werken vormen de eerste lijn. De risicomanager ondersteunt en controleert als tweede lijn. Een interne auditor beoordeelt onafhankelijk of de beheersing goed werkt.",
            question: "Welke lijn geeft onafhankelijke assurance?",
            answer: "De derde lijn."
        },

        "coso": {
            title: "COSO ERM",
            category: "Risicomanagement",
            text: "COSO ERM helpt organisaties om risico's mee te nemen bij het bepalen en uitvoeren van strategie. Het verbindt governance en cultuur, strategie en doelstellingen, prestaties, review en herziening, en informatie, communicatie en rapportage.",
            example: "Een hogeschool wil digitaal onderwijs uitbreiden. COSO helpt om kansen en bedreigingen mee te nemen bij de strategie, prestaties te beoordelen en waar nodig bij te sturen.",
            question: "Waarmee helpt COSO ERM organisaties?",
            answer: "Risico's integreren in strategie en prestaties."
        },

        "goals": {
            title: "Doelrealisatie",
            category: "Strategie",
            text: "Doelrealisatie vindt plaats op verschillende niveaus. Strategische doelen geven de langetermijnrichting aan. Tactische doelen vertalen die richting naar plannen en keuzes. Operationele doelen gaan over de dagelijkse uitvoering.",
            example: "Strategisch: de hogeschool wil de studenttevredenheid verhogen. Tactisch: opleidingen verbeteren hun begeleiding. Operationeel: docenten voeren structurele voortgangsgesprekken.",
            question: "Welk niveau richt zich op de dagelijkse uitvoering?",
            answer: "Het operationele niveau."
        },

        "cycle": {
            title: "PDCA-cyclus",
            category: "Continu verbeteren",
            text: "De PDCA-cyclus staat voor Plan, Do, Check en Act. Je plant wat je wilt bereiken, voert de activiteiten uit, controleert de resultaten en stuurt bij waar dat nodig is. Door deze stappen te herhalen, werk je continu aan verbetering.",
            example: "Plan: maak een plan om datalekken te voorkomen. Do: voer beveiligingsmaatregelen in. Check: controleer of ze werken. Act: verbeter de maatregelen als er tekortkomingen zijn.",
            question: "Wat betekent de C in PDCA?",
            answer: "Check: controleren of de uitvoering het gewenste resultaat oplevert."
        },

        "process": {
            title: "Risicomanagementproces",
            category: "Proces",
            text: "Het risicomanagementproces loopt van de beoogde doelstelling via risico-houding, risicobereidheid en risicosessies naar risico-identificatie en risicoanalyse. Daarna volgen beheersen, risicoreactie en monitoren, met als doel de gewenste doelstelling te realiseren.",
            example: "Een hogeschool wil haar digitale leeromgeving beschikbaar houden. Eerst worden mogelijke risico's geïdentificeerd, zoals storingen of cyberaanvallen. Daarna worden de kans en impact beoordeeld en passende maatregelen gekozen.",
            question: "Wat gebeurt er na risico-identificatie?",
            answer: "Risicoanalyse: de risico's beoordelen op kans en impact."
        }
    };


    // ==========================================
    // 2. ELEMENTEN EN BASISINSTELLINGEN
    // ==========================================

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        [...parent.querySelectorAll(selector)];

    const topicButtons = $$(".topic-card");
    const detailTitle = $("#detail-title");
    const detailText = $("#detail-text");
    const detailPanel = $(".detail-panel");
    const topicGrid = $(".topic-grid");

    if (!topicGrid || !detailTitle || !detailText) {
        console.error("Risicomanagement: benodigde HTML-elementen ontbreken.");
        return;
    }

    const topicKeys = Object.keys(topics);

    let currentIndex = Math.max(
        0,
        topicKeys.indexOf(
            topicButtons.find(button => button.classList.contains("is-active"))
                ?.dataset.topic
        )
    );

    let viewedTopics = new Set(
        JSON.parse(localStorage.getItem("riskViewedTopics") || "[]")
    );

    let favorites = new Set(
        JSON.parse(localStorage.getItem("riskFavorites") || "[]")
    );

    let quizIndex = 0;
    let quizScore = 0;
    let quizQuestions = [];
    let quizAnswered = false;


    // ==========================================
    // 3. EXTRA STYLING VIA JAVASCRIPT
    // ==========================================

    const dynamicStyle = document.createElement("style");

    dynamicStyle.textContent = `
        .js-toolbar {
            display:flex;
            flex-wrap:wrap;
            gap:10px;
            align-items:center;
            margin:24px 0;
        }

        .js-control {
            border:1px solid var(--border, #dce1e8);
            background:var(--card, #fff);
            color:var(--text, #18212f);
            border-radius:12px;
            padding:11px 15px;
            font:inherit;
            cursor:pointer;
            transition:transform .2s, background .2s, box-shadow .2s;
        }

        .js-control:hover {
            transform:translateY(-2px);
            box-shadow:0 6px 20px rgba(0,0,0,.09);
        }

        .js-control.primary {
            background:#183b68;
            color:white;
            border-color:#183b68;
        }

        .js-search {
            flex:1;
            min-width:190px;
            padding:12px 15px;
            border:1px solid var(--border, #dce1e8);
            border-radius:12px;
            background:var(--card, #fff);
            color:var(--text, #18212f);
            font:inherit;
        }

        .js-progress {
            height:8px;
            width:100%;
            background:rgba(120,130,145,.2);
            border-radius:30px;
            overflow:hidden;
            margin:12px 0;
        }

        .js-progress-fill {
            height:100%;
            width:0%;
            background:#2d8a65;
            border-radius:30px;
            transition:width .4s ease;
        }

        .js-meta {
            display:flex;
            justify-content:space-between;
            gap:10px;
            flex-wrap:wrap;
            font-size:.9rem;
            opacity:.8;
        }

        .js-example {
            margin-top:20px;
            padding:18px;
            border-left:4px solid #2d8a65;
            background:rgba(45,138,101,.08);
            border-radius:8px;
            line-height:1.6;
        }

        .js-example strong {
            display:block;
            margin-bottom:6px;
        }

        .js-navigation {
            display:flex;
            justify-content:space-between;
            gap:10px;
            margin-top:20px;
            flex-wrap:wrap;
        }

        .js-topic-actions {
            display:flex;
            gap:8px;
            flex-wrap:wrap;
            margin-top:15px;
        }

        .topic-card.js-hidden {
            display:none !important;
        }

        .topic-card.js-visited::after {
            content:"✓ Bekeken";
            display:block;
            margin-top:8px;
            font-size:.75rem;
            color:#23845b;
            font-weight:700;
        }

        .js-toast {
            position:fixed;
            bottom:25px;
            left:50%;
            transform:translate(-50%,20px);
            background:#172536;
            color:white;
            padding:13px 20px;
            border-radius:12px;
            opacity:0;
            pointer-events:none;
            z-index:99999;
            transition:.25s ease;
            max-width:90%;
            text-align:center;
        }

        .js-toast.show {
            opacity:1;
            transform:translate(-50%,0);
        }

        .js-quiz {
            position:fixed;
            inset:0;
            z-index:9999;
            background:rgba(8,15,28,.75);
            display:none;
            align-items:center;
            justify-content:center;
            padding:20px;
        }

        .js-quiz.active {
            display:flex;
        }

        .js-quiz-box {
            width:min(600px,100%);
            max-height:90vh;
            overflow:auto;
            padding:28px;
            background:var(--card,#fff);
            color:var(--text,#18212f);
            border-radius:20px;
            box-shadow:0 20px 70px rgba(0,0,0,.3);
            animation:jsPop .25s ease;
        }

        .js-option {
            display:block;
            width:100%;
            text-align:left;
            margin:10px 0;
            padding:14px;
            border:1px solid var(--border,#dce1e8);
            border-radius:10px;
            background:transparent;
            color:inherit;
            font:inherit;
            cursor:pointer;
        }

        .js-option:hover:not(:disabled) {
            border-color:#2d8a65;
            background:rgba(45,138,101,.08);
        }

        .js-option.correct {
            border-color:#23845b;
            background:rgba(35,132,91,.13);
        }

        .js-option.incorrect {
            border-color:#c94c4c;
            background:rgba(201,76,76,.12);
        }

        .js-feedback {
            margin:15px 0;
            font-weight:700;
        }

        body.js-dark {
            --background:#101827;
            --card:#192638;
            --text:#edf2f7;
            --border:#344459;
            background:#101827;
            color:#edf2f7;
        }

        body.js-dark .detail-panel,
        body.js-dark .topic-card {
            background:#192638;
            color:#edf2f7;
            border-color:#344459;
        }

        .detail-panel.js-animate {
            animation:jsFade .3s ease;
        }

        @keyframes jsFade {
            from {opacity:.4;transform:translateY(8px)}
            to {opacity:1;transform:translateY(0)}
        }

        @keyframes jsPop {
            from {opacity:0;transform:scale(.96)}
            to {opacity:1;transform:scale(1)}
        }

        @media(max-width:600px) {
            .js-toolbar>* {
                width:100%;
            }
            .js-navigation>* {
                flex:1;
            }
        }
    `;

    document.head.appendChild(dynamicStyle);


    // ==========================================
    // 4. MELDINGEN
    // ==========================================

    const toast = document.createElement("div");
    toast.className = "js-toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);

    let toastTimer;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2600);
    }


    // ==========================================
    // 5. TOOLBAR EN VOORTGANG
    // ==========================================

    const toolbar = document.createElement("div");
    toolbar.className = "js-toolbar";

    toolbar.innerHTML = `
        <input
            class="js-search"
            type="search"
            placeholder="Zoek een onderwerp..."
            aria-label="Zoek een onderwerp"
        >

        <button class="js-control" id="jsFavorites" type="button">
            ★ Favorieten
        </button>

        <button class="js-control" id="jsTheme" type="button">
            ◐ Thema
        </button>

        <button class="js-control primary" id="jsQuizStart" type="button">
            Start de quiz
        </button>
    `;

    topicGrid.before(toolbar);

    const progressContainer = document.createElement("div");

    progressContainer.innerHTML = `
        <div class="js-meta">
            <span>Jouw ontdekkingstocht</span>
            <span id="jsProgressText">0 van ${topicKeys.length} bekeken</span>
        </div>

        <div class="js-progress">
            <div class="js-progress-fill" id="jsProgressFill"></div>
        </div>
    `;

    topicGrid.before(progressContainer);


    function updateProgress() {
        const percentage =
            (viewedTopics.size / topicKeys.length) * 100;

        $("#jsProgressFill").style.width = `${percentage}%`;

        $("#jsProgressText").textContent =
            `${viewedTopics.size} van ${topicKeys.length} bekeken`;

        topicButtons.forEach(button => {
            if (viewedTopics.has(button.dataset.topic)) {
                button.classList.add("js-visited");
            }
        });

        localStorage.setItem(
            "riskViewedTopics",
            JSON.stringify([...viewedTopics])
        );
    }


    // ==========================================
    // 6. ONDERWERPEN SELECTEREN
    // ==========================================

    function selectTopic(key) {
        const content = topics[key];

        if (!content) return;

        currentIndex = topicKeys.indexOf(key);

        topicButtons.forEach(button => {
            const active = button.dataset.topic === key;

            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });

        detailTitle.textContent = content.title;
        detailText.textContent = content.text;

        viewedTopics.add(key);
        updateProgress();

        detailPanel.classList.remove("js-animate");
        void detailPanel.offsetWidth;
        detailPanel.classList.add("js-animate");

        renderExample(content);
        renderNavigation();

        showToast(`${content.title} geopend`);
    }


    function renderExample(content) {
        let example = $(".js-example", detailPanel);

        if (!example) {
            example = document.createElement("div");
            example.className = "js-example";
            detailPanel.appendChild(example);
        }

        example.innerHTML = `
            <strong>Praktijkvoorbeeld</strong>
            <span></span>
        `;

        $("span", example).textContent = content.example;
    }


    function renderNavigation() {
        let navigation = $(".js-navigation", detailPanel);

        if (!navigation) {
            navigation = document.createElement("div");
            navigation.className = "js-navigation";
            detailPanel.appendChild(navigation);
        }

        navigation.innerHTML = `
            <button class="js-control" id="jsPrevious" type="button">
                ← Vorige
            </button>

            <button class="js-control primary" id="jsNext" type="button">
                Volgende →
            </button>
        `;

        $("#jsPrevious").addEventListener("click", () => {
            const previous =
                (currentIndex - 1 + topicKeys.length) % topicKeys.length;

            selectTopic(topicKeys[previous]);
        });

        $("#jsNext").addEventListener("click", () => {
            const next = (currentIndex + 1) % topicKeys.length;
            selectTopic(topicKeys[next]);
        });
    }


    topicButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectTopic(button.dataset.topic);
        });
    });


    // ==========================================
    // 7. FAVORIETEN
    // ==========================================

    function updateFavorites() {
        topicButtons.forEach(button => {
            const key = button.dataset.topic;
            const favorite = favorites.has(key);

            button.classList.toggle("is-favorite", favorite);
        });

        localStorage.setItem(
            "riskFavorites",
            JSON.stringify([...favorites])
        );
    }

    topicButtons.forEach(button => {
        const favoriteButton = document.createElement("button");

        favoriteButton.type = "button";
        favoriteButton.className = "js-control";
        favoriteButton.textContent = "☆";

        favoriteButton.setAttribute(
            "aria-label",
            "Voeg toe aan favorieten"
        );

        favoriteButton.addEventListener("click", event => {
            event.stopPropagation();

            const key = button.dataset.topic;

            if (favorites.has(key)) {
                favorites.delete(key);
                showToast("Verwijderd uit favorieten");
            } else {
                favorites.add(key);
                showToast("Toegevoegd aan favorieten ★");
            }

            favoriteButton.textContent =
                favorites.has(key) ? "★" : "☆";

            updateFavorites();
        });

        button.appendChild(favoriteButton);

        favoriteButton.textContent =
            favorites.has(button.dataset.topic) ? "★" : "☆";
    });

    updateFavorites();


    $("#jsFavorites").addEventListener("click", () => {
        const showOnlyFavorites =
            $("#jsFavorites").dataset.active !== "true";

        $("#jsFavorites").dataset.active =
            String(showOnlyFavorites);

        topicButtons.forEach(button => {
            const isFavorite = favorites.has(button.dataset.topic);

            button.classList.toggle(
                "js-hidden",
                showOnlyFavorites && !isFavorite
            );
        });

        $("#jsFavorites").textContent =
            showOnlyFavorites ? "Toon alles" : "★ Favorieten";

        showToast(
            showOnlyFavorites
                ? "Je favoriete onderwerpen worden getoond"
                : "Alle onderwerpen worden getoond"
        );
    });


    // ==========================================
    // 8. ZOEKFUNCTIE
    // ==========================================

    $(".js-search").addEventListener("input", event => {
        const query = event.target.value.toLowerCase().trim();

        topicButtons.forEach(button => {
            const key = button.dataset.topic;
            const content = topics[key];

            const searchableText = [
                content.title,
                content.category,
                content.text,
                content.example
            ].join(" ").toLowerCase();

            button.classList.toggle(
                "js-hidden",
                !searchableText.includes(query)
            );
        });
    });


    // ==========================================
    // 9. DARK MODE
    // ==========================================

    const savedTheme = localStorage.getItem("riskTheme");

    if (savedTheme === "dark") {
        document.body.classList.add("js-dark");
    }

    $("#jsTheme").addEventListener("click", () => {
        document.body.classList.toggle("js-dark");

        const dark =
            document.body.classList.contains("js-dark");

        localStorage.setItem(
            "riskTheme",
            dark ? "dark" : "light"
        );

        showToast(
            dark ? "Donkere modus ingeschakeld" : "Lichte modus ingeschakeld"
        );
    });


    // ==========================================
    // 10. QUIZ
    // ==========================================

    const quizOverlay = document.createElement("div");

    quizOverlay.className = "js-quiz";

    quizOverlay.innerHTML = `
        <div class="js-quiz-box">
            <div class="js-meta">
                <span id="jsQuizCounter"></span>
                <span id="jsQuizScore"></span>
            </div>

            <div class="js-progress">
                <div class="js-progress-fill" id="jsQuizProgress"></div>
            </div>

            <h2 id="jsQuizTitle">Test je kennis</h2>

            <p id="jsQuizQuestion"></p>

            <div id="jsQuizOptions"></div>

            <div class="js-feedback" id="jsQuizFeedback"></div>

            <div class="js-navigation">
                <button class="js-control" id="jsQuizClose" type="button">
                    Sluiten
                </button>

                <button class="js-control primary" id="jsQuizNext" type="button" disabled>
                    Volgende vraag
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(quizOverlay);


    function startQuiz() {
        quizQuestions = [...topicKeys].sort(
            () => Math.random() - 0.5
        );

        quizIndex = 0;
        quizScore = 0;

        quizOverlay.classList.add("active");

        renderQuestion();
    }


    function renderQuestion() {
        quizAnswered = false;

        const key = quizQuestions[quizIndex];
        const content = topics[key];

        $("#jsQuizCounter").textContent =
            `Vraag ${quizIndex + 1} van ${quizQuestions.length}`;

        $("#jsQuizScore").textContent =
            `Score: ${quizScore}`;

        $("#jsQuizProgress").style.width =
            `${(quizIndex / quizQuestions.length) * 100}%`;

        $("#jsQuizTitle").textContent = content.title;
        $("#jsQuizQuestion").textContent = content.question;
        $("#jsQuizFeedback").textContent = "";

        $("#jsQuizNext").disabled = true;

        $("#jsQuizNext").textContent =
            quizIndex === quizQuestions.length - 1
                ? "Bekijk resultaat"
                : "Volgende vraag";

        const optionsContainer = $("#jsQuizOptions");
        optionsContainer.replaceChildren();

        const wrongAnswers = topicKeys
            .filter(other => other !== key)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);

        const options = [key, ...wrongAnswers]
            .sort(() => Math.random() - 0.5);

        options.forEach(optionKey => {
            const option = document.createElement("button");

            option.type = "button";
            option.className = "js-option";
            option.textContent = topics[optionKey].title;

            option.addEventListener("click", () => {
                if (quizAnswered) return;

                quizAnswered = true;

                const correct = optionKey === key;

                if (correct) quizScore++;

                $$(".js-option", optionsContainer).forEach(button => {
                    button.disabled = true;

                    if (button.textContent === content.title) {
                        button.classList.add("correct");
                    }
                });

                if (!correct) {
                    option.classList.add("incorrect");
                }

                $("#jsQuizScore").textContent =
                    `Score: ${quizScore}`;

                $("#jsQuizFeedback").textContent =
                    correct
                        ? "Correct! Goed gedaan."
                        : `Helaas. Het juiste antwoord is: ${content.title}.`;

                $("#jsQuizNext").disabled = false;
            });

            optionsContainer.appendChild(option);
        });
    }


    function showQuizResult() {
        const percentage = Math.round(
            (quizScore / quizQuestions.length) * 100
        );

        $("#jsQuizProgress").style.width = "100%";
        $("#jsQuizCounter").textContent = "Quiz afgerond";
        $("#jsQuizScore").textContent =
            `${quizScore} / ${quizQuestions.length} goed`;

        $("#jsQuizTitle").textContent =
            percentage >= 80
                ? "Uitstekend resultaat!"
                : percentage >= 60
                    ? "Goed bezig!"
                    : "Blijf oefenen!";

        $("#jsQuizQuestion").textContent =
            `Je hebt ${percentage}% van de vragen goed beantwoord.`;

        $("#jsQuizOptions").replaceChildren();

        $("#jsQuizFeedback").textContent =
            percentage === 100
                ? "Perfecte score. Je beheerst alle onderwerpen!"
                : "Bekijk de onderwerpen nog eens en probeer het opnieuw.";

        $("#jsQuizNext").disabled = false;
        $("#jsQuizNext").textContent = "Opnieuw spelen";

        if (percentage === 100) {
            showToast("Perfecte score! Gefeliciteerd!");
        }
    }


    $("#jsQuizStart").addEventListener("click", startQuiz);

    $("#jsQuizClose").addEventListener("click", () => {
        quizOverlay.classList.remove("active");
    });

    quizOverlay.addEventListener("click", event => {
        if (event.target === quizOverlay) {
            quizOverlay.classList.remove("active");
        }
    });

    $("#jsQuizNext").addEventListener("click", () => {
        if (!quizAnswered) {
            if (quizIndex === quizQuestions.length) {
                startQuiz();
            }
            return;
        }

        if (quizIndex < quizQuestions.length - 1) {
            quizIndex++;
            renderQuestion();
        } else {
            showQuizResult();
        }
    });


    // ==========================================
    // 11. SNELTOETSEN
    // ==========================================

    document.addEventListener("keydown", event => {
        const typing = [
            "INPUT",
            "TEXTAREA",
            "SELECT"
        ].includes(document.activeElement?.tagName);

        if (event.key === "Escape") {
            quizOverlay.classList.remove("active");
            return;
        }

        if (typing) return;

        if (event.key === "ArrowRight") {
            selectTopic(
                topicKeys[(currentIndex + 1) % topicKeys.length]
            );
        }

        if (event.key === "ArrowLeft") {
            selectTopic(
                topicKeys[
                    (currentIndex - 1 + topicKeys.length) %
                    topicKeys.length
                ]
            );
        }

        if (event.key.toLowerCase() === "q") {
            startQuiz();
        }

        if (event.key.toLowerCase() === "t") {
            $("#jsTheme").click();
        }

        if (event.key === "/") {
            event.preventDefault();
            $(".js-search").focus();
        }
    });


    // ==========================================
    // 12. INITIALISATIE
    // ==========================================

    updateProgress();

    const initialKey = topicKeys[currentIndex];

    renderExample(topics[initialKey]);
    renderNavigation();

    if (savedTheme === "dark") {
        document.body.classList.add("js-dark");
    }

    console.log(
        "Risicomanagement interactief geladen.",
        `${topicKeys.length} onderwerpen beschikbaar.`
    );

    showToast("Welkom! Ontdek alle onderdelen van risicomanagement.");
});
