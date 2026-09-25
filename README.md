# Hospital Patient Record System

A web app for creating, viewing, searching, updating, and deleting patient records. The Express server serves the frontend from `public/` and exposes a REST API backed by PostgreSQL.

## Screenshot

![Patient Records application](docs/images/patient-records.png)

## Requirements

- Node.js and npm
- PostgreSQL

## Setup

1. Install the project dependencies:

   ```sh
   npm install
   ```

2. Create a PostgreSQL database and a `patients` table. The app expects these columns:

   ```sql
   CREATE TABLE patients (
     id SERIAL PRIMARY KEY,
     fs_name TEXT NOT NULL,
     ls_name TEXT NOT NULL,
     age INTEGER NOT NULL,
     gender TEXT,
     phone TEXT,
     disease TEXT,
     appointment DATE
   );
   ```

3. Create a `.env` file in the project root and set your database connection:

   ```dotenv
   DB_HOST=localhost
   DB_USER=your_postgres_user
   DB_PASSWORD=your_postgres_password
   DB_NAME=your_database_name
   DB_PORT=5432
   ```

   Keep database credentials out of source control.

## Run

Start the app with automatic restarts during development:

```sh
npm run dev
```

Start the app normally:

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000). Set `PORT` in `.env` to use a different server port.

## API

All patient endpoints are under `/patients`:

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/patients` | List all patients |
| `GET` | `/patients/search/:name` | Search first and last names |
| `POST` | `/patients` | Create a patient |
| `PUT` | `/patients/:id` | Update a patient |
| `DELETE` | `/patients/:id` | Delete a patient |

Create and update requests accept JSON with `fs_name`, `ls_name`, `age`, `gender`, `phone`, `disease`, and `appointment` fields.
