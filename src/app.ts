import express, { Application } from "express";
import cors from "cors";
import "dotenv/config";
import {authRoute} from "./modules/auth/auth.route";
import { eventsRouter } from "./modules/events/events.route";
import sendResponse from "./utils/sendResponse";
import { bookingRouter } from "./modules/booking/bookings.route";
import errorHandler from "./middleware/error.middleware";


const app: Application = express();

app.use(express.json());
app.use(cors({
  origin: "http://localhost:5000",
}));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "This is root route",
  });
});
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventsRouter);
app.use("/api/v1/bookings", bookingRouter);
app.use(errorHandler);


export default app;