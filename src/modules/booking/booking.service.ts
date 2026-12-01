import AppError from "../../utils/AppError.js";
import { CreateBookingInput } from "./booking.validation.js";
import { bookingRepository } from "./booking.repository.js";

const createBooking = async (
  payload: CreateBookingInput,
  attendeeId: number
) => {
  const result = await bookingRepository.createBooking(payload, attendeeId);

  if (result.status === "not_found") {
    throw new AppError(404, "Event not found");
  }

  if (result.status === "own_event") {
    throw new AppError(403, "Organizers cannot book their own events");
  }

  if (result.status === "event_passed") {
    throw new AppError(400, "Cannot book tickets for an event that has already passed");
  }

  if (result.status === "insufficient_seats") {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  return result.data;
};

const getUserBookings = async (attendeeId: number) => {
  return await bookingRepository.getUserBookings(attendeeId);
};

const cancelBooking = async (id: number, attendeeId: number) => {
  const result = await bookingRepository.cancelBooking(id, attendeeId);

  if (result.status === "not_found") {
    throw new AppError(404, "Booking not found");
  }

  if (result.status === "forbidden") {
    throw new AppError(403, "You are not authorized to cancel this booking");
  }

  if (result.status === "already_cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  if (result.status === "event_passed") {
    throw new AppError(400, "Cannot cancel booking after the event has started");
  }

  return result.data;
};

export const bookingService = {
  createBooking,
  getUserBookings,
  cancelBooking
};