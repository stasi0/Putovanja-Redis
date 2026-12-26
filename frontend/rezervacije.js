const API_BASE_URL = "http://localhost:5170/api";

const API_URLS = {
    putnici: `${API_BASE_URL}/Putnik/PutniciZaRezervaciju`,
    putovanja: `${API_BASE_URL}/Putovanje/SvaPutovanja`,
    Znamenitosti: `${API_BASE_URL}/Znamenitost/SveZnamenitosti`,
    Muzeji: `${API_BASE_URL}/Muzej/SviMuzeji`,
    Plaza: `${API_BASE_URL}/Plaza/SvePlaze`,
    Restoran: `${API_BASE_URL}/Restoran/SviRestorani`,
    Dogadjaj: `${API_BASE_URL}/Dogadjaj/SviDogadjaji`
};

const state = {
    putnici: [],
    putovanja: [],
    aktivnosti: {
        Znamenitosti: [],
        Muzeji: [],
        Plaza: [],
        Restoran: [],
        Dogadjaj: []
    },
    eventUnavailable: false
};

const $ = (selector) => document.querySelector(selector);

const pageStatus = $("#reservations-page-status");
const tripForm = $("#trip-booking-form");
const activityForm = $("#activity-booking-form");

const tripTraveller = $("#trip-traveller");
const tripChoice = $("#trip-choice");
const tripPeople = $("#trip-people");
const tripPreview = $("#trip-preview");
const tripTotal = $("#trip-total");
const tripSubmit = $("#trip-submit");

const activityTraveller = $("#activity-traveller");
const activityCategory = $("#activity-category");
const activityChoice = $("#activity-choice");
const activityDate = $("#activity-date");
const activityDateHint = $("#activity-date-hint");
const activityPeople = $("#activity-people");
const activityPricePerPerson = $("#activity-price-per-person");
const activityTotal = $("#activity-total");
const activityPriceHint = $("#activity-price-hint");
const activitySubmit = $("#activity-submit");
const activityPreview = $("#activity-preview");

function showPageStatus(message, isError = false) {
    pageStatus.hidden = !message;
    pageStatus.textContent = message || "";
    pageStatus.classList.toggle("is-error", isError);
}

async function fetchJson(url) {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error(`Zahtev nije uspeo (${response.status}). ${detail}`.trim());
    }
    return response.json();
}

function setSelectOptions(select, items, placeholder, getLabel) {
    select.replaceChildren();
    const first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    select.appendChild(first);

    for (const item of items) {
        const option = document.createElement("option");
        option.value = String(item.id);
        option.textContent = getLabel(item);
        select.appendChild(option);
    }
}

function fullName(putnik) {
    const name = [putnik.ime, putnik.prezime].filter(Boolean).join(" ").trim();
    return name || `Putnik #${putnik.id}`;
}

function populateTravellers() {
    const label = (putnik) => `${fullName(putnik)} (ID: ${putnik.id})`;
    setSelectOptions(tripTraveller, state.putnici, "Izaberi putnika", label);
    setSelectOptions(activityTraveller, state.putnici, "Izaberi putnika", label);
}

function formatMoney(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "—";
    return new Intl.NumberFormat("sr-RS", { maximumFractionDigits: 0 }).format(amount);
}

function dateText(value) {
    if (!value) return "Datum nije naveden";
    const dateOnly = String(value).slice(0, 10);
    const parts = dateOnly.split("-");
    if (parts.length !== 3) return dateOnly;
    return `${parts[2]}.${parts[1]}.${parts[0]}.`;
}

function todayLocal() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
}

function populateTrips() {
    setSelectOptions(
        tripChoice,
        state.putovanja,
        state.putovanja.length ? "Izaberi putovanje" : "Nema dostupnih putovanja",
        (trip) => `${trip.naziv || `Putovanje #${trip.id}`} · ${trip.lokacija || "Lokacija nije navedena"} · ${formatMoney(trip.cenaPoOsobi)} po osobi`
    );

    for (const option of tripChoice.options) {
        if (!option.value) continue;
        const trip = state.putovanja.find((item) => String(item.id) === option.value);
        if (trip && String(trip.status || "").toLowerCase().includes("otkaz")) {
            option.disabled = true;
            option.textContent += " · OTKAZANO";
        }
    }
}

function selectedTrip() {
    return state.putovanja.find((trip) => String(trip.id) === tripChoice.value);
}

