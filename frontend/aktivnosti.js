const API_BASE = "http://localhost:5170/api";

const ACTIVITY_CATEGORIES = [
    {
        key: "restorani",
        label: "Restorani",
        singular: "restoran",
        icon: "bi-cup",
        endpoint: `${API_BASE}/Restoran/SviRestorani`,
        heading: "Ukusi koje vredi otkriti",
        description: "Upoznaj lokalnu gastronomiju i pronađi mesto za sledeći obrok.",
        facts: [
            ["tipKuhinje", "Kuhinja"],
            ["ocena", "Ocena"],
            ["cenovniRang", "Cenovni rang"],
            ["radnoVreme", "Radno vreme"]
        ]
    },
    {
        key: "dogadjaji",
        label: "Događaji",
        singular: "događaj",
        icon: "bi-calendar-event",
        endpoint: `${API_BASE}/Dogadjaj/SviDogadjaji`,
        heading: "Događaji i lokalna dešavanja",
        description: "Festivali, manifestacije i događaji koji daju poseban ritam destinaciji.",
        facts: [
            ["ulaznica", "Cena ulaznice"],
            ["datumPocetka", "Početak"],
            ["datumZavrsetka", "Završetak"],
            ["vremePocetka", "Vreme početka"],
            ["vremeZavrsetka", "Vreme završetka"]
        ]
    },
    {
        key: "muzeji",
        label: "Muzeji",
        singular: "muzej",
        icon: "bi-bank",
        endpoint: `${API_BASE}/Muzej/SviMuzeji`,
        heading: "Mesta kulture i znanja",
        description: "Istraži muzejske zbirke, izložbe i kulturnu baštinu.",
        facts: [
            ["tip", "Tip muzeja"],
            ["ulaznica", "Cena ulaznice"],
            ["dodatniTroskovi", "Dodatni troškovi"],
            ["radnoVreme", "Radno vreme"]
        ]
    },
    {
        key: "plaze",
        label: "Plaže",
        singular: "plaža",
        icon: "bi-umbrella",
        endpoint: `${API_BASE}/Plaza/SvePlaze`,
        heading: "Obale za odmor i uživanje",
        description: "Pronađi plažu prema tipu i sadržajima koji su ti važni.",
        facts: [
            ["tip", "Tip plaže"],
            ["javna", "Javna"],
            ["privatna", "Privatna"],
            ["imaUgostiteljskiObjekat", "Ugostiteljski objekat"],
            ["imaLezaljke", "Ležaljke"],
            ["imaTuseve", "Tuševi"],
            ["imaParking", "Parking"],
            ["imaSuncobrane", "Suncobrani"]
        ],
        features: [
            ["imaUgostiteljskiObjekat", "Ugostiteljski objekat"],
            ["imaLezaljke", "Ležaljke"],
            ["imaTuseve", "Tuševi"],
            ["imaParking", "Parking"],
            ["imaSuncobrane", "Suncobrani"]
        ]
    },
    {
        key: "znamenitosti",
        label: "Znamenitosti",
        singular: "znamenitost",
        icon: "bi-geo-alt",
        endpoint: `${API_BASE}/Znamenitost/SveZnamenitosti`,
        heading: "Znatiželjno kroz znamenitosti",
        description: "Otkrij mesta, građevine i lokalne simbole koje vredi posetiti.",
        facts: [["ulaznica", "Cena ulaznice"]]
    }
];

const BEACH_FILTERS = [
    { key: "javna", label: "Javna plaža" },
    { key: "imaSuncobrane", label: "Suncobrani" },
    { key: "imaUgostiteljskiObjekat", label: "Ugostiteljski objekat" },
    { key: "imaLezaljke", label: "Ležaljke" },
    { key: "imaParking", label: "Parking" },
    { key: "imaTuseve", label: "Tuševi" }
];

const sectionsContainer = document.querySelector("#activity-sections");
const searchInput = document.querySelector("#activities-search");
const countLabel = document.querySelector("#activities-count");
const globalEmpty = document.querySelector("#activity-global-empty");
const categoryButtons = [...document.querySelectorAll(".activity-filter")];

