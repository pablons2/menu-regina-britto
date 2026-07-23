import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
const port = process.env.PORT ?? 3333;
const frontendOrigin = process.env.FRONTEND_ORIGIN;

app.use(cors({ origin: frontendOrigin }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

const v1Router = express.Router();
app.use("/api/v1", v1Router);

if (process.env.NODE_ENV !== "test") {
  app.listen(port, () => {
    console.log(`backend listening on port ${port}`);
  });
}

export { app };
