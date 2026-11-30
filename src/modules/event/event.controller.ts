
import { RequestHandler } from "express";
import { eventService } from "./event.service.js";
import { CreateEventInput, UpdateEventInput } from "./event.validation.js";
import AppError from "../../utils/AppError.js";
import { eventRepository } from "./event.repository.js";

const createEvent: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const result = await eventService.createEvent(
    req.body as CreateEventInput,
    req.user.id
  );

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: result,
  });
};


const getAllEvents: RequestHandler = async (req, res) => {
  const search =
    typeof req.query.search === "string"
      ? req.query.search
      : undefined;

  const result = await eventService.getAllEvents(search);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: result,
  });
};

const getSingleEvent: RequestHandler = async (req, res) => {
  const eventId = Number(req.params.id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const result = await eventService.getSingleEvent(eventId);

  if (!result) {
    throw new AppError(404, "Event not found");
  }

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: result
  });
};
const updateEvent: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const eventId = Number(req.params.id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const result = await eventService.updateEvent(
    eventId,
    req.user.id,
    req.body as UpdateEventInput
  );

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: result
  });
};

const deleteEvent: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const eventId = Number(req.params.id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  await eventService.deleteEvent(eventId, req.user.id);

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null
  });
};


export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent
};
