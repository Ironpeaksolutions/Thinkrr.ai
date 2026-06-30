import React from "react";
import { useParams, useLocation } from "wouter";
import { useGetCallLog, getGetCallLogQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, PhoneCall, PhoneMissed, Voicemail, Clock, Calendar, Bot, User } from "lucide-react";
import { format } from "date-fns";

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    missed: "bg-red-50 text-red-600 border-red-200",
    transferred: "bg-blue-50 text-blue-700 border-blue-200",
    voicemail: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return map[status] ?? "";
}

function sentimentBadge(s: string | null | undefined) {
  if (!s) return null;
  const map: Record<string, string> = {
    positive: "bg-emerald-50 text-emerald-700 border-emerald-200",
    neutral: "bg-gray-50 text-gray-600 border-gray-200",
    negative: "bg-red-50 text-red-600 border-red-200",
  };
  return <Badge variant="outline" className={`text-xs ${map[s] ?? ""}`}>{s}</Badge>;
}

function parseTranscript(raw: string) {
  const lines = raw.split(/\n|(?=Agent:|Caller:)/).map((l) => l.trim()).filter(Boolean);
  return lines.map((line, i) => {
    const isAgent = line.startsWith("Agent:");
    const text = line.replace(/^(Agent:|Caller:)\s*/, "");
    return { isAgent, text, id: i };
  });
}

export default function CallDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const callId = Number(params.id);

  const { data: call, isLoading } = useGetCallLog(callId, {
    query: { enabled: !!callId, queryKey: getGetCallLogQueryKey(callId) },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-40 bg-muted rounded-xl animate-pulse" />
        <div className="h-64 bg-muted rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!call) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <PhoneMissed className="w-12 h-12 text-muted-foreground mb-4" />
        <h3 className="font-semibold">Call not found</h3>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/calls")}>
          Back to Call Logs
        </Button>
      </div>
    );
  }

  const transcript = call.transcript ? parseTranscript(call.transcript) : [];

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/calls")} className="-ml-2">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">{call.callerNumber}</h1>
          <p className="text-muted-foreground text-sm">Call details</p>
        </div>
      </div>

      {/* Meta row */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Status</p>
              <Badge variant="outline" className={statusBadge(call.status)}>{call.status}</Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Duration</p>
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <Clock className="w-4 h-4 text-muted-foreground" />
                {formatDuration(call.duration)}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Sentiment</p>
              <div className="mt-0.5">{sentimentBadge(call.sentiment) ?? <span className="text-sm text-muted-foreground">—</span>}</div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Date</p>
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                {format(new Date(call.createdAt), "MMM d, yyyy h:mm a")}
              </div>
            </div>
          </div>
          {call.agentName && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Handled by</p>
              <p className="text-sm font-medium">{call.agentName}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary */}
      {call.summary && (
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">AI Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground leading-relaxed">{call.summary}</p>
          </CardContent>
        </Card>
      )}

      {/* Transcript */}
      {transcript.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Transcript</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transcript.map((line) => (
                <div
                  key={line.id}
                  className={`flex gap-3 ${line.isAgent ? "" : "flex-row-reverse"}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    line.isAgent ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                  }`}>
                    {line.isAgent ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className={`rounded-2xl px-4 py-2.5 max-w-[75%] text-sm ${
                    line.isAgent
                      ? "bg-primary/5 text-foreground rounded-tl-sm"
                      : "bg-secondary text-foreground rounded-tr-sm"
                  }`}>
                    <p className="text-xs font-semibold mb-1 opacity-60">
                      {line.isAgent ? "Agent" : "Caller"}
                    </p>
                    {line.text}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!call.summary && transcript.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center">
            <p className="text-muted-foreground text-sm">No transcript or summary available for this call.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
