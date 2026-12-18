import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const click = (page, name) =>
  page.getByRole("button", { name, exact: true }).first().click();
test.beforeEach(async ({ page }) => {
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await click(page, "Sign In");
});
async function login(p) {
  await p.getByLabel("Email", { exact: true }).fill("aanya@example.com");
  await click(p, "Continue with Email");
  await p.getByPlaceholder("Enter your password").fill("Creator@123");
  await click(p, "Log In");
}
test("Request drawer, refund, undo and accept", async ({ page: p }) => {
  await login(p);
  await p
    .getByText(/View details/)
    .first()
    .click();
  await click(p.getByRole("dialog"), "Decline");
  await click(p, "Decline request");
  await expect(p.getByRole("status")).toContainText("refunded");
  await click(p, "Undo");
  await click(p, "Accept");
  await expect(p.locator(".list")).toContainText("Priya Sharma");
});
test("Weekly hours, unsaved changes and blocked dates", async ({ page: p }) => {
  await login(p);
  await click(p, "Manage availability & Pricing");
  await click(p, "Add hours Monday");
  await click(p, "Apply hours");
  await click(p, "Pricing");
  await click(p, "Stay on Availability");
  await click(p, "Add unavailable days");
  await click(p, "20");
  await click(p, "22");
  await expect(p.locator(".warning")).toContainText("2 booked");
  await click(p.getByRole("dialog"), "Add unavailable days");
  await click(p, "Save availability");
  await expect(p.getByRole("status")).toContainText("Availability saved");
  await p.locator(".nav.active").click();
  await click(p, "Manage availability & Pricing");
  await expect(p.locator(".hours").first()).toContainText("7:00 PM");
});
test("Phone OTP and profile on mobile", async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await click(p, "Use Mobile Number");
  await p.locator("[type=tel]").fill("9876543210");
  await click(p, "Send Code");
  await p.getByLabel("Digit 1").fill("482916");
  await click(p, "Verify");
  await expect(p.getByText("Complete your profile")).toBeVisible();
  await expect(p.locator("dialog")).toHaveJSProperty("open", true);
});
test("First-time registration and photo upload", async ({ page: p }) => {
  await p.locator("[type=email]").fill("new@example.com");
  await click(p, "Continue with Email");
  await p.getByPlaceholder("Create a password").fill("Test#1234");
  await click(p, "Create Account");
  await p.getByPlaceholder("First name").fill("Aanya");
  await p.getByPlaceholder("Last name").fill("Kapoor");
  await p.getByPlaceholder("Choose a username").fill("aanya01");
  await p
    .locator("[type=file]")
    .setInputFiles({
      name: "avatar.png",
      mimeType: "image/png",
      buffer: await p.screenshot({
        clip: { x: 0, y: 0, width: 350, height: 350 },
      }),
    });
  await click(p, "Save Photo");
  await click(p, "Continue");
  await click(p, "Skip to Dashboard");
  await click(p, "Set up bookings");
  await expect(p.getByText("Weekly hours")).toBeVisible();
});
test("Live call notification", async ({ page: p }) => {
  await login(p);
  await p.getByText("Karina Dang").click();
  await click(p, "Live call");
  await click(p.locator(".reminder"), "Join now");
  await click(p, "Leave");
});
