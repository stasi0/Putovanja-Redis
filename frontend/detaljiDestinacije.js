const DESTINATION_API = "http://localhost:5170/api/Destinacija";

const params = new URLSearchParams(window.location.search);
const destinationId = params.get("id");

const loadingElement = document.querySelector("#detail-loading");
const errorElement = document.querySelector("#detail-error");
const contentElement = document.querySelector("#detail-content");
const overviewElement = document.querySelector("#destination-overview");

const sectionDefinitions = [
    {
        key: "znamenitosti",
        title: "Znamenitost",
        plural: "Znamenitosti",
        listId: "znamenitosti-list",
        sectionId: "znamenitosti-section",
        category: "znamenitosti",
        fields: [
            ["Lokacija", "lokacija"],
            ["Cena ulaznice", "ulaznica"]
        ],
        descriptionField: "opis"
    },
    {
        key: "restorani",
        title: "Restoran",
        plural: "Restorani",
        listId: "restorani-list",
        sectionId: "restorani-section",
        category: "restoran",
        fields: [
            ["Lokacija", "lokacija"],
            ["Radno vreme", "radnoVreme"],
            ["Ocena", "ocena"],
            ["Tip kuhinje", "tipKuhinje"],
            ["Cenovni rang", "cenovniRang"]
        ]
    },
    {
        key: "muzeji",
        title: "Muzej",
        plural: "Muzeji",
        listId: "muzeji-list",
        sectionId: "muzeji-section",
        category: "muzeji",
        fields: [
            ["Lokacija", "lokacija"],
            ["Cena ulaznice", "ulaznica"],
            ["Radno vreme", "radnoVreme"],
            ["Dodatni troškovi", "dodatniTroskovi"],
            ["Tip muzeja", "tip"]
        ],
        descriptionField: "opis"
    },
    {
        key: "plaze",
        title: "Plaža",
        plural: "Plaže",
        listId: "plaze-list",
        sectionId: "plaze-section",
        category: "plaza",
        fields: [
            ["Lokacija", "lokacija"],
            ["Tip plaže", "tip"],
            ["Javna", "javna", "boolean"],
            ["Privatna", "privatna", "boolean"],
            ["Ugostiteljski objekat", "imaUgostiteljskiObjekat", "boolean"],
            ["Ležaljke", "imaLezaljke", "boolean"],
            ["Tuševi", "imaTuseve", "boolean"],
            ["Parking", "imaParking", "boolean"],
            ["Suncobrani", "imaSuncobrane", "boolean"]
        ],
        descriptionField: "opis"
    },
    {
        key: "dogadjaji",
        title: "Događaj",
        plural: "Događaji",
        listId: "dogadjaji-list",
        sectionId: "dogadjaji-section",
        category: "dogadjaj",
        fields: [
            ["Lokacija", "lokacija"],
            ["Ulaznica", "ulaznica"],
            ["Početak", "datumPocetka", "date"],
            ["Završetak", "datumZavrsetka", "date"],
            ["Vreme početka", "vremePocetka", "time"],
            ["Vreme završetka", "vremeZavrsetka", "time"]
        ],
        descriptionField: "opis",
        isEvent: true
    }
];

function unwrapList(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.$values)) return data.$values;
    return data ? [data] : [];
}

async function getJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        const message = await response.text().catch(() => "");
        throw new Error(`HTTP ${response.status}${message ? ` – ${message}` : ""}`);
    }
    return response.json();
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = text;
    return element;
}

function formatBoolean(value) {
    return value ? "Da" : "Ne";
}

function formatDate(value) {
    if (!value) return "";
    const parts = String(value).split("-");
    if (parts.length !== 3) return String(value);
    return `${parts[2]}.${parts[1]}.${parts[0]}.`;
}

function formatTime(value) {
    if (!value) return "";
    return String(value).slice(0, 5);
}

function getDisplayValue(item, field, type) {
    const value = item[field];
    if (value === null || value === undefined || value === "") return "";
    if (type === "boolean") return formatBoolean(Boolean(value));
    if (type === "date") return formatDate(value);
    if (type === "time") return formatTime(value);
    return String(value);
}

function addFact(container, label, value) {
    if (value === "" || value === null || value === undefined) return;
    const fact = createElement("div", "content-fact");
    const strong = createElement("strong", "", `${label}: `);
    fact.append(strong, document.createTextNode(value));
    container.appendChild(fact);
}

function createImage(url, alt, isMain = false) {
    const wrapper = createElement("div", isMain ? "destination-main-image-wrap" : "content-image-wrap");
    const placeholder = createElement("div", isMain ? "destination-image-placeholder" : "content-image-placeholder");
    placeholder.append(
        createElement("span", "", "⌖"),
        createElement("span", "", "Fotografija nije dodata")
    );

    if (typeof url !== "string" || !/^https?:\/\//i.test(url.trim())) {
        wrapper.appendChild(placeholder);
        return wrapper;
    }

    const image = createElement("img", isMain ? "destination-main-image" : "content-image");
    image.src = url.trim();
    image.alt = alt || "Fotografija turističke destinacije";
    image.loading = isMain ? "eager" : "lazy";
    //image.referrerPolicy = "no-referrer";
   /* image.addEventListener("error", () => {
        wrapper.replaceChildren(placeholder);
    }, { once: true });*/
    image.addEventListener("error", () => {
    console.warn("Fotografija nije učitana:", {
        naziv: alt,
        url: image.currentSrc || image.src
    });

        wrapper.replaceChildren(placeholder);
    }, { once: true });

    wrapper.appendChild(image);
    return wrapper;
}

