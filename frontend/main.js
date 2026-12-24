const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-navigation");

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Zatvori navigaciju" : "Otvori navigaciju"
        );
    });

    //zatvori mobilni meni nakon izbora stranice
    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navigation.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Otvori navigaciju");
        });
    });
}

//automatski prikaz tekuce godine u podnozju
const yearElement = document.querySelector("#current-year");
if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

console.log("Grupna putovanja — početna stranica je učitana.");
