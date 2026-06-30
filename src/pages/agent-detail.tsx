import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetVoiceAgent,
  useUpdateVoiceAgent,
  useListCallLogs,
  getGetVoiceAgentQueryKey,
  getListVoiceAgentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, Save, PhoneCall, PhoneMissed, Voicemail, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

const VOICES = ["nova", "shimmer", "alloy", "echo", "fable", "onyx"];
const TIMEZONES = [
  "America/New_York", "America/Chicago", "America/Denver",
  "America/Los_Angeles", "America/Phoenix", "America/Anchorage", "Pacific/Honolulu",
];

function statusColor(status: string) {
  if (status === "active") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (status === "inactive") return "bg-gray-100 text-gray-500 border-gray-200";
  return "bg-amber-50 text-amber-700 border-amber-200";
}

function callStatusIcon(status: string) {
  if (status === "completed") return <PhoneCall className="w-4 h-4 text-emerald-500" />;
  if (status === "missed") return <PhoneMissed className="w-4 h-4 text-red-400" />;
  return <Voicemail className="w-4 h-4 text-amber-400" />;
}

function formatDuration(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

export default function AgentDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const agentId = Number(params.id);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: agent, isLoading } = useGetVoiceAgent(agentId, {
    query: { enabled: !!agentId, queryKey: getGetVoiceAgentQueryKey(agentId) },
  });
  const { data: calls = [] } = useListCallLogs({ agentId, limit: 10 });
  const updateAgent = useUpdateVoiceAgent();

  const [form, setForm] = useState({
    name: "",
    greeting: "",
    persona: "",
    voice: "nova",
    language: "en",
    status: "active",
    timezone: "America/New_York",
    businessHoursStart: "09:00",
    businessHoursEnd: "17:00",
    fallbackMessage: "",
  });

  useEffect(() => {
    if (agent) {
      setForm({
        name: agent.name,
        greeting: agent.greeting,
        persona: agent.persona,
        voice: agent.voice,
        language: agent.language,
        status: agent.status,
        timezone: agent.timezone,
        businessHoursStart: agent.businessHoursStart ?? "09:00",
        businessHoursEnd: agent.businessHoursEnd ?? "17:00",
        fallbackMessage: agent.fallbackMessage ?? "",
      });
    }
  }, [agent]);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSave() {
    await updateAgent.mutateAsync(
      { agentId, data: { ...form, status: form.status as "active" | "inactive" | "draft" } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetVoiceAgentQueryKey(agentId) });
          qc.invalidateQueries({ queryKey: getListVoiceAgentsQueryKey() });
          toast({ title: "Agent updated" });
        },
        onError: () => {
          toast({ title: "Failed to save", variant: "destructive" });
        },
      }
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-40 bg-muted rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <h3 className="font-semibold">Agent not found</h3>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/agents")}>
          Back to Agents
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/agents")} className="-ml-2">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-display font-bold tracking-tight">{agent.name}</h1>
              <Badge variant="outline" className={`text-xs ${statusColor(agent.status)}`}>
                {agent.status}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">{agent.callCount} total calls</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={updateAgent.isPending} className="gap-2">
          <Save className="w-4 h-4" />
          {updateAgent.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <Tabs defaultValue="config">
        <TabsList>
          <TabsTrigger value="config">Configuration</TabsTrigger>
          <TabsTrigger value="calls">Recent Calls</TabsTrigger>
        </TabsList>

        <TabsContent value="config" className="space-y-4 mt-4">
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Identity</CardTitle>
              <CardDescription>How this agent presents itself to callers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Agent Name</Label>
                  <Input value={form.name} onChange={(e) => update("name", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => update("status", v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Greeting Script</Label>
                <Textarea
                  value={form.greeting}
                  onChange={(e) => update("greeting", e.target.value)}
                  className="min-h-[90px] resize-none"
                />
              </div>
              <div className="space-y-2">
                <Label>Persona Instructions</Label>
                <Textarea
                  value={form.persona}
                  onChange={(e) => update("persona", e.target.value)}
                  className="min-h-[100px] resize-none"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Voice & Language</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Voice</Label>
                <Select value={form.voice} onValueChange={(v) => update("voice", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VOICES.map((v) => (
                      <SelectItem key={v} value={v} className="capitalize">{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Language</Label>
                <Select value={form.language} onValueChange={(v) => update("language", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="pt">Portuguese</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Schedule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Timezone</Label>
                <Select value={form.timezone} onValueChange={(v) => update("timezone", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Hours Start</Label>
                  <Input type="time" value={form.businessHoursStart} onChange={(e) => update("businessHoursStart", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Hours End</Label>
                  <Input type="time" value={form.businessHoursEnd} onChange={(e) => update("businessHoursEnd", e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>After-Hours Message</Label>
                <Textarea
                  value={form.fallbackMessage}
                  onChange={(e) => update("fallbackMessage", e.target.value)}
                  placeholder="Message to play outside business hours..."
                  className="min-h-[80px] resize-none"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calls" className="mt-4">
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Calls</CardTitle>
              <CardDescription>Last 10 calls handled by this agent.</CardDescription>
            </CardHeader>
            {calls.length === 0 ? (
              <CardContent className="py-10 text-center">
                <p className="text-muted-foreground text-sm">No calls yet.</p>
              </CardContent>
            ) : (
              <div className="divide-y divide-border">
                {calls.map((call) => (
                  <div key={call.id} className="flex items-center gap-4 px-6 py-4">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                      {callStatusIcon(call.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{call.callerNumber}</p>
                      {call.summary && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{call.summary}</p>
                      )}
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5 justify-end">
                        <Clock className="w-3 h-3" />
                        {formatDuration(call.duration)}
                      </div>
                      <div className="mt-0.5">
                        {formatDistanceToNow(new Date(call.createdAt), { addSuffix: true })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
