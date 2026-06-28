import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ChevronRight, Star } from "lucide-react";

export default function EvaluationForm() {
  const [, navigate] = useLocation();
  const params = useParams();
  const sessionId = params?.sessionId ? parseInt(params.sessionId) : 0;
  const [activeModel, setActiveModel] = useState<"1" | "2">("1");
  const [scores, setScores] = useState<Record<number, number>>({});
  const [notes, setNotes] = useState<Record<number, string>>({});

  const { data: session, isLoading: sessionLoading } = trpc.llmEvaluation.getSession.useQuery(
    { sessionId },
    { enabled: !!sessionId }
  );

  const { data: criteria, isLoading: criteriaLoading } = trpc.llmEvaluation.getCriteria.useQuery();
  const submitEvaluations = trpc.llmEvaluation.submitEvaluations.useMutation();

  const handleScoreChange = (criterionId: number, value: number) => {
    setScores((prev) => ({ ...prev, [criterionId]: value }));
  };

  const handleNotesChange = (criterionId: number, value: string) => {
    setNotes((prev) => ({ ...prev, [criterionId]: value }));
  };

  const handleSubmitEvaluations = async () => {
    if (!criteria || criteria.length === 0) {
      toast.error("No evaluation criteria available");
      return;
    }

    // Check if all criteria have scores
    const missingScores = criteria.filter((c) => !scores[c.id]);
    if (missingScores.length > 0) {
      toast.error("Please rate all criteria");
      return;
    }

    try {
      await submitEvaluations.mutateAsync({
        sessionId,
        modelIndex: activeModel,
        scores: criteria.map((c) => ({
          criterionId: c.id,
          score: scores[c.id],
          notes: notes[c.id],
        })),
      });

      toast.success("Evaluation submitted successfully!");

      // If both models have been evaluated, go to dashboard
      if (activeModel === "1") {
        setActiveModel("2");
        setScores({});
        setNotes({});
        toast.info("Now evaluating Model 2");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to submit evaluation");
    }
  };

  if (sessionLoading || criteriaLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p className="text-slate-600">Session not found</p>
            <Button onClick={() => navigate("/")} className="mt-4">
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const modelName = activeModel === "1" ? session.model1 : session.model2;
  const response = activeModel === "1" ? session.response1 : session.response2;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Evaluate Response</h1>
          <p className="text-slate-600">Rate the response based on the criteria below</p>
        </div>

        {/* Model Tabs */}
        <Tabs value={activeModel} onValueChange={(v) => setActiveModel(v as "1" | "2")} className="mb-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="1">
              {session.model1}
              <Badge variant="outline" className="ml-2 bg-blue-50">
                Model 1
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="2">
              {session.model2}
              <Badge variant="outline" className="ml-2 bg-purple-50">
                Model 2
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* Model 1 Content */}
          <TabsContent value="1">
            <Card className="mb-6 border-l-4 border-l-blue-500">
              <CardHeader>
                <CardTitle>Response Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-50 p-4 rounded-lg text-slate-800 whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {response}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Model 2 Content */}
          <TabsContent value="2">
            <Card className="mb-6 border-l-4 border-l-purple-500">
              <CardHeader>
                <CardTitle>Response Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-50 p-4 rounded-lg text-slate-800 whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {response}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Evaluation Criteria */}
        <Card className="shadow-lg mb-8">
          <CardHeader>
            <CardTitle>Evaluation Criteria</CardTitle>
            <CardDescription>Rate each criterion on a scale of 1-5</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {criteria?.map((criterion) => (
                <div key={criterion.id} className="border-b pb-6 last:border-b-0">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-slate-900 text-lg">{criterion.name}</h3>
                      <p className="text-sm text-slate-600">{criterion.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <span className="text-2xl font-bold text-slate-900 w-8 text-right">
                        {scores[criterion.id] || 0}
                      </span>
                      <span className="text-slate-500">/5</span>
                    </div>
                  </div>

                  {/* Score Slider */}
                  <div className="mb-4">
                    <Slider
                      min={1}
                      max={5}
                      step={1}
                      value={[scores[criterion.id] || 0]}
                      onValueChange={(value) => handleScoreChange(criterion.id, value[0])}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-2">
                      <span>Poor</span>
                      <span>Fair</span>
                      <span>Good</span>
                      <span>Very Good</span>
                      <span>Excellent</span>
                    </div>
                  </div>

                  {/* Notes */}
                  <Textarea
                    placeholder="Add notes about this criterion (optional)"
                    value={notes[criterion.id] || ""}
                    onChange={(e) => handleNotesChange(criterion.id, e.target.value)}
                    className="resize-none h-20"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <Button variant="outline" onClick={() => navigate(`/comparison/${sessionId}`)}>
            Back to Comparison
          </Button>
          <Button onClick={handleSubmitEvaluations} size="lg" disabled={submitEvaluations.isPending}>
            {activeModel === "1" ? "Submit & Evaluate Model 2" : "Complete Evaluation"}
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
