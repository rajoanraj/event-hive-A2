import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { eventsController } from "./events.controller";

const router = Router();
router.post("/", auth("organizer"), eventsController.createEvent);
router.get("/", eventsController.getEvents);
router.get("/:id", eventsController.getSingleEvent);
router.patch("/:id", auth("organizer"), eventsController.updateEvents);
router.delete("/:id", auth("organizer"), eventsController.eventDelete);
export const eventsRouter = router;
