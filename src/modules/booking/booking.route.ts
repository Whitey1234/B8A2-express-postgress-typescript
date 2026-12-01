import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validateRequest.js";
import { createBookingValidation } from "./booking.validation.js";
import authorizeRoles from "../../middlewares/role.middleware.js";

const router = Router();

router.post(
  "/",
  
  authMiddleware,
  authorizeRoles("attendee", "organizer"),
  validateRequest(createBookingValidation),
  bookingController.createBooking
);

router.get(
  "/",
  authMiddleware,
  bookingController.getUserBookings
);

router.patch(
  "/:id/cancel",
  authMiddleware,
  bookingController.cancelBooking
);

export default router;