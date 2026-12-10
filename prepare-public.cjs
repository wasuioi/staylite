const { copyFileSync, mkdirSync } = require("node:fs");
const path = require("node:path");

const root = __dirname;
const frontend = [
    "hotel-card.html",
    "hotel-detail.html",
    "booking-lookup.html",
    "search.js",
    "hotel-detail.js",
    "booking-lookup.js",
    "hotels.js",
    "work/build/hotel-search.js",
    "work/build/booking.js",
];

for (const file of frontend) {
    const destination = path.join(root, "public", file);
    mkdirSync(path.dirname(destination), { recursive: true });
    copyFileSync(path.join(root, file), destination);
}
