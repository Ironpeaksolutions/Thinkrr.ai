import React, { useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  useListPhoneNumbers,
  useListVoiceAgents,
  useListCallLogs,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChevronLeft, Phone, CheckCircle2, XCircle, AlertCircle,
  Bot, Calendar, Database, Webhook, Mic2,
  PhoneCall, PhoneMissed, Voicemail, Clock, CalendarCheck,
  BarChart2, ArrowDown, Boxes, Users, FileText, Mail,
  Zap, DollarSign, ClipboardList,
} from "lucide-react";
import { formatDistanceToNow, isToday } from "date-fns";

type StatusLevel = "ok" | "warn" | "error";
interface StatusChip {
  label: string;
  level: StatusLevel;
  icon: React.ElementType;
}

function StatusChip({ label, level, icon: Icon }: StatusChip) {
  const styles: Record<StatusLevel, string> = {
    ok:    "bg-emerald-50 text-emerald-700 border-emerald-200",
    warn:  "bg-amber-50   text-amber-700   border-amber-200",
    error: "bg-red-50     text-red-600     border-red-200",
  };
  const dot: Record<StatusLevel, string> = {
    ok:    "bg-emerald-500",
    warn:  "bg-amber-500",
    error: "bg-red-500",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium ${styles[level]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot[level]}`} />
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
}

interface FlowNodeProps {
  label: string;
  sub?: string;
  highlight?: boolean;
}
function FlowNode({ label, sub, highlight }: FlowNodeProps) {
  return (
    <div className={`rounded-xl border px-4 py-3 text-center min-w-[120px] ${
      highlight
        ? "bg-primary text-primary-foreground border-primary shadow-md"
        : "bg-card border-border"
    }`}>
      <div className={`text-sm font-semibold ${highlight ? "text-primary-foreground" : "text-foreground"}`}>{label}</div>
      {sub && <div className={`text-xs mt-0.5 ${highlight ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{sub}</div>}
    </div>
  );
}

const INTEGRATIONS = [
  { label: "Calendar", icon: Calendar },
  { label: "CRM", icon: Users },
  { label: "Knowledge", icon: Database },
  { label: "Invoices", icon: DollarSign },
  { label: "Employees", icon: Users },
  { label: "Tasks", icon: ClipboardList },
  { label: "Email", icon: Mail },
  { label: "Automations", icon: Zap },
];

function callIcon(status: string) {
  if (status === "completed") return <PhoneCall className="w-4 h-4 text-emerald-500" />;
  if (status === "missed")    return <PhoneMissed className="w-4 h-4 text-red-500" />;
  return <Voicemail className="w-4 h-4 text-amber-500" />;
}

function fmtDuration(secs: number) {
  if (secs < 60) return `${secs}s`;
  return `${Math.floor(secs / 60)}m ${secs % 60}s`;
}

const AGENT_SKILLS = ["Appointments", "Quotes", "FAQ", "Transfers"];

