import pool from "../../config/db.js";
import { IBooking, IEvent, IUserBooking } from "../../types/index.js";
import { CreateBookingInput } from "./booking.validation.js";

interface BookingEvent {
  id: number;
  organizer_id: number;
  date: Date;
  available_seats: number;
}

type CreateBookingResult =
  | { status: "not_found" }
  | { status: "own_event" }
  | { status: "event_passed" }
  | { status: "insufficient_seats" }
  | { status: "booked"; data: IBooking };

const createBooking = async (
  payload: CreateBookingInput,
  attendeeId: number
): Promise<CreateBookingResult> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query<BookingEvent>(
      `SELECT id, organizer_id, date, available_seats
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [payload.event_id]
    );

    const event = eventResult.rows[0];

    if (!event) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    if (event.organizer_id === attendeeId) {
      await client.query("ROLLBACK");
      return { status: "own_event" };
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      await client.query("ROLLBACK");
      return { status: "event_passed" };
    }

    if (event.available_seats < payload.tickets_booked) {
      await client.query("ROLLBACK");
      return { status: "insufficient_seats" };
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [payload.tickets_booked, payload.event_id]
    );

    const bookingResult = await client.query<IBooking>(
  `INSERT INTO bookings (
    event_id,
    attendee_id,
    tickets_booked,
    total_price,
    status
  )
  SELECT
    id,
    $2,
    $3::integer,
    price * $3::numeric,
    'confirmed'
  FROM events
  WHERE id = $1
  RETURNING *`,
  [payload.event_id, attendeeId, payload.tickets_booked]
);

    await client.query("COMMIT");

    return {
      status: "booked",
      data: bookingResult.rows[0]
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getUserBookings = async (
  attendeeId: number
): Promise<IUserBooking[]> => {
  const result = await pool.query<IUserBooking>(
    `SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    JOIN events e ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC`,
    [attendeeId]
  );

  return result.rows;
};

interface BookingToCancel extends IBooking {
  event_date: Date;
}

type CancelBookingResult =
  | { status: "not_found" }
  | { status: "forbidden" }
  | { status: "already_cancelled" }
  | { status: "event_passed" }
  | { status: "cancelled"; data: IBooking };

const cancelBooking = async (
  id: number,
  attendeeId: number
): Promise<CancelBookingResult> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const initialResult = await client.query<{ event_id: number }>(
      "SELECT event_id FROM bookings WHERE id = $1",
      [id]
    );

    const initialBooking = initialResult.rows[0];

    if (!initialBooking) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    const eventResult = await client.query(
      "SELECT id FROM events WHERE id = $1 FOR UPDATE",
      [initialBooking.event_id]
    );

    if (!eventResult.rows[0]) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    const bookingResult = await client.query<BookingToCancel>(
      `SELECT
        b.*,
        e.date AS event_date
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.id = $1
       FOR UPDATE OF b`,
      [id]
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    if (booking.attendee_id !== attendeeId) {
      await client.query("ROLLBACK");
      return { status: "forbidden" };
    }

    if (booking.status === "cancelled") {
      await client.query("ROLLBACK");
      return { status: "already_cancelled" };
    }

    if (new Date(booking.event_date).getTime() <= Date.now()) {
      await client.query("ROLLBACK");
      return { status: "event_passed" };
    }

    const updatedResult = await client.query<IBooking>(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    return {
      status: "cancelled",
      data: updatedResult.rows[0]
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingRepository = {
  createBooking,
  getUserBookings, 
  cancelBooking
};