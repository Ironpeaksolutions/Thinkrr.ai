import React from "react";
import { Link } from "wouter";
import {
  useGetThinkrrAnalytics,
  useListCallLogs,
  useListVoiceAgents,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Phone, Users, ArrowUpRight, Clock, ShieldCheck, Activity, PhoneCall, PhoneMissed, Voicemail, Plus } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { formatDistanceToNow } from "date-fns";

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function callStatusIcon(status: string) {
  if (status === "completed") return <PhoneCall className="w-4 h-4 text-emerald-500" />;
  if (status === "missed") return <PhoneMissed className="w-4 h-4 text-red-400" />;
  if (status === "voicemail") return <Voicemail className="w-4 h-4 text-amber-400" />;
  return <PhoneCall className="w-4 h-4 text-blue-400" />;
}

function callStatusBadge(status: string) {
  const map: Record<string, string> = {
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    missed: "bg-red-50 text-red-600 border-red-200",
    transferred: "bg-blue-50 text-blue-700 border-blue-200",
    voicemail: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return map[status] ?? "";
}

export default function Dashboard() {
  const { data: analytics, isLoading: analyticsLoading } = useGetThinkrrAnalytics();
  const { data: recentCalls = [], isLoading: callsLoading } = useListCallLogs({ limit: 5 });
  const { data: agents = [] } = useListVoiceAgents();

  const answerRate = analytics && analytics.totalCalls > 0
    ? Math.round((analytics.answeredCalls / analytics.totalCalls) * 100)
    : 0;

  const chartData = analytics?.callsByDay.slice(-7).map((d) => ({
    date: new Date(d.date).toLocaleDateString("en-US", { weekday: "short" }),
    count: d.count,
  })) ?? [];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-lg">
            {analyticsLoading
              ? "Loading your activity..."
              : `Your agents have handled ${analytics?.totalCalls ?? 0} calls total.`}
          </p>
        </div>
        <Link href="/agents/new">
          <Button size="lg" className="gap-2">
            <Plus className="w-4 h-4" />
            New Agent
          </Button>
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-none shadow-sm bg-card/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
            </div>
            <p className="text-sm font-medium text-muted-foreground">Total Calls</p>
            <h3 className="text-3xl font-display font-bold mt-1">
              {analyticsLoading ? "—" : analytics?.totalCalls ?? 0}
            </h3>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-card/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              {!analyticsLoading && analytics && analytics.totalCalls > 0 && (
                <span className="text-sm font-medium text-emerald-500 bg-emerald-50 px-2 py-1 rounded-full flex items-center gap-1">
                  <ArrowUpRight className="w-3 h-3" /> {answerRate}%
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-muted-foreground">Answer Rate</p>
            <h3 className="text-3xl font-display font-bold mt-1">
              {analyticsLoading ? "—" : `${answerRate}%`}
            </h3>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-card/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <p className="text-sm font-medium text-muted-foreground">Avg Duration</p>
            <h3 className="text-3xl font-display font-bold mt-1">
              {analyticsLoading ? "—" : formatDuration(Math.round(analytics?.avgDuration ?? 0))}
            </h3>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-card/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-full bg-accent/20 text-amber-600 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
            </div>
            <p className="text-sm font-medium text-muted-foreground">Active Agents</p>
            <h3 className="text-3xl font-display font-bold mt-1">
              {analyticsLoading ? "—" : analytics?.activeAgents ?? 0}
            </h3>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <Card className="col-span-2 border-none shadow-sm">
          <CardHeader>
            <CardTitle>Call Volume</CardTitle>
            <CardDescription>Calls handled over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">
                No call data yet
              </div>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                    />
                    <RechartsTooltip
                      cursor={{ fill: "hsl(var(--secondary))" }}
                      contentStyle={{
                        borderRadius: "8px",
                        border: "none",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent calls */}
        <Card className="col-span-1 border-none shadow-sm">
          <CardHeader>
            <CardTitle>Recent Calls</CardTitle>
            <CardDescription>Latest activity from your agents</CardDescription>
          </CardHeader>
          <CardContent>
            {callsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-muted rounded-lg animate-pulse" />
                ))}
              </div>
            ) : recentCalls.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No calls yet. Once your agents start answering, calls will appear here.
              </div>
            ) : (
              <div className="space-y-5">
                {recentCalls.map((call) => (
                  <div key={call.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                      {callStatusIcon(call.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{call.callerNumber}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {call.agentName ?? "Unknown agent"}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-medium">{formatDuration(call.duration)}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(call.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Button variant="outline" className="w-full mt-6" asChild>
              <Link href="/calls">View all calls</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Agent status overview */}
      {agents.length > 0 && (
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle>Agent Status</CardTitle>
            <CardDescription>Quick overview of all your voice agents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {agents.map((agent) => (
                <Link key={agent.id} href={`/agents/${agent.id}`}>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/40 hover:bg-secondary/70 transition-colors cursor-pointer">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{agent.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${agent.status === "active" ? "bg-emerald-500" : "bg-gray-300"}`} />
                        <p className="text-xs text-muted-foreground capitalize">{agent.status}</p>
                      </div>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <p className="font-medium text-foreground">{agent.callCount}</p>
                      <p>calls</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