function renderDestination(destination) {
    document.title = `${destination.naziv || "Destinacija"} | Grupna putovanja`;

    const copy = createElement("div", "destination-overview-copy");
    copy.appendChild(createElement("p", "detail-eyebrow", "UPOZNAJ DESTINACIJU"));
    copy.appendChild(createElement("h1", "", destination.naziv || "Nepoznata destinacija"));
    copy.appendChild(createElement("p", "destination-country", destination.drzava || ""));

    if (destination.opis) {
        copy.appendChild(createElement("p", "destination-description", destination.opis));
    }

    const facts = createElement("div", "destination-facts");
    const popularity = createElement("div", "destination-fact");
    popularity.append(
        createElement("span", "destination-fact-label", "Posećenost"),
        createElement("span", "destination-fact-value", destination.posecenost || "Nije navedeno")
    );
    facts.appendChild(popularity);

    const averagePrice = createElement("div", "destination-fact");
    averagePrice.append(
        createElement("span", "destination-fact-label", "Prosečna cena boravka"),
        createElement("span", "destination-fact-value", destination.prosecnaCenaBoravka ?? "Nije navedeno")
    );
    facts.appendChild(averagePrice);
    copy.appendChild(facts);

    overviewElement.replaceChildren(
        createImage(destination.slikaUrl, destination.naziv, true),
        copy
    );
}

function createContentRow(item, definition) {
    const article = createElement("article", "content-row");
    const title = item.naziv || `${definition.title} bez naziva`;
    article.appendChild(createImage(item.slikaUrl, title));

    const copy = createElement("div", "content-copy");
    copy.appendChild(createElement("p", "content-category", definition.title.toUpperCase()));
    copy.appendChild(createElement("h3", "", title));

    if (definition.descriptionField && item[definition.descriptionField]) {
        copy.appendChild(createElement("p", "content-description", item[definition.descriptionField]));
    }

    const facts = createElement("div", "content-facts");
    for (const [label, field, type] of definition.fields) {
        const value = getDisplayValue(item, field, type);
        addFact(facts, label, value);
    }
    if (facts.childElementCount > 0) copy.appendChild(facts);

    if (definition.isEvent) {
        const action = createElement("a", "event-action", "Prijavi se na događaj →");
        action.href = `rezervacije.html?tip=aktivnost&id=${encodeURIComponent(item.id)}&kategorija=dogadjaj`;
        copy.appendChild(action);
    }

    article.appendChild(copy);
    return article;
}

function showSectionMessage(container, message) {
    container.replaceChildren(createElement("p", "section-empty", message));
}

async function loadCategory(destinationName, definition) {
    const container = document.getElementById(definition.listId);
    const section = document.getElementById(definition.sectionId);
    let url;

    if (definition.isEvent) {
        url = `${DESTINATION_API}/DogadjajiNaDestinaciji?nazivDestinacije=${encodeURIComponent(destinationName)}`;
    } else {
        url = `${DESTINATION_API}/SadrzajKategorije?nazivDestinacije=${encodeURIComponent(destinationName)}&kategorija=${encodeURIComponent(definition.category)}`;
    }

    try {
        const data = await getJson(url);
        const items = unwrapList(data);

        if (items.length === 0) {
            showSectionMessage(container, `Za ovu destinaciju trenutno nema evidentiranih ${definition.plural.toLocaleLowerCase("sr-Latn").replace("đ", "dj")}.`);
            return;
        }

        container.replaceChildren(...items.map(item => createContentRow(item, definition)));
    } catch (error) {
        console.error(`Greška pri učitavanju kategorije ${definition.plural}:`, error);
        showSectionMessage(container, `Podaci za kategoriju „${definition.plural}“ trenutno nisu dostupni.`);
    }
}

async function loadDestinationDetails() {
    if (!destinationId || !/^\d+$/.test(destinationId)) {
        throw new Error("ID destinacije nedostaje ili nije ispravan. Vrati se na stranicu Destinacije i izaberi grad.");
    }

    const destinationData = await getJson(`${DESTINATION_API}/PronadjiDestinaciju/${encodeURIComponent(destinationId)}`);
    const destination = Array.isArray(destinationData) ? destinationData[0] : destinationData;

    if (!destination || !destination.id) {
        throw new Error("Tražena destinacija nije pronađena.");
    }

    renderDestination(destination);
    loadingElement.hidden = true;
    contentElement.hidden = false;

    await Promise.allSettled(
        sectionDefinitions.map(definition => loadCategory(destination.naziv, definition))
    );
}

loadDestinationDetails().catch(error => {
    console.error("Greška pri učitavanju detalja destinacije:", error);
    loadingElement.hidden = true;
    errorElement.textContent = error.message || "Došlo je do greške pri učitavanju destinacije.";
    errorElement.hidden = false;
});