let activeCategory = "sve";
let searchTerm = "";
const categoryData = new Map();
const originalCategoryData = new Map();
const categoryErrors = new Map();
const filterMessages = new Map();

function createBootstrapIcon(iconClass) {
    const icon = document.createElement("i");
    icon.className = `bi ${iconClass}`;
    icon.setAttribute("aria-hidden", "true");
    return icon;
}

function createActivityPlaceholder(category) {
    const placeholder = createElement(
        "div",
        "activity-image-placeholder"
    );

    placeholder.appendChild(
        createBootstrapIcon(category.icon)
    );

    return placeholder;
}

function readProperty(object, key) {
    if (!object || typeof object !== "object") return undefined;
    if (Object.prototype.hasOwnProperty.call(object, key)) return object[key];
    const pascalKey = key.charAt(0).toUpperCase() + key.slice(1);
    if (Object.prototype.hasOwnProperty.call(object, pascalKey)) return object[pascalKey];
    return undefined;
}

function unwrapCollection(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.$values)) return data.$values;
    return [];
}

function normalize(value) {
    return String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("sr-Latn")
        .trim();
}

function hasValue(value) {
    return value !== null && value !== undefined && String(value).trim() !== "";
}

function formatBoolean(value) {
    if (value === true || value === "true") return "Da";
    if (value === false || value === "false") return "Ne";
    return value;
}

