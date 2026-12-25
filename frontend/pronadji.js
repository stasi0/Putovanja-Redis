const API_BASE = "http://localhost:5170/api";

let isReplayingSearchHistory = false;
let searchUserId = localStorage.getItem("travelSearchUserId");

if (!searchUserId) {
    searchUserId = crypto.randomUUID();
    localStorage.setItem("travelSearchUserId", searchUserId);
}

const travellerSelects = [
    document.querySelector("#companions-traveller"),
    document.querySelector("#hidden-gems-traveller")
].filter(Boolean);
const similarDestinationSelect = document.querySelector("#similar-destination");
const preferenceCategorySelect = document.querySelector("#preference-category");
const groupTravellerList = document.querySelector("#group-travellers-list");
const pathOriginSelect = document.querySelector("#path-origin");
const pathDestinationSelect = document.querySelector("#path-destination");

let travellers = [];
let destinations = [];
let preferenceCategories = [];
let recommendationGraphCounter = 0;

async function fetchJson(url, options = {}) {
    const response = await fetch(url, options);
    const responseText = await response.text();

    if (!response.ok) {
        throw new Error(responseText || `Zahtev nije uspeo (${response.status}).`);
    }

    if (!responseText) return [];

    try {
        return JSON.parse(responseText);
    } catch {
        throw new Error("Server nije vratio ispravan JSON odgovor.");
    }
}

async function fetchCachedSearch(searchTerm, url, options = {}) {
    const cacheUrl = `http://localhost:5254/api/Search/cache?searchTerm=${encodeURIComponent(searchTerm)}`;

    // 1. Provera da li rezultat postoji u Redis-u
    const cacheResponse = await fetch(cacheUrl);

    if (cacheResponse.ok) {
        console.log("Rezultat preuzet iz Redis keša:", searchTerm);
        return await cacheResponse.json();
    }

    if (cacheResponse.status !== 404) {
        throw new Error("Greška prilikom provere Redis keša.");
    }

    // 2. Ako nema rezultata u Redis-u, preuzimamo ih iz Neo4j-a
    const data = await fetchJson(url, options);

    // 3. Čuvamo rezultat u Redis-u
    await fetch("http://localhost:5254/api/Search/cache", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            searchTerm: searchTerm,
            results: JSON.stringify(data)
        })
    });

    console.log("Rezultat preuzet iz Neo4j-a i sačuvan u Redis:", searchTerm);

    return data;
}


async function saveSearchHistory(searchTerm) {
    if (isReplayingSearchHistory) return;

    try {
        const params = new URLSearchParams({
            userId: searchUserId,
            searchTerm: searchTerm
        });

        await fetchJson(
            `http://localhost:5254/api/Search/history?${params}`,
            { method: "POST" }
        );

        await loadSearchHistory();
    } catch (error) {
        console.error("Čuvanje istorije pretrage nije uspelo:", error);
    }
}


async function loadSearchHistory() {
    const container = document.querySelector("#search-history-list");
    if (!container) return;

    try {
        const params = new URLSearchParams({ userId: searchUserId });

        const history = await fetchJson(
            `http://localhost:5254/api/Search/history?${params}`
        );

        container.replaceChildren();

        if (!Array.isArray(history) || history.length === 0) {
            setMessage(container, "Još uvek nema prethodnih pretraga.");
            return;
        }

        const list = document.createElement("div");
        list.className = "search-history-list";

        [... new Set(history)].forEach((search, index) => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = "search-history-item";
            item.style.cursor = "pointer";

            const number = document.createElement("span");
            number.className = "search-history-number";
            number.textContent = String(index + 1).padStart(2, "0");

            const text = document.createElement("span");
            text.className = "search-history-text";
            text.textContent = search;

            item.append(number, text);

            item.addEventListener("click", () => {
                console.log("Kliknuta istorija:", search);
                repeatSearchFromHistory(search);
            });

            list.appendChild(item);
        });

        container.appendChild(list);
    } catch (error) {
        setMessage(
            container,
            `Istorija pretrage trenutno nije dostupna. ${error.message}`,
            true
        );
    }
}


async function repeatSearchFromHistory(search) {
    const findDestinationId = (name) => {
        const destination = destinations.find((item) =>
            getField(item, "naziv", "Naziv")?.trim().toLocaleLowerCase("sr") ===
            name.trim().toLocaleLowerCase("sr")
        );

        return destination ? normalizeId(getField(destination, "id", "Id")) : null;
    };

    let form = null;

    isReplayingSearchHistory = true;

    try {
        // 1. Saputnici
        let match = search.match(/^Saputnici – putnik ID: (.+)$/);

        if (match) {
            document.querySelector("#companions-traveller").value = match[1];
            form = document.querySelector("#companions-form");
        }

        // 2. Slične destinacije
        else if (search.startsWith("Slične destinacije – ")) {
            const name = search.replace("Slične destinacije – ", "");
            const id = findDestinationId(name);

            if (id) {
                similarDestinationSelect.value = id;
                form = document.querySelector("#similar-form");
            }
        }

        // 3. Manje poznate destinacije
        else if (match = search.match(/^Manje poznate destinacije – putnik ID: (.+)$/)) {
            document.querySelector("#hidden-gems-traveller").value = match[1];
            form = document.querySelector("#hidden-gems-form");
        }

        // 4. Kategorija interesovanja
        else if (search.startsWith("Kategorija interesovanja – ")) {
            const category = search.replace("Kategorija interesovanja – ", "");
            preferenceCategorySelect.value = category;
            form = document.querySelector("#preference-search-form");
        }

        // 5. Grupno putovanje
        else if (match = search.match(/^Grupno putovanje – putnici: (.+)$/)) {
            const selectedIds = match[1].split(",").map(id => id.trim());

            document.querySelectorAll("input[name='groupTravellerIds']").forEach(checkbox => {
                checkbox.checked = selectedIds.includes(checkbox.value);
            });

            form = document.querySelector("#group-trips-form");
        }

        // 6. Putanja između destinacija
        else if (search.startsWith("Putanja – ")) {
            const names = search.replace("Putanja – ", "").split(" → ");

            if (names.length === 2) {
                const originId = findDestinationId(names[0]);
                const destinationId = findDestinationId(names[1]);

                if (originId && destinationId) {
                    pathOriginSelect.value = originId;
                    pathDestinationSelect.value = destinationId;
                    form = document.querySelector("#destination-path-form");
                }
            }
        }

        if (!form) {
            alert("Nije moguće ponoviti ovu pretragu. Proveri da li su podaci još dostupni.");
            return;
        }

        const panel = form.closest(".find-panel");
        const card = form.closest(".find-option");

        if (panel.hidden) {
            card.querySelector(".find-option-trigger").click();
        }

        // pokreni pretragu
        form.requestSubmit();

        // skroluj do otvorene kartice
        panel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        setTimeout(() => {
            const results = form.nextElementSibling;

            console.log("Forma:", form);
            console.log("Kontejner rezultata:", results);
            console.log("Pozicija rezultata:", results?.getBoundingClientRect().top);

            results?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }, 500);


    } finally {
        isReplayingSearchHistory = false;
    }
}


