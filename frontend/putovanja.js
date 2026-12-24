const TRIPS_API_BASE = "http://localhost:5170/api";

const tripGrid = document.querySelector("#trip-grid");
const tripCount = document.querySelector("#trip-count");
const tripSearch = document.querySelector("#trip-search");
const tripEmptyState = document.querySelector("#trip-empty-state");
const tripFilters = [...document.querySelectorAll(".trip-filter")];

let allTrips = [];
let activeFilter = "all";

function getField(object, ...names) {
    for (const name of names) {
        if (object && object[name] !== undefined && object[name] !== null) {
            return object[name];
        }
    }
    return undefined;
}

async function fetchJson(url) {
    const response = await fetch(url);
    const body = await response.text();
    if (!response.ok) {
        throw new Error(body || `Zahtev nije uspeo (${response.status}).`);
    }
    if (!body) return [];
    try {
        return JSON.parse(body);
    } catch {
        throw new Error("Backend nije vratio ispravan JSON odgovor.");
    }
}

function getTrip(record) {
    return getField(record, "putovanje", "Putovanje") || record || {};
}

function getRoute(record) {
    const route = getField(record, "ruta", "Ruta");
    return Array.isArray(route)
        ? [...route].sort((a, b) => {
            const orderA = Number(getField(a, "redosled", "Redosled") ?? Number.MAX_SAFE_INTEGER);
            const orderB = Number(getField(b, "redosled", "Redosled") ?? Number.MAX_SAFE_INTEGER);
            return orderA - orderB;
        })
        : [];
}

function formatMoney(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "Cena nije navedena";
    return `${new Intl.NumberFormat("sr-RS", { maximumFractionDigits: 0 }).format(amount)} €`;
}

