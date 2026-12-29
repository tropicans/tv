import assert from "node:assert/strict";
import { getTickerData } from "./services/ticker";

async function run() {
  const originalFetch = global.fetch;
  global.fetch = (async () => {
    throw new Error("Simulated upstream failure");
  }) as typeof fetch;

  try {
    const data = await getTickerData();
    assert.equal(data.bmkg, "", "BMKG fallback must be empty string, not fake weather");
    assert.equal(data.bmkgAlert, false, "BMKG alert must be false on failure");
    assert.equal(data.finance, "", "Finance fallback must be empty string, not fake numbers");
    assert.equal(data.news, "", "News fallback must be empty string on failure");
    assert.equal(data.announcements, "", "Announcements fallback must be empty string");
    assert.equal(data.traffic, "", "Traffic fallback must be empty string");
    console.log("PASS: ticker upstream failure returns empty strings with no fabricated data");
  } finally {
    global.fetch = originalFetch;
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
