import assert from "node:assert/strict";
import test from "node:test";

import { isApplicationRouteActive, protectedApplicationRoutes } from "../lib/routes.ts";

const route = (href) => ({ href, icon: "journey", label: "Route" });

test("navigation matches exact routes and their nested pages", () => {
  assert.equal(isApplicationRouteActive("/journey", route("/journey")), true);
  assert.equal(isApplicationRouteActive("/caregiver/modules/example", route("/caregiver")), true);
});

test("navigation does not activate routes that only share a text prefix", () => {
  assert.equal(isApplicationRouteActive("/profiles", route("/profile")), false);
  assert.equal(isApplicationRouteActive("/caregiver-tools", route("/caregiver")), false);
  assert.equal(isApplicationRouteActive("/journey", route("/")), false);
});

test("Resources stays active on its Articles and Glossary sub-destinations", () => {
  const resources = protectedApplicationRoutes.find(({ href }) => href === "/resources");
  assert.deepEqual(
    resources?.children?.map(({ href, label }) => [href, label]),
    [
      ["/resources", "Articles"],
      ["/glossary", "Glossary"],
    ],
  );
  assert.equal(isApplicationRouteActive("/glossary", resources), true);
  assert.equal(isApplicationRouteActive("/glossary/a1c", resources), true);
  assert.equal(isApplicationRouteActive("/journey", resources), false);
  assert.equal(
    protectedApplicationRoutes.some(({ href }) => href === "/glossary"),
    false,
    "Glossary is reached through Resources, not as its own sidebar item",
  );
});