function parseDate(value) {
    if (!value) return null;
    if (typeof value === "object" && value.year) {
        const date = new Date(Number(value.year), Number(value.month || 1) - 1, Number(value.day || 1));
        return Number.isNaN(date.getTime()) ? null : date;
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
    const date = parseDate(value);
    if (!date) return "Datum nije naveden";
    return new Intl.DateTimeFormat("sr-RS", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(date);
}

function formatDateRange(trip) {
    const start = getField(trip, "datumPolaska", "DatumPolaska");
    const end = getField(trip, "datumPovratka", "DatumPovratka");
    if (!start && !end) return "Termin nije naveden";
    return `${formatDate(start)} – ${formatDate(end)}`;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
}

function createStatusBadge(status) {
    const normalized = String(status || "").toLocaleLowerCase("sr");
    let className = "trip-status-unknown";
    if (normalized.includes("otkaz")) className = "trip-status-cancelled";
    else if (normalized.includes("u toku") || normalized.includes("organiz")) className = "trip-status-active";
    else if (normalized.includes("plan")) className = "trip-status-planning";
    return createElement("span", `trip-status ${className}`, status || "Status nije naveden");
}

function createRoutePreview(route, fallbackLocation) {
    const track = createElement("div", "trip-route-preview");
    if (!route.length) {
        track.appendChild(createElement("span", "trip-route-fallback", fallbackLocation || "Ruta nije evidentirana"));
        return track;
    }

    const visibleStops = route.slice(0, 4);
    visibleStops.forEach((stop, index) => {
        if (index > 0) track.appendChild(createElement("span", "trip-route-connector", "→"));
        const stopName = getField(stop, "naziv", "Naziv") || "Destinacija";
        const node = createElement("span", "trip-route-stop", stopName);
        node.title = `${index + 1}. ${stopName}${getField(stop, "drzava", "Drzava") ? `, ${getField(stop, "drzava", "Drzava")}` : ""}`;
        track.appendChild(node);
    });

    if (route.length > visibleStops.length) {
        track.appendChild(createElement("span", "trip-route-more", `+${route.length - visibleStops.length}`));
    }
    return track;
}

function createTripMeta(label, value) {
    const item = createElement("div", "trip-meta-item");
    item.append(createElement("span", "trip-meta-label", label), createElement("strong", "trip-meta-value", value));
    return item;
}

function createStopDetail(stop, index) {
    const item = createElement("li", "trip-stop");
    const marker = createElement("span", "trip-stop-number", getField(stop, "redosled", "Redosled") ?? index + 1);
    const content = createElement("div", "trip-stop-content");
    const titleRow = createElement("div", "trip-stop-title-row");
    const nameBlock = createElement("div", "trip-stop-name-block");
    const name = createElement("h4", "", getField(stop, "naziv", "Naziv") || "Nepoznata destinacija");
    const country = createElement("p", "trip-stop-country", getField(stop, "drzava", "Drzava") || "Država nije navedena");
    nameBlock.append(name, country);

    const nights = getField(stop, "brojNocenja", "BrojNocenja");
    const nightLabel = nights === undefined ? "Noćenja nisu navedena" : `${nights} ${Number(nights) === 1 ? "noćenje" : "noćenja"}`;
    titleRow.append(nameBlock, createElement("span", "trip-stop-nights", nightLabel));
    content.appendChild(titleRow);

    const description = getField(stop, "opis", "Opis");
    if (description) content.appendChild(createElement("p", "trip-stop-description", description));

    const destinationId = getField(stop, "destinacijaId", "DestinacijaId");
    if (destinationId !== undefined) {
        const destinationLink = createElement("a", "trip-stop-destination-link", "Detalji destinacije →");
        destinationLink.href = `detaljiDestinacije.html?id=${encodeURIComponent(destinationId)}`;
        content.appendChild(destinationLink);
    }

    const items = getField(stop, "sadrzaji", "Sadrzaji") || [];
    if (Array.isArray(items) && items.length > 0) {
        const contentHeading = createElement("p", "trip-stop-content-label", `Sadržaji povezani sa destinacijom (${items.length})`);
        const tags = createElement("div", "trip-content-tags");
        items.forEach((item) => {
            const category = getField(item, "kategorija", "Kategorija") || "Sadržaj";
            const title = getField(item, "naziv", "Naziv") || "Bez naziva";
            tags.appendChild(createElement("span", "trip-content-tag", `${title} · ${category}`));
        });
        content.append(contentHeading, tags);
    } else {
        content.appendChild(createElement("p", "trip-stop-no-content", "Za ovu destinaciju trenutno nema dodatnih sadržaja povezanih vezom SADRŽI."));
    }

    item.append(marker, content);
    return item;
}

function createTripCard(record) {
    const trip = getTrip(record);
    const route = getRoute(record);
    const card = createElement("article", "trip-card");
    const top = createElement("div", "trip-card-top");
    top.append(createStatusBadge(getField(trip, "status", "Status")), createElement("span", "trip-card-id", `ARANŽMAN #${getField(trip, "id", "Id") ?? "—"}`));

    const title = createElement("h2", "trip-card-title", getField(trip, "naziv", "Naziv") || "Putovanje bez naziva");
    const description = createElement("p", "trip-card-description", getField(trip, "opis", "Opis") || "Opis putovanja nije unet.");
    const routeLabel = createElement("p", "trip-section-label", route.length > 1 ? `RUTA · ${route.length} DESTINACIJA` : "DESTINACIJA");
    const routePreview = createRoutePreview(route, getField(trip, "lokacija", "Lokacija"));

    const meta = createElement("div", "trip-card-meta");
    const nightCount = route.reduce((sum, stop) => sum + Number(getField(stop, "brojNocenja", "BrojNocenja") || 0), 0);
    meta.append(
        createTripMeta("Termin", formatDateRange(trip)),
        createTripMeta("Prevoz", getField(trip, "tipPrevoza", "TipPrevoza") || "Nije naveden"),
        createTripMeta("Noćenja u ruti", route.some((stop) => getField(stop, "brojNocenja", "BrojNocenja") !== undefined) ? String(nightCount) : "—")
    );

    const bottom = createElement("div", "trip-card-bottom");
    const price = createElement("p", "trip-card-price");
    price.append(createElement("span", "trip-price-label", "Cena po osobi"), createElement("strong", "", formatMoney(getField(trip, "cenaPoOsobi", "CenaPoOsobi"))));
    const detailsButton = createElement("button", "trip-details-button", "Prikaži detalje rute");
    detailsButton.type = "button";
    detailsButton.setAttribute("aria-expanded", "false");
    bottom.append(price, detailsButton);

    const details = createElement("section", "trip-card-details");
    details.hidden = true;
    const detailTop = createElement("div", "trip-details-heading");
    detailTop.append(
        createElement("h3", "", "Plan obilaska"),
        createElement("p", "", "Gradovi su poređani prema osobini redosled veze POSECUJE.")
    );
    const itinerary = createElement("ol", "trip-itinerary");
    if (route.length > 0) {
        route.forEach((stop, index) => itinerary.appendChild(createStopDetail(stop, index)));
    } else {
        itinerary.appendChild(createElement("li", "trip-no-route", "Za ovo putovanje još nije evidentirana ruta."));
    }

    const agencies = getField(record, "agencije", "Agencije") || [];
    const agencyLine = createElement("p", "trip-agency-line", Array.isArray(agencies) && agencies.length
        ? `Organizuje: ${agencies.join(", ")}`
        : "Agencija nije povezana sa ovim putovanjem.");
    const graphPath = createElement("p", "trip-details-graph-path", "Putanja u bazi: (Putovanje)-[:POSECUJE]->(Destinacija)-[:SADRZI]->(Turistički sadržaj)");
    details.append(detailTop, itinerary, agencyLine, graphPath);

    detailsButton.addEventListener("click", () => {
        const isOpen = !details.hidden;
        details.hidden = isOpen;
        detailsButton.setAttribute("aria-expanded", String(!isOpen));
        detailsButton.textContent = isOpen ? "Prikaži detalje rute" : "Sakrij detalje rute";
    });

    card.append(top, title, description, routeLabel, routePreview, meta, bottom, details);
    return card;
}

function matchesFilter(record, query) {
    const trip = getTrip(record);
    const route = getRoute(record);
    const agencies = getField(record, "agencije", "Agencije") || [];
    const isMultiCity = route.length > 1;

    if (activeFilter === "multi" && !isMultiCity) return false;
    if (activeFilter === "single" && isMultiCity) return false;
    if (!query) return true;

    const searchable = [
        getField(trip, "naziv", "Naziv"),
        getField(trip, "opis", "Opis"),
        getField(trip, "lokacija", "Lokacija"),
        getField(trip, "status", "Status"),
        getField(trip, "tipPrevoza", "TipPrevoza"),
        ...route.flatMap((stop) => [getField(stop, "naziv", "Naziv"), getField(stop, "drzava", "Drzava")]),
        ...(Array.isArray(agencies) ? agencies : [])
    ].filter(Boolean).join(" ").toLocaleLowerCase("sr");

    return searchable.includes(query);
}

function renderTrips() {
    if (!tripGrid) return;
    tripGrid.replaceChildren();
    const query = (tripSearch?.value || "").trim().toLocaleLowerCase("sr");
    const visibleTrips = allTrips.filter((trip) => matchesFilter(trip, query));

    if (tripCount) {
        const total = allTrips.length;
        const lastTwo = total % 100;
        const noun = total % 10 === 1 && lastTwo !== 11 ? "putovanje" : "putovanja";
        tripCount.textContent = `${visibleTrips.length} od ${total} ${noun}`;
    }

    visibleTrips.forEach((trip) => tripGrid.appendChild(createTripCard(trip)));
    if (tripEmptyState) tripEmptyState.hidden = visibleTrips.length > 0;
}

function configureFilters() {
    tripFilters.forEach((button) => {
        button.addEventListener("click", () => {
            activeFilter = button.dataset.filter || "all";
            tripFilters.forEach((filter) => {
                const isActive = filter === button;
                filter.classList.toggle("is-active", isActive);
                filter.setAttribute("aria-pressed", String(isActive));
            });
            renderTrips();
        });
    });
    tripSearch?.addEventListener("input", renderTrips);
}

async function loadTrips() {
    try {
        const data = await fetchJson(`${TRIPS_API_BASE}/Putovanje/SvaPutovanjaSaRutom`);
        if (!Array.isArray(data)) throw new Error("Spisak putovanja nije u očekivanom formatu.");
        allTrips = data;
        if (allTrips.length === 0) {
            if (tripCount) tripCount.textContent = "Trenutno nema putovanja u bazi";
            tripGrid.replaceChildren(createElement("p", "trip-loading-error", "U bazi trenutno nema evidentiranih putovanja."));
            return;
        }
        renderTrips();
    } catch (error) {
        if (tripCount) tripCount.textContent = "Putovanja nisu dostupna";
        tripGrid.replaceChildren(createElement("p", "trip-loading-error", `Nemoguce učitavanje putovanja. ${error.message}`));
    }
}

configureFilters();
loadTrips();
