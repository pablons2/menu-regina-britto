Feature: Test harness is wired
  Scenario: Vitest runs with jsdom and jest-dom
    Given the test suite is loaded
    When a DOM element is rendered
    Then jest-dom matchers are available
    And the test passes
