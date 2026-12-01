import { RequestHandler } from "express";
import AppError from "../../utils/AppError.js";
import { bookingService } from "./booking.service.js";
import { CreateBookingInput } from "./booking.validation.js";

const createBooking: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const result = await bookingService.createBooking(
    req.body as CreateBookingInput,
    req.user.id
  );

  res.status(201).json({
    success: true,
    message: "Tickets booked successfully",
    data: result
  });
};

const getUserBookings: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const result = await bookingService.getUserBookings(req.user.id);

  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: result
  });
};

const cancelBooking: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const bookingId = Number(req.params.id);

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError(400, "Invalid booking ID");
  }

  const result = await bookingService.cancelBooking(
    bookingId,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: result
  });
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking
};
 
