
import AppError from "../../utils/AppError.js";
import { eventRepository } from "./event.repository.js";
import { CreateEventInput, UpdateEventInput } from "./event.validation.js";

const createEvent = async (
  payload: CreateEventInput,
  organizerId: number
) => {
  const result = await eventRepository.createEvent(
    payload,
    organizerId
  );

  return result;
};

const getAllEvents = async (search?: string) => {
  return await eventRepository.getAllEvents(search);
};

const getSingleEvent = async (id: number) => {
  return await eventRepository.getSingleEvent(id);
};

const updateEvent = async (
  id: number,
  organizerId: number,
  payload: UpdateEventInput
) => {
  const result = await eventRepository.updateEvent(id, organizerId, payload);

  if (result.status === "not_found") {
    throw new AppError(404, "Event not found");
  }

  if (result.status === "forbidden") {
    throw new AppError(403, "You are not authorized to update this event");
  }

  if (result.status === "seats_exceeded") {
    throw new AppError(400, "Total seats cannot be less than tickets already sold");
  }

  return result.data;
};

const deleteEvent = async (id: number, organizerId: number) => {
  const result = await eventRepository.deleteEvent(id, organizerId);

  if (result.status === "not_found") {
    throw new AppError(404, "Event not found");
  }

  if (result.status === "forbidden") {
    throw new AppError(403, "You are not authorized to delete this event");
  }

  if (result.status === "has_confirmed_bookings") {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  return result;
};


export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent
};
