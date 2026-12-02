export interface BookingInput {
    hotelId: number;
    guestName: string;
    guestCount: number;
    checkIn: string;
    checkOut: string;
}

export function calculateNights(booking: BookingInput): number | undefined {
    const checkInTime = new Date(booking.checkIn).getTime();
    const checkOutTime = new Date(booking.checkOut).getTime();
    if(
        Number.isNaN(checkInTime) ||
        Number.isNaN(checkOutTime) ||
        checkOutTime <= checkInTime
    ){
        return undefined;
    }
    const millisecondsPerDay = 24 * 60 * 60 * 1000;

    return (checkOutTime-checkInTime) / millisecondsPerDay ;
}