const form = document.querySelector("#booking-lookup-form")
const input = document.querySelector("#booking-id")
const output = document.querySelector("#booking-lookup-result")
const bookingPath = location.port === "5500" && location.hostname === "127.0.0.1"
    ? "http://127.0.0.1:3000/bookings"
    : "/bookings";

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const bookingId = input.value
    try{
        const result = await fetch(`${bookingPath}/${encodeURIComponent(bookingId)}`)
        const data = await result.json();

        if(!result.ok){
            return output.textContent = data.error
        }
        output.textContent = `รหัสการจอง ${data.id} ผู้เข้าพัก ${data.guest_count} คน เข้าพักวันที่ ${data.check_in} ออกวันที่ ${data.check_out}`
    } catch (error) {
        output.textContent = `ติดต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่`
    }
})
