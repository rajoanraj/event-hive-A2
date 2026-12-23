import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { BookingPayload } from "./bookings.interface";

// * Create bookings into DB
const createBookingIntoDB = async (payload: BookingPayload, userId: string) => {
  const { event_id, tickets_booked } = payload;

  // * Validation request body
  if (!tickets_booked || tickets_booked <= 0) {
    throw new AppError(400, "Invalid ticket quantity");
  }

  // * Check find event
  const eventRes = await pool.query(
    `
    SELECT * FROM events WHERE id =$1
    `,
    [event_id],
  );
  const event = eventRes.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found!");
  }

  // * Check ownership
  if (event.organizer_id === userId) {
    throw new AppError(403, "organizers cannot book their own events");
  }

  // * Check date is passed or not
  const currentDate = new Date();
  if (event.date < currentDate) {
    throw new AppError(400, "Event date has already passed!");
  }

  // * Check Sufficient seats
  if (event.available_seats < tickets_booked) {
    throw new AppError(400, "Insufficient seats!");
  }

  // * Calculate price Event update by available_seats
  const total_price = Number(event.price) * tickets_booked;
  const updateAvailableSeats = await pool.query(
    `
    UPDATE events
    SET available_seats = available_seats - $1, updated_at = Now()
    WHERE id=$2    
    `,
    [tickets_booked, event_id],
  );
  if (updateAvailableSeats.rowCount === 0) {
    throw new AppError(500, "Internal server error!");
  }

  // * Booking into db
  const bookingResult = await pool.query(
    `
    INSERT INTO bookings
    (event_id, attendee_id, tickets_booked, total_price) VALUES($1, $2, $3, $4) RETURNING *
    `,
    [event_id, userId, tickets_booked, total_price],
  );

  if (bookingResult.rowCount === 0) {
    throw new AppError(500, "Internal server error!");
  }
  return bookingResult;
};

// * Get all own bookings
const getAllOwnBookingsFromDB = async (userId: string) => {
  const result = await pool.query(
    `SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      e.id AS event_id,
      e.title,
      e.date,
      e.location
    FROM bookings AS b
    JOIN events AS e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC`,
    [userId],
  );

  // * create response object by map
  const bookings = result.rows.map((booking) => {
    return {
      id: booking.id,
      event: {
        id: booking.event_id,
        title: booking.title,
        date: booking.date,
        location: booking.location,
      },
      tickets_booked: booking.tickets_booked,
      total_price: booking.total_price,
      status: booking.status,
      created_at: booking.created_at,
    };
  });

  return bookings;
};

// * Cancel Booking
const cancelBookingFromDB = async (bookingId: string, userId: string) => {
  // check booking exists or not
  const bookingRes = await pool.query(
    `
    SELECT * FROM bookings WHERE id=$1
    `,
    [bookingId],
  );
  const booking = bookingRes.rows[0];
  if (!booking) {
    throw new AppError(404, "Booking not found");
  }
  if (booking.attendee_id !== userId) {
    throw new AppError(403, "You cannot cancel this booking");
  }
  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking already cancelled");
  }

  // check event date upcoming or not ?
  const event = await pool.query(
    `
    SELECT date FROM events WHERE id = $1
    `,
    [booking.event_id],
  );

  if (event.rows[0].date <= new Date()) {
    throw new AppError(400, "Event has already started");
  }

  // * Update booking status
  const updateBooking = await pool.query(
    `
    UPDATE bookings 
    SET status='cancelled', updated_at= Now()
    WHERE id = $1 RETURNING *
    `,
    [bookingId],
  );

  // * Update event available_seats
  const updateEventAvailableSeats = await pool.query(
    `
    UPDATE events 
    SET available_seats = available_seats + $1, updated_at = Now() 
    WHERE id = $2 RETURNING *
    `,
    [booking.tickets_booked, booking.event_id],
  );
  return updateBooking;
};
export const bookingService = {
  createBookingIntoDB,
  getAllOwnBookingsFromDB,
  cancelBookingFromDB,
};
