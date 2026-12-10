import { hotels } from "./hotels.js"
import { calculateNights } from "./work/build/booking.js"

const bookingPath = location.port === "5500" && location.hostname === "127.0.0.1"
    ? "http://127.0.0.1:3000/bookings"
    : "/bookings";

const hotelName = document.querySelector("#hotel-name")
const hotelCity = document.querySelector("#hotel-city")
const hotelPrice = document.querySelector("#hotel-price")
const hotelAvailability = document.querySelector("#hotel-availability")
const bookingForm = document.querySelector("#booking-form")
const guestNameInput = document.querySelector("#guest-name")
const guestCountInput = document.querySelector("#guest-count")
const bookingSummary = document.querySelector("#booking-summary")
const checkInInput = document.querySelector("#booking-check-in")
const checkOutInput = document.querySelector("#booking-check-out")

const params = new URLSearchParams(window.location.search)
const hotelId = params.get("id")
let selectedHotel

// console.log(hotelId)
// console.log(typeof hotelId)

if(hotelId === null || hotelId.trim() === ""){
    hotelName.textContent = "ไม่ได้ระบุที่พัก"
} else {
    const selectedId = Number(hotelId)
    selectedHotel = hotels.find((hotel) => hotel.id === selectedId)

    if(selectedHotel === undefined){
        hotelName.textContent = "ไม่พบที่พัก"
    } else {
        hotelName.textContent = selectedHotel.name
        hotelCity.textContent = selectedHotel.city
        hotelPrice.textContent = `${selectedHotel.price} บาทต่อคืน`
        hotelAvailability.textContent = selectedHotel.available ? "มีห้องว่าง" : "ห้องเต็ม"
        if(selectedHotel.available){
            bookingForm.hidden = false;
        }
    }
    // console.log(selectedHotel)
}

checkInInput.addEventListener("change", () => {
    const nextDate = checkInInput.valueAsDate

    if(nextDate === null){
        checkOutInput.min="";
        return;
    }

    nextDate.setUTCDate(nextDate.getUTCDate() + 1)
    checkOutInput.min = nextDate.toISOString().slice(0,10)

    if (checkOutInput.value !== "" &&
        checkOutInput.value < checkOutInput.min){
        checkOutInput.value = ""
    }
})

bookingForm.addEventListener("submit", async (event) =>{
    event.preventDefault();

    if(selectedHotel === undefined || !selectedHotel.available){
        bookingSummary.textContent = "ที่พักนี้ไม่พร้อมจอง"
        return
    }
    // console.log(selectedHotel.price)
    const guestName = guestNameInput.value.trim()
    const guestCount = guestCountInput.valueAsNumber
    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;

    if(guestName === ""){
        bookingSummary.textContent = "กรุณากรอกชื่อผู้จอง"
        return
    }

    const booking = {
        hotelId: selectedHotel.id,
        guestName,
        guestCount,
        checkIn,
        checkOut
    }

    const nights = calculateNights(booking)

    if(nights === undefined){
        bookingSummary.textContent = "กรุณาตรวจสอบวันเข้าพักและวันออก"
        return
    }

    let bookingId
    const bookingJson = JSON.stringify(booking)
    try {
        const result = await fetch(bookingPath, {
            method: "post",
            headers: {"Content-Type" : "application/json" },
            body: bookingJson
        });
        // console.log(result.status)
        // console.log(result.ok)
        const data = await result.json()

        if(!result.ok){
            bookingSummary.textContent = data.error
            return
        }
        bookingId = data.id
    } catch (error) {
        bookingSummary.textContent = "ติดต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่"
        return
    }

    const totalPrice = nights * selectedHotel.price

    // console.log(nights);

    bookingSummary.textContent =
    `รหัสเลขการจอง ${bookingId} ผู้จอง ${guestName} จำนวน ${guestCount} คน เข้าพัก ${checkIn} ออก ${checkOut} รวม ${nights} คืน ราคาประมาณ ${totalPrice} บาท`
})
