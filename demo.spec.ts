import { test, expect } from "@playwright/test";
test.use({ channel: "chrome", viewport: { width: 1366, height: 925 } });
test("sourcing decision", async ({ page }, info) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.goto("http://127.0.0.1:8027/live.html");
  await expect(page.getByText("Supplier bids")).toBeVisible();
  await page.screenshot({ path: info.outputPath("event.png"), fullPage: true });
  await click("Run assessment");
  await click("Assess sample bid");
  await expect(page.getByText("Hold award · 4 open checks")).toBeVisible();
  await click("DORA Register (RoI)");
  await expect(page.getByText("Copy RoI JSON")).toBeVisible();
  await click("Close");
  await click("Request clarification");
  await page.locator("textarea").fill("Require direct audit and exit terms.");
  await click("Confirm decision");
  await expect(
    page.getByText("Awaiting revision", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await click("View assessment");
  await click("Reassess proposal");
  await click("Use revised sample");
  await expect(page.getByText("Hold award · 1 open check")).toBeVisible();
  await click("Escalate");
  await page
    .locator("textarea")
    .fill("Operational risk committee to review concentration.");
  await click("Confirm decision");
  await expect(page.getByText("Escalated", { exact: true })).toBeVisible();
  await click("Event overview");
  await click("FinGuard Netherlands");
  await click("Run assessment");
  await click("Assess sample bid");
  await click("Approve review");
  await page.locator("textarea").fill("All checks complete");
  await click("Confirm decision");
  await expect(
    page.getByText("Cleared for award review", { exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await click("Event overview");
  await expect(page.getByText("Supplier bids")).toBeVisible();
  await page.screenshot({
    path: info.outputPath("mobile.png"),
    fullPage: true,
  });
});
test("replacement offer and navigation", async ({ page }) => {
  await page.goto("http://127.0.0.1:8027/live.html");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Open NordicShield proposal");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Run assessment" })
    .click();
  await page.locator("input[type=file]").setInputFiles("samples/Revised.txt");
  await click("Assess file");
  await expect(page.getByText("Hold award · 1 open check")).toBeVisible();
  for (const name of [
    "Overview",
    "Suppliers",
    "Dependency map",
    "Contracts",
    "Monitoring",
    "Approvals",
    "Audit trail",
    "Risk policies",
  ]) {
    await click(name);
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  }
});
