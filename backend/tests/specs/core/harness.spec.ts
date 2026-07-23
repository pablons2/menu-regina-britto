import { loadFeature, describeFeature } from "@amiceli/vitest-cucumber";
import { expect } from "vitest";

const feature = await loadFeature("tests/features/core/harness.feature");

describeFeature(feature, ({ Scenario }) => {
  Scenario("Vitest runs against the Node environment", ({ Given, When, Then, And }) => {
    Given("the test suite is loaded", () => {});

    When("a plain object is evaluated", () => {});

    Then("vitest assertions are available", () => {
      expect({ ok: true }).toEqual({ ok: true });
    });

    And("the test passes", () => {
      expect(true).toBe(true);
    });
  });
});
