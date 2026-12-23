
async function loadPolls() {
    try {
        const response = await fetch(
            "http://localhost:5254/api/Polls/all"
        );

        const polls = await response.json();

        const pollList = document.getElementById("pollList");
        pollList.innerHTML = "";

        polls.forEach(poll => {
            const pollDiv = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = poll.title;

            const status = document.createElement("p");
            status.textContent = poll.isActive
                ? "Status: Aktivna"
                : "Status: Zatvorena";

            const openButton = document.createElement("button");
            openButton.textContent = "Otvori anketu";
            openButton.onclick = () => {
                window.location.href =
                    `poll.html?pollId=${poll.id}`;
            };

            pollDiv.appendChild(title);
            pollDiv.appendChild(status);
            pollDiv.appendChild(openButton);

            pollList.appendChild(pollDiv);
        });

    } catch (error) {
        console.error("Greška pri učitavanju anketa:", error);
    }
}

loadPolls();
