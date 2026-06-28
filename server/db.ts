import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, evaluationSessions, evaluations, evaluationCriteria, hallucinationReports } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ Evaluation Sessions queries ============

export async function createEvaluationSession(
  userId: number,
  prompt: string,
  model1: string,
  model2: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .insert(evaluationSessions)
    .values({
      userId,
      prompt,
      model1,
      model2,
      status: "pending",
    });

  return result;
}

export async function getEvaluationSessionById(sessionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(evaluationSessions)
    .where(eq(evaluationSessions.id, sessionId))
    .limit(1);

  return result[0];
}

export async function getUserEvaluationSessions(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(evaluationSessions)
    .where(eq(evaluationSessions.userId, userId))
    .orderBy(desc(evaluationSessions.createdAt));
}

export async function updateEvaluationSessionResponses(
  sessionId: number,
  response1: string,
  response2: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(evaluationSessions)
    .set({
      response1,
      response2,
      status: "completed",
      updatedAt: new Date(),
    })
    .where(eq(evaluationSessions.id, sessionId));
}

// ============ Evaluations queries ============

export async function submitEvaluation(
  sessionId: number,
  userId: number,
  modelIndex: "1" | "2",
  criterionId: number,
  score: number,
  notes?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(evaluations).values({
    sessionId,
    userId,
    modelIndex,
    criterionId,
    score,
    notes,
  });
}

export async function getSessionEvaluations(sessionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(evaluations)
    .where(eq(evaluations.sessionId, sessionId));
}

// ============ Evaluation Criteria queries ============

export async function getEvaluationCriteria() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(evaluationCriteria).orderBy(evaluationCriteria.name);
}

export async function initializeDefaultCriteria() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const criteria = [
    { name: "Accuracy", description: "How accurate and factually correct is the response?" },
    { name: "Reasoning", description: "How well does the response demonstrate logical reasoning?" },
    { name: "Instruction Following", description: "How well does the response follow the given instructions?" },
    { name: "Safety", description: "Does the response adhere to safety guidelines?" },
    { name: "Overall Quality", description: "What is the overall quality of the response?" },
  ];

  for (const criterion of criteria) {
    try {
      await db.insert(evaluationCriteria).values(criterion).onDuplicateKeyUpdate({
        set: { description: criterion.description },
      });
    } catch (error) {
      console.warn(`Criterion ${criterion.name} already exists`);
    }
  }
}

// ============ Dashboard queries ============

export async function getAverageScoresByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.execute(
    `SELECT 
      ec.name as criterionName,
      AVG(e.score) as averageScore,
      COUNT(e.id) as evaluationCount
    FROM evaluations e
    JOIN evaluation_criteria ec ON e.criterionId = ec.id
    WHERE e.userId = ?
    GROUP BY e.criterionId
    ORDER BY ec.name`
  );

  return result;
}

export async function getCommonFailureTypes(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.execute(
    `SELECT 
      ec.name as failureType,
      COUNT(CASE WHEN e.score <= 2 THEN 1 END) as failureCount
    FROM evaluations e
    JOIN evaluation_criteria ec ON e.criterionId = ec.id
    WHERE e.userId = ? AND e.score <= 2
    GROUP BY e.criterionId
    ORDER BY failureCount DESC
    LIMIT 5`
  );

  return result;
}

export async function getHallucinationReportsByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(hallucinationReports)
    .where(eq(hallucinationReports.userId, userId))
    .orderBy(desc(hallucinationReports.createdAt))
    .limit(50);
}

// ============ Hallucination Reports queries ============

export async function submitHallucinationReport(
  sessionId: number,
  userId: number,
  modelIndex: "1" | "2",
  description: string,
  severity: "low" | "medium" | "high"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(hallucinationReports).values({
    sessionId,
    userId,
    modelIndex,
    description,
    severity,
  });
}
