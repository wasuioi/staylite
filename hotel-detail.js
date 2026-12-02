import { hotels } from "./hotels.js"

const hotelName = document.querySelector("#hotel-name")
const hotelCity = document.querySelector("#hotel-city")
const hotelPrice = document.querySelector("#hotel-price")
const hotelAvailability = document.querySelector("#hotel-availability")
const bookingForm = document.querySelector("#booking-form")
const guestNameInput = document.querySelector("#guest-name")
const guestCountInput = document.querySelector("#guest-count")
const bookingSummary = document.querySelector("#booking-summary")

const params = new URLSearchParams(window.location.search)
const hotelId = params.get("id")

console.log(hotelId)
console.log(typeof hotelId)

if(hotelId === null || hotelId.trim() === ""){
    hotelName.textContent = "ไม่ได้ระบุที่พัก"
} else {
    const selectedId = Number(hotelId)
    const selectedHotel = hotels.find((hotel) => hotel.id === selectedId)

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
    console.log(selectedHotel)
}

bookingForm.addEventListener("submit",(event) =>{
    event.preventDefault();

    const guestName = guestNameInput.value.trim()
    const guestCount = guestCountInput.valueAsNumber

    if(guestName === ""){
        bookingSummary.textContent = "กรุณากรอกชื่อผู้จอง"
        return
    }

    bookingSummary.textContent = `ผู้จอง ${guestName} จำนวน ${guestCount} คน`
})