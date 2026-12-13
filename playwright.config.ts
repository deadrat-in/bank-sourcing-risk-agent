import { defineConfig } from "@playwright/test";
export default defineConfig({
  webServer: {
    command: ".venv/bin/python -m uvicorn server:app --port 8027",
    url: "http://127.0.0.1:8027",
    env: { RISK_DB: ":memory:", RISK_MODEL: "" },
  },
});
