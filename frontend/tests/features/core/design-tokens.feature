Feature: Tokens de design aplicados globalmente
  Scenario: Tailwind semantic tokens are available
    Given the project uses Tailwind v4
    When the application is rendered
    Then the classes surface, brand-burgundy, brand-sage, brand-forest, accent-pink and accent-green produce the correct colors

  Scenario: Font Raleway is loaded without layout shift
    Given the application root layout is rendered
    When Raleway is loaded via next/font
    Then the html element has the font variable
    And no layout shift is detected
