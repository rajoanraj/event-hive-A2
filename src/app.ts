import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send({
    statusCode: 200,
    success: true,
    message: "This is root route",
  });
});

export default app;