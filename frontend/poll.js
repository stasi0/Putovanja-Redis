const pollId = new URLSearchParams(window.location.search).get("pollId");
const API = `http://localhost:5254/api/Polls/${pollId}`;

let userId = localStorage.getItem("pollUserId");
if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem("pollUserId", userId);
}

async function loadResults() {
    try {
        const response = await fetch(`${API}/results`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        prikaziRezultate(document.getElementById("results"), await response.json());
    } catch (error) {
        console.error("Greška pri učitavanju rezultata:", error);
    }
}

async function vote(option) {
    const url = new URL(`${API}/vote`);
    url.searchParams.append("userId", userId);
    url.searchParams.append("option", option);

    const response = await fetch(url, { method: "POST" });
    if (!response.ok) {
        alert(await response.text());
        return;
    }
    await loadResults();
}

async function loadPoll() {
    const response = await fetch(API);
    if (!response.ok) {
        document.getElementById("options").textContent = "Anketa nije pronađena.";
        return;
    }
    const poll = await response.json();

    document.getElementById("pollTitle").textContent = poll.title;
    const optionsDiv = document.getElementById("options");
    optionsDiv.replaceChildren();

    if (poll.isActive) {
        poll.options.forEach(option => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "poll-option";
            button.textContent = option;
            button.onclick = () => vote(option);
            optionsDiv.appendChild(button);
        });
    } else {
        optionsDiv.textContent = "Anketa je zatvorena.";
    }

    await loadResults();
}

loadPoll();

const pollConnection = new signalR.HubConnectionBuilder()
    .withUrl("http://localhost:5254/notificationHub")
    .withAutomaticReconnect()
    .build();

pollConnection.on("ReceiveNotification", async (message) => {
    try {
        const notification = JSON.parse(message);
        if (notification.type === "pollUpdated" && notification.pollId === pollId) {
            await loadPoll();
        }
    } catch (error) {
        console.error("Greška pri obradi obaveštenja:", error);
    }
});

pollConnection.start().catch(error => console.error("Greška pri povezivanju:", error));