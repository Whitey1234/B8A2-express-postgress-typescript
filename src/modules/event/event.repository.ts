
import pool from "../../config/db.js";
import { ICreateEvent, IEvent, IEventWithOrganizer } from "../../types/index.js";
import { UpdateEventInput } from "./event.validation.js";

const createEvent = async (
  payload: ICreateEvent,
  organizerId: number
): Promise<IEvent> => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  const result = await pool.query<IEvent>(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ]
  );

  return result.rows[0];
};


const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  const result = await pool.query<IEvent>(
    `SELECT *
     FROM events
     WHERE (
       $1::text IS NULL
       OR title ILIKE '%' || $1 || '%'
       OR description ILIKE '%' || $1 || '%'
     )
     ORDER BY created_at DESC`,
    [search ?? null]
  );

  return result.rows;
};


const getSingleEvent = async (id: number): Promise<IEventWithOrganizer | undefined> => {
  const result = await pool.query<IEventWithOrganizer>(
    `SELECT 
      e.*,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    WHERE e.id = $1`,
    [id]
  );

  return result.rows[0];
};

type UpdateEventResult =
  | { status: "not_found" }
  | { status: "forbidden" }
  | { status: "seats_exceeded" }
  | { status: "updated"; data: IEvent };

const updateEvent = async (
  id: number,
  organizerId: number,
  payload: UpdateEventInput
): Promise<UpdateEventResult> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query<IEvent>(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [id]
    );

    const event = eventResult.rows[0];

    if (!event) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    if (event.organizer_id !== organizerId) {
      await client.query("ROLLBACK");
      return { status: "forbidden" };
    }

    let availableSeats = event.available_seats;

    if (payload.total_seats !== undefined) {
      const soldResult = await client.query<{ sold: number }>(
        `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id]
      );

      const sold = Number(soldResult.rows[0].sold);

      if (payload.total_seats < sold) {
        await client.query("ROLLBACK");
        return { status: "seats_exceeded" };
      }

      availableSeats = payload.total_seats - sold;
    }

    const columnMap: Record<string, string> = {
      title: "title",
      description: "description",
      category: "category",
      date: "date",
      location: "location",
      total_seats: "total_seats",
      price: "price"
    };

    const updateFields: string[] = [];
    const values: unknown[] = [];

    for (const [key, value] of Object.entries(payload)) {
      const column = columnMap[key];

      if (column) {
        values.push(value);
        updateFields.push(`${column} = $${values.length}`);
      }
    }

    if (payload.total_seats !== undefined) {
      values.push(availableSeats);
      updateFields.push(`available_seats = $${values.length}`);
    }

    values.push(id);

    const updatedResult = await client.query<IEvent>(
      `UPDATE events
       SET ${updateFields.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values
    );

    await client.query("COMMIT");

    return {
      status: "updated",
      data: updatedResult.rows[0]
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

type DeleteEventResult =
  | { status: "not_found" }
  | { status: "forbidden" }
  | { status: "has_confirmed_bookings" }
  | { status: "deleted" };

const deleteEvent = async (
  id: number,
  organizerId: number
): Promise<DeleteEventResult> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query<IEvent>(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [id]
    );

    const event = eventResult.rows[0];

    if (!event) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    if (event.organizer_id !== organizerId) {
      await client.query("ROLLBACK");
      return { status: "forbidden" };
    }

    const bookingResult = await client.query<{ exists: boolean }>(
      `SELECT EXISTS (
        SELECT 1
        FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
      ) AS exists`,
      [id]
    );

    if (bookingResult.rows[0].exists) {
      await client.query("ROLLBACK");
      return { status: "has_confirmed_bookings" };
    }

    await client.query(
      "DELETE FROM events WHERE id = $1",
      [id]
    );

    await client.query("COMMIT");

    return { status: "deleted" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent
};
