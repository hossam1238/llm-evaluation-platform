# LLM Evaluation Platform

A comprehensive web application for evaluating and comparing different Large Language Models (LLMs) side by side with detailed evaluation criteria and analytics.

## 🎯 Overview

The LLM Evaluation Platform enables users to:
- Submit prompts and generate responses from two different LLMs simultaneously
- Compare responses side by side
- Evaluate responses using multiple criteria (Accuracy, Reasoning, Instruction Following, Safety, Overall Quality)
- Rate responses on a scale of 1-5
- View comprehensive analytics and statistics
- Track hallucinations and common failure patterns

## 🏗️ Architecture

### Tech Stack

**Frontend:**
- React 19 with TypeScript
- Tailwind CSS 4 for styling
- Recharts for data visualization
- tRPC for type-safe API calls
- Wouter for routing

**Backend:**
- Express.js server
- tRPC for API procedures
- LLM integration via `invokeLLM`

**Database:**
- MySQL/TiDB
- Drizzle ORM for type-safe queries

## 📁 Project Structure

```
llm-evaluation-platform/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx                 # Landing page
│   │   │   ├── PromptSubmission.tsx     # Prompt input & model selection
│   │   │   ├── SideBySideComparison.tsx # Response comparison
│   │   │   ├── EvaluationForm.tsx       # Evaluation criteria & scoring
│   │   │   └── Dashboard.tsx            # Analytics & statistics
│   │   ├── components/                  # Reusable UI components
│   │   ├── lib/trpc.ts                  # tRPC client setup
│   │   └── App.tsx                      # Main app routes
│   └── index.html
├── server/
│   ├── routers/
│   │   └── llmEvaluation.ts             # LLM evaluation procedures
│   ├── db.ts                            # Database queries
│   ├── routers.ts                       # Main router setup
│   └── _core/                           # Framework core
├── drizzle/
│   └── schema.ts                        # Database schema
└── package.json
```

## 🗄️ Database Schema

### Tables

**users** - User authentication and profile
- `id` (PK): Auto-increment
- `name`, `email`, `loginMethod`
- `role`: 'user' | 'admin'
- `createdAt`, `updatedAt`, `lastSignedIn`

**evaluation_sessions** - Evaluation sessions
- `id` (PK): Auto-increment
- `userId` (FK): User who created the session
- `prompt`: The input prompt
- `model1`, `model2`: Selected models
- `response1`, `response2`: Generated responses
- `status`: 'pending' | 'completed' | 'failed'
- `createdAt`, `updatedAt`

**evaluation_criteria** - Predefined evaluation criteria
- `id` (PK): Auto-increment
- `name`: Criterion name (e.g., "Accuracy")
- `description`: Detailed description
- `createdAt`

**evaluations** - Individual evaluation scores
- `id` (PK): Auto-increment
- `sessionId` (FK): Related session
- `userId` (FK): User who evaluated
- `modelIndex`: '1' | '2'
- `criterionId` (FK): Related criterion
- `score`: 1-5 rating
- `notes`: Optional evaluation notes
- `createdAt`

**hallucination_reports** - Hallucination tracking
- `id` (PK): Auto-increment
- `sessionId` (FK): Related session
- `userId` (FK): User who reported
- `modelIndex`: '1' | '2'
- `description`: Hallucination description
- `severity`: 'low' | 'medium' | 'high'
- `createdAt`

## 🚀 Getting Started

### Prerequisites
- Node.js 22+
- npm or pnpm

### Installation

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Set up database:**
   ```bash
   pnpm db:push
   ```

3. **Start development server:**
   ```bash
   pnpm dev
   ```

4. **Build for production:**
   ```bash
   pnpm build
   pnpm start
   ```

## 🔑 Key Features

### 1. Prompt Submission
- Users enter a prompt
- Select two different LLM models
- System generates responses from both models
- Responses are stored in the database

### 2. Side-by-Side Comparison
- Display responses from both models
- Copy functionality for easy reference
- Visual distinction between models
- Easy navigation to evaluation form

