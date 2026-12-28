// Only for a site behind Infomaniak's folder protection (not this one now) (HTTP Digest auth), which
// a fixed Authorization header can't answer. Log in once here: Chrome keeps the
// credentials for the session, and the Lighthouse runs that follow reuse them.
module.exports = async (browser, context) => {
  const [username, password] = (process.env.LIGHTHOUSE_AUTH ?? "").split(/:(.*)/s);
  if (!username) return;
  const page = await browser.newPage();
  await page.authenticate({ username, password });
  // The home page, not context.url: that can be the error page, which is a 404
  const response = await page.goto(new URL("/", context.url).href);
  await page.close();
  if (!response?.ok()) throw new Error(`Preview login failed: HTTP ${response?.status()}`);
};
