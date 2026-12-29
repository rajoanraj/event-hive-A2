import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { IEventsPayload } from "./events.interface";

const createEventsIntoDB = async (
  payload: IEventsPayload,
  organizer_id: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
      INSERT INTO events (title,description,category,date,location,total_seats,available_seats,price,organizer_id)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
      `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result;
};

const getEventsFromDB = async (search: string) => {
  if (!search) {
    const result = await pool.query(`
      SELECT * FROM events
      `);

    return result.rows;
  }
  const result = await pool.query(
    `
  SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1
  ORDER BY created_at DESC
  `,
    [`%${search}%`],
  );

  if (result.rowCount === 0) {
    throw new Error("Event not found!");
  }

  return result.rows;
};

const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
    SELECT * FROM events WHERE id=$1
    `,
    [id],
  );
  if (result.rowCount === 0) {
    throw new Error("Event is not found!");
  }
  const organizer = await pool.query(
    `
    SELECT id, name, email FROM users WHERE id=$1
    `,
    [result.rows[0].organizer_id],
  );
  return { ...result.rows[0], organizer: organizer.rows[0] };
};

const updateEventIntoDB = async (
  payload: any,
  eventId: string,
  userId: string,
) => {
  // 1. Validate payload
  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const fields = Object.keys(payload);

  if (fields.length === 0) {
    throw new AppError(400, "Request body cannot be empty!");
  }

  const invalidFields = fields.filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    throw new AppError(400, "Invalid update fields!");
  }

  // 2. Find event
  const eventRes = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    eventId,
  ]);

  if (eventRes.rowCount === 0) {
    throw new AppError(404, "This event is not found!");
  }

  const event = eventRes.rows[0];

  // 3. Check ownership
  if (Number(event.organizer_id) !== Number(userId)) {
    throw new AppError(403, "Forbidden!");
  }

  // 4. Prepare dynamic query
  const values: any[] = Object.values(payload);

  let finalSetQuery = fields
    .map((field, index) => `${field}=$${index + 1}`)
    .join(", ");

  // 5. Seat adjustment
  if (payload.total_seats !== undefined) {
    // Count confirmed tickets
    const bookingRes = await pool.query(
      `
      SELECT COALESCE(SUM(tickets_booked), 0) AS sold
      FROM bookings
      WHERE event_id=$1 AND status='confirmed'
      `,
      [eventId],
    );

    const soldTickets = Number(bookingRes.rows[0].sold);

    const newAvailableSeats = Number(payload.total_seats) - soldTickets;

    // Check available seats
    if (newAvailableSeats < 0) {
      throw new AppError(400, "Total seats cannot be less than sold tickets!");
    }

    values.push(newAvailableSeats);

    finalSetQuery += `, available_seats=$${values.length}`;
  }

  // 6. Update event
  values.push(eventId);

  const result = await pool.query(
    `
    UPDATE events
    SET ${finalSetQuery}, updated_at=NOW()
    WHERE id=$${values.length}
    RETURNING *
    `,
    values,
  );

  return result;
};

const deleteEventFromDB = async (eventId: string, userId: string) => {
  //* check event exists or not
  const eventRes = await pool.query(
    `
    SELECT * FROM events WHERE id=$1
    `,
    [eventId],
  );

  const event = eventRes.rows[0];
  if (!event) {
    throw new AppError(400, "Event not found!");
  }
  // * Check ownership
  console.log(event, userId);
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You are not the owner of this event!");
  }

  //* Check confirm booking ?
  const confirmBooking = await pool.query(
    `
    SELECT id FROM bookings WHERE event_id=$1 AND status='confirmed'
    `,
    [eventId],
  );
  if (confirmBooking.rowCount !== 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  // * Delete event from db
  const deleteEvent = await pool.query(
    `
    DELETE FROM events WHERE id=$1
    `,
    [eventId],
  );
  return null;
};
export const eventsService = {
  createEventsIntoDB,
  getEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
