import express from "express";
import cors from "cors";

import documentRoutes from "./routes/document.routes.js";
import authRoutes from "./routes/auth.routes.js";
import reportRoutes from "./routes/report.routes.js";

import { errorHandler } from "./middlewares/error.middleware.js";



const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy",
  });
});

app.use("/api/documents", documentRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);


app.use(errorHandler);


export default app;