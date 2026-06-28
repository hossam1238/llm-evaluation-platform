import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ChevronRight, Copy, Check } from "lucide-react";

export default function SideBySideComparison() {
  const [, navigate] = useLocation();
  const params = useParams();
  const sessionId = params?.sessionId ? parseInt(params.sessionId) : 0;
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const { data: session, isLoading } = trpc.llmEvaluation.getSession.useQuery(
    { sessionId },
    { enabled: !!sessionId }
  );

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleProceedToEvaluation = () => {
    navigate(`/evaluation/${sessionId}`);
  };

  if (isLoading) {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Response Comparison</h1>
          <p className="text-slate-600">Review and compare responses from both models</p>
        </div>

        {/* Prompt Display */}
        <Card className="mb-6 shadow-lg">
          <CardHeader>
            <CardTitle>Your Prompt</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-slate-100 p-4 rounded-lg text-slate-800 whitespace-pre-wrap">
              {session.prompt}
            </div>
          </CardContent>
        </Card>

        {/* Side-by-Side Responses */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Model 1 Response */}
          <Card className="shadow-lg border-l-4 border-l-blue-500">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{session.model1}</CardTitle>
                <Badge variant="outline" className="bg-blue-50">
                  Model 1
                </Badge>
              </div>
              <CardDescription>Response from first model</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-slate-50 p-4 rounded-lg text-slate-800 whitespace-pre-wrap min-h-64 max-h-96 overflow-y-auto mb-4">
                {session.response1 || "No response generated"}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(session.response1 || "", 1)}
                className="w-full"
              >
                {copiedIndex === 1 ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Response
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Model 2 Response */}
          <Card className="shadow-lg border-l-4 border-l-purple-500">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{session.model2}</CardTitle>
                <Badge variant="outline" className="bg-purple-50">
                  Model 2
                </Badge>
              </div>
              <CardDescription>Response from second model</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-slate-50 p-4 rounded-lg text-slate-800 whitespace-pre-wrap min-h-64 max-h-96 overflow-y-auto mb-4">
                {session.response2 || "No response generated"}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(session.response2 || "", 2)}
                className="w-full"
              >
                {copiedIndex === 2 ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Response
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <Button variant="outline" onClick={() => navigate("/")}>
            Back to Home
          </Button>
          <Button onClick={handleProceedToEvaluation} size="lg">
            Proceed to Evaluation
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
