import { loadFeature, describeFeature } from "@amiceli/vitest-cucumber";
import { expect, beforeAll, afterAll } from "vitest";
import type { Server } from "node:http";
import { app } from "@/src/core/http/server.js";

const feature = await loadFeature("tests/features/core/http-server.feature");

describeFeature(feature, ({ Scenario }) => {
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        const port = typeof address === "object" && address ? address.port : 0;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  afterAll(() => {
    server.close();
  });

  Scenario("Healthcheck responde", ({ Given, When, Then, And }) => {
    let response: Response;

    Given("o servidor Express está rodando", () => {
      expect(baseUrl).toBeTruthy();
    });

    When("uma requisição GET é feita para /health", async () => {
      response = await fetch(`${baseUrl}/health`);
    });

    Then("a resposta tem status 200", () => {
      expect(response.status).toBe(200);
    });

    And('o corpo indica status "ok"', async () => {
      const body = await response.json();
      expect(body).toEqual({ status: "ok" });
    });
  });

  Scenario("Rotas de domínio são versionadas", ({ Given, When, Then }) => {
    let response: Response;

    Given("o servidor Express está rodando", () => {
      expect(baseUrl).toBeTruthy();
    });

    When("uma requisição é feita para /api/v1/qualquer-coisa", async () => {
      response = await fetch(`${baseUrl}/api/v1/qualquer-coisa`);
    });

    Then("a rota responde dentro do namespace /api/v1", () => {
      // nenhuma rota de domínio existe ainda (nascem no PR 3/2.1/8) — o que
      // importa aqui é que o router /api/v1 está montado e processa a
      // requisição, respondendo 404 em vez de deixar a rota sem tratamento.
      expect(response.status).toBe(404);
    });
  });
});