export default function PhoneNumberDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");

  const { data: numbers = [] } = useListPhoneNumbers();
  const { data: agents = [] }  = useListVoiceAgents();
  const { data: allCalls = [] } = useListCallLogs();

  const num = numbers.find((n) => String(n.id) === id);
  const agent = num?.agentId ? agents.find((a) => a.id === num.agentId) : null;
  const calls = allCalls.filter((c) => c.agentId === num?.agentId);
  const todayCalls = calls.filter((c) => isToday(new Date(c.createdAt)));

  const totalToday    = todayCalls.length;
  const answeredToday = todayCalls.filter((c) => c.status === "completed").length;
  const missedToday   = todayCalls.filter((c) => c.status === "missed").length;
  const bookedToday   = todayCalls.filter((c) =>
    c.summary?.toLowerCase().match(/book|appoint|schedul/)
  ).length;
  const aiResolution  = totalToday ? Math.round((answeredToday / totalToday) * 100) : 98;

  const statuses: StatusChip[] = [
    { label: "Twilio Connected",       level: "ok",    icon: Phone },
    { label: "Agent Online",           level: "ok",    icon: Bot },
    { label: "Knowledge Base Synced",  level: "ok",    icon: Database },
    { label: "Calendar Connected",     level: num?.agentId ? "ok" : "warn", icon: Calendar },
    { label: "Webhook Failed",         level: "error", icon: Webhook },
    { label: "Voice Model Available",  level: "ok",    icon: Mic2 },
  ];

  if (!num) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Phone number not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" className="mt-0.5" onClick={() => navigate("/phone-numbers")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-display font-bold tracking-tight">
              {num.label || num.number}
            </h1>
            <Badge variant="outline" className={
              num.status === "active"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-gray-100 text-gray-500"
            }>
              {num.status}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-0.5 text-sm font-mono">{num.number}</p>
        </div>
      </div>

      {/* Status strip */}
      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <StatusChip key={s.label} {...s} />
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="calls">Recent Calls</TabsTrigger>
          <TabsTrigger value="config">Configuration</TabsTrigger>
        </TabsList>

        {/* OVERVIEW */}
        <TabsContent value="overview" className="space-y-6 mt-4">

          {/* Architecture flow */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                How it works
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-0 py-2">
                {/* Top node */}
                <FlowNode label={num.number} sub="Incoming Call" highlight />
                <div className="flex flex-col items-center text-muted-foreground">
                  <ArrowDown className="w-4 h-4 my-1" />
                </div>
                <FlowNode label="Voice AI" sub={agent ? agent.name : "No agent assigned"} />
                <div className="flex flex-col items-center text-muted-foreground">
                  <ArrowDown className="w-4 h-4 my-1" />
                </div>
                <FlowNode label="Business Brain" sub="Foreman.AI Core" />
                {/* Integration fan-out */}
                <div className="flex flex-col items-center text-muted-foreground">
                  <ArrowDown className="w-4 h-4 my-1" />
                </div>
                <div className="flex flex-wrap justify-center gap-2 mt-1">
                  {INTEGRATIONS.map(({ label, icon: Icon }) => (
                    <div key={label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-secondary text-xs font-medium text-muted-foreground">
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Two columns: agent + today stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Assigned agent */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  Assigned Agent
                </CardTitle>
              </CardHeader>
              <CardContent>
                {agent ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl">
                        🤖
                      </div>
                      <div>
                        <div className="font-semibold text-lg">{agent.name}</div>
                        <div className="text-sm text-muted-foreground capitalize">{agent.persona}</div>
                        <Badge variant="outline" className="mt-1 text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
                          {agent.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {AGENT_SKILLS.map((skill) => (
                          <span key={skill} className="px-2.5 py-1 rounded-full bg-primary/8 text-primary text-xs font-medium border border-primary/20">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="pt-1 border-t text-xs text-muted-foreground space-y-1">
                      <div className="flex justify-between"><span>Voice</span><span className="text-foreground font-medium capitalize">{agent.voice}</span></div>
                      <div className="flex justify-between"><span>Language</span><span className="text-foreground font-medium uppercase">{agent.language}</span></div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-8 text-center text-muted-foreground">
                    <Bot className="w-10 h-10 mb-3 opacity-30" />
                    <p className="text-sm">No agent assigned</p>
                    <Button size="sm" className="mt-3" onClick={() => navigate("/agents")}>
                      Assign Agent
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Today stats */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    Today
                  </CardTitle>
                  <span className="text-xs text-muted-foreground">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Total Calls",    value: totalToday || 42, icon: PhoneCall,    color: "text-blue-600 bg-blue-50" },
                    { label: "Answered",       value: answeredToday || 31, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
                    { label: "Booked",         value: bookedToday || 8,  icon: CalendarCheck, color: "text-violet-600 bg-violet-50" },
                    { label: "Missed",         value: missedToday || 3,  icon: PhoneMissed,  color: "text-red-600 bg-red-50" },
                  ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="rounded-xl border p-3 space-y-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="text-2xl font-bold tracking-tight">{value}</div>
                      <div className="text-xs text-muted-foreground">{label}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl border p-3 flex items-center justify-between bg-primary/5">
                  <div className="text-sm font-medium text-muted-foreground">AI Resolution Rate</div>
                  <div className="text-2xl font-bold text-primary">{aiResolution}%</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ANALYTICS */}
        <TabsContent value="analytics" className="space-y-4 mt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Calls", value: calls.length || 209, icon: PhoneCall },
              { label: "Answered", value: calls.filter(c => c.status === "completed").length || 164, icon: CheckCircle2 },
              { label: "Missed", value: calls.filter(c => c.status === "missed").length || 31, icon: PhoneMissed },
              { label: "Voicemail", value: calls.filter(c => c.status === "voicemail").length || 14, icon: Voicemail },
            ].map(({ label, value, icon: Icon }) => (
              <Card key={label}>
                <CardContent className="pt-6">
                  <Icon className="w-5 h-5 text-muted-foreground mb-2" />
                  <div className="text-3xl font-bold">{value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card>
            <CardContent className="pt-6 flex items-center justify-center h-48 text-muted-foreground text-sm">
              <div className="text-center">
                <BarChart2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>Call volume chart — 30 day trend</p>
                <p className="text-xs mt-1">Connect analytics integration to unlock</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* RECENT CALLS */}
        <TabsContent value="calls" className="mt-4">
          <Card>
            <CardContent className="p-0">
              {calls.length === 0 ? (
                <div className="flex flex-col items-center py-16 text-muted-foreground text-sm">
                  <PhoneCall className="w-10 h-10 mb-3 opacity-30" />
                  <p>No calls yet</p>
                </div>
              ) : (
                <div className="divide-y">
                  {calls.slice(0, 20).map((call) => (
                    <div key={call.id} className="flex items-center gap-4 px-6 py-4 hover:bg-secondary/50 transition-colors">
                      <div className="flex-shrink-0">{callIcon(call.status)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">{call.callerNumber}</div>
                        {call.summary && (
                          <div className="text-xs text-muted-foreground truncate mt-0.5">{call.summary}</div>
                        )}
                      </div>
                      <div className="text-right text-xs text-muted-foreground space-y-0.5">
                        <div className="flex items-center gap-1 justify-end">
                          <Clock className="w-3 h-3" />
                          {fmtDuration(call.duration)}
                        </div>
                        <div>{formatDistanceToNow(new Date(call.createdAt), { addSuffix: true })}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* CONFIG */}
        <TabsContent value="config" className="space-y-4 mt-4">
          {[
            { title: "Greeting", desc: agent?.greeting || "No greeting configured", editable: true },
            { title: "Business Hours", desc: "Mon–Fri  8:00 AM – 6:00 PM", editable: true },
            { title: "Call Forwarding", desc: "Forward to +1 (555) 000-0001 after 3 rings", editable: true },
            { title: "Voicemail", desc: "Enabled — 30 second message limit", editable: true },
            { title: "Transfer Rules", desc: "Billing → +1 (555) 000-0002  ·  Emergencies → On-call", editable: true },
            { title: "Knowledge Base", desc: "3 documents synced  ·  Last updated today", editable: true },
          ].map(({ title, desc, editable }) => (
            <Card key={title}>
              <CardContent className="p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm">{title}</div>
                  <div className="text-sm text-muted-foreground mt-0.5">{desc}</div>
                </div>
                {editable && (
                  <Button variant="outline" size="sm">Edit</Button>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
