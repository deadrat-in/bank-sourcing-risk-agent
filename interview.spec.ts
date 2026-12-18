import { test, expect } from "@playwright/test";
test.use({ channel: "chrome" });
for (const [path, outcome] of [
  ["Prepare escalation", "Referred to the risk committee"],
  ["Select FinGuard", "FinGuard advanced to award review"],
]) {
  test(path, async ({ page }) => {
    await page.goto("http://127.0.0.1:8027/");
    const click = (name: string) =>
      page.getByRole("button", { name, exact: true }).click();
    await click("Sourcing events");
    await click("Fraud detection platform");
    await click("Risk assessment");
    await click("Explore dependency");
    await click("Inspect NordicShield’s terms");
    await click("Review clarification");
    await click("Approve and send");
    await page.reload();
    await click("Simulate supplier reply");
    await click("Review decision");
    await click(path);
    await click("Confirm decision");
    await expect(page.getByRole("heading", { name: outcome })).toBeVisible();
    const download = page.waitForEvent("download");
    await click("Download record");
    expect((await download).suggestedFilename()).toBe("RFQ-2048.txt");
    await click("Close panel");
    await click("Approvals");
    await expect(
      page.getByText(
        path === "Select FinGuard"
          ? /Award Review Board · View/
          : /Operational Risk Committee · View/,
      ),
    ).toBeVisible();
    await click("Restart demo");
    await click("Reset walkthrough");
    await expect(
      page.getByRole("heading", { name: "Welcome back, Jay" }),
    ).toBeVisible();
  });
}
test("create and find a local event", async ({ page }) => {
  await page.goto("http://127.0.0.1:8027/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("New event");
  await page.getByLabel("Event name").fill("Branch network");
  await page.getByLabel("Annual value (€)").fill("120000");
  await click("Create draft");
  await expect(page.getByText("€120,000")).toBeVisible();
  await page.reload();
  await page.locator(".crumb").click();
  await page.getByLabel("Filter events").fill("2049");
  await click("Branch network");
  await expect(
    page.getByRole("heading", { name: "Branch network" }),
  ).toBeVisible();
});
