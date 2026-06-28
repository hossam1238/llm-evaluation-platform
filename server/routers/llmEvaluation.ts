import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { invokeLLM, listLLMModels } from "../_core/llm";
import {
  createEvaluationSession,
  getEvaluationSessionById,
  getUserEvaluationSessions,
  updateEvaluationSessionResponses,
  submitEvaluation,
  getSessionEvaluations,
  getEvaluationCriteria,
  initializeDefaultCriteria,
  getAverageScoresByUser,
  getCommonFailureTypes,
  getHallucinationReportsByUser,
  submitHallucinationReport,
} from "../db";

/**
 * LLM Evaluation Router
 * Handles all evaluation-related operations including session creation,
 * model responses, evaluations, and dashboard statistics
 */
export const llmEvaluationRouter = router({
  // ============ Session Management ============

  /**
   * Create a new evaluation session with selected models
   */
  createSession: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(1, "Prompt cannot be empty"),
        model1: z.string().min(1, "Model 1 is required"),
        model2: z.string().min(1, "Model 2 is required"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await createEvaluationSession(
        ctx.user.id,
        input.prompt,
        input.model1,
        input.model2
      );

      // Get the newly created session
      const sessions = await getUserEvaluationSessions(ctx.user.id);
      const newSession = sessions[0];

      return {
        sessionId: newSession?.id,
        message: "Session created successfully",
      };
    }),

  /**
   * Get a specific evaluation session with its responses
   */
  getSession: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      const session = await getEvaluationSessionById(input.sessionId);

      if (!session) {
        throw new Error("Session not found");
      }

      // Verify ownership
      if (session.userId !== ctx.user.id) {
        throw new Error("Unauthorized access to this session");
      }

      return session;
    }),

  /**
   * List all evaluation sessions for the current user
   */
  listSessions: protectedProcedure.query(async ({ ctx }) => {
    return getUserEvaluationSessions(ctx.user.id);
  }),

  // ============ LLM Model Operations ============

  /**
   * Get list of available LLM models
   */
  getAvailableModels: protectedProcedure.query(async () => {
    try {
      const { data } = await listLLMModels();
      return data.map((model) => ({
        id: model.id,
        name: model.id,
        description: model.id,
      }));
    } catch (error) {
      console.error("Failed to list LLM models:", error);
      // Return default models if API fails
      return [
        { id: "gpt-4", name: "GPT-4", description: "OpenAI GPT-4" },
        { id: "gpt-3.5-turbo", name: "GPT-3.5 Turbo", description: "OpenAI GPT-3.5 Turbo" },
        { id: "claude-3-opus", name: "Claude 3 Opus", description: "Anthropic Claude 3 Opus" },
        { id: "claude-3-sonnet", name: "Claude 3 Sonnet", description: "Anthropic Claude 3 Sonnet" },
      ];
    }
  }),

  /**
   * Generate responses from both selected models for a session
   */
  generateResponses: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const session = await getEvaluationSessionById(input.sessionId);

      if (!session) {
        throw new Error("Session not found");
      }

      if (session.userId !== ctx.user.id) {
        throw new Error("Unauthorized access to this session");
      }

      try {
        // Generate response from model 1
        const response1 = await invokeLLM({
          model: session.model1,
          messages: [
            {
              role: "user",
              content: session.prompt as string,
            },
          ],
        });

        // Generate response from model 2
        const response2 = await invokeLLM({
          model: session.model2,
          messages: [
            {
              role: "user",
              content: session.prompt as string,
            },
          ],
        });

        const text1 = typeof response1.choices[0]?.message?.content === 'string' 
          ? response1.choices[0].message.content 
          : "";
        const text2 = typeof response2.choices[0]?.message?.content === 'string' 
          ? response2.choices[0].message.content 
          : "";

        // Update session with responses
        await updateEvaluationSessionResponses(input.sessionId, text1, text2);

        return {
          response1: text1,
          response2: text2,
          model1: session.model1,
          model2: session.model2,
        };
      } catch (error) {
        console.error("Failed to generate responses:", error);
        throw new Error("Failed to generate model responses");
      }
    }),

  // ============ Evaluation Criteria ============

  /**
   * Get all evaluation criteria
   */
  getCriteria: protectedProcedure.query(async () => {
    const criteria = await getEvaluationCriteria();
    if (criteria.length === 0) {
      await initializeDefaultCriteria();
      return getEvaluationCriteria();
    }
    return criteria;
  }),

  // ============ Evaluation Submission ============

  /**
   * Submit evaluation scores for a response
   */
  submitEvaluations: protectedProcedure
    .input(
      z.object({
        sessionId: z.number(),
        modelIndex: z.enum(["1", "2"]),
        scores: z.array(
          z.object({
            criterionId: z.number(),
            score: z.number().min(1).max(5),
            notes: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const session = await getEvaluationSessionById(input.sessionId);

      if (!session) {
        throw new Error("Session not found");
      }

      if (session.userId !== ctx.user.id) {
        throw new Error("Unauthorized access to this session");
      }

      // Submit each evaluation score
      for (const scoreData of input.scores) {
        await submitEvaluation(
          input.sessionId,
          ctx.user.id,
          input.modelIndex,
          scoreData.criterionId,
          scoreData.score,
          scoreData.notes
        );
      }

      return {
        message: "Evaluations submitted successfully",
        evaluationCount: input.scores.length,
      };
    }),

  /**
   * Get all evaluations for a session
   */
  getSessionEvaluations: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      const session = await getEvaluationSessionById(input.sessionId);

      if (!session) {
        throw new Error("Session not found");
      }

      if (session.userId !== ctx.user.id) {
        throw new Error("Unauthorized access to this session");
      }

      return getSessionEvaluations(input.sessionId);
    }),

  // ============ Hallucination Reports ============

  /**
   * Submit a hallucination report for a response
   */
  submitHallucination: protectedProcedure
    .input(
      z.object({
        sessionId: z.number(),
        modelIndex: z.enum(["1", "2"]),
        description: z.string().min(1),
        severity: z.enum(["low", "medium", "high"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const session = await getEvaluationSessionById(input.sessionId);

      if (!session) {
        throw new Error("Session not found");
      }

      if (session.userId !== ctx.user.id) {
        throw new Error("Unauthorized access to this session");
      }

      await submitHallucinationReport(
        input.sessionId,
        ctx.user.id,
        input.modelIndex,
        input.description,
        input.severity
      );

      return { message: "Hallucination report submitted successfully" };
    }),

  // ============ Dashboard Statistics ============

  /**
   * Get average scores for all criteria
   */
  getDashboardStats: protectedProcedure.query(async ({ ctx }) => {
    const stats = await getAverageScoresByUser(ctx.user.id);
    return stats;
  }),

  /**
   * Get common failure types
   */
  getFailureTypes: protectedProcedure.query(async ({ ctx }) => {
    const failures = await getCommonFailureTypes(ctx.user.id);
    return failures;
  }),

  /**
   * Get hallucination reports
   */
  getHallucinationReports: protectedProcedure.query(async ({ ctx }) => {
    return getHallucinationReportsByUser(ctx.user.id);
  }),

  /**
   * Get comprehensive dashboard data
   */
  getDashboardData: protectedProcedure.query(async ({ ctx }) => {
    const [stats, failures, hallucinations, sessions] = await Promise.all([
      getAverageScoresByUser(ctx.user.id),
      getCommonFailureTypes(ctx.user.id),
      getHallucinationReportsByUser(ctx.user.id),
      getUserEvaluationSessions(ctx.user.id),
    ]);

    return {
      averageScores: stats,
      commonFailures: failures,
      hallucinationReports: hallucinations,
      totalSessions: sessions.length,
      recentSessions: sessions.slice(0, 5),
    };
  }),
});
