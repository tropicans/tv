import fs from "fs";
import path from "path";

describe("Production Signage Reported Bugs Reproduction", () => {
  const publicDir = path.resolve(__dirname, "../public");
  const nginxConfPath = path.resolve(__dirname, "../nginx.conf");

  test("Bug 1 Reproduction: public/index.html must not contain stale hardcoded static assets (main.f1b6e7b9.css, main.35ee4568.js)", () => {
    const indexPath = path.join(publicDir, "index.html");
    const content = fs.readFileSync(indexPath, "utf8");

    // The bug: hardcoded compiled bundles in index.html cause 404 on deployment
    const hasHardcodedJs = /\/static\/js\/main\.[a-f0-9]+\.js/.test(content);
    const hasHardcodedCss = /\/static\/css\/main\.[a-f0-9]+\.css/.test(content);

    // This should fail currently because public/index.html contains hardcoded main.35ee4568.js and main.f1b6e7b9.css
    expect(hasHardcodedJs).toBe(false);
    expect(hasHardcodedCss).toBe(false);
  });

  test("Bug 2 Reproduction: manifest icons (logo192.png, logo512.png) referenced must exist in public directory", () => {
    const manifestPath = path.join(publicDir, "manifest.json");
    const manifestContent = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

    const icons: Array<{ src: string }> = manifestContent.icons || [];
    expect(icons.length).toBeGreaterThan(0);

    // This should fail currently because logo192.png and logo512.png are missing
    for (const icon of icons) {
      const iconPath = path.join(publicDir, icon.src);
      expect(fs.existsSync(iconPath)).toBe(true);
    }
  });

  test("Bug 3 Reproduction: nginx.conf must include Cross-Origin-Opener-Policy same-origin-allow-popups", () => {
    const nginxContent = fs.readFileSync(nginxConfPath, "utf8");

    // This should fail currently because nginx.conf does not set Cross-Origin-Opener-Policy
    expect(nginxContent).toContain("same-origin-allow-popups");
  });
});
