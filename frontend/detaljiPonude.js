
const OFFER_API_BASE = "http://localhost:5170/api/Ponuda";
const REDIS_API_BASE = "http://localhost:5254/api/OfferViewers";

const offerId = new URLSearchParams(window.location.search).get("id");

const loadingElement = document.querySelector("#offer-detail-loading");
const errorElement = document.querySelector("#offer-detail-error");
const contentElement = document.querySelector("#offer-detail-content");
const overviewElement = document.querySelector("#offer-detail-overview");

const currentViewersElement = document.querySelector("#current-viewers");
const dailyViewsElement = document.querySelector("#daily-views");

const userId = (() => {
    let id = sessionStorage.getItem("travelUserId");

    if (!id) {
        id = crypto.randomUUID();
        sessionStorage.setItem("travelUserId", id);
    }

    return id;
})();

let heartbeatInterval = null;
let statsInterval = null;


// =========================================
// REDIS – PRAĆENJE PREGLEDA PONUDE
// =========================================

async function startOfferViewing() {
    const response = await fetch(
        `${REDIS_API_BASE}/start?offerId=${encodeURIComponent(offerId)}&userId=${encodeURIComponent(userId)}`,
        { method: "POST" }
    );

    if (!response.ok) {
        throw new Error("Nije moguće započeti praćenje pregleda.");
    }

    await updateViewerStats();

    statsInterval = setInterval(() => {
        updateViewerStats().catch(error => {
            console.error("Greška pri ažuriranju statistike:", error);
        });
    }, 5000);

    heartbeatInterval = setInterval(() => {
        if (document.hidden) return;

        fetch(
            `${REDIS_API_BASE}/heartbeat?offerId=${encodeURIComponent(offerId)}&userId=${encodeURIComponent(userId)}`,
            { method: "POST" }
        ).catch(error => {
            console.error("Greška pri slanju heartbeat zahteva:", error);
        });
    }, 30000);
}


async function updateViewerStats() {
    const [viewersResponse, dailyResponse] = await Promise.all([
        fetch(`${REDIS_API_BASE}/count?offerId=${encodeURIComponent(offerId)}`),
        fetch(`${REDIS_API_BASE}/daily-views?offerId=${encodeURIComponent(offerId)}`)
    ]);

    if (!viewersResponse.ok || !dailyResponse.ok) {
        throw new Error("Nije moguće učitati statistiku ponude.");
    }

    const currentViewers = await viewersResponse.json();
    const dailyViews = await dailyResponse.json();

    if (currentViewersElement) {
        currentViewersElement.textContent = Number(currentViewers) || 0;
    }

    if (dailyViewsElement) {
        dailyViewsElement.textContent = Number(dailyViews) || 0;
    }
}


// function stopOfferViewing() {
//     if (heartbeatInterval) {
//         clearInterval(heartbeatInterval);
//         heartbeatInterval = null;
//     }

//     if (statsInterval) {
//         clearInterval(statsInterval);
//         statsInterval = null;
//     }

//     if (!offerId) return;

//     fetch(
//         `${REDIS_API_BASE}/stop?offerId=${encodeURIComponent(offerId)}&userId=${encodeURIComponent(userId)}`,
//         {
//             method: "DELETE",
//             keepalive: true
//         }
//     ).catch(error => {
//         console.error("Greška pri završetku praćenja pregleda:", error);
//     });
// }




// =========================================
// POMOĆNE FUNKCIJE
// =========================================

function makeElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined && text !== null) {
        element.textContent = text;
    }

    return element;
}


function parseDate(value) {
    if (!value) return null;

    if (
        typeof value === "object" &&
        value.year &&
        value.month &&
        value.day
    ) {
        return new Date(value.year, value.month - 1, value.day);
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}


function formatDate(value) {
    const date = parseDate(value);

    if (!date) return "Nije navedeno";

    return new Intl.DateTimeFormat("sr-RS", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    }).format(date);
}


function formatPrice(value) {
    if (value === null || value === undefined || value === "") {
        return "Nije navedena";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "Nije navedena";
    }

    return `${new Intl.NumberFormat("sr-RS", {
        maximumFractionDigits: 0
    }).format(number)} €`;
}


