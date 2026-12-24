const AGENCIES_API_URL = "http://localhost:5170/api/TuristickaAgencija/SveTuristickeAgencije";

const agencyLogos = {
    1: "slike/logoagencija1.png", // Oktopus
    2: "slike/logoagencija2.png", // Travell with us
    3: "slike/logoagencija3.png"  // Izvan mape
};

const agencyList = document.querySelector("#agency-list");
const agencyLoading = document.querySelector("#agency-loading");
const agencyError = document.querySelector("#agency-error");
const agencyEmpty = document.querySelector("#agency-empty");
const agencyCount = document.querySelector("#agency-count");

function addProperty(container, label, value, linkType = null, extraClass = "") {
    const property = document.createElement("div");
    property.className = `agency-property ${extraClass}`.trim();

    const title = document.createElement("span");
    title.className = "agency-property-label";
    title.textContent = label;
    property.appendChild(title);

    const normalizedValue = value === null || value === undefined || String(value).trim() === ""
        ? "Nije navedeno"
        : String(value);

    if (linkType && normalizedValue !== "Nije navedeno") {
        const link = document.createElement("a");
        link.href = `${linkType}:${normalizedValue}`;
        link.textContent = normalizedValue;
        property.appendChild(link);
    } else {
        const text = document.createElement("span");
        text.textContent = normalizedValue;
        property.appendChild(text);
    }

    container.appendChild(property);
}

function createAgencyCard(agency, index) {
    const card = document.createElement("article");
    card.className = "agency-card";

    //levo: logo agencije
    const logoPanel = document.createElement("div");
    logoPanel.className = "agency-logo-panel";

    const logo = document.createElement("img");
    logo.className = "agency-logo";
    const logoPath = agencyLogos[agency.id];
    logo.alt = `Logo turističke agencije ${agency.naziv || ""}`;
    logo.loading = "lazy";

    const fallback = document.createElement("div");
    fallback.className = "agency-logo-fallback";
    fallback.textContent = (agency.naziv || "?").trim().charAt(0).toUpperCase();

    if (logoPath) {
        logo.src = logoPath;
    } else {
        logo.hidden = true;
        fallback.style.display = "flex";
    }

    logo.addEventListener("error", () => {
        logo.hidden = true;
        fallback.style.display = "flex";
    }, { once: true });

    logoPanel.append(logo, fallback);

    //desno: svojstva iz baze
    const info = document.createElement("div");
    info.className = "agency-info";

    const topline = document.createElement("div");
    topline.className = "agency-card-topline";

    const number = document.createElement("span");
    number.className = "agency-number";
    number.textContent = `AGENCIJA #${agency.id}`;

    const rating = document.createElement("span");
    rating.className = "agency-rating";
    const numericRating = Number(agency.ocena);
    const validRating = Number.isFinite(numericRating) ? Math.min(5, Math.max(0, numericRating)) : 0;
    rating.setAttribute("aria-label", `Ocena ${validRating} od 5`);
    rating.textContent = `${"★".repeat(validRating)}${"☆".repeat(5 - validRating)}`;
    const ratingValue = document.createElement("strong");
    ratingValue.textContent = `${agency.ocena ?? "Nije navedeno"}/5`;
    rating.appendChild(ratingValue);
    topline.append(number, rating);

    const name = document.createElement("h2");
    name.className = "agency-name";
    name.textContent = agency.naziv || "Agencija bez naziva";

    const properties = document.createElement("div");
    properties.className = "agency-properties";
    addProperty(properties, "Adresa", agency.adresa);
    addProperty(properties, "E-mail", agency.email, "mailto");
    addProperty(properties, "Telefon", agency.telefon, "tel");

    const description = document.createElement("p");
    

    description.className = "agency-property agency-description";
    const descriptionLabel = document.createElement("span");
    descriptionLabel.className = "agency-property-label";
    descriptionLabel.textContent = "O AGENCIJI";
    const descriptionText = document.createElement("span");
    descriptionText.textContent = agency.opis && agency.opis.trim() ? agency.opis : "Opis nije unet.";
    description.append(descriptionLabel, descriptionText);
    properties.appendChild(description);

    info.append(topline, name, properties);
    card.append(logoPanel, info);
    return card;
}

async function loadAgencies() {
    if (!agencyList) return;

    try {
        const response = await fetch(AGENCIES_API_URL);
        if (!response.ok) {
            throw new Error(`Server je vratio HTTP ${response.status}. Proveri API rutu i da li backend radi.`);
        }

        const agencies = await response.json();
        if (!Array.isArray(agencies)) {
            throw new Error("API odgovor nije u očekivanom formatu liste turističkih agencija.");
        }

        agencies.sort((a, b) => Number(a.id) - Number(b.id));
        agencyLoading.hidden = true;
        agencyCount.textContent = `${agencies.length.toString().padStart(2, "0")} AGENCIJE`;

        if (agencies.length === 0) {
            agencyEmpty.hidden = false;
            return;
        }

        const cards = document.createDocumentFragment();
        agencies.forEach((agency, index) => {
            cards.appendChild(createAgencyCard(agency, index));
        });
        agencyList.replaceChildren(cards);
    } catch (error) {
        console.error("Greška pri učitavanju turističkih agencija:", error);
        agencyLoading.hidden = true;
        agencyError.hidden = false;
        agencyError.textContent =
            `Turističke agencije trenutno nisu učitane. ${error.message}`;
        agencyCount.textContent = "GREŠKA PRI UČITAVANJU";
    }
}

loadAgencies();
