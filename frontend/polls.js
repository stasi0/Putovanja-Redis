async function loadPolls() {
    const pollList = document.getElementById("pollList");

    try {
        const response = await fetch("http://localhost:5254/api/Polls/all");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const polls = await response.json();
        pollList.replaceChildren();

        if (polls.length === 0) pollList.textContent = "Još nema anketa.";

        for (const poll of polls) {
            const card = document.createElement("article");
            card.className = "poll-card";

            const status = document.createElement("span");
            status.className = poll.isActive ? "poll-status" : "poll-status closed";
            status.textContent = poll.isActive ? "Aktivna" : "Zatvorena";

            const title = document.createElement("h2");
            title.textContent = poll.title;

            const results = document.createElement("div");
            results.textContent = "Učitavanje rezultata...";

            const button = document.createElement("button");
            button.type = "button";
            button.className = "poll-btn";
            button.textContent = "Otvori anketu";
            button.onclick = () => {
                window.location.href = `poll.html?pollId=${encodeURIComponent(poll.id)}`;
            };

            card.append(status, title, results, button);
            pollList.appendChild(card);

            try {
                const r = await fetch(`http://localhost:5254/api/Polls/${poll.id}/results`);
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                prikaziRezultate(results, await r.json());
            } catch (error) {
                console.error(error);
                results.textContent = "Rezultati trenutno nisu dostupni.";
            }
        }
    } catch (error) {
        console.error("Greška pri učitavanju anketa:", error);
        pollList.textContent = "Ankete nisu dostupne. Proveri da li je backend pokrenut.";
    }
}

loadPolls();