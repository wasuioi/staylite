CREATE TABLE bookings(
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    hotel_id integer NOT NULL,
    guest_name text NOT NULL,
    guest_count integer NOT NULL,
    check_in date NOT NULL,
    check_out date NOT NULL
);