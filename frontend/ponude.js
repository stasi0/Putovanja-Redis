const OFFERS_API_URL = "http://localhost:5170/api/Ponuda/SvePonude";

const offerGrid = document.querySelector("#offer-grid");
const offerSearch = document.querySelector("#offer-search");
const offerSuggestions = document.querySelector("#offer-suggestions");
const offerCount = document.querySelector("#offer-count");
const offerEmptyState = document.querySelector("#offer-empty-state");

let allOffers = [];

function normalize(value) {
    return String(value ?? "").trim().toLocaleLowerCase("sr-Latn");
}

function unwrapList(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.$values)) return data.$values;
    return [];
}

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = text;
    return element;
}

function parseDate(value) {
    if (!value) return null;

    if (typeof value === "object" && value.year && value.month && value.day) {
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
        month: "2-digit",
        year: "numeric"
    }).format(date);
}

function formatPrice(value) {
    if (value === null || value === undefined || value === "") return "Cena nije navedena";
    const number = Number(value);
    if (!Number.isFinite(number)) return "Cena nije navedena";
    return `${new Intl.NumberFormat("sr-RS", { maximumFractionDigits: 0 }).format(number)} €`;
}

function getOfferStatus(offer) {
    const expiry = parseDate(offer.datumIstekaPonude);
    if (!expiry) return { label: "Datum isteka nije naveden", className: "offer-status-unknown" };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiry.setHours(0, 0, 0, 0);

    if (expiry < today) {
        return { label: "Istekla ponuda", className: "offer-status-expired" };
    }
    return { label: "Aktuelna ponuda", className: "offer-status-current" };
}

function createOfferImage(offer) {
    const frame = makeElement("div", "offer-image-frame");
    const imageUrl = String(offer.slikaUrl ?? "").trim();

    if (!/^https?:\/\//i.test(imageUrl)) {
        frame.classList.add("offer-image-placeholder");
        frame.appendChild(makeElement("span", "", "Fotografija ponude nije dostupna"));
        return frame;
    }

    const image = makeElement("img", "offer-image");
    image.src = imageUrl;
    image.alt = offer.naziv ? `Fotografija – ${offer.naziv}` : "Fotografija turističke ponude";
    image.loading = "lazy";
    image.addEventListener("error", () => {
        frame.replaceChildren(makeElement("span", "", "Fotografija trenutno nije dostupna"));
        frame.classList.add("offer-image-placeholder");
    }, { once: true });
    frame.appendChild(image);
    return frame;
}

function createOfferCard(offer) {
    const card = makeElement("article", "offer-card");
    card.appendChild(createOfferImage(offer));

    const content = makeElement("div", "offer-card-content");
    const topLine = makeElement("div", "offer-card-topline");
    const destination = [offer.nazivDestinacije, offer.drzavaDestinacije]
        .filter(Boolean)
        .join(" · ");
    topLine.appendChild(makeElement("p", "offer-destination", destination || "Destinacija nije povezana"));

    const status = getOfferStatus(offer);
    topLine.appendChild(makeElement("span", `offer-status ${status.className}`, status.label));

    const title = makeElement("h2", "offer-card-title", offer.naziv || "Ponuda bez naziva");
    const description = makeElement("p", "offer-card-description",
        offer.opis || "Opis ove ponude trenutno nije dostupan.");

    const priceRow = makeElement("div", "offer-price-row");
    const priceCaption = makeElement("span", "offer-price-caption", "Cena ponude");
    const price = makeElement("strong", "offer-price", formatPrice(offer.cena));
    priceRow.append(priceCaption, price);

    const details = makeElement("div", "offer-card-details");
    const dates = makeElement("div", "offer-card-detail");
    dates.append(
        makeElement("span", "offer-detail-label", "Objavljena"),
        makeElement("strong", "offer-detail-value", formatDate(offer.datumObjavePonude))
    );
    const expiry = makeElement("div", "offer-card-detail");
    expiry.append(
        makeElement("span", "offer-detail-label", "Važi do"),
        makeElement("strong", "offer-detail-value", formatDate(offer.datumIstekaPonude))
    );
    details.append(dates, expiry);

    const agency = makeElement("div", "offer-agency-line");
    agency.appendChild(makeElement("span", "offer-agency-label", "Ponudu promoviše"));
    agency.appendChild(makeElement("strong", "offer-agency-name", offer.nazivAgencije || "Agencija nije povezana"));

    const actions = makeElement("div", "offer-card-actions");
    const link = makeElement("a", "offer-details-link", "Pogledaj ponudu");
    link.href = `detaljiPonude.html?id=${encodeURIComponent(offer.id)}`;
    link.appendChild(makeElement("span", "", "→"));
    actions.appendChild(link);

    content.append(topLine, title, description, priceRow, details, agency, actions);
    card.appendChild(content);
    return card;
}

function renderOffers(offers) {
    offerGrid.replaceChildren();
    offerCount.textContent = `${offers.length} ${offers.length === 1 ? "ponuda" : "ponuda za istraživanje"}`;
    offerEmptyState.hidden = offers.length !== 0;
    offers.forEach(offer => offerGrid.appendChild(createOfferCard(offer)));
}

async function loadOffers() {
    try {
        const response = await fetch(OFFERS_API_URL);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        allOffers = unwrapList(data);
        renderOffers(allOffers);
    } catch (error) {
        console.error("Greška pri učitavanju ponuda:", error);
        offerCount.textContent = "Greška pri povezivanju";
        offerGrid.replaceChildren(makeElement(
            "p",
            "loading-state",
            "Ponude trenutno nisu dostupne. Proveri da li je backend pokrenut."
        ));
    }
}

offerSearch?.addEventListener("input", () => {
    const term = normalize(offerSearch.value);

    // Postojeća pretraga – filtriranje kartica ponuda
    const filtered = allOffers.filter(offer => [
        offer.naziv,
        offer.opis,
        offer.nazivDestinacije,
        offer.drzavaDestinacije,
        offer.nazivAgencije,
        offer.nazivPutovanja
    ].some(value => normalize(value).includes(term)));

    renderOffers(filtered);

    // Ako je polje prazno, sakrivamo preporuke
    offerSuggestions.replaceChildren();

    if (!term) {
        offerSuggestions.hidden = true;
        return;
    }

    // Pronalazimo ponude koje odgovaraju unetom tekstu
    const suggestions = allOffers.filter(offer => [
        offer.naziv,
        offer.nazivDestinacije,
        offer.drzavaDestinacije
    ].some(value => normalize(value).includes(term)));

    if (suggestions.length === 0) {
        offerSuggestions.hidden = true;
        return;
    }

    // Prikazujemo najviše 6 preporuka
    suggestions.slice(0, 6).forEach(offer => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "offer-suggestion";

        const title = document.createElement("strong");
        title.textContent = offer.naziv || "Ponuda bez naziva";

        const destination = document.createElement("span");
        destination.textContent = offer.nazivDestinacije || "Nepoznata destinacija";

        const price = document.createElement("span");
        price.textContent = formatPrice(offer.cena);

        item.append(title, destination, price);

        item.addEventListener("click", () => {
            window.location.href =
                `detaljiPonude.html?id=${encodeURIComponent(offer.id)}`;
        });

        offerSuggestions.appendChild(item);
    });

    offerSuggestions.hidden = false;
});

loadOffers();
