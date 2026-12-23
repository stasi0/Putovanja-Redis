const groupId = "grupa1";
const organizerId = "organizator1";
let editingActivityId = null;

async function loadItinerary() {
    try {
        const response = await fetch(
            `http://localhost:5254/api/Itinerary/${groupId}`
        );

        const activities = await response.json();

        const container = document.getElementById("itinerary");
        container.innerHTML = "";

        activities.forEach(activity => {
            const div = document.createElement("div");

            div.innerHTML = `
                <h3>${activity.title}</h3>
                <p>${activity.description}</p>
                <p>${activity.date.split("T")[0]} u ${activity.time}</p>

                <button onclick="editActivity('${activity.id}')">
                    Izmeni
                </button>

                <button onclick="deleteActivity('${activity.id}')">
                    Obriši
                </button>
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
        await loadPolls();

    } catch (error) {
        console.error("Greška pri povezivanju:", error);
    }
}

startItineraryConnection();



document.getElementById("activityForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const activity = {
        ...(editingActivityId !== null ? { id: editingActivityId } : {}),
        groupId: groupId,
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        date: document.getElementById("date").value,
        time: document.getElementById("time").value,
        addedBy: organizerId
    };

    const isEditing = editingActivityId !== null;

    try {
        const response = await fetch(
            isEditing
                ? "http://localhost:5254/api/Itinerary/update"
                : "http://localhost:5254/api/Itinerary/add",
            {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(activity)
            }
        );

        if (response.ok) {
            alert(isEditing
                ? "Aktivnost je uspešno izmenjena!"
                : "Aktivnost je uspešno dodata!");

            document.getElementById("activityForm").reset();
            editingActivityId = null;
            await loadItinerary();
        } else {
            const errorText = await response.text();
            console.log("Greška sa backend-a:", errorText);
            alert("Greška: " + errorText);
        }
    } catch (error) {
        console.error(error);
    }
});


async function editActivity(activityId) {
    const response = await fetch(
        `http://localhost:5254/api/Itinerary/${groupId}`
    );

    const activities = await response.json();

    const activity = activities.find(a => a.id === activityId);

    if (!activity) {
        alert("Aktivnost nije pronađena.");
        return;
    }

    document.getElementById("title").value = activity.title;
    document.getElementById("description").value = activity.description;
    document.getElementById("date").value = activity.date.split("T")[0];
    document.getElementById("time").value = activity.time;

    editingActivityId = activityId;
}

async function deleteActivity(activityId) {
    const confirmed = confirm("Da li sigurno želiš da obrišeš ovu aktivnost?");

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:5254/api/Itinerary/delete?groupId=${groupId}&activityId=${activityId}`,
            {
                method: "DELETE"
            }
        );

        if (response.ok) {
            alert("Aktivnost je uspešno obrisana!");
            await loadItinerary();
        } else {
            alert("Greška pri brisanju aktivnosti.");
        }
    } catch (error) {
        console.error("Greška:", error);
    }
}

document.getElementById("newActivityButton").addEventListener("click", function() {
    editingActivityId = null;

    document.getElementById("activityForm").reset();
});


async function loadPolls() {
    try {
        const response = await fetch(
            "http://localhost:5254/api/Polls/all"
        );

        const polls = await response.json();

        const container = document.getElementById("polls");
        container.innerHTML = "";

        const groupPolls = polls.filter(poll => poll.groupId === groupId);

        if (groupPolls.length === 0) {
            container.textContent = "Još nema anketa za ovu grupu.";
            return;
        }

        groupPolls.forEach(poll => {
            const div = document.createElement("div");

            div.innerHTML = `
                <h3>${poll.title}</h3>
                <p>Status: ${poll.isActive ? "Aktivna" : "Zatvorena"}</p>
                <button onclick="viewPollResults('${poll.id}')">
                    Pogledaj rezultate
                </button>
            `;

            container.appendChild(div);
        });

    } catch (error) {
        console.error("Greška pri učitavanju anketa:", error);
    }
}

async function viewPollResults(pollId) {
    try {
        const response = await fetch(
            `http://localhost:5254/api/Polls/${pollId}/results`
        );

        const results = await response.json();

        const container = document.getElementById("pollResults");
        container.innerHTML = "<h3>Rezultati glasanja</h3>";

        for (const option in results) {
            const paragraph = document.createElement("p");

            paragraph.textContent =
                `${option}: ${results[option]} glasova`;

            container.appendChild(paragraph);
        }

    } catch (error) {
        console.error("Greška pri učitavanju rezultata:", error);
    }
}

