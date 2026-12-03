import { expect, test } from "bun:test";
import { reminderSchema } from "./personalReminders";

test("reminders require a nonempty title", () => {
  expect(reminderSchema.safeParse({ title: "  ", details: "", remindAt: "" }).success).toBe(false);
  expect(reminderSchema.parse({ title: " تذكير ", details: "", remindAt: "" }).title).toBe("تذكير");
});
test("reminder dates are optional but invalid dates are rejected", () => {
  expect(reminderSchema.safeParse({ title: "مراجعة", details: "", remindAt: "" }).success).toBe(true);
  expect(reminderSchema.safeParse({ title: "مراجعة", details: "", remindAt: "invalid" }).success).toBe(false);
});