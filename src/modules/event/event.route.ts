
import { Router } from "express";
import { eventController } from "./event.controller.js";
import { createEventValidation, updateEventValidation } from "./event.validation.js";
import validateRequest from "../../middlewares/validateRequest.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import authorizeRoles from "../../middlewares/role.middleware.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  authorizeRoles("organizer"),
  validateRequest(createEventValidation),
  eventController.createEvent
);

router.get(
    "/",
    eventController.getAllEvents
)

router.get("/:id", eventController.getSingleEvent);

router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles("organizer"),
  validateRequest(updateEventValidation),
  eventController.updateEvent
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("organizer"),
  eventController.deleteEvent
);

export default router;
