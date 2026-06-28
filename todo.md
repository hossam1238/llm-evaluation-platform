# LLM Evaluation Platform - TODO

## Database Schema
- [x] Create users table (already exists)
- [x] Create evaluation_sessions table (stores prompt and model selections)
- [x] Create evaluations table (stores individual evaluation scores)
- [x] Create evaluation_criteria table (stores criteria definitions)
- [x] Create hallucination_reports table (stores hallucination detection data)

## Backend API (tRPC Procedures)
- [x] Create session.create procedure (create new evaluation session)
- [x] Create session.list procedure (list user's sessions)
- [x] Create session.getById procedure (fetch session with responses)
- [x] Create evaluation.submit procedure (submit evaluation scores)
- [x] Create evaluation.getBySession procedure (get all evaluations for a session)
- [x] Create dashboard.getStats procedure (get average scores and statistics)
- [x] Create dashboard.getFailureTypes procedure (get common failure types)
- [x] Create dashboard.getHallucinationReports procedure (get hallucination data)
- [x] Create llm.getAvailableModels procedure (list available LLM models)
- [x] Create llm.generateResponse procedure (call invokeLLM for model response)

## Frontend Pages
- [x] Create PromptSubmission page (input prompt, select models)
- [x] Create SideBySideComparison page (display both responses)
- [x] Create EvaluationForm page (rate responses with criteria)
- [x] Create Dashboard page (statistics and reports)
- [ ] Create SessionHistory page (list past evaluations)
- [x] Update Home page (landing/navigation)

## Frontend Components
- [x] Create PromptInput component (textarea with model selector)
- [x] Create ResponseDisplay component (formatted response display)
- [x] Create EvaluationCriteria component (rating sliders/inputs)
- [x] Create StatisticsCard component (display metrics)
- [x] Create HallucinationReport component (display hallucination data)
- [x] Create ModelSelector component (dropdown for model selection)

## Authentication & Security
- [x] Protect all routes with protectedProcedure
- [ ] Add role-based access control if needed
- [ ] Test authentication flow

## Testing
- [x] Write unit tests for evaluation procedures
- [ ] Write integration tests for session creation
- [ ] Write tests for dashboard statistics calculation

## Documentation
- [x] Add API documentation in README
- [x] Add setup instructions
- [x] Add feature descriptions
- [x] Add deployment guide

## UI/UX Polish
- [x] Add loading states for API calls
- [x] Add error handling and user feedback
- [x] Add responsive design for mobile
- [ ] Add dark/light theme support
- [x] Add animations and transitions

## Deployment
- [ ] Create .env.example file
- [ ] Test production build
- [x] Prepare GitHub repository
- [ ] Add CI/CD configuration if needed
