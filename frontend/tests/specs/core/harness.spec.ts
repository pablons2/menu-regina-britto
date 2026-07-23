import { loadFeature, describeFeature } from "@amiceli/vitest-cucumber";
import { expect } from "vitest";

const feature = await loadFeature("tests/features/core/harness.feature");

describeFeature(feature, ({ Scenario }) => {
  Scenario("Vitest runs with jsdom and jest-dom", ({ Given, When, Then, And }) => {
    Given("the test suite is loaded", () => {
      // suite is loaded by Vitest
    });

    When("a DOM element is rendered", () => {
      const element = document.createElement("div");
      element.textContent = "hello harness";
      document.body.appendChild(element);
    });

    Then("jest-dom matchers are available", () => {
      expect(document.body.firstChild).toBeInTheDocument();
    });

    And("the test passes", () => {
      expect(true).toBe(true);
    });
  });
});
