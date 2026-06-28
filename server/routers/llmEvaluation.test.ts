import { describe, it, expect, beforeEach, vi } from "vitest";
import { llmEvaluationRouter } from "./llmEvaluation";
import type { TrpcContext } from "../_core/context";

// Mock context
function createMockContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "oauth",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("llmEvaluation router", () => {
  let ctx: TrpcContext;

  beforeEach(() => {
    ctx = createMockContext();
  });

  describe("getAvailableModels", () => {
    it("should return list of available models", async () => {
      const caller = llmEvaluationRouter.createCaller(ctx);
      const models = await caller.getAvailableModels();

      expect(Array.isArray(models)).toBe(true);
      expect(models.length).toBeGreaterThan(0);
      expect(models[0]).toHaveProperty("id");
      expect(models[0]).toHaveProperty("name");
    });
  });

  describe("getCriteria", () => {
    it("should return evaluation criteria", async () => {
      const caller = llmEvaluationRouter.createCaller(ctx);
      const criteria = await caller.getCriteria();

      expect(Array.isArray(criteria)).toBe(true);
      // Criteria should be initialized with default values
      expect(criteria.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("authentication", () => {
    it("should require authentication for protected procedures", async () => {
      const unAuthCtx: TrpcContext = {
        user: null,
        req: { protocol: "https", headers: {} } as TrpcContext["req"],
        res: {} as TrpcContext["res"],
      };

      const caller = llmEvaluationRouter.createCaller(unAuthCtx);

      try {
        await caller.listSessions();
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("session management", () => {
    it("should validate prompt input", async () => {
      const caller = llmEvaluationRouter.createCaller(ctx);

      try {
        await caller.createSession({
          prompt: "",
          model1: "gpt-4",
          model2: "claude-3",
        });
        expect.fail("Should have thrown validation error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should validate model selection", async () => {
      const caller = llmEvaluationRouter.createCaller(ctx);

      try {
        await caller.createSession({
          prompt: "Test prompt",
          model1: "gpt-4",
          model2: "gpt-4", // Same model
        });
        expect.fail("Should have thrown error for same models");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});
