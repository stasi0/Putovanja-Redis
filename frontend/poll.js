const params = new URLSearchParams(window.location.search);
const pollId = params.get("pollId");
const userId = "user1";

async function loadResults() {
    try {
        const response = await fetch(
            `http://localhost:5254/api/Polls/${pollId}/results`
        );

        const results = await response.json();

        const resultsList = document.getElementById("results");
        resultsList.innerHTML = "";

        for (const option in results) {
            const item = document.createElement("li");
            item.textContent = `${option}: ${results[option]} glasova`;
            resultsList.appendChild(item);
        }
    } catch (error) {
        console.error("Greška pri učitavanju rezultata:", error);
    }
}

async function vote(option) {
    const url = new URL(
        `http://localhost:5254/api/Polls/${pollId}/vote`
    );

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
    const response = await fetch(
        `http://localhost:5254/api/Polls/${pollId}`
    );

    const poll = await response.json();

    document.getElementById("pollTitle").textContent = poll.title;

    const closeButton = document.getElementById("closePollButton");

if (!poll.isActive) {
    document.getElementById("options").innerHTML = "Anketa je zatvorena.";
    closeButton.style.display = "none";
    return;
}

closeButton.style.display = "inline";

    const optionsDiv = document.getElementById("options");
    optionsDiv.innerHTML = "";

    poll.options.forEach(option => {
        const button = document.createElement("button");
        button.textContent = option;
        button.onclick = () => vote(option);
        optionsDiv.appendChild(button);
    });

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

        if (
            notification.type === "pollUpdated" &&
            notification.pollId === pollId
        ) {
            await loadPoll();
        }
    } catch (error) {
        console.error("Greška pri obradi obaveštenja:", error);
    }
});

async function startPollConnection() {
    try {
        await pollConnection.start();
        console.log("SignalR veza za ankete je uspostavljena.");
    } catch (error) {
        console.error("Greška pri povezivanju:", error);
    }
}

startPollConnection();



async function closePoll() {
    const response = await fetch(
        `http://localhost:5254/api/Polls/${pollId}/close`,
        { method: "POST" }
    );

    if (response.ok) {
        alert("Anketa je zatvorena.");
        await loadPoll();
    } else {
        alert(await response.text());
    }
}


document.getElementById("closePollButton").onclick = closePoll;