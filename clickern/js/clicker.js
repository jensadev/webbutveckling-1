/* ===== DITT SPEL =====
 * Allt du behöver ändra står i den här delen.
 */

// Siffrorna: så här börjar spelet
let money = 0;
let moneyPerClick = 1;
let moneyPerSecond = 0;

// Orden
const currency = "benbitar";
const emptyText = "Inget ännu. Gräv och köp din första uppgradering!";

// Butiken: varje rad blir ett kort.
// baseCost är första priset. perSecond ger mer varje sekund, perClick ger mer för varje klick.
const upgrades = [
    { name: "Sop", baseCost: 10, perSecond: 1, perClick: 0 },
    { name: "Kvalitetsspade", baseCost: 50, perSecond: 0, perClick: 2 },
    { name: "Skottkärra", baseCost: 100, perSecond: 10, perClick: 0 },
    { name: "Grävmaskin", baseCost: 1000, perSecond: 100, perClick: 0 },
];

// Achievements: visas efter så många klick (requiredClicks) eller så många köp (requiredUpgrades)
const achievements = [
    { description: "Klickare, med licens att klicka!", requiredClicks: 10 },
    { description: "Tac-2 god!", requiredClicks: 10000 },
    { description: "Museet är redo att öppna, grattis!", requiredUpgrades: 1 },
    { description: "Nu börjar det likna något, fortsätt gräva!", requiredUpgrades: 10 },
];

/* ===== MOTORN =====
 * Härifrån och ned fungerar spelet som det är. Läs gärna, men du behöver inte ändra något.
 */

// När någon klickar på den stora knappen
document.querySelector("#game-button").addEventListener("click", () => {
    money += moneyPerClick;
    numberOfClicks += 1;
});

// När någon klickar på Börja om laddas sidan om, och då gäller värdena överst i filen igen
document.querySelector("#restart-button").addEventListener("click", () => {
    if (confirm("Vill du börja om från början?")) {
        location.reload();
    }
});

// Utan den här raden visar iPhone inte :active när någon trycker på en knapp
document.body.addEventListener("touchstart", () => {});

// Platserna i index.html som koden fyller. Ändrar du ett id där måste du ändra det här också.
const moneyTracker = document.querySelector("#money");
const mpcTracker = document.querySelector("#mpc"); // money per click
const mpsTracker = document.querySelector("#mps"); // money per second
const ownedList = document.querySelector("#owned-list");
const upgradeList = document.querySelector("#upgrade-list");
const toasts = document.querySelector("#toasts");
const fanfare = document.querySelector("#fanfar");

// Det spelet håller reda på själv
let numberOfClicks = 0;
let acquiredUpgrades = 0;
let last = 0; // när den senaste sekundens inkomst kom
upgrades.forEach((upgrade) => {
    upgrade.owned = 0;
});

// Räknar ut priset: 50 % dyrare för varje köp
function upgradeCost(upgrade) {
    return Math.ceil(upgrade.baseCost * 1.5 ** upgrade.owned);
}

// Gör ett kort i butiken
function createCard(upgrade) {
    const card = document.createElement("button");
    card.type = "button";
    card.classList.add("card");

    const title = document.createElement("span");
    title.classList.add("title");
    title.textContent = upgrade.name;
    if (upgrade.perSecond > 0) {
        title.textContent += `, +${upgrade.perSecond} per sekund`;
    }
    if (upgrade.perClick > 0) {
        title.textContent += `, +${upgrade.perClick} per klick`;
    }

    const cost = document.createElement("span");
    cost.textContent = `Köp för ${upgradeCost(upgrade)} ${currency}`;

    card.addEventListener("click", () => {
        buy(upgrade);
        cost.textContent = `Köp för ${upgradeCost(upgrade)} ${currency}`;
    });

    card.append(title, cost);
    return card;
}

// Köper en sak, om spelaren har råd
function buy(upgrade) {
    const cost = upgradeCost(upgrade);
    if (money < cost) {
        return;
    }
    money -= cost;
    upgrade.owned += 1;
    acquiredUpgrades += 1;
    moneyPerSecond += upgrade.perSecond;
    moneyPerClick += upgrade.perClick;
    renderOwned();
    toast(`Du köpte ${upgrade.name}!`, "success");
}

// Visar det spelaren äger
function renderOwned() {
    ownedList.replaceChildren();
    upgrades.forEach((upgrade) => {
        if (upgrade.owned > 0) {
            const li = document.createElement("li");
            li.textContent = `${upgrade.name} ×${upgrade.owned}`;
            ownedList.append(li);
        }
    });
    if (acquiredUpgrades === 0) {
        const li = document.createElement("li");
        li.textContent = emptyText;
        ownedList.append(li);
    }
}

// Skriver ut siffrorna, och stänger av de kort som spelaren inte har råd med
function render() {
    moneyTracker.textContent = money;
    mpcTracker.textContent = moneyPerClick;
    mpsTracker.textContent = moneyPerSecond;
    mpsTracker.classList.toggle("active", moneyPerSecond > 0);
    upgradeList.querySelectorAll(".card").forEach((card, index) => {
        card.disabled = money < upgradeCost(upgrades[index]);
    });
}

// Ger en achievement när spelaren har klickat eller köpt tillräckligt
function checkAchievements() {
    achievements.forEach((achievement) => {
        const enoughClicks = numberOfClicks >= achievement.requiredClicks;
        const enoughUpgrades = acquiredUpgrades >= achievement.requiredUpgrades;
        if (!achievement.acquired && (enoughClicks || enoughUpgrades)) {
            achievement.acquired = true;
            toast(achievement.description, "achievement");
            fanfare.play().catch(() => {}); // webbläsaren stoppar ljudet före det första klicket
        }
    });
}

// Visar en toast i 2000 millisekunder. type blir dess klass i style.css
function toast(text, type) {
    const p = document.createElement("p");
    p.classList.add(type);
    p.textContent = text;
    toasts.append(p);
    setTimeout(() => p.remove(), 2000);
}

// Spelets hjärta: körs ungefär 60 gånger i sekunden
function step(timestamp) {
    if (timestamp >= last + 1000) {
        money += moneyPerSecond;
        last = timestamp;
    }
    checkAchievements();
    render();
    requestAnimationFrame(step);
}

// Start
upgrades.forEach((upgrade) => {
    upgradeList.append(createCard(upgrade));
});
renderOwned();
requestAnimationFrame(step);