function updateTripPreview() {
    const trip = selectedTrip();
    if (!trip) {
        tripPreview.hidden = true;
        tripTotal.textContent = "—";
        return;
    }

    tripPreview.hidden = false;
    $("#trip-preview-title").textContent = trip.naziv || `Putovanje #${trip.id}`;
    $("#trip-preview-description").textContent = trip.opis || "Za ovo putovanje nema dodatnog opisa.";
    $("#trip-preview-location").textContent = trip.lokacija || "Lokacija nije navedena";
    $("#trip-preview-dates").textContent = `Termin putovanja: ${dateText(trip.datumPolaska)} – ${dateText(trip.datumPovratka)}`;
    $("#trip-preview-transport").textContent = trip.tipPrevoza ? `Prevoz: ${trip.tipPrevoza}` : "Prevoz nije naveden";
    $("#trip-preview-status").textContent = trip.status ? `Status: ${trip.status}` : "Status nije naveden";
    $("#trip-price-per-person").textContent = `${formatMoney(trip.cenaPoOsobi)} po osobi`;
    updateTripTotal();
}

function updateTripTotal() {
    const trip = selectedTrip();
    const people = Math.max(1, Number(tripPeople.value) || 1);
    if (!trip) {
        tripTotal.textContent = "—";
        return;
    }
    tripTotal.textContent = formatMoney(Number(trip.cenaPoOsobi || 0) * people);
}

function populateActivities(category) {
    const items = state.aktivnosti[category] || [];
    activityChoice.disabled = !category || items.length === 0;
    setSelectOptions(
        activityChoice,
        items,
        !category ? "Prvo izaberi kategoriju" : (items.length ? "Izaberi aktivnost" : "Nema aktivnosti u ovoj kategoriji"),
        (item) => `${item.naziv || `${category} #${item.id}`} · ${item.lokacija || "Lokacija nije navedena"}`
    );
    activityPreview.hidden = true;
    state.eventUnavailable = false;
    activityDate.value = "";
    activityDate.disabled = false;
    activityDate.min = todayLocal();
    activityDate.removeAttribute("max");
    activityDateHint.textContent = "Izaberi datum posete.";
    updateActivityPricing();

    if (!items.length && category) {
        showFormMessage("activity", `U bazi trenutno nema evidentiranih aktivnosti u kategoriji ${category}.`, true);
    } else {
        clearFormMessage("activity");
    }
}

function selectedActivity() {
    const category = activityCategory.value;
    return (state.aktivnosti[category] || []).find((item) => String(item.id) === activityChoice.value);
}

//vraca cenu za jednu osobu
function activityUnitPrice(item, category) {
    if (!item) return null;

    if (category === "Muzeji") {
        return Number(item.ulaznica || 0) +
               Number(item.dodatniTroskovi || 0);
    }

    if (category === "Znamenitosti" || category === "Dogadjaj") {
        return Number(item.ulaznica || 0);
    }


    return null;
}

function updateActivityDate(item, category) {
    const today = todayLocal();
    state.eventUnavailable = false;
    activityDate.disabled = false;
    activityDate.required = true;
    activityDate.min = today;
    activityDate.removeAttribute("max");

    if (!item || category !== "Dogadjaj") {
        activityDate.value = "";
        activityDateHint.textContent = "Izaberi datum posete.";
        return;
    }

    const start = String(item.datumPocetka || "").slice(0, 10);
    const end = String(item.datumZavrsetka || "").slice(0, 10);

    if (!start || !end || start === "0001-01-01" || end === "0001-01-01" || end < start) {
        state.eventUnavailable = true;
        activityDate.value = "";
        activityDate.disabled = true;
        activityDateHint.textContent = "Za ovaj događaj nije definisan ispravan termin u bazi.";
        return;
    }

    if (end < today) {
        state.eventUnavailable = true;
        activityDate.value = "";
        activityDate.disabled = true;
        activityDateHint.textContent = `Događaj je završen (${dateText(start)} – ${dateText(end)}) i više se ne može rezervisati.`;
        return;
    }

    const visitDate = start < today ? today : start;
    activityDate.value = visitDate;
    activityDate.min = visitDate;
    activityDate.max = end;
    activityDate.disabled = true;
    activityDateHint.textContent = `Datum je automatski postavljen prema terminu događaja (${dateText(start)} – ${dateText(end)}).`;
}

