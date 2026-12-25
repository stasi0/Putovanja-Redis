const connection = new signalR.HubConnectionBuilder()
    .withUrl("http://localhost:5254/notificationHub", { withCredentials: false })
    .withAutomaticReconnect()
    .build();

// Kontejner da se više prozorčića ređa jedan iznad drugog
function uzmiKontejner() {
    let kontejner = document.querySelector("#toast-container");

    if (!kontejner) {
        kontejner = document.createElement("div");
        kontejner.id = "toast-container";
        kontejner.style.cssText = `
            position: fixed;
            right: 25px;
            bottom: 25px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            gap: 12px;
            max-height: calc(100vh - 50px);
            overflow-y: auto;
        `;
        document.body.appendChild(kontejner);
    }

    return kontejner;
}

function napraviDiv(tekst, stil) {
    const element = document.createElement("div");
    element.textContent = tekst;
    element.style.cssText = stil;
    return element;
}

connection.on("ReceiveNotification", (message) => {
    let ponuda;

    try {
        ponuda = JSON.parse(message);
    } catch {
        ponuda = null;
    }

    const box = document.createElement("div");
    box.style.cssText = `
        position: relative;
        flex-shrink: 0;
        box-sizing: border-box;
        width: 300px;
        padding: 18px 40px 18px 20px;
        background: #253d35;
        color: white;
        border-radius: 12px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.25);
        font-family: Arial, sans-serif;
    `;

    const iks = document.createElement("button");
    iks.type = "button";
    iks.textContent = "×";
    iks.setAttribute("aria-label", "Zatvori obaveštenje");
    iks.style.cssText = `
        position: absolute;
        top: 8px;
        right: 10px;
        border: none;
        background: transparent;
        color: white;
        font-size: 22px;
        cursor: pointer;
    `;
    iks.addEventListener("click", (e) => {
        e.stopPropagation(); // da klik na iksić ne otvori ponudu
        box.remove();
    });
    box.appendChild(iks);

    if (ponuda && typeof ponuda === "object") {
        box.append(
            napraviDiv("🔔 Predlog za putovanje", "font-size:13px; opacity:0.8; margin-bottom:8px;"),
            napraviDiv(ponuda.naziv, "font-size:17px; font-weight:bold; margin-bottom:6px;"),
            napraviDiv(`📍 ${ponuda.destinacija}`, "margin-bottom:6px;"),
            napraviDiv(ponuda.opis, "font-size:13px; margin-bottom:10px;"),
            napraviDiv(`Cena: ${ponuda.cena}`, "font-weight:bold;")
        );

        const id = ponuda.id ?? ponuda.Id;
        if (id !== undefined && id !== null) {
            box.style.cursor = "pointer";
            box.addEventListener("click", () => {
                window.location.href = `detaljiPonude.html?id=${encodeURIComponent(id)}`;
            });
        }
    } else {
        box.appendChild(napraviDiv(`🔔 ${message}`, ""));
    }

    uzmiKontejner().appendChild(box);
});

connection.start().catch(console.error);

function posaljiObavestenje(message) {
    const params = new URLSearchParams({ message });
    return fetch(`http://localhost:5254/api/Notifications/send?${params}`, { method: "POST" })
        .catch(console.error);
}


