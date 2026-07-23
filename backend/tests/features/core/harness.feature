Feature: Test harness is wired
  Scenario: Vitest runs against the Node environment
    Given the test suite is loaded
    When a plain object is evaluated
    Then vitest assertions are available
    And the test passes
