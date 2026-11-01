
const API_URL = "/api/access-logs";

let accessChart = null;

// =====================================
// FETCH ACCESS LOGS
// =====================================

async function fetchAccessLogs() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch access logs");
        }

        const logs = await response.json();

        updateSystemStatus(true);
        updateStatistics(logs);
        updateChart(logs);
        updateTable(logs);

    } catch (error) {

        updateSystemStatus(false);

        console.error("❌ Error fetching access logs:", error);
    }
}

// =====================================
// SYSTEM STATUS
// =====================================

function updateSystemStatus(online) {

    const statusText = document.getElementById("system-status");
    const statusDot = document.getElementById("status-dot");

    if (online) {

        statusText.textContent = "System ONLINE";
        statusDot.style.background = "#16a34a";

    } else {

        statusText.textContent = "System OFFLINE";
        statusDot.style.background = "#dc2626";
    }
}

// =====================================
// STATISTICS
// =====================================

function updateStatistics(logs) {

    const total = logs.length;

    const granted = logs.filter(
        log => log.access_status === "GRANTED"
    ).length;

    const denied = logs.filter(
        log => log.access_status === "DENIED"
    ).length;

    document.getElementById("total-attempts").textContent = total;

    document.getElementById("granted-count").textContent = granted;

    document.getElementById("denied-count").textContent = denied;
}

// =====================================
// ACCESS CHART
// =====================================

function updateChart(logs) {

    const granted = logs.filter(
        log => log.access_status === "GRANTED"
    ).length;

    const denied = logs.filter(
        log => log.access_status === "DENIED"
    ).length;

    if (accessChart) {
        accessChart.destroy();
    }

    accessChart = new Chart(
        document.getElementById("accessChart"),
        {
            type: "doughnut",

            data: {
                labels: ["Granted", "Denied"],

                datasets: [{
                    data: [granted, denied],
                    backgroundColor: ["#16a34a", "#dc2626"],
                    borderWidth: 0
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );
}

// =====================================
// ACCESS HISTORY TABLE
// =====================================

function updateTable(logs) {

    const table = document.getElementById("access-table");

    table.innerHTML = "";

    if (logs.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="4">No access records available.</td>
            </tr>
        `;

        return;
    }

    logs.forEach(log => {

        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = log.id;

        const cardCell = document.createElement("td");
        cardCell.textContent = log.card_uid;

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = "badge " +
            (log.access_status === "GRANTED" ? "granted" : "denied");

        badge.textContent = log.access_status;
        statusCell.appendChild(badge);

        const timeCell = document.createElement("td");
        timeCell.textContent = new Date(
            log.access_time
        ).toLocaleString();

        row.appendChild(idCell);
        row.appendChild(cardCell);
        row.appendChild(statusCell);
        row.appendChild(timeCell);

        table.appendChild(row);
    });
}

// =====================================
// INITIAL LOAD
// =====================================

fetchAccessLogs();

// =====================================
// AUTO REFRESH EVERY 5 SECONDS
// =====================================

setInterval(fetchAccessLogs, 5000);

// =====================================
// RFID CARD MANAGEMENT
// =====================================

const cardForm = document.getElementById("card-form");
const cardsTable = document.getElementById("cards-table");
const cardMessage = document.getElementById("card-message");

// Fetch and display registered cards
async function fetchCards() {

    try {

        const response = await fetch("/api/cards");

        if (!response.ok) {
            throw new Error("Failed to fetch cards");
        }

        const cards = await response.json();

        cardsTable.replaceChildren();

        cards.forEach(card => {

            const row = document.createElement("tr");

            const uidCell = document.createElement("td");
            uidCell.textContent = card.card_uid;

            const ownerCell = document.createElement("td");
            ownerCell.textContent = card.owner_name;

            const statusCell = document.createElement("td");
            statusCell.textContent =
                Number(card.is_authorized) === 1
                    ? "Authorized"
                    : "Disabled";

            const actionCell = document.createElement("td");

            const button = document.createElement("button");

            const isAuthorized =
                Number(card.is_authorized) === 1;

            button.textContent = isAuthorized
                ? "Disable"
                : "Enable";

            button.className = isAuthorized
                ? "card-action disable"
                : "card-action enable";

            button.addEventListener("click", () => {
                updateCardAuthorization(
                    card.card_uid,
                    !isAuthorized
                );
            });

            actionCell.appendChild(button);

            row.append(
                uidCell,
                ownerCell,
                statusCell,
                actionCell
            );

            cardsTable.appendChild(row);

        });

    } catch (error) {

        console.error("Card loading error:", error);

    }
}


// Register a new RFID card
cardForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const cardUID = document
        .getElementById("card-uid")
        .value.trim();

    const ownerName = document
        .getElementById("owner-name")
        .value.trim();

    try {

        const response = await fetch("/api/cards", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                card_uid: cardUID,
                owner_name: ownerName
            })

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Registration failed"
            );
        }

        cardMessage.textContent =
            "Card registered successfully!";

        cardMessage.className = "success";

        cardForm.reset();

        fetchCards();

    } catch (error) {

        cardMessage.textContent = error.message;
        cardMessage.className = "error";

    }

});


// Enable or disable an RFID card
async function updateCardAuthorization(cardUID, isAuthorized) {

    try {

        const response = await fetch(
            `/api/cards/${encodeURIComponent(cardUID)}`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    is_authorized: isAuthorized
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Card update failed"
            );
        }

        cardMessage.textContent =
            `Card ${cardUID} updated successfully!`;

        cardMessage.className = "success";

        fetchCards();

    } catch (error) {

        cardMessage.textContent = error.message;
        cardMessage.className = "error";

    }

}


// Initial card loading
fetchCards();

// Refresh registered cards every 5 seconds
setInterval(fetchCards, 5000);
