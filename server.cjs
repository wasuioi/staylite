const express = require("express");
const cors = require("cors");
const app = express();
app.use("/bookings", cors({ origin: "http://127.0.0.1:5500"}));

app.get("/ready", (request, response) => {
    response.json({status : "ok"});
});

app.use(express.json());

function isCalendarDate(value){
    const date = new Date(value);

    if(Number.isNaN(date.getTime())){
        return false;
    }

    const dateText = date.toISOString().slice(0,10);
    return dateText === value;
}

app.post("/bookings",(request,response) => {
    if(request.body === undefined){
        return response.status(400).json({error : "Missing booking body"})
    }
    const guestCount = request.body.guestCount;
    const guestName = request.body.guestName;
    const checkIn = request.body.checkIn;
    const checkOut = request.body.checkOut;

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if(typeof checkIn !== "string" || typeof checkOut !== "string" || !datePattern.test(checkIn) || !datePattern.test(checkOut) || checkOut <= checkIn){
        return response.status(400).json({error: "Invalid check-in date or check-out date"
        });
    }
    if(!isCalendarDate(checkIn) || !isCalendarDate(checkOut)){
        return response.status(400).json({error: "Invalid calendar date"
        });
    }

    if(typeof guestName !== "string" || guestName.trim() === ""){
        return response.status(400).json({error: "Invalid guest name"
        });
    }

    if(!Number.isInteger(guestCount) || guestCount < 1){
        return response.status(400).json({ error: "Invalid guest count"
        });
    }
    response.json(request.body);
});

app.listen(3000, "127.0.0.1");