function getOfferStatus(offer) {
    const expiry = parseDate(offer.datumIstekaPonude);

    if (!expiry) {
        return {
            label: "Datum isteka nije naveden",
            className: "offer-status-unknown"
        };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiry.setHours(0, 0, 0, 0);

    return expiry < today
        ? {
            label: "Istekla ponuda",
            className: "offer-status-expired"
        }
        : {
            label: "Aktuelna ponuda",
            className: "offer-status-current"
        };
}


// =========================================
// PRIKAZ FOTOGRAFIJE
// =========================================

function createImage(url, alt) {
    const frame = makeElement("div", "offer-detail-image-frame");

    if (
        typeof url !== "string" ||
        !/^https?:\/\//i.test(url.trim())
    ) {
        frame.classList.add("offer-image-placeholder");

        frame.appendChild(
            makeElement("span", "", "Fotografija ponude nije dostupna")
        );

        return frame;
    }

    const image = makeElement("img", "offer-detail-image");

    image.src = url.trim();
    image.alt = alt || "Fotografija turističke ponude";

    image.addEventListener("error", () => {
        frame.replaceChildren(
            makeElement("span", "", "Fotografija trenutno nije dostupna")
        );

        frame.classList.add("offer-image-placeholder");
    }, { once: true });

    frame.appendChild(image);

    return frame;
}


// =========================================
// INFORMACIJE O PONUDI
// =========================================

function addFact(container, label, value) {
    const fact = makeElement("div", "offer-detail-fact");

    fact.append(
        makeElement("span", "offer-detail-fact-label", label),
        makeElement(
            "strong",
            "offer-detail-fact-value",
            value || "Nije navedeno"
        )
    );

    container.appendChild(fact);
}


function createInfoLine(label, value, href) {
    const line = makeElement("p", "offer-info-line");

    line.appendChild(
        makeElement("span", "offer-info-label", label)
    );

    if (href && value) {
        const link = makeElement("a", "offer-info-value", value);
        link.href = href;

        line.appendChild(link);
    } else {
        line.appendChild(
            makeElement(
                "strong",
                "offer-info-value",
                value || "Nije navedeno"
            )
        );
    }

    return line;
}


// =========================================
// GLAVNI PRIKAZ PONUDE
// =========================================

function renderOverview(offer) {
    const copy = makeElement("div", "offer-detail-copy");

    const status = getOfferStatus(offer);
    const badges = makeElement("div", "offer-detail-badges");

    badges.appendChild(
        makeElement(
            "span",
            `offer-status ${status.className}`,
            status.label
        )
    );

    badges.appendChild(
        makeElement("span", "offer-id-badge", `Ponuda #${offer.id}`)
    );

    copy.append(
        makeElement("p", "detail-eyebrow", "IZDVOJENA TURISTIČKA PONUDA"),

        makeElement(
            "h1",
            "offer-detail-title",
            offer.naziv || "Ponuda bez naziva"
        ),

        makeElement(
            "p",
            "offer-detail-destination",
            [
                offer.nazivDestinacije,
                offer.drzavaDestinacije
            ].filter(Boolean).join(" · ") || "Destinacija nije povezana"
        )
    );

    if (offer.opis) {
        copy.appendChild(
            makeElement("p", "offer-detail-description", offer.opis)
        );
    }

    const pricePanel = makeElement("div", "offer-detail-price-panel");

    pricePanel.append(
        makeElement("span", "offer-price-caption", "Cena ponude"),

        makeElement(
            "strong",
            "offer-detail-price",
            formatPrice(offer.cena)
        )
    );

    const facts = makeElement("div", "offer-detail-facts");

    addFact(
        facts,
        "Datum objave",
        formatDate(offer.datumObjavePonude)
    );

    addFact(
        facts,
        "Datum isteka",
        formatDate(offer.datumIstekaPonude)
    );

    copy.append(badges, pricePanel, facts);

    overviewElement.replaceChildren(
        createImage(offer.slikaUrl, offer.naziv),
        copy
    );

    document.title = `${offer.naziv || "Ponuda"} | Grupna putovanja`;
}


// =========================================
// PRIKAZ DESTINACIJE
// =========================================

function renderDestination(offer) {
    const container = document.querySelector("#offer-destination-info");

    if (!offer.nazivDestinacije && !offer.drzavaDestinacije) {
        container.appendChild(
            makeElement(
                "p",
                "offer-panel-empty",
                "Za ovu ponudu nije pronađena povezana destinacija."
            )
        );

        return;
    }

    container.append(
        createInfoLine("Destinacija", offer.nazivDestinacije),
        createInfoLine("Država", offer.drzavaDestinacije)
    );
}


// =========================================
// PRIKAZ TURISTIČKE AGENCIJE
// =========================================

function renderAgency(offer) {
    const container = document.querySelector("#offer-agency-info");

    if (!offer.nazivAgencije) {
        container.appendChild(
            makeElement(
                "p",
                "offer-panel-empty",
                "Za ovu ponudu nije pronađena turistička agencija preko veze PROMOVISE."
            )
        );

        return;
    }

    container.appendChild(
        makeElement(
            "h3",
            "offer-agency-detail-name",
            offer.nazivAgencije
        )
    );

    if (offer.opisAgencije) {
        container.appendChild(
            makeElement(
                "p",
                "offer-agency-description",
                offer.opisAgencije
            )
        );
    }

    container.append(
        createInfoLine("Adresa", offer.adresaAgencije),

        createInfoLine(
            "Telefon",
            offer.telefonAgencije,
            offer.telefonAgencije
                ? `tel:${offer.telefonAgencije}`
                : null
        ),

        createInfoLine(
            "E-pošta",
            offer.emailAgencije,
            offer.emailAgencije
                ? `mailto:${offer.emailAgencije}`
                : null
        ),

        createInfoLine(
            "Ocena",
            offer.ocenaAgencije == null
                ? null
                : `${offer.ocenaAgencije} / 5`
        )
    );
}


// =========================================
// UČITAVANJE PONUDE
// =========================================

async function loadOffer() {
    if (!offerId || !/^\d+$/.test(offerId)) {
        throw new Error(
            "ID ponude nedostaje ili nije ispravan. Vrati se na stranicu Ponude i izaberi ponudu."
        );
    }

    const response = await fetch(
        `${OFFER_API_BASE}/PronadjiPonudu/${encodeURIComponent(offerId)}`
    );

    if (!response.ok) {
        const body = await response.text();

        throw new Error(
            body || `Server je vratio HTTP ${response.status}.`
        );
    }

    const offer = await response.json();

    if (!offer || !offer.id) {
        throw new Error("Tražena ponuda nije pronađena.");
    }

    renderOverview(offer);
    renderDestination(offer);
    renderAgency(offer);

    loadingElement.hidden = true;
    contentElement.hidden = false;

    // Pokretanje Redis praćenja za ovu ponudu
    try {
        await startOfferViewing();
    } catch (error) {
        console.error("Greška pri povezivanju sa Redisom:", error);
    }
}


// =========================================
// POKRETANJE STRANICE
// =========================================

loadOffer().catch(error => {
    console.error("Greška pri učitavanju ponude:", error);

    loadingElement.hidden = true;

    errorElement.textContent =
        error.message || "Ponuda trenutno nije dostupna.";

    errorElement.hidden = false;
});


// Zaustavljanje praćenja kada korisnik napusti stranicu
window.addEventListener("pagehide", stopOfferViewing);

window.addEventListener("pagehide", () => {
    const params = new URLSearchParams({
        offerId: offerId,   
        userId: userId    
    });

    fetch(`http://localhost:5254/api/OfferViewers/stop?${params}`, {
        method: "DELETE",
        keepalive: true     
    });
});



function viewingUrl(action) {
    const params = new URLSearchParams({ offerId, userId });
    return `${REDIS_API_BASE}/${action}?${params}`;
}

function stopOfferViewing() {
    if (offerId) navigator.sendBeacon(viewingUrl("stop"));
}

// zatvaranje ili napuštanje stranice
window.addEventListener("pagehide", stopOfferViewing);

// prelazak na drugi tab i povratak
document.addEventListener("visibilitychange", () => {
    if (!heartbeatInterval) return;

    if (document.hidden) {
        stopOfferViewing();
    } else {
        fetch(viewingUrl("start"), { method: "POST" })
            .then(updateViewerStats)
            .catch(console.error);
    }
});