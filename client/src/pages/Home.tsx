import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";

export default function Home() {
  const [, navigate] = useLocation();
  let { user, loading, isAuthenticated, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-md text-center">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">LLM Evaluation Platform</h1>
          <p className="text-lg text-slate-600 mb-8">
            Compare and evaluate different language models side by side with comprehensive evaluation criteria.
          </p>
          <Button size="lg" onClick={() => (window.location.href = getLoginUrl())}>
            Sign in to Get Started
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-slate-900 mb-4">Welcome, {user?.name}!</h1>
          <p className="text-xl text-slate-600">Start evaluating and comparing LLM responses</p>
        </div>

        {/* Main CTA */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="md:col-span-2">
            <Button
              size="lg"
              onClick={() => navigate("/submit")}
              className="w-full h-16 text-lg font-semibold"
            >
              Start New Evaluation
            </Button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="shadow-lg hover:shadow-xl transition">
            <CardHeader>
              <CardTitle className="text-2xl">📝 Submit Prompts</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Enter your prompt and select two different models to compare their responses side by side.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition">
            <CardHeader>
              <CardTitle className="text-2xl">⭐ Rate Responses</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Evaluate responses using multiple criteria: accuracy, reasoning, instruction following, safety, and quality.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition">
            <CardHeader>
              <CardTitle className="text-2xl">📊 View Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Access comprehensive dashboards with statistics, common failure types, and hallucination reports.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate("/submit")}
              >
                New Evaluation
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate("/dashboard")}
              >
                View Dashboard
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-600">Logged in as: <strong>{user?.email}</strong></p>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => logout()}
              >
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