function updateActivityPricing() {
    const item = selectedActivity();
    const category = activityCategory.value;
    const unitPrice = activityUnitPrice(item, category);
    const people = Math.max(1, Number(activityPeople.value) || 1);

    if (!item) {
        activityPricePerPerson.textContent = "—";
        activityTotal.textContent = "—";
        activityPriceHint.textContent = "Obračun: cena po osobi × broj osoba";
        activitySubmit.disabled = true;
        return;
    }

    if (unitPrice === null) {
        activityPricePerPerson.textContent = "Ne obračunava se";
        activityTotal.textContent = "—";
        activityPriceHint.textContent =
            "Za ovu aktivnost se ne obračunava unapred ukupna cena.";
        activitySubmit.disabled = state.eventUnavailable;
        return;
    }

    activityPricePerPerson.textContent = `${formatMoney(unitPrice)} po osobi`;
    activityTotal.textContent = formatMoney(unitPrice * people);
    activityPriceHint.textContent = `Obračun: ${formatMoney(unitPrice)} × ${people} osoba`;
    activitySubmit.disabled = state.eventUnavailable;
}

function updateActivityPreview() {
    const item = selectedActivity();
    const category = activityCategory.value;
    if (!item) {
        activityPreview.hidden = true;
        updateActivityDate(null, category);
        updateActivityPricing();
        return;
    }

    activityPreview.hidden = false;
    $("#activity-preview-category").textContent = categoryLabel(category).toUpperCase();
    $("#activity-preview-title").textContent = item.naziv || `Aktivnost #${item.id}`;
    $("#activity-preview-description").textContent = item.opis || "Za ovu aktivnost nema dodatnog opisa.";
    $("#activity-preview-location").textContent = item.lokacija || "Lokacija nije navedena";

    let detail = "";
    if (category === "Dogadjaj") {
        detail = `${dateText(item.datumPocetka)} – ${dateText(item.datumZavrsetka)}`;
    } else if (category === "Muzeji") {
        detail = `Ulaznica: ${formatMoney(item.ulaznica)} · Dodatni troškovi: ${formatMoney(item.dodatniTroskovi)}`;
    } else if (category === "Znamenitosti") {
        detail = `Ulaznica: ${formatMoney(item.ulaznica)}`;
    } else if (category === "Restoran") {
        detail = [item.tipKuhinje, item.cenovniRang].filter(Boolean).join(" · ");
    } else if (category === "Plaza") {
        detail = item.tip || "Plaža";
    }
    $("#activity-preview-detail").textContent = detail;

    const image = $("#activity-preview-image");
    image.hidden = true;
    image.removeAttribute("src");
    image.alt = item.naziv || "Fotografija aktivnosti";
    if (item.slikaUrl) {
        image.onload = () => { image.hidden = false; };
        image.onerror = () => { image.hidden = true; };
        image.src = item.slikaUrl;
    }

    updateActivityDate(item, category);
    updateActivityPricing();
}

function categoryLabel(category) {
    return category === "Plaza" ? "Plaže" : category === "Dogadjaj" ? "Događaji" : category;
}

function showFormMessage(type, message, isError = false) {
    const box = type === "trip" ? $("#trip-form-message") : $("#activity-form-message");
    box.hidden = false;
    box.textContent = message;
    box.classList.toggle("error", isError);
}

function clearFormMessage(type) {
    const box = type === "trip" ? $("#trip-form-message") : $("#activity-form-message");
    box.hidden = true;
    box.textContent = "";
    box.classList.remove("error");
}

async function loadData() {
    showPageStatus("Učitavanje putnika, putovanja i aktivnosti...");

    const results = await Promise.allSettled(
        Object.entries(API_URLS).map(async ([key, url]) => [key, await fetchJson(url)])
    );

    const errors = [];
    for (const result of results) {
        if (result.status === "fulfilled") {
            const [key, data] = result.value;
            if (key === "putnici") state.putnici = Array.isArray(data) ? data : [];
            else if (key === "putovanja") state.putovanja = Array.isArray(data) ? data : [];
            else state.aktivnosti[key] = Array.isArray(data) ? data : [];
        } else {
            errors.push(result.reason?.message || "Greška pri učitavanju podataka.");
        }
    }

    populateTravellers();
    populateTrips();

    if (errors.length) {
        showPageStatus("Neki podaci nisu mogli da se učitaju. " + errors.join(" "), true);
    } else {
        showPageStatus("");
    }
    updateActivityPricing();
}