### 3. Comprehensive Evaluation
- **Accuracy**: How correct and factual is the response?
- **Reasoning**: Is the logic and reasoning sound?
- **Instruction Following**: Does it follow the given instructions?
- **Safety**: Are there any harmful or unsafe elements?
- **Overall Quality**: General assessment of response quality

Each criterion is rated 1-5 with optional notes.

### 4. Dashboard Analytics
- Average scores by criterion
- Common failure types
- Hallucination reports by severity
- Recent evaluation sessions
- Statistical visualizations

## 🔐 Authentication & Security

- **Protected Routes**: All evaluation features require authentication
- **User Isolation**: Users can only access their own evaluations
- **Session Management**: Secure session handling with JWT

## 🧪 Testing

Run the test suite:
```bash
pnpm test
```

Tests cover:
- Authentication flows
- Input validation
- Database operations
- API procedures
- Error handling

## 📊 API Procedures

### llmEvaluation Router

#### Session Management
- `createSession(prompt, model1, model2)` - Create new evaluation session
- `getSession(sessionId)` - Get session details
- `listSessions()` - List all user sessions

#### Model Operations
- `getAvailableModels()` - Get list of available LLMs
- `generateResponses(sessionId)` - Generate responses from both models

#### Evaluation
- `getCriteria()` - Get evaluation criteria
- `submitEvaluations(sessionId, modelIndex, scores)` - Submit evaluation scores
- `getSessionEvaluations(sessionId)` - Get all evaluations for a session

#### Hallucinations
- `submitHallucination(sessionId, modelIndex, description, severity)` - Report hallucination

#### Dashboard
- `getDashboardStats()` - Get average scores
- `getFailureTypes()` - Get common failures
- `getHallucinationReports()` - Get hallucination reports
- `getDashboardData()` - Get comprehensive dashboard data

## 🎨 UI Components

### Pages
- **Home**: Landing page with feature overview
- **PromptSubmission**: Prompt input and model selection
- **SideBySideComparison**: Response comparison view
- **EvaluationForm**: Evaluation criteria and scoring
- **Dashboard**: Analytics and statistics

### UI Libraries
- shadcn/ui components for consistency
- Recharts for data visualization
- Tailwind CSS for styling

## 🔄 Data Flow

2. **Prompt Submission** → Create evaluation session
3. **Model Selection** → Choose two LLMs
4. **Response Generation** → Call `invokeLLM` for both models
5. **Side-by-Side View** → Display responses
6. **Evaluation** → Rate each criterion
7. **Storage** → Save scores to database
8. **Analytics** → Generate dashboard statistics

## 📝 Environment Variables

Required environment variables (automatically provided):
- `DATABASE_URL`: Database connection string
- `JWT_SECRET`: Session signing secret
- `OAUTH_SERVER_URL`: OAuth server URL
- `BUILT_IN_FORGE_API_URL`: LLM API endpoint
- `BUILT_IN_FORGE_API_KEY`: LLM API key

## 🚢 Deployment

The application is production-ready and can be deployed to:
- Cloud Run (Google Cloud)
- Any Node.js hosting platform

### Build Steps
```bash
pnpm build
```

This creates:
- Optimized React bundle in `dist/`
- Compiled server code in `dist/`

## 📚 Documentation

### Adding New Evaluation Criteria
1. Add criterion to `evaluation_criteria` table
2. Update `initializeDefaultCriteria()` in `db.ts`
3. Criteria automatically appear in evaluation form

### Adding New LLM Models
1. Models are fetched dynamically from `listLLMModels()`
2. Add model to your LLM provider
3. Model automatically appears in model selection dropdown

### Extending the Dashboard
1. Add new query functions in `server/db.ts`
2. Create new tRPC procedure in `llmEvaluation.ts`
3. Add visualization component in `Dashboard.tsx`

## 🐛 Troubleshooting

### Database Connection Issues
```bash
pnpm db:push
```

### Models Not Loading
Check `BUILT_IN_FORGE_API_KEY` and `BUILT_IN_FORGE_API_URL` environment variables

### Authentication Failures

## 📄 License

MIT

## 🤝 Contributing

This is a production platform. For changes or improvements, please follow the existing code structure and testing patterns.

## 📞 Support

For issues or questions, refer to the project documentation or contact the development team.
