# StayLite

StayLite is a full-stack learning project inspired by public hotel search and booking features on Agoda. With sample hotel data, you can search for a stay, save a reservation in PostgreSQL, and look it up later by its booking ID.

## Features

- Search for hotels by city and filter by maximum nightly price or availability.
- View hotel details and calculate the number of nights and estimated cost from the selected dates.
- Submit a booking to an Express API that validates the request and saves it to PostgreSQL.
- Display the generated booking ID, validation errors, or a connection error.
- Look up a saved booking by ID to see the guest count and stay dates.

The frontend uses HTML, CSS, and JavaScript, with TypeScript for the search and stay duration logic. The backend uses Node.js, Express, and the `pg` driver.

## Run locally on Windows

**Prerequisites:** Node.js and npm, a running PostgreSQL server, and pgAdmin or another SQL client.

### 1. Install dependencies and build

Open PowerShell in the repository folder and run:

```powershell
npm.cmd ci
npm.cmd run build
```

The build compiles the TypeScript modules and copies the HTML and browser JavaScript into `public/`. Run it again after changing frontend files.

### 2. Create the database

In pgAdmin, create a database named `staylite_dev`. Open its **Query Tool** and run the SQL in [db/schema.sql](db/schema.sql) to create the `bookings` table. Skip this step if the database already has the table.

### 3. Start the booking API

Set the connection options in PowerShell before starting the server. This example uses a local PostgreSQL instance on port `5432` with the `postgres` user. Adjust the settings to match your installation.

```powershell
$env:PGHOST = "127.0.0.1"
$env:PGPORT = "5432"
$env:PGDATABASE = "staylite_dev"
$env:PGUSER = "postgres"
$env:PGPASSWORD = (Get-Credential -UserName $env:PGUSER -Message "PostgreSQL password").GetNetworkCredential().Password

npm.cmd start
```

Enter your PostgreSQL password when prompted. PowerShell passes it to the server through an environment variable. Keep database credentials out of files committed to Git.

Open [the readiness endpoint](http://127.0.0.1:3000/ready). A response of `{"status":"ok"}` confirms the API can query PostgreSQL. Leave the server running while you use the app.

### 4. Create and look up a test booking

Visit [the hotel search page](http://127.0.0.1:3000/). Express serves the frontend and booking API from the same origin.

1. Enter `Bangkok`, select check-in and check-out dates, and search. Open **Siam** from the results.
2. Enter a sample guest name, a guest count, and a check-out date after the check-in date. Submit the form.
3. Copy the booking ID shown on the page. Return to the search page and follow **ค้นหาการจอง** (Booking lookup). Enter the ID and verify that the page displays the guest count and both stay dates.

To check the record directly in PostgreSQL, run the query below in pgAdmin and replace `123` with the booking ID.

```sql
SELECT id, hotel_id, guest_name, guest_count, check_in, check_out
FROM bookings
WHERE id = 123;
```

## API

| Method and path | Behavior |
| --- | --- |
| `GET /ready` | Returns `200` if a test query succeeds or `503` if the database check fails. |
| `POST /bookings` | Accepts JSON with `hotelId`, `guestName`, `guestCount`, `checkIn`, and `checkOut`. Dates use `YYYY-MM-DD`. Returns `201` with the generated `id` after saving the booking. |
| `GET /bookings/:id` | Returns `200` with `id`, `hotel_id`, `guest_count`, `check_in`, and `check_out`. Dates use `YYYY-MM-DD`. Returns `400` for an invalid ID or `404` if no booking matches. |

The first version covers the flow from hotel search to booking lookup. React is planned for a later learning milestone.

## Vercel deployment

Connect the repository to Vercel using the Express preset. Connect a separate PostgreSQL database, run [db/schema.sql](db/schema.sql) once, and set its pooled connection string as `DATABASE_URL`. Open `/ready` to confirm the API can query the bookings table.

The public demo uses sample hotels and saves a fixed demo guest name. Booking lookup returns the reservation ID, hotel ID, guest count, and stay dates.
