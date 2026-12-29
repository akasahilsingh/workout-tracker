import { describe, it, expect } from "vitest";
import { updateWorkout } from "../src/controllers/workout.controller.js";

describe("updateWorkout", () => {
  it("returns 400 when the workout ID is invalid", async () => {
    const req = { params: { id: "abc" }, body: {}, user: { id: 1 } };
    const res = {
      statusCode: 0,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        this.body = data;
        return this;
      },
    };
    await updateWorkout(req, res);
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Invalid workout ID");
  });
});
