const express = require("express");
const cors = require("cors");
const path = require("node:path");
const app = express();
app.disable("x-powered-by");
app.use("/bookings", cors({ origin: "http://127.0.0.1:5500"}));

const { Pool } = require("pg")
const pool = new Pool({
    connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
    connectionTimeoutMillis: 5000,
    max: 5,
});

app.get("/", (_request, response) => response.redirect("/hotel-card.html"));
app.use(express.static(path.join(__dirname, "public")));


app.get("/ready", async (request, response) => {
    try {
        await pool.query("SELECT 1 FROM bookings LIMIT 1");
        response.json({status : "ok"});
    }catch (error){
        return response.status(503).json({ status: "database unavailable"});
    }
});

app.use("/bookings", (_request, response, next) => {
    response.set("Cache-Control", "no-store");
    next();
});
app.use(express.json({ limit: "4kb" }));

function isCalendarDate(value){
    const date = new Date(value);

    if(Number.isNaN(date.getTime())){
        return false;
    }

    const dateText = date.toISOString().slice(0,10);
    return dateText === value;
}

app.post("/bookings", async (request,response) => {
    if(!request.body || typeof request.body !== "object" || Array.isArray(request.body)){
        return response.status(400).json({error : "Missing booking body"})
    }
    const hotelId = request.body.hotelId;
    const guestName = request.body.guestName;
    const guestCount = request.body.guestCount;
    const checkIn = request.body.checkIn;
    const checkOut = request.body.checkOut;

    if(!Number.isInteger(hotelId) || hotelId < 1){
        return response.status(400).json({error: "Invalid hotel id"});
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if(typeof checkIn !== "string" || typeof checkOut !== "string" || !datePattern.test(checkIn) || !datePattern.test(checkOut) || checkOut <= checkIn){
        return response.status(400).json({error: "Invalid check-in date or check-out date"
        });
    }
    if(!isCalendarDate(checkIn) || !isCalendarDate(checkOut)){
        return response.status(400).json({error: "Invalid calendar date"
        });
    }

    if(typeof guestName !== "string" || guestName.trim() === "" || guestName.length > 100){
        return response.status(400).json({error: "Invalid guest name"
        });
    }

    if(!Number.isInteger(guestCount) || guestCount < 1){
        return response.status(400).json({ error: "Invalid guest count"
        });
    }
    try {
        const savedName = process.env.VERCEL ? "Demo Guest" : guestName.trim();
        const values = [hotelId, savedName, guestCount, checkIn, checkOut];
        const result = await pool.query(
            "INSERT INTO bookings (hotel_id, guest_name, guest_count, check_in, check_out) VALUES ($1,$2,$3,$4,$5) RETURNING id;",
            values
        );
        return response.status(201).json(result.rows[0]);
    }catch (error){
        return response.status(500).json({error: "Could not save booking"});
    }
});

app.get("/bookings/:id", async (request, response) => {
    const bookingId = Number(request.params.id);
    if(!Number.isInteger(bookingId) || bookingId < 1){
        return response.status(400).json({error: "Invalid booking ID"});
    }
    try{
        const result = await pool.query("SELECT id, hotel_id, guest_count, to_char(check_in, 'YYYY-MM-DD') AS check_in, to_char(check_out, 'YYYY-MM-DD') AS check_out FROM bookings WHERE id = $1",[bookingId]);
        if(result.rows.length === 0){
            return response.status(404).json({error: "Booking not found"});
        }
        return response.json(result.rows[0]);
    } catch (error) {
        return response.status(500).json({error: "Could not load booking"});
    }
})

if (require.main === module) {
    app.listen(Number(process.env.PORT || 3000), "127.0.0.1");
}

module.exports = app;
