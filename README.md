# Smart Access Control System

A web-based RFID access control and security monitoring system built with Node.js, Express, MySQL, and JavaScript.

The system simulates RFID card scans, checks authorization against a MySQL database, records access attempts, and provides a real-time monitoring dashboard.

## Features

- **RFID Simulation:** Simulates RFID card scans without requiring physical hardware.
- **Access Authorization:** Grants or denies access based on registered card permissions.
- **Card Management:** Register RFID cards and manage their authorization status.
- **Access Logging:** Stores granted and denied access attempts in MySQL.
- **Monitoring Dashboard:** Displays access statistics, charts, and recent scan history.
- **Automatic Refresh:** Updates dashboard information periodically.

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
│
├── simulator/
│   └── simulator.js
│
├── dashboard/
├── docs/
├── images/
└── README.md
```

## Database

Database name: `smart_access_control`

### Tables

**rfid_cards**
- id
- card_uid
- owner_name
- is_authorized
- created_at

**access_logs**
- id
- card_uid
- access_status
- access_time

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd smart-access-control
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure MySQL

Create a MySQL database named:

```sql
CREATE DATABASE smart_access_control;
```

Create the `rfid_cards` and `access_logs` tables using the SQL scripts in the `database` folder.

### 4. Configure the database connection

Update the MySQL credentials in `backend/server.js`:

```javascript
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "smart_access_control"
});
```

### 5. Start the backend

From the backend folder:

```bash
node server.js
```

The server runs at:

```text
http://localhost:3000
```

### 6. Start the RFID simulator

Open another terminal:

```bash
cd simulator
node simulator.js
```

### 7. Open the dashboard

Visit:

```text
http://localhost:3000
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cards` | Retrieve registered cards |
| POST | `/api/cards` | Register a new card |
| PATCH | `/api/cards/:card_uid` | Update card authorization |
| POST | `/api/access` | Process an RFID scan |
| GET | `/api/access-logs` | Retrieve access history |
| GET | `/api/access/latest` | Retrieve latest access attempt |

## Access Control Logic

1. The RFID simulator generates a card UID.
2. The simulator sends the UID to the backend.
3. The backend checks the card in the MySQL database.
4. Authorized cards receive `GRANTED`.
5. Disabled or unknown cards receive `DENIED`.
6. Every valid scan attempt is stored in the access logs.
7. The dashboard displays access statistics and history.

## Future Improvements

- Physical RFID reader integration.
- ESP32-based access control hardware.
- Door-lock and relay integration.
- Additional security and monitoring features.

## Author

**Oussema Ayari**

IT Graduate — Embedded Systems

GitHub: [0xoussema]


*This project was developed as a software-based RFID access control and monitoring simulation.*