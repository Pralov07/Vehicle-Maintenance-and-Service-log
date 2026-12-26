import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.send("AutoLog backend says hello");
});

router.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

router.get("/api/about", (req, res) => {
  res.json({
    project: "AutoLog: Vehicle Maintenance and Service Log",
    version: "v1.0.0",
  });
});

export default router;