async function submitBooking(url, payload, button, formType) {
    button.disabled = true;
    const originalText = button.innerHTML;
    button.textContent = "Slanje rezervacije...";
    clearFormMessage(formType);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const detail = await response.text().catch(() => "");
            throw new Error(
                detail
                    ? `Rezervacija nije primljena (${response.status}): ${detail}`
                    : `Rezervacija nije primljena (${response.status}).`
            );
        }

        if (response.status === 202) {
            const result = await response.json();

            showFormMessage(
                formType,
                result.message || "Rezervacija je primljena i čeka obradu."
            );

            return true;
        }

        const result = await response.json();
        const id = result?.id ?? result?.Id ?? "";

        const label = id
            ? `Rezervacija #${id} je uspešno kreirana.`
            : "Rezervacija je uspešno kreirana.";

        showFormMessage(
            formType,
            `${label} Povezana je sa izabranim putnikom i odabranim ${formType === "trip" ? "putovanjem" : "aktivnošću"}. Status: Evidentirana.`
        );

        return true;

    } catch (error) {
        showFormMessage(
            formType,
            error.message || "Došlo je do greške pri slanju rezervacije.",
            true
        );

        return false;

    } finally {
        button.innerHTML = originalText;

        if (formType === "trip") button.disabled = false;
        else updateActivityPricing();
    }
}


tripChoice.addEventListener("change", updateTripPreview);
tripPeople.addEventListener("input", updateTripTotal);
activityCategory.addEventListener("change", () => populateActivities(activityCategory.value));
activityChoice.addEventListener("change", updateActivityPreview);
activityPeople.addEventListener("input", updateActivityPricing);

tripForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const trip = selectedTrip();
    if (!trip) {
        showFormMessage("trip", "Izaberi putovanje pre slanja rezervacije.", true);
        return;
    }
    if (String(trip.status || "").toLowerCase().includes("otkaz")) {
        showFormMessage("trip", "Izabrano putovanje je otkazano i ne može se rezervisati.", true);
        return;
    }

    const payload = {
        idPutnika: Number(tripTraveller.value),
        idPutovanja: Number(tripChoice.value),
        brojOsoba: Number(tripPeople.value)
    };

    if (!payload.idPutnika || !payload.idPutovanja || payload.brojOsoba < 1 || payload.brojOsoba > 20) {
        showFormMessage("trip", "Izaberi putnika i putovanje i unesi ispravan broj osoba.", true);
        return;
    }

    const success = await submitBooking(
        "http://localhost:5254/api/Reservation/putovanje",
        payload,
        tripSubmit,
        "trip"
    );
    if (success) tripForm.reset();
    tripPreview.hidden = true;
    tripTotal.textContent = "—";
});

activityForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const item = selectedActivity();
    const category = activityCategory.value;
    if (!item || !category) {
        showFormMessage("activity", "Izaberi kategoriju i konkretnu aktivnost.", true);
        return;
    }
    if (state.eventUnavailable) {
        showFormMessage("activity", "Izabrani događaj nema važeći budući termin i ne može se rezervisati.", true);
        return;
    }

    const payload = {
        idPutnika: Number(activityTraveller.value),
        tipAktivnosti: category,
        idAktivnosti: Number(activityChoice.value),
        datumPosete: activityDate.value,
        brojOsoba: Number(activityPeople.value)
    };

    if (!payload.idPutnika || !payload.idAktivnosti || !payload.datumPosete || payload.brojOsoba < 1 || payload.brojOsoba > 20) {
        showFormMessage("activity", "Izaberi putnika i aktivnost, a zatim proveri datum posete i broj osoba.", true);
        return;
    }

    const success = await submitBooking(
        "http://localhost:5254/api/Reservation/aktivnost",
        payload,
        activitySubmit,
        "activity"
    );
    if (success) {
        activityForm.reset();
        activityChoice.disabled = true;
        activityChoice.replaceChildren(new Option("Prvo izaberi kategoriju", ""));
        activityPreview.hidden = true;
        activityDate.disabled = false;
        activityDate.required = true;
        activityDate.value = "";
        activityDate.min = todayLocal();
        activityDate.removeAttribute("max");
        activityDateHint.textContent = "Izaberi datum posete.";
        activityPricePerPerson.textContent = "—";
        activityTotal.textContent = "—";
        activityPriceHint.textContent = "Obračun: cena po osobi × broj osoba";
        activitySubmit.disabled = true;
        state.eventUnavailable = false;
    }
});

activityDate.min = todayLocal();
activitySubmit.disabled = true;
loadData().catch((error) => {
    showPageStatus(error.message || "Podaci nisu mogli da se učitaju.", true);
});
