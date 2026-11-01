
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
const PORT = 3000;

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// =====================================
// MYSQL CONNECTION
// =====================================

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "smart_access_control"
});

db.connect((err) => {
    if (err) {
        console.error("❌ MySQL connection failed:", err.message);
        return;
    }

    console.log("✅ Connected to MySQL");
});

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
    res.send("🚀 Smart Access Control API is running!");
});

// =====================================
// RFID ACCESS CONTROL
// =====================================

app.post("/api/access", (req, res) => {

    if (!req.body) {
        return res.status(400).json({
            message: "Request body is missing"
        });
    }

    let { card_uid } = req.body;

    if (typeof card_uid !== "string") {
        return res.status(400).json({
            message: "A valid card UID is required"
        });
    }

    card_uid = card_uid.trim();

    if (!/^RFID_[A-Za-z0-9_-]{1,45}$/.test(card_uid)) {
        return res.status(400).json({
            message: "Invalid card UID format"
        });
    }

    const checkSql = `
        SELECT is_authorized
        FROM rfid_cards
        WHERE card_uid = ?
    `;

    db.query(checkSql, [card_uid], (err, results) => {

        if (err) {
            console.error("❌ Authorization check failed:", err.message);

            return res.status(500).json({
                message: "Authorization check failed"
            });
        }

        const isAuthorized =
            results.length > 0 &&
            Number(results[0].is_authorized) === 1;

        const accessStatus = isAuthorized
            ? "GRANTED"
            : "DENIED";

        const insertSql = `
            INSERT INTO access_logs (card_uid, access_status)
            VALUES (?, ?)
        `;

        db.query(
            insertSql,
            [card_uid, accessStatus],
            (insertErr, result) => {

                if (insertErr) {
                    console.error(
                        "❌ Database insert failed:",
                        insertErr.message
                    );

                    return res.status(500).json({
                        message: "Failed to save access attempt"
                    });
                }

                console.log(
                    `💳 Card: ${card_uid} | Access: ${accessStatus}`
                );

                res.status(201).json({
                    card_uid,
                    access_status: accessStatus,
                    log_id: result.insertId
                });
            }
        );
    });
});

// =====================================
// GET ACCESS HISTORY
// =====================================

app.get("/api/access-logs", (req, res) => {

    const sql = `
        SELECT *
        FROM access_logs
        ORDER BY access_time DESC
        LIMIT 100
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error("❌ Fetch failed:", err.message);

            return res.status(500).json({
                message: "Failed to fetch access logs"
            });
        }

        res.json(results);
    });
});

// =====================================
// GET LATEST ACCESS ATTEMPT
// =====================================

app.get("/api/access/latest", (req, res) => {

    const sql = `
        SELECT *
        FROM access_logs
        ORDER BY access_time DESC
        LIMIT 1
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error("❌ Fetch latest failed:", err.message);

            return res.status(500).json({
                message: "Failed to fetch latest access"
            });
        }

        res.json(results[0] || null);
    });
});

// =====================================
// GET ALL REGISTERED CARDS
// =====================================

app.get("/api/cards", (req, res) => {

    const sql = `
        SELECT *
        FROM rfid_cards
        ORDER BY created_at DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error("❌ Failed to fetch cards:", err.message);

            return res.status(500).json({
                message: "Failed to fetch cards"
            });
        }

        res.json(results);
    });
});

// =====================================
// REGISTER A NEW RFID CARD
// =====================================

app.post("/api/cards", (req, res) => {

    if (!req.body) {
        return res.status(400).json({
            message: "Request body is missing. Send JSON data."
        });
    }

    const { card_uid, owner_name } = req.body;

    if (
        typeof card_uid !== "string" ||
        !/^RFID_[A-Za-z0-9_-]{1,45}$/.test(card_uid.trim()) ||
        typeof owner_name !== "string" ||
        owner_name.trim().length < 1 ||
        owner_name.trim().length > 100
    ) {
        return res.status(400).json({
            message: "Valid card UID and owner name are required"
        });
    }

    const sql = `
        INSERT INTO rfid_cards
        (card_uid, owner_name, is_authorized)
        VALUES (?, ?, TRUE)
    `;

    db.query(
        sql,
        [card_uid.trim(), owner_name.trim()],
        (err, result) => {

            if (err) {

                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(409).json({
                        message: "This RFID card is already registered"
                    });
                }

                console.error(
                    "❌ Card registration failed:",
                    err.message
                );

                return res.status(500).json({
                    message: "Failed to register card"
                });
            }

            console.log(
                `✅ New card registered: ${card_uid.trim()}`
            );

            res.status(201).json({
                message: "Card registered successfully",
                card_uid: card_uid.trim(),
                owner_name: owner_name.trim(),
                is_authorized: true
            });
        }
    );
});

// =====================================
// UPDATE CARD AUTHORIZATION
// =====================================

app.patch("/api/cards/:card_uid", (req, res) => {

    if (!req.body) {
        return res.status(400).json({
            message: "Request body is missing"
        });
    }

    const { card_uid } = req.params;
    const { is_authorized } = req.body;

    if (
        !/^RFID_[A-Za-z0-9_-]{1,45}$/.test(card_uid) ||
        ![true, false, 1, 0].includes(is_authorized)
    ) {
        return res.status(400).json({
            message: "Valid card UID and authorization status are required"
        });
    }

    const sql = `
        UPDATE rfid_cards
        SET is_authorized = ?
        WHERE card_uid = ?
    `;

    db.query(
        sql,
        [is_authorized ? 1 : 0, card_uid],
        (err, result) => {

            if (err) {
                console.error("❌ Card update failed:", err.message);

                return res.status(500).json({
                    message: "Failed to update card"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Card not found"
                });
            }

            console.log(
                `🔐 Card: ${card_uid} | Authorized: ${Boolean(is_authorized)}`
            );

            res.json({
                message: "Card authorization updated",
                card_uid,
                is_authorized: Boolean(is_authorized)
            });
        }
    );
});

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
