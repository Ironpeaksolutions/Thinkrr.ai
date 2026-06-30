import React, { useState } from "react";
import { Link } from "wouter";
import {
  useListCallLogs,
  useListVoiceAgents,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PhoneCall, PhoneOff, PhoneMissed, Voicemail, Search, Clock, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

function StatusIcon({ status }: { status: string }) {
  if (status === "completed") return <PhoneCall className="w-4 h-4 text-emerald-500" />;
  if (status === "missed") return <PhoneMissed className="w-4 h-4 text-red-400" />;
  if (status === "transferred") return <PhoneCall className="w-4 h-4 text-blue-400" />;
  return <Voicemail className="w-4 h-4 text-amber-400" />;
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    missed: "bg-red-50 text-red-600 border-red-200",
    transferred: "bg-blue-50 text-blue-700 border-blue-200",
    voicemail: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return map[status] ?? "bg-muted text-muted-foreground";
}

function sentimentBadge(sentiment: string | null | undefined) {
  if (!sentiment) return null;
  const map: Record<string, string> = {
    positive: "bg-emerald-50 text-emerald-700 border-emerald-200",
    neutral: "bg-gray-50 text-gray-600 border-gray-200",
    negative: "bg-red-50 text-red-600 border-red-200",
  };
  return (
    <Badge variant="outline" className={`text-xs ${map[sentiment] ?? ""}`}>
      {sentiment}
    </Badge>
  );
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default function Calls() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { data: agents = [] } = useListVoiceAgents();
  const [agentFilter, setAgentFilter] = useState("all");

  const { data: calls = [], isLoading } = useListCallLogs({
    status: statusFilter !== "all" ? statusFilter : undefined,
    agentId: agentFilter !== "all" ? Number(agentFilter) : undefined,
    limit: 100,
  });

  const filtered = calls.filter((c) => {
    if (!search) return true;
    return (
      c.callerNumber.includes(search) ||
      (c.agentName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (c.summary ?? "").toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Call Logs</h1>
        <p className="text-muted-foreground mt-1">Every call your agents have handled.</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by number or summary..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="missed">Missed</SelectItem>
            <SelectItem value="transferred">Transferred</SelectItem>
            <SelectItem value="voicemail">Voicemail</SelectItem>
          </SelectContent>
        </Select>
        <Select value={agentFilter} onValueChange={setAgentFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Agent" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All agents</SelectItem>
            {agents.map((a) => (
              <SelectItem key={a.id} value={String(a.id)}>
                {a.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <PhoneOff className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold">No calls found</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              {search || statusFilter !== "all" || agentFilter !== "all"
                ? "Try adjusting your filters."
                : "Calls will appear here once your agents start answering."}
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {filtered.length} {filtered.length === 1 ? "call" : "calls"}
          </CardTitle>
        </CardHeader>
        <div className="divide-y divide-border">
          {filtered.map((call) => (
            <div key={call.id} className="flex items-center gap-4 px-6 py-4 hover:bg-secondary/30 transition-colors">
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                <StatusIcon status={call.status} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm">{call.callerNumber}</span>
                  <Badge variant="outline" className={`text-xs ${statusBadge(call.status)}`}>
                    {call.status}
                  </Badge>
                  {sentimentBadge(call.sentiment)}
                </div>
                <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                  {call.agentName && <span>via {call.agentName}</span>}
                  {call.summary && (
                    <span className="truncate max-w-xs">{call.summary}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4 flex-shrink-0 text-right">
                <div className="text-sm text-muted-foreground hidden sm:block">
                  <div className="flex items-center gap-1.5 justify-end">
                    <Clock className="w-3 h-3" />
                    {formatDuration(call.duration)}
                  </div>
                  <div className="text-xs mt-0.5">
                    {formatDistanceToNow(new Date(call.createdAt), { addSuffix: true })}
                  </div>
                </div>
                <Link href={`/calls/${call.id}`}>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
