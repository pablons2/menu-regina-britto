Feature: Chamada HTTP nunca é feita direto em um componente
  Scenario: Components use the central axios client
    Given a component that needs to fetch or send data
    When the developer needs an HTTP call
    Then the call is imported from lib/core/http or lib/modules/<module>/gateways
    And axios is never imported directly inside the app directory tsx files

  @pending
  Scenario: Backend healthcheck is reachable
    Given the backend is running locally
    When the frontend calls NEXT_PUBLIC_API_URL/health
    Then it receives a health response
    And no Supabase service role key is exposed in the frontend bundle
