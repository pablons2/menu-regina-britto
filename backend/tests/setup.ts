import { setVitestCucumberConfiguration } from "@amiceli/vitest-cucumber";

process.env.NODE_ENV = "test";

setVitestCucumberConfiguration({
  language: "en",
  excludeTags: ["pending", "ignore"],
  predefinedSteps: [],
  mappedExamples: {},
});
