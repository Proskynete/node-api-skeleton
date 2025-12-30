import { buildApp } from "@app/server/app";
import { ReadinessResponse } from "@shared/types/http-responses";
import { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/**
 * Integration Tests - Health Check Endpoints
 * Tests /health/live and /health/ready endpoints
 */

describe("Health Checks", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("GET /health/live", () => {
    it("should return 200 and alive status", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/health/live",
      });

      expect(response.statusCode).toBe(200);

      const body = response.json<{ status: string; timestamp: string }>();
      expect(body.status).toBe("alive");
      expect(body.timestamp).toBeDefined();
    });

    it("should return ISO timestamp", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/health/live",
      });

      const body = response.json<{ timestamp: string }>();
      const timestamp = new Date(body.timestamp);
      expect(timestamp.toISOString()).toBe(body.timestamp);
    });
  });

  describe("GET /health/ready", () => {
    it("should return 200 and ready status when healthy", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/health/ready",
      });

      expect(response.statusCode).toBe(200);

      const body = response.json<ReadinessResponse>();
      expect(body.status).toBe("ready");
      expect(body.checks).toBeDefined();
      expect(Array.isArray(body.checks)).toBe(true);
      expect(body.timestamp).toBeDefined();
    });

    it("should include memory check in readiness response", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/health/ready",
      });

      const body = response.json<ReadinessResponse>();
      const memoryCheck = body.checks.find((c) => c.name === "memory");

      expect(memoryCheck).toBeDefined();
      expect(memoryCheck?.status).toBe("healthy");
      expect(memoryCheck?.message).toContain("Heap used:");
    });

    it("should respond quickly (< 100ms)", async () => {
      const start = Date.now();

      const response = await app.inject({
        method: "GET",
        url: "/health/ready",
      });

      const duration = Date.now() - start;

      expect(response.statusCode).toBe(200);
      expect(duration).toBeLessThan(100);
    });

    it("should handle concurrent health check requests", async () => {
      const requests = Array.from({ length: 5 }, () =>
        app.inject({
          method: "GET",
          url: "/health/ready",
        })
      );

      const responses = await Promise.all(requests);

      responses.forEach((response) => {
        expect(response.statusCode).toBe(200);
        const body = response.json<ReadinessResponse>();
        expect(body.status).toBe("ready");
      });
    });
  });
});