function addSelectOptions(select, items, placeholder, getValue, getLabel) {
    if (!select) return;

    select.replaceChildren();
    const firstOption = document.createElement("option");
    firstOption.value = "";
    firstOption.textContent = placeholder;
    select.appendChild(firstOption);

    items.forEach((item) => {
        const option = document.createElement("option");
        option.value = String(getValue(item));
        option.textContent = getLabel(item);
        select.appendChild(option);
    });
}

function setMessage(container, message, isError = false) {
    if (!container) return;
    container.replaceChildren();
    const box = document.createElement("p");
    box.className = `find-message${isError ? " is-error" : ""}`;
    box.textContent = message;
    container.appendChild(box);
}

function clearResults(container) {
    if (container) container.replaceChildren();
}

function getField(object, ...names) {
    for (const name of names) {
        if (object && object[name] !== undefined && object[name] !== null) {
            return object[name];
        }
    }
    return undefined;
}

function normalizeId(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

async function loadTravellers() {
    try {
        travellers = await fetchJson(`${API_BASE}/Putnik/PutniciZaRezervaciju`);
        if (!Array.isArray(travellers)) throw new Error("Spisak putnika nije u očekivanom formatu.");

        travellerSelects.forEach((select) => {
            addSelectOptions(
                select,
                travellers,
                "Izaberi putnika",
                (traveller) => getField(traveller, "id", "Id"),
                (traveller) => {
                    const first = getField(traveller, "ime", "Ime") || "Putnik";
                    const last = getField(traveller, "prezime", "Prezime") || "";
                    const id = getField(traveller, "id", "Id");
                    return `${first} ${last} (ID: ${id})`;
                }
            );
        });
        renderGroupTravellerChoices();
    } catch (error) {
        travellerSelects.forEach((select) => {
            addSelectOptions(select, [], "Putnici trenutno nisu dostupni", () => "", () => "");
            select.disabled = true;
        });
        const companionsResults = document.querySelector("#companions-results");
        const hiddenResults = document.querySelector("#hidden-gems-results");
        const groupResults = document.querySelector("#group-trips-results");
        const message = `Ne mogu da učitam putnike. ${error.message}`;
        setMessage(companionsResults, message, true);
        setMessage(hiddenResults, message, true);
        setMessage(groupTravellerList, message, true);
        setMessage(groupResults, message, true);
    }
}

function renderGroupTravellerChoices() {
    if (!groupTravellerList) return;
    groupTravellerList.replaceChildren();

    if (!Array.isArray(travellers) || travellers.length === 0) {
        setMessage(groupTravellerList, "Nema dostupnih putnika za izbor.");
        return;
    }

    travellers.forEach((traveller) => {
        const id = normalizeId(getField(traveller, "id", "Id"));
        if (!id) return;

        const label = document.createElement("label");
        label.className = "group-traveller-choice";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.name = "groupTravellerIds";
        checkbox.value = String(id);
        checkbox.addEventListener("change", () => updateGroupSelectionCount(checkbox));

        const details = document.createElement("span");
        details.className = "group-traveller-choice-copy";
        const name = document.createElement("strong");
        name.textContent = `${getField(traveller, "ime", "Ime") || "Putnik"} ${getField(traveller, "prezime", "Prezime") || ""}`.trim();
        const idText = document.createElement("small");
        idText.textContent = `ID: ${id}`;
        details.append(name, idText);
        label.append(checkbox, details);
        groupTravellerList.appendChild(label);
    });
    updateGroupSelectionCount();
}

function updateGroupSelectionCount(changedCheckbox) {
    if (!groupTravellerList) return;
    const checkboxes = [...groupTravellerList.querySelectorAll("input[name='groupTravellerIds']")];
    const selected = checkboxes.filter((checkbox) => checkbox.checked);

    if (selected.length > 5 && changedCheckbox) {
        changedCheckbox.checked = false;
        setMessage(document.querySelector("#group-trips-results"), "Možeš izabrati najviše pet putnika.");
    }

    const selectedCount = checkboxes.filter((checkbox) => checkbox.checked).length;
    const countLabel = document.querySelector("#group-selected-count");
    if (countLabel) {
        countLabel.textContent = `Izabrano: ${selectedCount} od 5 ${selectedCount < 2 ? "(izaberi najmanje 2 putnika)" : "(spremno za pretragu)"}`;
    }
}

async function loadDestinations() {
    try {
        destinations = await fetchJson(`${API_BASE}/Destinacija/SveDestinacije`);
        if (!Array.isArray(destinations)) throw new Error("Spisak destinacija nije u očekivanom formatu.");

        const destinationId = (destination) => getField(destination, "id", "Id");
        const destinationLabel = (destination) => {
            const name = getField(destination, "naziv", "Naziv") || "Nepoznata destinacija";
            const country = getField(destination, "drzava", "Drzava");
            return country ? `${name} — ${country}` : name;
        };

        addSelectOptions(
            similarDestinationSelect,
            destinations,
            "Izaberi destinaciju",
            destinationId,
            destinationLabel
        );
        addSelectOptions(
            pathOriginSelect,
            destinations,
            "Izaberi polaznu destinaciju",
            destinationId,
            destinationLabel
        );
        addSelectOptions(
            pathDestinationSelect,
            destinations,
            "Izaberi odredišnu destinaciju",
            destinationId,
            destinationLabel
        );
    } catch (error) {
        addSelectOptions(similarDestinationSelect, [], "Destinacije trenutno nisu dostupne", () => "", () => "");
        if (similarDestinationSelect) similarDestinationSelect.disabled = true;
        if (pathOriginSelect) pathOriginSelect.disabled = true;
        if (pathDestinationSelect) pathDestinationSelect.disabled = true;
        setMessage(document.querySelector("#similar-results"), `Nemoguce ucitavanje destinacije. ${error.message}`, true);
        setMessage(document.querySelector("#destination-path-results"), `Nemoguce ucitavanje destinacije. ${error.message}`, true);
    }
}

async function loadPreferenceCategories() {
    if (!preferenceCategorySelect) return;

    preferenceCategorySelect.disabled = true;
    try {
        const preferences = await fetchJson(`${API_BASE}/PreferencijePutnika/SvePreferencije`);
        if (!Array.isArray(preferences)) {
            throw new Error("Spisak preferencija nije u očekivanom formatu.");
        }

        const uniqueCategories = new Map();
        preferences.forEach((preference) => {
            const category = getField(preference, "kategorija", "Kategorija");
            if (typeof category !== "string" || !category.trim()) return;
            const normalized = category.trim();
            const key = normalized.toLocaleLowerCase("sr");
            if (!uniqueCategories.has(key)) uniqueCategories.set(key, normalized);
        });

        preferenceCategories = [...uniqueCategories.values()]
            .sort((a, b) => a.localeCompare(b, "sr", { sensitivity: "base" }));

        addSelectOptions(
            preferenceCategorySelect,
            preferenceCategories,
            preferenceCategories.length ? "Izaberi kategoriju interesovanja" : "Nema dostupnih kategorija",
            (category) => category,
            (category) => category
        );

        preferenceCategorySelect.disabled = preferenceCategories.length === 0;
        const submitButton = document.querySelector("#preference-search-form button[type='submit']");
        if (submitButton) submitButton.disabled = preferenceCategories.length === 0;

        if (preferenceCategories.length === 0) {
            setMessage(
                document.querySelector("#preferences-results"),
                "U bazi trenutno nema preferencija sa popunjenom kategorijom."
            );
        }
    } catch (error) {
        addSelectOptions(
            preferenceCategorySelect,
            [],
            "Kategorije trenutno nisu dostupne",
            () => "",
            () => ""
        );
        preferenceCategorySelect.disabled = true;
        const submitButton = document.querySelector("#preference-search-form button[type='submit']");
        if (submitButton) submitButton.disabled = true;
        setMessage(
            document.querySelector("#preferences-results"),
            `Ne mogu da učitam kategorije interesovanja. ${error.message}`,
            true
        );
    }
}

function createCompanionCard(match) {
    const card = document.createElement("article");
    card.className = "companion-result";

    const name = document.createElement("h3");
    const first = getField(match, "ime", "Ime") || "Putnik";
    const last = getField(match, "prezime", "Prezime") || "";
    name.textContent = `${first} ${last}`.trim();

    const id = document.createElement("p");
    id.className = "companion-id";
    id.textContent = `Putnik ID: ${getField(match, "putnikId", "PutnikId")}`;

    const similarity = Number(getField(match, "procenatSlicnosti", "ProcenatSlicnosti"));
    const similarityLabel = document.createElement("p");
    similarityLabel.className = "companion-similarity";
    similarityLabel.textContent = Number.isFinite(similarity)
        ? `${similarity.toLocaleString("sr-RS", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}% sličnosti`
        : "Sličnost nije dostupna";

    const sharedPreferences = getField(match, "zajednickePreferencije", "ZajednickePreferencije") || [];
    const sharedCount = getField(match, "brojZajednickih", "BrojZajednickih");
    const label = document.createElement("p");
    label.className = "companion-label";
    label.textContent = `Zajednička interesovanja (${sharedCount ?? sharedPreferences.length})`;

    const tags = document.createElement("div");
    tags.className = "preference-tags";
    sharedPreferences.forEach((preference) => {
        const tag = document.createElement("span");
        tag.textContent = preference;
        tags.appendChild(tag);
    });

    card.append(name, id, similarityLabel, label, tags);
    return card;
}

function renderCompanionMatches(matches) {
    const results = document.querySelector("#companions-results");
    clearResults(results);

    if (!Array.isArray(matches) || matches.length === 0) {
        setMessage(
            results,
            "Trenutno nema drugih putnika sa zajedničkim sačuvanim preferencijama."
        );
        return;
    }

    //rezultati sortirani prema proceni slicnosti
    matches.forEach((match) => {
        results.appendChild(createCompanionCard(match));
    });
}

function createDestinationCard(destination, emptyDescription) {
    const card = document.createElement("article");
    card.className = "find-destination-card";

    const imageUrl = getField(destination, "slikaUrl", "SlikaUrl");
    const image = document.createElement("img");
    image.className = "find-destination-image";
    image.alt = `Fotografija destinacije ${getField(destination, "naziv", "Naziv") || ""}`;
    image.loading = "lazy";
    if (typeof imageUrl === "string" && /^https?:\/\//i.test(imageUrl.trim())) {
        image.src = imageUrl.trim();
        image.addEventListener("error", () => image.remove(), { once: true });
    } else {
        image.remove();
    }

    const copy = document.createElement("div");
    copy.className = "find-destination-copy";

    const country = document.createElement("p");
    country.className = "find-destination-country";
    country.textContent = getField(destination, "drzava", "Drzava") || "Predlog za putovanje";

    const title = document.createElement("h3");
    title.textContent = getField(destination, "naziv", "Naziv") || "Nepoznata destinacija";

    const description = document.createElement("p");
    description.textContent = getField(destination, "opis", "Opis") || emptyDescription;

    const similarity = getField(destination, "procenatSlicnosti", "ProcenatSlicnosti");
    let similarityElements = [];
    if (similarity !== undefined) {
        const similarityBadge = document.createElement("p");
        similarityBadge.className = "destination-similarity";
        const numericSimilarity = Number(similarity);
        similarityBadge.textContent = Number.isFinite(numericSimilarity)
            ? `${numericSimilarity.toLocaleString("sr-RS", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}% sličnosti`
            : "Sličnost nije dostupna";
        similarityElements.push(similarityBadge);

        const sharedPreferences = getField(destination, "zajednickePreferencije", "ZajednickePreferencije") || [];
        if (Array.isArray(sharedPreferences) && sharedPreferences.length > 0) {
            const sharedLabel = document.createElement("p");
            sharedLabel.className = "destination-similarity-label";
            const sharedCount = getField(destination, "brojPoklapanja", "BrojPoklapanja");
            sharedLabel.textContent = `Zajedničke preferencije (${sharedCount ?? sharedPreferences.length})`;
            const tags = document.createElement("div");
            tags.className = "preference-tags";
            sharedPreferences.forEach((preference) => {
                const tag = document.createElement("span");
                tag.textContent = preference;
                tags.appendChild(tag);
            });
            similarityElements.push(sharedLabel, tags);
        }
    }

    //podaci specificni za preporuku manje poznatih destinacija
    const matchPercent = getField(destination, "procenatPoklapanja", "ProcenatPoklapanja");
    if (matchPercent !== undefined) {
        const score = Number(matchPercent);
        const scoreBadge = document.createElement("p");
        scoreBadge.className = "destination-similarity";
        scoreBadge.textContent = Number.isFinite(score)
            ? `${score.toLocaleString("sr-RS", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}% poklapanja`
            : "Procenat poklapanja nije dostupan";
        similarityElements.push(scoreBadge);

        const preferences = getField(destination, "poklopljenePreferencije", "PoklopljenePreferencije") || [];
        const preferenceCount = getField(destination, "brojPoklapanja", "BrojPoklapanja");
        if (Array.isArray(preferences) && preferences.length > 0) {
            const preferenceLabel = document.createElement("p");
            preferenceLabel.className = "destination-similarity-label";
            preferenceLabel.textContent = `Poklopljena interesovanja (${preferenceCount ?? preferences.length})`;
            const preferenceTags = document.createElement("div");
            preferenceTags.className = "preference-tags";
            preferences.forEach((preference) => {
                const tag = document.createElement("span");
                tag.textContent = preference;
                preferenceTags.appendChild(tag);
            });
            similarityElements.push(preferenceLabel, preferenceTags);
        }

        const contentNames = getField(destination, "relevantniSadrzaji", "RelevantniSadrzaji") || [];
        const contentCount = getField(destination, "brojSadrzaja", "BrojSadrzaja");
        if (Array.isArray(contentNames) && contentNames.length > 0) {
            const contentLabel = document.createElement("p");
            contentLabel.className = "destination-similarity-label";
            contentLabel.textContent = `Relevantni turistički sadržaji (${contentCount ?? contentNames.length})`;
            const contentTags = document.createElement("div");
            contentTags.className = "preference-tags";
            contentNames.forEach((contentName) => {
                const tag = document.createElement("span");
                tag.textContent = contentName;
                contentTags.appendChild(tag);
            });
            similarityElements.push(contentLabel, contentTags);
        }
    }

    const meta = document.createElement("div");
    meta.className = "find-destination-meta";

    const popularity = getField(destination, "posecenost", "Posecenost");
    if (popularity) {
        const item = document.createElement("span");
        item.textContent = `Posećenost: ${popularity}`;
        meta.appendChild(item);
    }

    const averagePrice = Number(getField(destination, "prosecnaCenaBoravka", "ProsecnaCenaBoravka"));
    if (Number.isFinite(averagePrice) && averagePrice > 0) {
        const item = document.createElement("span");
        item.textContent = `Prosečna cena boravka: ${averagePrice}`;
        meta.appendChild(item);
    }

    const link = document.createElement("a");
    link.className = "find-destination-link";
    const destinationId = getField(destination, "id", "Id");
    link.href = `detaljiDestinacije.html?id=${encodeURIComponent(destinationId)}`;
    link.textContent = "Pogledaj destinaciju →";

    copy.append(country, title, description, ...similarityElements);
    if (meta.childElementCount > 0) copy.appendChild(meta);
    copy.appendChild(link);
    card.append(image, copy);
    return card;
}

function renderDestinations(container, items, emptyMessage, description) {
    clearResults(container);

    if (!Array.isArray(items) || items.length === 0) {
        setMessage(container, emptyMessage);
        return;
    }

    items.forEach((destination) => {
        container.appendChild(createDestinationCard(destination, description));
    });
}

function formatGroupDate(value) {
    if (!value) return "Termin nije naveden";
    let date;
    if (value instanceof Date) {
        date = value;
    } else if (typeof value === "object" && value.year) {
        date = new Date(Number(value.year), Number(value.month || 1) - 1, Number(value.day || 1));
    } else {
        date = new Date(value);
    }
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat("sr-RS", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function createGroupTagList(items, className = "group-tags") {
    const container = document.createElement("div");
    container.className = className;
    (Array.isArray(items) ? items : []).forEach((item) => {
        const tag = document.createElement("span");
        tag.textContent = typeof item === "string" ? item : (getField(item, "naziv", "Naziv") || "Interesovanje");
        container.appendChild(tag);
    });
    return container;
}

function createGroupRecommendationCard(recommendation, index) {
    const trip = getField(recommendation, "putovanje", "Putovanje") || {};
    const route = getField(recommendation, "ruta", "Ruta") || [];
    const travellersAnalysis = getField(recommendation, "analizaPutnika", "AnalizaPutnika") || [];
    const card = document.createElement("article");
    card.className = "group-recommendation-card";

    const header = document.createElement("div");
    header.className = "group-recommendation-header";
    const titleBlock = document.createElement("div");
    titleBlock.append(
        Object.assign(document.createElement("p"), { className: "group-recommendation-kicker", textContent: `PREPORUKA ${String(index + 1).padStart(2, "0")}` }),
        Object.assign(document.createElement("h3"), { textContent: getField(trip, "naziv", "Naziv") || "Putovanje" })
    );
    const score = document.createElement("div");
    score.className = "group-recommendation-score";
    score.append(
        Object.assign(document.createElement("strong"), { textContent: `${Number(getField(recommendation, "procenatGrupe", "ProcenatGrupe") || 0).toLocaleString("sr-RS", { maximumFractionDigits: 1 })}%` }),
        Object.assign(document.createElement("span"), { textContent: "usklađenost grupe" })
    );
    header.append(titleBlock, score);

    const meta = document.createElement("div");
    meta.className = "group-recommendation-meta";
    const dates = `${formatGroupDate(getField(trip, "datumPolaska", "DatumPolaska"))} – ${formatGroupDate(getField(trip, "datumPovratka", "DatumPovratka"))}`;
    const price = Number(getField(trip, "cenaPoOsobi", "CenaPoOsobi"));
    const matchedPeople = Number(getField(recommendation, "brojPutnikaSaPoklapanjem", "BrojPutnikaSaPoklapanjem") || 0);
    const minMatch = Number(getField(recommendation, "najmanjeIndividualnoPoklapanje", "NajmanjeIndividualnoPoklapanje") || 0);
    [dates, Number.isFinite(price) && price > 0 ? `${price.toLocaleString("sr-RS")} po osobi` : "Cena nije navedena", getField(trip, "tipPrevoza", "TipPrevoza") || "Prevoz nije naveden", `${matchedPeople} od ${travellersAnalysis.length} članova grupe ima poklapanje`, `Najniže individualno poklapanje: ${minMatch.toLocaleString("sr-RS", { maximumFractionDigits: 1 })}%`].forEach((text) => {
        const item = document.createElement("span");
        item.textContent = text;
        meta.appendChild(item);
    });

    const peopleSection = document.createElement("section");
    peopleSection.className = "group-recommendation-section";
    peopleSection.appendChild(Object.assign(document.createElement("h4"), { textContent: "Poklapanje po članu grupe" }));
    travellersAnalysis.forEach((person) => {
        const personCard = document.createElement("div");
        personCard.className = "group-person-match";
        const personHeader = document.createElement("div");
        personHeader.className = "group-person-header";
        personHeader.append(
            Object.assign(document.createElement("strong"), { textContent: `${getField(person, "ime", "Ime") || "Putnik"} ${getField(person, "prezime", "Prezime") || ""}`.trim() }),
            Object.assign(document.createElement("span"), { textContent: `${Number(getField(person, "procenatPoklapanja", "ProcenatPoklapanja") || 0).toLocaleString("sr-RS", { maximumFractionDigits: 1 })}%` })
        );
        const matched = getField(person, "poklopljenePreferencije", "PoklopljenePreferencije") || [];
        const matchedLabel = document.createElement("p");
        matchedLabel.className = "group-muted-label";
        matchedLabel.textContent = "Interesovanja pronađena na ruti";
        const matchedTags = createGroupTagList(matched);
        const destinationNames = getField(person, "pogodjeneDestinacije", "PogodjeneDestinacije") || [];
        const destinationLabel = document.createElement("p");
        destinationLabel.className = "group-muted-label";
        destinationLabel.textContent = destinationNames.length ? `Odgovarajuće destinacije: ${destinationNames.join(", ")}` : "Nije pronađeno poklapanje u pojedinačnim stanicama.";
        personCard.append(personHeader, matchedLabel, matchedTags, destinationLabel);
        peopleSection.appendChild(personCard);
    });

    const routeSection = document.createElement("section");
    routeSection.className = "group-recommendation-section";
    routeSection.appendChild(Object.assign(document.createElement("h4"), { textContent: "Destinacije i relevantni sadržaji" }));
    const orderedRoute = [...route].sort((a, b) => (getField(a, "redosled", "Redosled") ?? 999) - (getField(b, "redosled", "Redosled") ?? 999));
    orderedRoute.forEach((stop, stopIndex) => {
        const stopCard = document.createElement("div");
        stopCard.className = "group-route-stop";
        const stopHeading = document.createElement("div");
        stopHeading.className = "group-route-stop-heading";
        const nights = getField(stop, "brojNocenja", "BrojNocenja");
        stopHeading.append(
            Object.assign(document.createElement("span"), { className: "group-route-number", textContent: String(getField(stop, "redosled", "Redosled") ?? stopIndex + 1) }),
            Object.assign(document.createElement("strong"), { textContent: `${getField(stop, "naziv", "Naziv") || "Destinacija"}${getField(stop, "drzava", "Drzava") ? `, ${getField(stop, "drzava", "Drzava")}` : ""}` }),
            Object.assign(document.createElement("span"), { className: "group-route-nights", textContent: nights === undefined || nights === null ? "Noćenja nisu navedena" : `${nights} noćenja` })
        );
        const contentList = getField(stop, "sadrzaji", "Sadrzaji") || [];
        const relevantContent = contentList.filter((content) => travellersAnalysis.some((person) => {
            const preferences = getField(person, "preferencije", "Preferencije") || [];
            return preferences.some((preference) => Number(getField(preference, "id", "Id")) === Number(getField(content, "preferencijaId", "PreferencijaId")));
        }));
        const contentText = document.createElement("p");
        contentText.className = "group-route-content";
        contentText.textContent = relevantContent.length
            ? `Povezani sadržaji: ${[...new Set(relevantContent.map((item) => `${getField(item, "naziv", "Naziv")} (${getField(item, "preferencijaNaziv", "PreferencijaNaziv") || "interesovanje"})`))].join(" · ")}`
            : (contentList.length ? `Sadržaji: ${[...new Set(contentList.map((item) => getField(item, "naziv", "Naziv")))].join(" · ")}` : "Za ovu destinaciju još nema povezanog turističkog sadržaja.");
        stopCard.append(stopHeading, contentText);
        routeSection.appendChild(stopCard);
    });

    const graphButton = document.createElement("button");
    graphButton.type = "button";
    graphButton.className = "group-graph-toggle";
    graphButton.textContent = "Prikaži grafovsku putanju preporuke";
    graphButton.setAttribute("aria-expanded", "false");
    const graphPanel = document.createElement("div");
    graphPanel.className = "group-graph-panel";
    graphPanel.hidden = true;
    graphButton.addEventListener("click", () => {
        const shouldShow = graphPanel.hidden;
        graphPanel.hidden = !shouldShow;
        graphButton.setAttribute("aria-expanded", String(shouldShow));
        graphButton.textContent = shouldShow ? "Sakrij grafovsku putanju" : "Prikaži grafovsku putanju preporuke";
        if (shouldShow && !graphPanel.hasChildNodes()) renderRecommendationGraph(graphPanel, recommendation);
    });

    card.append(header, meta, peopleSection, routeSection, graphButton, graphPanel);
    return card;
}

function renderRecommendationGraph(container, recommendation) {
    const graphNodes = getField(recommendation, "grafCvorovi", "GrafCvorovi") || [];
    const graphEdges = getField(recommendation, "grafVeze", "GrafVeze") || [];

    const heading = document.createElement("p");
    heading.className = "group-graph-caption";
    heading.textContent = "Mrežni prikaz čvorova i relacija izvedenih iz rezultata Neo4j upita za ovu preporuku. Strelice prikazuju smer relacija u bazi.";
    container.appendChild(heading);

    if (!graphNodes.length || !graphEdges.length) {
        const empty = document.createElement("p");
        empty.className = "find-note";
        empty.textContent = "Backend nije vratio čvorove i relacije za grafovski prikaz. Proveri da li je pokrenuta najnovija verzija API-ja.";
        container.appendChild(empty);
        return;
    }

    const namespace = "http://www.w3.org/2000/svg";
    const createSvg = (tag, attributes = {}) => {
        const element = document.createElementNS(namespace, tag);
        Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
        return element;
    };

    const layers = [
        { tip: "Putnik", title: "PUTNICI" },
        { tip: "Preferencija", title: "PREFERENCIJE" },
        { tip: "Sadrzaj", title: "TURISTIČKI SADRŽAJI" },
        { tip: "Destinacija", title: "DESTINACIJE" },
        { tip: "Putovanje", title: "PUTOVANJE" }
    ];
    const nodeWidth = 174;
    const nodeHeight = 64;
    const columnX = [28, 264, 500, 736, 972];
    const nodeGap = 90;
    const topY = 76;
    const nodesByLayer = layers.map((layer) => graphNodes
        .filter((node) => getField(node, "tip", "Tip") === layer.tip)
        .sort((a, b) => String(getField(a, "naziv", "Naziv") || "").localeCompare(
            String(getField(b, "naziv", "Naziv") || ""), "sr", { sensitivity: "base" }
        )));
    const maxRows = Math.max(1, ...nodesByLayer.map((nodes) => nodes.length));
    const svgHeight = Math.max(300, topY + maxRows * nodeGap + 38);
    const svg = createSvg("svg", {
        viewBox: `0 0 1174 ${svgHeight}`,
        role: "img",
        "aria-label": "Graf čvorova i veza grupne preporuke"
    });
    svg.classList.add("recommendation-graph-network");

    const defs = createSvg("defs");
    const markerId = `recommendation-graph-arrow-${++recommendationGraphCounter}`;
    const marker = createSvg("marker", {
        id: markerId,
        markerWidth: 8,
        markerHeight: 8,
        refX: 6,
        refY: 3,
        orient: "auto",
        markerUnits: "strokeWidth"
    });
    marker.appendChild(createSvg("path", { d: "M0,0 L0,6 L6,3 z", fill: "#A66B4D" }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    const positionById = new Map();

    layers.forEach((layer, layerIndex) => {
        const title = createSvg("text", {
            x: columnX[layerIndex] + nodeWidth / 2,
            y: 28,
            "text-anchor": "middle",
            class: "recommendation-graph-column-title"
        });
        title.textContent = layer.title;
        svg.appendChild(title);

        nodesByLayer[layerIndex].forEach((node, nodeIndex) => {
            const id = getField(node, "id", "Id");
            const x = columnX[layerIndex];
            const y = topY + nodeIndex * nodeGap;
            positionById.set(id, { x, y, centerX: x + nodeWidth / 2, centerY: y + nodeHeight / 2 });
        });
    });

    const edgeLayer = createSvg("g", { class: "recommendation-graph-edges" });
    graphEdges.forEach((edge) => {
        const sourceId = getField(edge, "izvorId", "IzvorId");
        const targetId = getField(edge, "ciljId", "CiljId");
        const source = positionById.get(sourceId);
        const target = positionById.get(targetId);
        if (!source || !target) return;

        const direction = target.centerX >= source.centerX ? 1 : -1;
        const startX = source.centerX + direction * (nodeWidth / 2);
        const endX = target.centerX - direction * (nodeWidth / 2);
        const startY = source.centerY;
        const endY = target.centerY;
        const controlOffset = Math.max(35, Math.abs(endX - startX) * 0.42);
        const curve = createSvg("path", {
            d: `M ${startX} ${startY} C ${startX + direction * controlOffset} ${startY}, ${endX - direction * controlOffset} ${endY}, ${endX} ${endY}`,
            class: "recommendation-graph-edge-line",
            "marker-end": `url(#${markerId})`
        });
        edgeLayer.appendChild(curve);

        const labelX = (startX + endX) / 2;
        const labelY = (startY + endY) / 2 - 5;
        const label = createSvg("text", {
            x: labelX,
            y: labelY,
            "text-anchor": "middle",
            class: "recommendation-graph-edge-label"
        });
        label.textContent = getField(edge, "tip", "Tip") || "VEZA";
        edgeLayer.appendChild(label);
    });
    svg.appendChild(edgeLayer);

    const nodeLayer = createSvg("g", { class: "recommendation-graph-nodes" });
    graphNodes.forEach((node) => {
        const id = getField(node, "id", "Id");
        const position = positionById.get(id);
        if (!position) return;

        const type = getField(node, "tip", "Tip") || "Cvor";
        const subgroup = getField(node, "podtip", "Podtip");
        const palette = {
            Putnik: ["#E8F0EB", "#557568"],
            Preferencija: ["#F7EEDC", "#A77A45"],
            Sadrzaj: ["#EDF0F6", "#687C9A"],
            Destinacija: ["#EAF0E8", "#66806B"],
            Putovanje: ["#F3E8E1", "#A66B4D"]
        }[type] || ["#FFFFFF", "#758078"];

        const group = createSvg("g", { class: "recommendation-graph-node-group" });
        group.appendChild(createSvg("rect", {
            x: position.x,
            y: position.y,
            width: nodeWidth,
            height: nodeHeight,
            rx: 9,
            fill: palette[0],
            stroke: palette[1],
            "stroke-width": 1.2
        }));

        const typeText = createSvg("text", {
            x: position.centerX,
            y: position.y + 19,
            "text-anchor": "middle",
            class: "recommendation-graph-node-type",
            fill: palette[1]
        });
        typeText.textContent = subgroup ? `${type.toLocaleUpperCase("sr")} · ${String(subgroup).toLocaleUpperCase("sr")}` : type.toLocaleUpperCase("sr");
        group.appendChild(typeText);

        const labelText = createSvg("text", {
            x: position.centerX,
            y: position.y + 42,
            "text-anchor": "middle",
            class: "recommendation-graph-node-label"
        });
        const label = String(getField(node, "naziv", "Naziv") || type);
        const maxLength = 23;
        const words = label.split(/\s+/);
        const lines = [];
        let line = "";
        words.forEach((word) => {
            const candidate = line ? `${line} ${word}` : word;
            if (candidate.length > maxLength && line) {
                lines.push(line);
                line = word;
            } else {
                line = candidate;
            }
        });
        if (line) lines.push(line);
        const shownLines = lines.slice(0, 2);
        if (lines.length > 2) shownLines[1] = `${shownLines[1].slice(0, 19)}…`;
        shownLines.forEach((text, index) => {
            const tspan = createSvg("tspan", { x: position.centerX, dy: index === 0 ? 0 : 14 });
            tspan.textContent = text;
            labelText.appendChild(tspan);
        });
        group.appendChild(labelText);
        nodeLayer.appendChild(group);
    });
    svg.appendChild(nodeLayer);

    const navigation = document.createElement("div");
    navigation.className = "recommendation-graph-scroll-controls";

    const hint = document.createElement("span");
    hint.className = "recommendation-graph-scroll-hint";
    hint.textContent = "Graf je širi od prozora — pomeri ga levo ili desno.";

    const leftButton = document.createElement("button");
    leftButton.type = "button";
    leftButton.className = "recommendation-graph-scroll-button";
    leftButton.textContent = "←";
    leftButton.setAttribute("aria-label", "Pomeri graf ulevo");
    leftButton.title = "Pomeri graf ulevo";

    const rightButton = document.createElement("button");
    rightButton.type = "button";
    rightButton.className = "recommendation-graph-scroll-button";
    rightButton.textContent = "→";
    rightButton.setAttribute("aria-label", "Pomeri graf udesno");
    rightButton.title = "Pomeri graf udesno";

    const scroll = document.createElement("div");
    scroll.className = "recommendation-graph-network-scroll";
    scroll.tabIndex = 0;
    scroll.setAttribute("role", "region");
    scroll.setAttribute("aria-label", "Graf grupne preporuke. Koristi strelice, točkić miša ili prevlačenje za pomeranje levo i desno.");
    scroll.style.width = "100%";
    scroll.style.maxWidth = "100%";
    scroll.style.minWidth = "0";
    scroll.appendChild(svg);

    const updateScrollButtons = () => {
        const maxScroll = Math.max(0, scroll.scrollWidth - scroll.clientWidth);
        leftButton.disabled = maxScroll <= 1 || scroll.scrollLeft <= 1;
        rightButton.disabled = maxScroll <= 1 || scroll.scrollLeft >= maxScroll - 1;
        scroll.classList.toggle("has-horizontal-overflow", maxScroll > 1);
    };

    const moveGraph = (direction) => {
        const maxScroll = Math.max(0, scroll.scrollWidth - scroll.clientWidth);
        const distance = Math.max(280, Math.round(scroll.clientWidth * 0.7));
        const target = Math.min(maxScroll, Math.max(0, scroll.scrollLeft + direction * distance));
        scroll.scrollTo({ left: target, behavior: "smooth" });
    };

    leftButton.addEventListener("click", () => moveGraph(-1));
    rightButton.addEventListener("click", () => moveGraph(1));
    scroll.addEventListener("scroll", updateScrollButtons, { passive: true });
    window.addEventListener("resize", updateScrollButtons);

    scroll.addEventListener("wheel", (event) => {
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
            const maxScroll = scroll.scrollWidth - scroll.clientWidth;
            if (maxScroll > 1) {
                scroll.scrollLeft += event.deltaY;
                event.preventDefault();
            }
        }
    }, { passive: false });

    let dragging = false;
    let dragStartX = 0;
    let dragStartScrollLeft = 0;
    scroll.addEventListener("mousedown", (event) => {
        if (event.button !== 0) return;
        dragging = true;
        dragStartX = event.clientX;
        dragStartScrollLeft = scroll.scrollLeft;
        scroll.classList.add("is-dragging");
        event.preventDefault();
    });
    window.addEventListener("mousemove", (event) => {
        if (!dragging) return;
        scroll.scrollLeft = dragStartScrollLeft - (event.clientX - dragStartX);
    });
    const stopDragging = () => {
        dragging = false;
        scroll.classList.remove("is-dragging");
    };
    window.addEventListener("mouseup", stopDragging);
    window.addEventListener("blur", stopDragging);

    navigation.append(hint, leftButton, rightButton);
    container.append(navigation, scroll);
    
    requestAnimationFrame(() => requestAnimationFrame(updateScrollButtons));

    const legend = document.createElement("div");
    legend.className = "recommendation-graph-legend";
    [
        ["Putnik", "Putnik"],
        ["Preferencija", "Preferencija"],
        ["Sadrzaj", "Turistički sadržaj"],
        ["Destinacija", "Destinacija"],
        ["Putovanje", "Putovanje"]
    ].forEach(([type, label]) => {
        const item = document.createElement("span");
        item.className = `recommendation-graph-legend-item legend-${type.toLowerCase()}`;
        item.textContent = label;
        legend.appendChild(item);
    });
    container.appendChild(legend);
}


function renderDestinationPath(path, container) {
    clearResults(container);
    const destinationsInPath = getField(path, "destinacije", "Destinacije") || [];
    const connections = getField(path, "veze", "Veze") || [];

    if (destinationsInPath.length < 2) {
        setMessage(container, "Pronađena putanja nema dovoljno destinacija za prikaz.");
        return;
    }

    const result = document.createElement("article");
    result.className = "destination-path-result";

    const header = document.createElement("div");
    header.className = "destination-path-result-heading";
    const title = document.createElement("h3");
    title.textContent = `${getField(destinationsInPath[0], "naziv", "Naziv")} → ${getField(destinationsInPath[destinationsInPath.length - 1], "naziv", "Naziv")}`;
    const summary = document.createElement("p");
    const steps = Number(getField(path, "brojKoraka", "BrojKoraka") ?? connections.length);
    const lastTwo = steps % 100;
    const lastOne = steps % 10;
    const stepWord = lastTwo >= 11 && lastTwo <= 14
        ? "veza"
        : lastOne === 1 ? "vezu" : lastOne >= 2 && lastOne <= 4 ? "veze" : "veza";
    summary.textContent = `Pronađena je najkraća putanja kroz ${steps} ${stepWord} i ${destinationsInPath.length} destinacija.`;
    header.append(title, summary);
    result.appendChild(header);

    const list = document.createElement("ol");
    list.className = "destination-path-steps";
    destinationsInPath.forEach((destination, index) => {
        const item = document.createElement("li");
        item.className = "destination-path-step";
        const number = document.createElement("span");
        number.className = "destination-path-step-number";
        number.textContent = String(index + 1).padStart(2, "0");

        const copy = document.createElement("div");
        copy.className = "destination-path-step-copy";
        const name = document.createElement("strong");
        name.textContent = getField(destination, "naziv", "Naziv") || "Destinacija";
        const country = document.createElement("small");
        country.textContent = getField(destination, "drzava", "Drzava") || "";
        copy.append(name, country);
        item.append(number, copy);
        list.appendChild(item);

        if (index < connections.length) {
            const connection = connections[index];
            const edge = document.createElement("li");
            edge.className = "destination-path-connection";
            const edgeLabel = document.createElement("span");
            edgeLabel.textContent = "POVEZANA_SA";
            const sourceTrip = getField(connection, "nazivPutovanja", "NazivPutovanja");
            const routeOrderFrom = getField(connection, "redosledOd", "RedosledOd");
            const routeOrderTo = getField(connection, "redosledDo", "RedosledDo");
            const context = document.createElement("small");
            if (sourceTrip) {
                context.textContent = `Veza izvedena iz ture „${sourceTrip}"${routeOrderFrom != null && routeOrderTo != null ? ` (stanice ${routeOrderFrom} → ${routeOrderTo})` : ""}.`;
            } else {
                context.textContent = "Veza postoji u grafu destinacija.";
            }
            edge.append(edgeLabel, context);
            list.appendChild(edge);
        }
    });

    result.appendChild(list);
    const explanation = document.createElement("p");
    explanation.className = "destination-path-explanation";
    result.appendChild(explanation);
    container.appendChild(result);
}

function renderGroupRecommendations(recommendations) {
    const results = document.querySelector("#group-trips-results");
    clearResults(results);
    if (!Array.isArray(recommendations) || recommendations.length === 0) {
        setMessage(results, "Nismo pronašli buduća putovanja sa poklapanjem za izabranu grupu. Pokušaj sa drugačijom kombinacijom putnika.");
        return;
    }
    const intro = document.createElement("p");
    intro.className = "group-results-intro";
    intro.textContent = `Pronađeno je ${recommendations.length} putovanja. Rangirana su prema prosečnom poklapanju interesovanja članova grupe, uz prikaz rezultata za svakog putnika zasebno.`;
    results.appendChild(intro);
    recommendations.forEach((recommendation, index) => results.appendChild(createGroupRecommendationCard(recommendation, index)));
}

function configurePanels() {
    document.querySelectorAll(".find-option-trigger").forEach((button) => {
        button.addEventListener("click", () => {
            const card = button.closest(".find-option");
            const panelId = button.getAttribute("aria-controls");
            const panel = document.getElementById(panelId);
            const shouldOpen = panel.hidden;

            document.querySelectorAll(".find-option").forEach((otherCard) => {
                const otherButton = otherCard.querySelector(".find-option-trigger");
                const otherPanel = document.getElementById(otherButton.getAttribute("aria-controls"));
                otherCard.classList.remove("is-open");
                otherButton.setAttribute("aria-expanded", "false");
                otherPanel.hidden = true;
            });

            if (shouldOpen) {
                card.classList.add("is-open");
                button.setAttribute("aria-expanded", "true");
                panel.hidden = false;
            }
        });
    });
}

function configureForms() {
    const companionsForm = document.querySelector("#companions-form");
    companionsForm?.addEventListener("submit", async (event) => {
        event.preventDefault();
        const selectedId = normalizeId(document.querySelector("#companions-traveller")?.value);
        const results = document.querySelector("#companions-results");
        if (!selectedId) {
            setMessage(results, "Izaberi putnika pre pokretanja pretrage.", true);
            return;
        }

        await saveSearchHistory(`Saputnici – putnik ID: ${selectedId}`);

        setMessage(results, "Tražim putnike sa zajedničkim interesovanjima...");
        const submitButton = companionsForm.querySelector("button[type='submit']");
        submitButton.disabled = true;
        try {
            const matches = await fetchCachedSearch(
                `companions:${selectedId}`,
                `${API_BASE}/Putnik/PutniciSaIstimPreferencijama?putnikId=${encodeURIComponent(selectedId)}`
            );
            renderCompanionMatches(Array.isArray(matches) ? matches : []);
        } catch (error) {
            setMessage(results, `Pretraga saputnika nije uspela. ${error.message}`, true);
        } finally {
            submitButton.disabled = false;
        }
    });

    const similarForm = document.querySelector("#similar-form");
    similarForm?.addEventListener("submit", async (event) => {
        event.preventDefault();
        const selectedId = normalizeId(similarDestinationSelect?.value);
        const results = document.querySelector("#similar-results");
        if (!selectedId) {
            setMessage(results, "Izaberi polaznu destinaciju pre pretrage.", true);
            return;
        }
        
        const selectedDestination = destinations.find((item) => normalizeId(getField(item, "id", "Id")) === selectedId);

        if (!selectedDestination) {
            setMessage(results, "Izabrana destinacija nije pronađena u učitanom spisku.", true);
            return;
        }

        await saveSearchHistory(`Slične destinacije – ${getField(selectedDestination, "naziv", "Naziv")}`);

        if (!selectedDestination) {
            setMessage(results, "Izabrana destinacija nije pronađena u učitanom spisku.", true);
            return;
        }

        setMessage(results, "Poredjenje preferencije povezane sa turističkim sadržajima...");
        const submitButton = similarForm.querySelector("button[type='submit']");
        submitButton.disabled = true;
        try {
            const name = getField(selectedDestination, "naziv", "Naziv");
            const url = `${API_BASE}/Destinacija/PredloziSlicneDestinacije?nazivDestinacije=${encodeURIComponent(name)}`;
            const suggestions = await fetchCachedSearch(
                `similar:${selectedId}`,
                url
            );
            renderDestinations(
                results,
                suggestions,
                "Nismo pronašli slične destinacije. Moguće je da za izabrano mesto još nema dovoljno povezanih turističkih sadržaja i preferencija.",
                "Otkrij šta još može da ti se dopadne."
            );
        } catch (error) {
            setMessage(results, `Pretraga sličnih destinacija nije uspela. ${error.message}`, true);
        } finally {
            submitButton.disabled = false;
        }
    });

    const hiddenGemsForm = document.querySelector("#hidden-gems-form");
    hiddenGemsForm?.addEventListener("submit", async (event) => {
        event.preventDefault();
        const selectedId = normalizeId(document.querySelector("#hidden-gems-traveller")?.value);
        const results = document.querySelector("#hidden-gems-results");
        if (!selectedId) {
            setMessage(results, "Izaberi putnika pre pokretanja pretrage.", true);
            return;
        }

        await saveSearchHistory(`Manje poznate destinacije – putnik ID: ${selectedId}`);
        

        setMessage(results, "Tražim manje posećene destinacije koje odgovaraju interesovanjima putnika...");
        const submitButton = hiddenGemsForm.querySelector("button[type='submit']");
        submitButton.disabled = true;
        try {
            const recommendations = await fetchCachedSearch(
                `hidden-gems:${selectedId}`,
                `${API_BASE}/Destinacija/PreporuciManjePoznateDestinacije/${encodeURIComponent(selectedId)}`
            );
            renderDestinations(
                results,
                recommendations,
                "Nismo pronašli manje posećene destinacije za sačuvane preferencije ovog putnika."
            );
        } catch (error) {
            setMessage(results, `Preporuka manje poznatih mesta nije uspela. ${error.message}`, true);
        } finally {
            submitButton.disabled = false;
        }
    });

    const preferenceSearchForm = document.querySelector("#preference-search-form");
    preferenceSearchForm?.addEventListener("submit", async (event) => {
        event.preventDefault();
        const category = preferenceCategorySelect?.value?.trim();
        const results = document.querySelector("#preferences-results");
        const submitButton = preferenceSearchForm.querySelector("button[type='submit']");

        if (!category) {
            setMessage(results, "Izaberi kategoriju interesovanja pre pokretanja pretrage.", true);
            return;
        }

        await saveSearchHistory(`Kategorija interesovanja – ${category}`);

        setMessage(results, `Tražim destinacije povezane sa kategorijom „${category}“...`);
        if (submitButton) submitButton.disabled = true;

        try {
            const url = `${API_BASE}/Destinacija/PretragaDestinacijaPoPreferenciji?kategorija=${encodeURIComponent(category)}`;
            const matches = await fetchCachedSearch(
                `preferences:${category.toLocaleLowerCase("sr")}`,
                url
            );
            renderDestinations(
                results,
                matches,
                `Nismo pronašli destinacije povezane sa kategorijom „${category}“.`,
                `Destinacija ima turističke sadržaje povezane sa kategorijom „${category}“.`
            );
        } catch (error) {
            setMessage(results, `Pretraga destinacija prema interesovanjima nije uspela. ${error.message}`, true);
        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    });

    const groupTripsForm = document.querySelector("#group-trips-form");
    groupTripsForm?.addEventListener("submit", async (event) => {
        event.preventDefault();
        const results = document.querySelector("#group-trips-results");
        const selectedIds = [...document.querySelectorAll("input[name='groupTravellerIds']:checked")]
            .map((checkbox) => normalizeId(checkbox.value))
            .filter(Boolean);

        if (selectedIds.length < 2 || selectedIds.length > 5) {
            setMessage(results, "Izaberi najmanje dva, a najviše pet putnika.", true);
            return;
        }

        await saveSearchHistory(`Grupno putovanje – putnici: ${selectedIds.join(", ")}`);

        setMessage(results, "Povezujemo veze između putnika, interesovanja, sadržaja, destinacija i budućih putovanja...");
        const submitButton = groupTripsForm.querySelector("button[type='submit']");
        submitButton.disabled = true;
        try {
            const recommendations = await fetchCachedSearch(
                `group-trips:${selectedIds.slice().sort((a, b) => a - b).join(",")}`,
                `${API_BASE}/Putovanje/PreporuciZaGrupu`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ putnikIds: selectedIds })
                }
            );
            renderGroupRecommendations(recommendations);
        } catch (error) {
            setMessage(results, `Preporuka putovanja za grupu nije uspela. ${error.message}`, true);
        } finally {
            submitButton.disabled = false;
        }
    });

    const destinationPathForm = document.querySelector("#destination-path-form");
    destinationPathForm?.addEventListener("submit", async (event) => {
        event.preventDefault();
        const originId = normalizeId(pathOriginSelect?.value);
        const destinationId = normalizeId(pathDestinationSelect?.value);
        const results = document.querySelector("#destination-path-results");

        if (!originId || !destinationId) {
            setMessage(results, "Izaberi polaznu i odredišnu destinaciju.", true);
            return;
        }
        if (originId === destinationId) {
            setMessage(results, "Izaberi dve različite destinacije.", true);
            return;
        }

        const origin = destinations.find((item) => normalizeId(getField(item, "id", "Id")) === originId);
        const destination = destinations.find((item) => normalizeId(getField(item, "id", "Id")) === destinationId);
        const originName = getField(origin, "naziv", "Naziv") || "polazne destinacije";
        const destinationName = getField(destination, "naziv", "Naziv") || "odredišne destinacije";

        await saveSearchHistory(`Putanja – ${originName} → ${destinationName}`);

        setMessage(results, `Tražimo najkraću grafovsku putanju od ${originName} do ${destinationName}...`);
        const submitButton = destinationPathForm.querySelector("button[type='submit']");
        submitButton.disabled = true;
        try {
            const url = `${API_BASE}/Destinacija/PutanjaIzmedjuDestinacija?polaznaId=${encodeURIComponent(originId)}&odredisnaId=${encodeURIComponent(destinationId)}`;
            const path = await fetchCachedSearch(
                `path:${originId}:${destinationId}`,
                url
            );
            renderDestinationPath(path, results);
        } catch (error) {
            const message = error.message.includes("404") || error.message.toLocaleLowerCase("sr").includes("nije pronadjena")
                ? `U postojećim itinererima nije pronađena povezanost od ${originName} do ${destinationName}.`
                : `Pretraga putanje nije uspela. ${error.message}`;
            setMessage(results, message, true);
        } finally {
            submitButton.disabled = false;
        }
    });
}

configurePanels();
configureForms();
loadTravellers();
loadDestinations();
loadPreferenceCategories();
loadSearchHistory();