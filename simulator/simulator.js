
const http = require("http");

const SERVER_HOST = "localhost";
const SERVER_PORT = 3000;
const API_PATH = "/api/access";

// Simulated RFID cards
const cards = [
    "RFID_001",
    "RFID_002",
    "RFID_003",
    "RFID_004",
    "RFID_005"
];

function scanCard() {

    // Randomly select an RFID card
    const cardUID = cards[
        Math.floor(Math.random() * cards.length)
    ];

    const data = JSON.stringify({
        card_uid: cardUID
    });

    const options = {
        hostname: SERVER_HOST,
        port: SERVER_PORT,
        path: API_PATH,
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(data)
        }
    };

    const request = http.request(options, (response) => {

        let result = "";

        response.on("data", chunk => {
            result += chunk;
        });

        response.on("end", () => {

            console.log(
                `💳 Card: ${cardUID} | Server: ${response.statusCode} | ${result}`
            );

        });
    });

    request.on("error", error => {
        console.error("❌ Connection error:", error.message);
    });

    request.write(data);
    request.end();
}

console.log("🚀 RFID Simulator Started");
console.log("📡 Simulating card scans every 5 seconds...\n");

scanCard();

setInterval(scanCard, 5000);
