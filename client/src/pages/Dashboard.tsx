import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { AlertCircle, TrendingUp, AlertTriangle } from "lucide-react";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { data: dashboardData, isLoading } = trpc.llmEvaluation.getDashboardData.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const averageScores = dashboardData?.averageScores || [];
  const commonFailures = dashboardData?.commonFailures || [];
  const hallucinationReports = dashboardData?.hallucinationReports || [];
  const totalSessions = dashboardData?.totalSessions || 0;
  const recentSessions = dashboardData?.recentSessions || [];

  // Prepare chart data
  const chartData = averageScores.map((item: any) => ({
    name: item.criterionName,
    score: parseFloat(item.averageScore),
    count: item.evaluationCount,
  }));

  const failureData = commonFailures.map((item: any) => ({
    name: item.failureType,
    failures: item.failureCount,
  }));

  const hallucinationBySeverity = {
    low: hallucinationReports.filter((r: any) => r.severity === "low").length,
    medium: hallucinationReports.filter((r: any) => r.severity === "medium").length,
    high: hallucinationReports.filter((r: any) => r.severity === "high").length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Evaluation Dashboard</h1>
          <p className="text-lg text-slate-600">View your evaluation statistics and insights</p>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-slate-600 text-sm mb-2">Total Sessions</p>
                <p className="text-4xl font-bold text-slate-900">{totalSessions}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-slate-600 text-sm mb-2">Avg. Score</p>
                <p className="text-4xl font-bold text-blue-600">
                  {averageScores.length > 0
                    ? (averageScores.reduce((sum: number, item: any) => sum + parseFloat(item.averageScore), 0) / averageScores.length).toFixed(1)
                    : "N/A"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-slate-600 text-sm mb-2">Hallucinations</p>
                <p className="text-4xl font-bold text-red-600">{hallucinationReports.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-slate-600 text-sm mb-2">Common Issues</p>
                <p className="text-4xl font-bold text-orange-600">{commonFailures.length}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Average Scores Chart */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Average Scores by Criterion</CardTitle>
              <CardDescription>Performance across all evaluation criteria</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis domain={[0, 5]} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-slate-500 py-8">No data available</p>
              )}
            </CardContent>
          </Card>

          {/* Common Failures Chart */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Common Failure Types</CardTitle>
              <CardDescription>Most frequently low-scored criteria</CardDescription>
            </CardHeader>
            <CardContent>
              {failureData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={failureData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="failures" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-slate-500 py-8">No failures detected</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Hallucination Report */}
        <Card className="shadow-lg mb-8 border-l-4 border-l-red-500">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <CardTitle>Hallucination Report</CardTitle>
            </div>
            <CardDescription>Detected hallucinations by severity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <p className="text-sm text-yellow-800 font-medium">Low Severity</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">{hallucinationBySeverity.low}</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                <p className="text-sm text-orange-800 font-medium">Medium Severity</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">{hallucinationBySeverity.medium}</p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <p className="text-sm text-red-800 font-medium">High Severity</p>
                <p className="text-3xl font-bold text-red-600 mt-2">{hallucinationBySeverity.high}</p>
              </div>
            </div>

            {hallucinationReports.length > 0 && (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                <p className="text-sm font-medium text-slate-700 mb-3">Recent Reports:</p>
                {hallucinationReports.slice(0, 5).map((report: any) => (
                  <div key={report.id} className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{report.description}</p>
                        <p className="text-xs text-slate-500 mt-1">Model {report.modelIndex}</p>
                      </div>
                      <Badge variant="outline">
                        {report.severity}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Sessions */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Recent Sessions</CardTitle>
            <CardDescription>Your latest evaluation sessions</CardDescription>
          </CardHeader>
          <CardContent>
            {recentSessions.length > 0 ? (
              <div className="space-y-3">
                {recentSessions.map((session: any) => (
                  <div key={session.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition">
                    <div>
                      <p className="font-medium text-slate-900 truncate max-w-md">{session.prompt}</p>
                      <p className="text-sm text-slate-600 mt-1">
                        {session.model1} vs {session.model2}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {session.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-slate-500 py-8">No sessions yet</p>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center mt-8">
          <Button variant="outline" onClick={() => navigate("/")}>
            Back to Home
          </Button>
          <Button onClick={() => navigate("/")}>
            Start New Evaluation
          </Button>
        </div>
      </div>
    </div>
  );
}
