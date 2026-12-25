function prikaziRezultate(kontejner, results) {
    const ukupno = Object.values(results).reduce((zbir, g) => zbir + Number(g), 0);
    kontejner.replaceChildren();

    const info = document.createElement("p");
    info.className = "poll-total";
    info.textContent = `Ukupno glasova: ${ukupno}`;
    kontejner.appendChild(info);

    for (const [opcija, glasovi] of Object.entries(results)) {
        const procenat = ukupno > 0 ? Math.round((Number(glasovi) / ukupno) * 100) : 0;

        const red = document.createElement("div");
        red.className = "poll-result";

        const linija = document.createElement("div");
        linija.className = "poll-result-line";
        const naziv = document.createElement("strong");
        naziv.textContent = opcija;
        const broj = document.createElement("span");
        broj.textContent = `${glasovi} glasova (${procenat}%)`;
        linija.append(naziv, broj);

        const traka = document.createElement("div");
        traka.className = "poll-bar";
        const popuna = document.createElement("span");
        popuna.style.width = `${procenat}%`;
        traka.appendChild(popuna);

        red.append(linija, traka);
        kontejner.appendChild(red);
    }
}