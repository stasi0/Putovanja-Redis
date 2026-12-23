const offerId = "15";
const userId = "user2";

const apiUrl = "http://localhost:5254/api/OfferViewers";

async function startViewing() {
    try {
        const response = await fetch(
            `${apiUrl}/start?offerId=${offerId}&userId=${userId}`,
            { method: "POST" }
        );

        if (!response.ok) {
            throw new Error("Greška pri povezivanju.");
        }

        document.getElementById("status").textContent =
            "Uspešno povezano sa ponudom!";
    }
    catch (error) {
        document.getElementById("status").textContent =
            "Greška: " + error.message;
    }
}

startViewing();

async function updateViewerCount() {
    try {
        const response = await fetch(
            `${apiUrl}/count?offerId=${offerId}`
        );

        const count = await response.json();

        document.getElementById("viewers").textContent =
            "Trenutni broj gledalaca: " + count;
    }
    catch (error) {
        console.log("Greška pri učitavanju broja gledalaca:", error);
    }
}

updateViewerCount();

setInterval(updateViewerCount, 5000);

async function sendHeartbeat() {
    try {
        await fetch(
            `${apiUrl}/heartbeat?offerId=${offerId}&userId=${userId}`,
            { method: "POST" }
        );
    }
    catch (error) {
        console.log("Greška pri slanju heartbeat zahteva:", error);
    }
}

setInterval(sendHeartbeat, 30000);

async function stopViewing() {
    try {
        await fetch(
            `${apiUrl}/stop?offerId=${offerId}&userId=${userId}`,
            {
                method: "DELETE",
                keepalive: true
            }
        );
    }
    catch (error) {
        console.log("Greška pri napuštanju ponude:", error);
    }
}

window.addEventListener("pagehide", stopViewing);

async function updateViewerList() {
    try {
        const response = await fetch(
            `${apiUrl}/viewers?offerId=${offerId}`
        );

        const viewers = await response.json();

        const list = document.getElementById("viewerList");

        list.innerHTML = "";

        viewers.forEach(user => {
            const item = document.createElement("li");
            item.textContent = user;
            list.appendChild(item);
        });
    }
    catch (error) {
        console.log("Greška pri učitavanju liste gledalaca:", error);
    }
}

updateViewerList();

setInterval(updateViewerList, 5000);

async function updateDailyViews() {
    try {
        const response = await fetch(
            `${apiUrl}/daily-views?offerId=${offerId}`
        );

        const count = await response.json();

        document.getElementById("dailyViews").textContent =
            "Ukupan broj pregleda danas: " + count;
    }
    catch (error) {
        console.log("Greška pri učitavanju dnevnih pregleda:", error);
    }
}

updateDailyViews();

setInterval(updateDailyViews, 5000);

const connection = new signalR.HubConnectionBuilder()
    .withUrl("http://localhost:5254/notificationHub")
    .withAutomaticReconnect()
    .build();

connection.on("ReceiveNotification", function (message) {
    const item = document.createElement("li");

    item.textContent = message;

    document.getElementById("notificationList").appendChild(item);
});

async function startNotificationConnection() {
    try {
        await connection.start();
        console.log("SignalR konekcija je uspostavljena.");
    } catch (error) {
        console.error("Greška pri povezivanju sa SignalR:", error);
    }
}

startNotificationConnection();