function formatDate(value) {
    if (!hasValue(value)) return "";
    const raw = String(value);
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[3]}.${match[2]}.${match[1]}.`;
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return raw;
    return new Intl.DateTimeFormat("sr-Latn", {
        day: "2-digit", month: "2-digit", year: "numeric"
    }).format(parsed);
}

function formatTime(value) {
    if (!hasValue(value)) return "";
    return String(value).slice(0, 5);
}

function formatField(key, value) {
    if (typeof value === "boolean") return formatBoolean(value);
    if (key.toLowerCase().includes("datum")) return formatDate(value);
    if (key.toLowerCase().includes("vreme")) return formatTime(value);
    if (typeof value === "number") return new Intl.NumberFormat("sr-Latn").format(value);
    return String(value);
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
}

function createSelectField(labelText, controlName, options, className = "") {
    const wrapper = createElement("label", `activity-filter-field ${className}`.trim());
    const label = createElement("span", "activity-filter-field-label", labelText);
    const select = createElement("select", "activity-filter-select");
    select.dataset.control = controlName;

    for (const option of options) {
        const optionElement = createElement("option", "", option.label);
        optionElement.value = option.value;
        select.appendChild(optionElement);
    }

    wrapper.append(label, select);
    return wrapper;
}

function createResetButton(categoryKey) {
    const button = createElement("button", "activity-reset-filters", "Poništi izbore");
    button.type = "button";
    button.dataset.resetFilters = categoryKey;
    return button;
}

function createFilterPanel(category) {
    const panel = createElement("div", "activity-filter-panel");
    const fields = createElement("div", "activity-filter-fields");

    if (category.key === "restorani") {
        fields.append(
            createSelectField("Sortiraj restorane", "restaurant-sort", [
                { value: "default", label: "Podrazumevani redosled" },
                { value: "rating-desc", label: "Ocena: najviša prva" },
                { value: "rating-asc", label: "Ocena: najniža prva" },
                { value: "price-asc", label: "Cenovni rang: povoljniji prvi" },
                { value: "price-desc", label: "Cenovni rang: skuplji prvi" },
                { value: "cuisine", label: "Tip kuhinje: A–Ž" }
            ]),
            createSelectField("Filtriraj po kuhinji", "restaurant-cuisine", [
                { value: "all", label: "Sve vrste kuhinje" }
            ])
        );
    }

    if (category.key === "muzeji") {
        fields.append(
            createSelectField("Sortiraj muzeje", "museum-sort", [
                { value: "default", label: "Podrazumevani redosled" },
                { value: "price-asc", label: "Cena ulaznice: najniža prva" },
                { value: "price-desc", label: "Cena ulaznice: najviša prva" },
                { value: "type", label: "Tip muzeja: A–Ž" }
            ]),
            createSelectField("Filtriraj po tipu", "museum-type", [
                { value: "all", label: "Svi tipovi muzeja" }
            ])
        );
    }

    if (category.key === "plaze") {
        for (const filter of BEACH_FILTERS) {
            fields.appendChild(createSelectField(filter.label, `beach-${filter.key}`, [
                { value: "all", label: "Sve" },
                { value: "true", label: "Da" },
                { value: "false", label: "Ne" }
            ], "activity-filter-field-small"));
        }
    }

    if (fields.childElementCount === 0) return null;

    const heading = createElement("div", "activity-filter-panel-heading", "Prilagodi prikaz");
    panel.append(heading, fields, createResetButton(category.key));
    return panel;
}

function createFact(label, value) {
    const wrapper = createElement("div", "activity-fact");
    wrapper.append(
        createElement("span", "activity-fact-label", label),
        createElement("span", "activity-fact-value", value)
    );
    return wrapper;
}

function activitySearchText(activity, category) {
    const values = [category.label];
    for (const [key] of category.facts) values.push(readProperty(activity, key));
    values.push(
        readProperty(activity, "naziv"),
        readProperty(activity, "lokacija"),
        readProperty(activity, "opis"),
        readProperty(activity, "tipKuhinje"),
        readProperty(activity, "cenovniRang"),
        readProperty(activity, "tip")
    );
    return normalize(values.filter(hasValue).join(" "));
}

function createActivityCard(activity, category) {
    const card = createElement("article", "activity-card");
    const imageWrap = createElement("div", "activity-card-image-wrap");
    const imageUrl = readProperty(activity, "slikaUrl");

    if (hasValue(imageUrl) && /^https?:\/\//i.test(String(imageUrl).trim())) {
        const image = createElement("img", "activity-card-image");
        image.src = String(imageUrl).trim();
        image.alt = `${readProperty(activity, "naziv") || category.singular} – fotografija`;
        image.loading = "lazy";
        image.onerror = () => {
            image.replaceWith(createActivityPlaceholder(category));
        };
        imageWrap.appendChild(image);
    } else {
        imageWrap.appendChild(createActivityPlaceholder(category));
    }

    imageWrap.appendChild(createElement("span", "activity-type-label", category.label));

    const body = createElement("div", "activity-card-body");
    const location = readProperty(activity, "lokacija");
    if (hasValue(location)) body.appendChild(createElement("p", "activity-location", location));

    body.appendChild(createElement("h3", "", readProperty(activity, "naziv") || `Nepoznat ${category.singular}`));

    const description = readProperty(activity, "opis");
    if (hasValue(description)) body.appendChild(createElement("p", "activity-description", description));

    const facts = createElement("div", "activity-facts");
    for (const [key, label] of category.facts) {
        const value = readProperty(activity, key);
        if (!hasValue(value)) continue;
        facts.appendChild(createFact(label, formatField(key, value)));
    }
    if (facts.childElementCount > 0) body.appendChild(facts);

    if (category.features) {
        const featureList = createElement("div", "activity-feature-list");
        for (const [key, label] of category.features) {
            if (readProperty(activity, key) === true) {
                featureList.appendChild(createElement("span", "activity-feature", label));
            }
        }
        if (featureList.childElementCount > 0) body.appendChild(featureList);
    }

    card.append(imageWrap, body);
    return card;
}

function getSelectedControlValue(categoryKey, controlName, fallback = "all") {
    const control = document.querySelector(`[data-section="${categoryKey}"] [data-control="${controlName}"]`);
    return control?.value ?? fallback;
}

function getFilteredActivities(category) {
    const items = categoryData.get(category.key) || [];
    let filtered = items;

    if (category.key === "restorani") {
        const cuisine = getSelectedControlValue("restorani", "restaurant-cuisine");
        if (cuisine !== "all") {
            filtered = filtered.filter(item => normalize(readProperty(item, "tipKuhinje")) === normalize(cuisine));
        }
    }

    if (category.key === "muzeji") {
        const type = getSelectedControlValue("muzeji", "museum-type");
        if (type !== "all") {
            filtered = filtered.filter(item => normalize(readProperty(item, "tip")) === normalize(type));
        }
    }

    if (searchTerm) {
        filtered = filtered.filter(item => activitySearchText(item, category).includes(searchTerm));
    }

    return filtered;
}

function renderCategory(category) {
    const section = document.querySelector(`[data-section="${category.key}"]`);
    const grid = section.querySelector(".activity-grid");
    const empty = section.querySelector(".activity-empty");
    const count = section.querySelector(".activity-section-count");
    const message = section.querySelector(".activity-filter-message");
    const filtered = getFilteredActivities(category);
    const visible = activeCategory === "sve" || activeCategory === category.key;

    grid.replaceChildren();

    if (categoryErrors.has(category.key)) {
        count.textContent = "Nije učitano";
        empty.textContent = `Nije moguće učitati podatke za kategoriju ${category.label}. Proveri backend i endpoint ${category.endpoint}.`;
        empty.classList.add("activity-load-error");
        empty.hidden = false;
        section.hidden = !visible;
        return;
    }

    count.textContent = `${filtered.length} ${filtered.length === 1 ? category.singular : "stavki"}`;
    empty.textContent = `Trenutno nema sadržaja koji odgovara izabranim kriterijumima u kategoriji ${category.label.toLocaleLowerCase("sr-Latn")}.`;
    empty.classList.remove("activity-load-error");
    empty.hidden = filtered.length !== 0;

    filtered.forEach(activity => grid.appendChild(createActivityCard(activity, category)));
    const filterMessage = filterMessages.get(category.key);
    message.textContent = filterMessage || "";
    message.hidden = !filterMessage;
    section.hidden = !visible || (searchTerm.length > 0 && filtered.length === 0);
}

function renderAll() {
    let totalVisible = 0;
    let totalAvailable = 0;

    ACTIVITY_CATEGORIES.forEach(category => {
        const items = categoryData.get(category.key) || [];
        totalAvailable += items.length;
        const filtered = getFilteredActivities(category);
        if (activeCategory === "sve" || activeCategory === category.key) totalVisible += filtered.length;
        renderCategory(category);
    });

    const categoryLabel = activeCategory === "sve"
        ? "aktivnosti"
        : ACTIVITY_CATEGORIES.find(category => category.key === activeCategory)?.label.toLocaleLowerCase("sr-Latn") || "aktivnosti";
    countLabel.textContent = searchTerm
        ? `${totalVisible} rezultata za pretragu`
        : `${totalVisible} od ${totalAvailable} aktivnosti prikazano`;

    globalEmpty.hidden = !(searchTerm && totalVisible === 0);
    if (totalAvailable === 0) countLabel.textContent = `Nema dostupnih ${categoryLabel}`;
}

function renderSectionShell(category) {
    const section = createElement("section", "activity-section");
    section.dataset.section = category.key;

    const heading = createElement("div", "activity-section-heading");
    const headingCopy = createElement("div", "");
    headingCopy.append(
        createElement("p", "activity-section-kicker", category.label),
        createElement("h2", "", category.heading),
        createElement("p", "activity-section-description", category.description)
    );
    const count = createElement("span", "activity-section-count", "Učitavanje...");
    heading.append(headingCopy, count);

    const filterPanel = createFilterPanel(category);
    const grid = createElement("div", "activity-grid");
    const message = createElement("p", "activity-filter-message", "");
    message.hidden = true;
    const empty = createElement("p", "activity-empty", `Trenutno nema dostupnih sadržaja u kategoriji ${category.label.toLocaleLowerCase("sr-Latn")}.`);
    empty.hidden = true;

    section.append(heading);
    if (filterPanel) section.appendChild(filterPanel);
    section.append(message, grid, empty);
    return section;
}

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        let details = "";
        try { details = await response.text(); } catch { /* odgovor bez tela */ }
        throw new Error(`HTTP ${response.status}${details ? ` – ${details}` : ""}`);
    }
    return response.json();
}

async function fetchCategory(category) {
    try {
        const data = await fetchJson(category.endpoint);
        const items = unwrapCollection(data);
        categoryData.set(category.key, items);
        originalCategoryData.set(category.key, items);
    } catch (error) {
        console.error(`Greška pri učitavanju kategorije ${category.label}:`, error);
        categoryData.set(category.key, []);
        originalCategoryData.set(category.key, []);
        categoryErrors.set(category.key, error);
    }
}

function populateSelectOptions(controlName, values, defaultLabel) {
    const select = document.querySelector(`[data-control="${controlName}"]`);
    if (!select) return;

    const currentValue = select.value;
    select.replaceChildren();
    const defaultOption = createElement("option", "", defaultLabel);
    defaultOption.value = "all";
    select.appendChild(defaultOption);

    [...new Set(values.filter(hasValue).map(value => String(value).trim()))]
        .sort((a, b) => a.localeCompare(b, "sr", { sensitivity: "base" }))
        .forEach(value => {
            const option = createElement("option", "", value);
            option.value = value;
            select.appendChild(option);
        });

    if ([...select.options].some(option => option.value === currentValue)) {
        select.value = currentValue;
    }
}

function populateLocalFilterOptions() {
    const restaurants = originalCategoryData.get("restorani") || [];
    populateSelectOptions(
        "restaurant-cuisine",
        restaurants.map(item => readProperty(item, "tipKuhinje")),
        "Sve vrste kuhinje"
    );

    const museums = originalCategoryData.get("muzeji") || [];
    populateSelectOptions(
        "museum-type",
        museums.map(item => readProperty(item, "tip")),
        "Svi tipovi muzeja"
    );
}

async function applyRestaurantSort(sortValue) {
    const category = ACTIVITY_CATEGORIES.find(item => item.key === "restorani");
    const cuisineSelect = document.querySelector('[data-control="restaurant-cuisine"]');
    const selectedCuisine = cuisineSelect?.value || "all";

    try {
        filterMessages.delete("restorani");
        let items;

        if (sortValue === "default") {
            items = originalCategoryData.get("restorani") || [];
        } else {
            let url;
            switch (sortValue) {
                case "rating-desc":
                    url = `${API_BASE}/Restoran/SortitajRestoranPoOceni?rastuce=false`;
                    break;
                case "rating-asc":
                    url = `${API_BASE}/Restoran/SortitajRestoranPoOceni?rastuce=true`;
                    break;
                case "price-asc":
                    url = `${API_BASE}/Restoran/SortitajRestoranPoCenovniRang?rastuce=true`;
                    break;
                case "price-desc":
                    url = `${API_BASE}/Restoran/SortitajRestoranPoCenovniRang?rastuce=false`;
                    break;
                case "cuisine":
                    url = `${API_BASE}/Restoran/SortitajRestoranPoTipuKuhinje`;
                    break;
                default:
                    items = originalCategoryData.get("restorani") || [];
            }
            if (url) items = unwrapCollection(await fetchJson(url));
        }

        categoryData.set(category.key, items || []);
        if (cuisineSelect) cuisineSelect.value = selectedCuisine;
    } catch (error) {
        console.error("Greška pri sortiranju restorana:", error);
        filterMessages.set("restorani", "Sortiranje nije uspelo. Prikazani su prethodno učitani rezultati.");
    }

    renderAll();
}

async function applyMuseumSort(sortValue) {
    const category = ACTIVITY_CATEGORIES.find(item => item.key === "muzeji");
    const typeSelect = document.querySelector('[data-control="museum-type"]');
    const selectedType = typeSelect?.value || "all";

    try {
        filterMessages.delete("muzeji");
        let items;

        if (sortValue === "default") {
            items = originalCategoryData.get("muzeji") || [];
        } else if (sortValue === "price-asc" || sortValue === "price-desc") {
            items = unwrapCollection(await fetchJson(`${API_BASE}/Muzej/FiltriranjePoCeniUlaznice`));
            if (sortValue === "price-desc") items.reverse();
        } else if (sortValue === "type") {
            items = unwrapCollection(await fetchJson(`${API_BASE}/Muzej/FiltriranjePoTipu`));
        } else {
            items = originalCategoryData.get("muzeji") || [];
        }

        categoryData.set(category.key, items);
        if (typeSelect) typeSelect.value = selectedType;
    } catch (error) {
        console.error("Greška pri sortiranju muzeja:", error);
        filterMessages.set("muzeji", "Sortiranje nije uspelo. Prikazani su prethodno učitani rezultati.");
    }

    renderAll();
}

async function applyBeachFilters() {
    const category = ACTIVITY_CATEGORIES.find(item => item.key === "plaze");
    const params = new URLSearchParams();

    for (const filter of BEACH_FILTERS) {
        const value = getSelectedControlValue("plaze", `beach-${filter.key}`);
        if (value !== "all") params.set(filter.key, value);
    }

    try {
        filterMessages.delete("plaze");
        const query = params.toString();
        const url = query
            ? `${API_BASE}/Plaza/FiltrirajPlaze?${query}`
            : `${API_BASE}/Plaza/SvePlaze`;
        const data = await fetchJson(url);
        categoryData.set(category.key, unwrapCollection(data));
    } catch (error) {
        console.error("Greška pri filtriranju plaža:", error);
        filterMessages.set("plaze", "Filtriranje plaža nije uspelo. Prikazani su prethodno učitani rezultati.");
        categoryData.set(category.key, originalCategoryData.get(category.key) || []);
    }

    renderAll();
}

function resetCategoryFilters(categoryKey) {
    const section = document.querySelector(`[data-section="${categoryKey}"]`);
    if (!section) return;

    section.querySelectorAll("[data-control]").forEach(select => {
        select.value = select.querySelector('option[value="all"]') ? "all" : "default";
    });

    filterMessages.delete(categoryKey);

    if (categoryKey === "restorani") {
        categoryData.set(categoryKey, originalCategoryData.get(categoryKey) || []);
        renderAll();
    } else if (categoryKey === "muzeji") {
        categoryData.set(categoryKey, originalCategoryData.get(categoryKey) || []);
        renderAll();
    } else if (categoryKey === "plaze") {
        applyBeachFilters();
    }
}

async function loadActivities() {
    sectionsContainer.replaceChildren(...ACTIVITY_CATEGORIES.map(renderSectionShell));
    await Promise.all(ACTIVITY_CATEGORIES.map(fetchCategory));
    populateLocalFilterOptions();
    renderAll();
}

searchInput?.addEventListener("input", () => {
    searchTerm = normalize(searchInput.value);
    renderAll();
});

categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        activeCategory = button.dataset.category || "sve";
        categoryButtons.forEach(item => {
            const selected = item === button;
            item.classList.toggle("is-active", selected);
            item.setAttribute("aria-pressed", String(selected));
        });
        renderAll();
    });
});

sectionsContainer.addEventListener("change", event => {
    const control = event.target.closest("[data-control]");
    if (!control) return;

    switch (control.dataset.control) {
        case "restaurant-sort":
            applyRestaurantSort(control.value);
            break;
        case "restaurant-cuisine":
            renderAll();
            break;
        case "museum-sort":
            applyMuseumSort(control.value);
            break;
        case "museum-type":
            renderAll();
            break;
        default:
            if (control.dataset.control.startsWith("beach-")) applyBeachFilters();
            break;
    }
});

sectionsContainer.addEventListener("click", event => {
    const resetButton = event.target.closest("[data-reset-filters]");
    if (resetButton) resetCategoryFilters(resetButton.dataset.resetFilters);
});

loadActivities();
