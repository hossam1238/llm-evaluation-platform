import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function PromptSubmission() {
  const [, navigate] = useLocation();
  const [prompt, setPrompt] = useState("");
  const [model1, setModel1] = useState("");
  const [model2, setModel2] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { data: models, isLoading: modelsLoading } = trpc.llmEvaluation.getAvailableModels.useQuery();
  const createSession = trpc.llmEvaluation.createSession.useMutation();
  const generateResponses = trpc.llmEvaluation.generateResponses.useMutation();

  const handleSubmit = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }
    if (!model1) {
      toast.error("Please select Model 1");
      return;
    }
    if (!model2) {
      toast.error("Please select Model 2");
      return;
    }
    if (model1 === model2) {
      toast.error("Please select different models");
      return;
    }

    try {
      setIsLoading(true);

      // Create session
      const session = await createSession.mutateAsync({
        prompt,
        model1,
        model2,
      });

      if (!session.sessionId) {
        toast.error("Failed to create session");
        return;
      }

      // Generate responses
      await generateResponses.mutateAsync({
        sessionId: session.sessionId,
      });

      toast.success("Responses generated successfully!");
      navigate(`/comparison/${session.sessionId}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to generate responses");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">LLM Evaluation Platform</h1>
          <p className="text-lg text-slate-600">Compare and evaluate different language models side by side</p>
        </div>

        <div className="grid gap-6">
          {/* Prompt Input Card */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Enter Your Prompt</CardTitle>
              <CardDescription>Write the prompt you want to evaluate</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Enter your prompt here... Be specific about what you want the models to do."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="min-h-32 resize-none"
              />
              <p className="text-sm text-slate-500 mt-2">{prompt.length} characters</p>
            </CardContent>
          </Card>

          {/* Model Selection Card */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Select Models to Compare</CardTitle>
              <CardDescription>Choose two different models for comparison</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Model 1 Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Model 1</label>
                  <Select value={model1} onValueChange={setModel1} disabled={modelsLoading}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select first model..." />
                    </SelectTrigger>
                    <SelectContent>
                      {models?.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Divider */}
                <div className="flex items-end justify-center pb-2 md:pb-0">
                  <ArrowRight className="w-5 h-5 text-slate-400 rotate-90 md:rotate-0" />
                </div>

                {/* Model 2 Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Model 2</label>
                  <Select value={model2} onValueChange={setModel2} disabled={modelsLoading}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select second model..." />
                    </SelectTrigger>
                    <SelectContent>
                      {models?.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={isLoading || modelsLoading || !prompt.trim() || !model1 || !model2}
            size="lg"
            className="w-full h-12 text-base font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Generating Responses...
              </>
            ) : (
              "Generate & Compare Responses"
            )}
          </Button>
        </div>

        {/* Info Section */}
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-blue-900 mb-2">📝 Step 1</h3>
              <p className="text-sm text-blue-800">Enter your prompt or question</p>
            </CardContent>
          </Card>
          <Card className="bg-purple-50 border-purple-200">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-purple-900 mb-2">🔄 Step 2</h3>
              <p className="text-sm text-purple-800">Select two models to compare</p>
            </CardContent>
          </Card>
          <Card className="bg-green-50 border-green-200">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-green-900 mb-2">⭐ Step 3</h3>
              <p className="text-sm text-green-800">Evaluate and rate responses</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
