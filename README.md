# Smart Access Control System

A web-based RFID access control and security monitoring system built with **Node.js, Express.js, MySQL, and JavaScript**.

The project simulates RFID card scans, verifies authorization against a MySQL database, records access attempts, and provides a web dashboard for monitoring access activity.

## Features

- **RFID Simulation:** Simulates RFID card scans without requiring physical hardware.
- **Access Authorization:** Grants or denies access based on registered card permissions.
- **Card Management:** Register RFID cards and enable or disable authorization.
- **Access Logging:** Stores granted and denied access attempts in MySQL.
- **Monitoring Dashboard:** Displays access statistics, charts, and recent scan history.
- **Automatic Refresh:** Periodically updates dashboard information.

## Technologies Used

| Component | Technology |
|---|---|
| Backend | Node.js, Express.js |
| Database | MySQL |
| Frontend | HTML, CSS, JavaScript |
| Charts | Chart.js |
| API Testing | Postman |
| RFID Simulation | JavaScript |

## Project Structure

```text
smart-access-control/
│
├── backend/
│   ├── public/
│   │   ├── index.html
│   │   ├── style.css
│   │   └── script.js
│   ├── server.js
│   └── package.json
│
├── database/
│   └── smart_access_control.sql
│
├── simulator/
│   └── simulator.js
│
├── dashboard/
├── docs/
├── images/
├── .gitignore
└── README.md
```

## Database

**Database name:** `smart_access_control`

The project uses two main tables:

### 1. rfid_cards

Stores registered RFID cards and their authorization status.

| Column | Description |
|---|---|
| id | Unique card record ID |
| card_uid | RFID card identifier |
| owner_name | Card owner's name |
| is_authorized | Authorization status |
| created_at | Registration timestamp |

### 2. access_logs

Stores access attempts.

| Column | Description |
|---|---|
| id | Unique log ID |
| card_uid | Scanned RFID card identifier |
| access_status | GRANTED or DENIED |
| access_time | Access attempt timestamp |

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/0xoussema/smart-access-control.git
cd smart-access-control
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure the database

Create the database and tables by importing:

`database/smart_access_control.sql`

Alternatively, execute the SQL script using your MySQL management tool.

### 4. Configure the MySQL connection

Open `backend/server.js` and update the database credentials if necessary:

```javascript
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "smart_access_control"
});
```

### 5. Start the backend server

From the `backend` directory:

```bash
node server.js
```

The server will run at:

`http://localhost:3000`

### 6. Start the RFID simulator

Open another terminal from the project root:

```bash
cd simulator
node simulator.js
```

The simulator will periodically generate RFID scans and send them to the backend.

### 7. Open the dashboard

Visit:

[http://localhost:3000](http://localhost:3000)

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check server status |
| GET | `/api/cards` | Retrieve registered cards |
| POST | `/api/cards` | Register a new card |
| PATCH | `/api/cards/:card_uid` | Update card authorization |
| POST | `/api/access` | Process an RFID scan |
| GET | `/api/access-logs` | Retrieve access history |
| GET | `/api/access/latest` | Retrieve the latest access attempt |

## How It Works

1. The RFID simulator generates a card UID.
2. The simulator sends the card information to the backend through an HTTP request.
3. The backend checks the card against the MySQL database.
4. Authorized cards receive an access status of `GRANTED`.
5. Disabled or unknown cards receive an access status of `DENIED`.
6. Valid scan attempts are stored in the access logs.
7. The dashboard displays access statistics, card information, and access history.

## Future Improvements

- Integration with a physical RFID reader.
- ESP32-based access control hardware.
- Electronic door-lock and relay integration.
- Additional security and monitoring features.

## Author

**Oussema Ayari**

IT Graduate — Embedded Systems

GitHub: [@0xoussema](https://github.com/0xoussema)

---

*This project was developed as a software-based RFID access control and security monitoring simulation.*