
const explanations = {
    coso: {
        title: "COSO ERM",
        text: "COSO ERM helpt organisaties risico's te herkennen en te beheersen. Het verbindt risicomanagement met strategie en doelstellingen."
    },

    governance: {
        title: "Governance en cultuur",
        text: "Governance en cultuur bepalen hoe een organisatie wordt bestuurd en hoe medewerkers omgaan met risico's."
    },

    strategy: {
        title: "Strategie en doelstelling",
        text: "Risico's worden meegenomen bij het bepalen van strategie en doelstellingen."
    },

    performance: {
        title: "Prestatiemanagement",
        text: "De organisatie brengt risico's in kaart die invloed kunnen hebben op de prestaties."
    },

    review: {
        title: "Review en herziening",
        text: "Risicomanagement wordt regelmatig gecontroleerd en aangepast wanneer omstandigheden veranderen."
    },

    information: {
        title: "Informatie, communicatie en rapportage",
        text: "Belangrijke informatie over risico's wordt verzameld, gedeeld en gerapporteerd."
    },

    management: {
        title: "Managen van risico's en kansen",
        text: "Het proces helpt de organisatie om risico's en kansen te identificeren, analyseren, beheersen en monitoren."
    },

    appetite: {
        title: "Risicobereidheid",
        text: "Risicobereidheid geeft aan hoeveel risico een organisatie bereid is te accepteren om haar doelen te bereiken."
    },

    sessions: {
        title: "Risicosessies",
        text: "Tijdens risicosessies bespreken medewerkers mogelijke risico's, oorzaken en gevolgen."
    },

    identification: {
        title: "Risico-identificatie",
        text: "Bij risico-identificatie worden gebeurtenissen en omstandigheden onderzocht die het behalen van doelstellingen kunnen beïnvloeden."
    },

    analysis: {
        title: "Risicoanalyse",
        text: "Risicoanalyse onderzoekt de kans dat een risico optreedt en de mogelijke gevolgen ervan."
    },

    control: {
        title: "Beheersen",
        text: "Risicobeheersing bestaat uit maatregelen waarmee de organisatie risico's probeert te verminderen of te controleren."
    },

    reaction: {
        title: "Risicoreactie",
        text: "Een organisatie kiest hoe zij met een risico omgaat, bijvoorbeeld door het te accepteren, te verminderen, te vermijden of te delen."
    }
};

const modal = document.getElementById("infoModal");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const closeButton = document.getElementById("closeModal");

document.querySelectorAll(".info").forEach(button => {

    button.addEventListener("click", () => {

        const key = button.dataset.info;
        const explanation = explanations[key];

        if (!explanation) return;

        modalTitle.textContent = explanation.title;
        modalText.textContent = explanation.text;

        modal.classList.add("show");
    });

});

closeButton.addEventListener("click", () => {
    modal.classList.remove("show");
});

modal.addEventListener("click", event => {
    if (event.target === modal) {
        modal.classList.remove("show");
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        modal.classList.remove("show");
    }
});
