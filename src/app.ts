import express from "express";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors({
  origin: "http://localhost:5000",
}));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send({
    statusCode: 200,
    success: true,
    message: "This is root route",
  });
});

export default app;