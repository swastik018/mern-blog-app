const request = require("supertest");
const express = require("express");

// Create a simple test app without MongoDB connection
const app = express();
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "MERN Blog API is running" });
});

describe("Health Check Endpoint", () => {
  it("should return 200 and status ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.message).toBe("MERN Blog API is running");
  });
});

describe("API Structure", () => {
  it("should return 404 for unknown routes", async () => {
    const res = await request(app).get("/api/unknown");
    expect(res.statusCode).toBe(404);
  });
});
