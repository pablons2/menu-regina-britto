import "@testing-library/jest-dom/vitest";
import { setVitestCucumberConfiguration } from "@amiceli/vitest-cucumber";

setVitestCucumberConfiguration({
  language: "en",
  excludeTags: ["pending", "ignore"],
  predefinedSteps: [],
  mappedExamples: {},
});
