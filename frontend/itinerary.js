const groupId = "grupa1";

async function loadItinerary() {
    try {
        const response = await fetch(
            `http://localhost:5254/api/Itinerary/${groupId}`
        );

        const activities = await response.json();

        const container = document.getElementById("itinerary");
        container.innerHTML = "";

        if (activities.length === 0) {
            container.textContent = "Plan putovanja još uvek nema aktivnosti.";
            return;
        }

        activities.forEach(activity => {
            const div = document.createElement("div");

            div.innerHTML = `
                <h3>${activity.title}</h3>
                <p>${activity.description}</p>
                <p>${activity.date.split("T")[0]} u ${activity.time}</p>
            `;

            container.appendChild(div);
        });

    } catch (error) {
        console.error("Greška pri učitavanju plana:", error);
    }
}

const itineraryConnection = new signalR.HubConnectionBuilder()
    .withUrl("http://localhost:5254/notificationHub")
    .withAutomaticReconnect()
    .build();

itineraryConnection.on("ReceiveNotification", async (message) => {
    try {
        const notification = JSON.parse(message);

        if (
            notification.type === "itineraryUpdated" &&
            notification.groupId === groupId
        ) {
            await loadItinerary();
        }
    } catch (error) {
        console.error("Greška pri obradi obaveštenja:", error);
    }
});

async function startItineraryConnection() {
    try {
        await itineraryConnection.start();
        console.log("SignalR veza za plan putovanja je uspostavljena.");
        await loadItinerary();
    } catch (error) {
        console.error("Greška pri povezivanju:", error);
    }
}

startItineraryConnection();