// End-to-end tests, in a real browser. The pipeline runs them straight after
// each deploy, and a failure on live rolls it back. Locally, they run against
// vite preview.
//
// Live skips the @beta-only tests. Pressing send on the contact form is only
// safe on beta, because beta never calls the APIs.
import { expect, test } from "@playwright/test";

const { COMMIT_ID } = process.env;

const posts = (page) => page.getByRole("link", { name: /^Read more:/ });

// Only the site itself is loaded. That keeps test visits out of the
// analytics on live, and stops a slow third party from failing a deploy.
test.beforeEach(async ({ page, baseURL }) => {
  const site = new URL(baseURL).host;
  await page.route("**/*", (route) =>
    new URL(route.request().url()).host === site
      ? route.continue()
      : route.abort(),
  );
});

test.describe("the deployed build", () => {
  test("version.json is this build, not an older cached one", async ({
    page,
  }) => {
    test.skip(!COMMIT_ID, "COMMIT_ID is only set in the pipeline");

    const response = await page.goto("/version.json");

    expect(response.status()).toBe(200);
    expect((await response.json()).commit).toBe(COMMIT_ID);
  });

  test("the home page loads with all its JS and CSS", async ({ page }) => {
    const broken = [];
    page.on("response", (response) => {
      if (response.url().includes("/assets/") && response.status() !== 200) {
        broken.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.goto("/");

    await expect(
      page.getByRole("link", { name: "ADAM HARVEY SOFTWARE ENGINEER" }),
    ).toBeVisible();
    expect(broken).toEqual([]);
  });
});

test.describe("navigation", () => {
  test("home links through to the blog and a post", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /^View all posts/ }).click();

    await expect(page).toHaveURL(/\/blog$/);
    await posts(page).first().click();

    await expect(page).toHaveURL(/\/blog\/.+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("home links through to the projects", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /^View all projects/ }).click();

    await expect(page).toHaveURL(/\/projects$/);
  });

  test("the name in the header goes back home", async ({ page }) => {
    await page.goto("/projects");
    await page
      .getByRole("link", { name: "ADAM HARVEY SOFTWARE ENGINEER" })
      .click();

    await expect(page).toHaveURL(/\/$/);
  });

  test("an unknown page shows the 404 page", async ({ page }) => {
    await page.goto("/this-page-does-not-exist");

    await expect(
      page.getByText("The page you're looking for doesn't exist."),
    ).toBeVisible();
  });
});

test.describe("blog", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/blog");
  });

  test("search narrows the posts down", async ({ page }) => {
    await page.getByRole("textbox", { name: "Search blog posts" }).fill("EC2");

    await expect(posts(page).first()).toHaveAccessibleName(/EC2/);
    for (const post of await posts(page).all()) {
      await expect(post).toHaveAccessibleName(/EC2/);
    }
  });

  test("a category filter can be switched on", async ({ page }) => {
    const filter = page.getByRole("button", {
      name: "JavaScript",
      exact: true,
    });
    await filter.click();

    await expect(filter).toHaveAttribute("aria-pressed", "true");
    await expect(posts(page).first()).toBeVisible();
  });

  test("the next page shows different posts", async ({ page }) => {
    const firstPost = await posts(page).first().getAttribute("aria-label");
    await page.getByRole("button", { name: "Go to page 2" }).click();

    await expect(posts(page).first()).not.toHaveAccessibleName(firstPost);
  });
});

test.describe("settings", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open navigation menu" }).click();
  });

  test("the language switches to Spanish and stays after a reload", async ({
    page,
  }) => {
    await page
      .getByRole("button", { name: "Switch language to Spanish" })
      .click();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");

    await page.reload();
    await expect(
      page.getByRole("link", { name: "ADAM HARVEY INGENIERO DE SOFTWARE" }),
    ).toBeVisible();
  });

  test("the theme switches to dark and stays after a reload", async ({
    page,
  }) => {
    const background = () =>
      page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const before = await background();

    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await expect.poll(background).not.toBe(before);

    const dark = await background();
    await page.reload();
    await expect.poll(background).toBe(dark);
  });
});

test.describe("contact form", { tag: "@beta-only" }, () => {
  test("opens, says it only sends from live, and closes", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("button", { name: "Get in Touch", exact: true })
      .first()
      .click();

    const dialog = page.getByRole("dialog");
    const send = dialog.getByRole("button", { name: "SEND MESSAGE" });
    await expect(send).toBeDisabled();

    await dialog.getByRole("textbox", { name: "Name *" }).fill("Pipeline");
    await dialog
      .getByRole("textbox", { name: "Email *" })
      .fill("test@example.com");
    await dialog
      .getByRole("textbox", { name: "Message *" })
      .fill("Checking the form on beta.");
    await expect(send).toBeEnabled();

    await send.click();
    await expect(
      dialog.getByText(
        "The contact form only sends messages from www.heyitsmeharv.com.",
      ),
    ).toBeVisible();

    await dialog.getByRole("button", { name: "Close contact form" }).click();
    await expect(dialog).toBeHidden();
  });
});
