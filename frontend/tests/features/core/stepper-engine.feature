Feature: Motor genérico de formulário em etapas
  Scenario: Navigate to the next step
    Given a stepper schema with multiple steps
    And the current step required fields are filled
    When the user clicks "Próximo"
    Then the stepper advances to the next step
    And the progress bar is updated

  Scenario: Validation blocks progression
    Given the user is on a step with required fields
    When they try to advance without filling a required field
    Then an error message is shown for that field
    And they remain on the current step

  Scenario: Save draft
    Given the user filled some fields
    When the save draft action is triggered
    Then the current form state is persisted
    And the user can resume later
