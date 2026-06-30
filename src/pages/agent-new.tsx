import React, { useState } from "react";
import { useLocation } from "wouter";
import { useCreateVoiceAgent, getListVoiceAgentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Check, Phone, Mic, Clock, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STEPS = [
  { id: 1, label: "Identity", icon: Sparkles, description: "Name and greeting" },
  { id: 2, label: "Voice", icon: Mic, description: "Persona & voice" },
  { id: 3, label: "Schedule", icon: Clock, description: "Business hours" },
  { id: 4, label: "Launch", icon: Phone, description: "Review & create" },
];

const VOICES = [
  { value: "nova", label: "Nova", description: "Warm, friendly female voice" },
  { value: "shimmer", label: "Shimmer", description: "Soft, reassuring female voice" },
  { value: "alloy", label: "Alloy", description: "Balanced, neutral voice" },
  { value: "echo", label: "Echo", description: "Clear, professional male voice" },
  { value: "fable", label: "Fable", description: "Expressive, British male voice" },
  { value: "onyx", label: "Onyx", description: "Deep, authoritative male voice" },
];

const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Anchorage",
  "Pacific/Honolulu",
];

export default function AgentNew() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const createAgent = useCreateVoiceAgent();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: "",
    greeting: "",
    persona: "",
    voice: "nova",
    language: "en",
    timezone: "America/New_York",
    businessHoursStart: "09:00",
    businessHoursEnd: "17:00",
    fallbackMessage: "",
    status: "active" as const,
  });

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function canAdvance() {
    if (step === 1) return form.name.trim().length > 0 && form.greeting.trim().length > 0;
    if (step === 2) return form.persona.trim().length > 0;
    return true;
  }

  async function handleCreate() {
    await createAgent.mutateAsync(
      {
        data: {
          name: form.name,
          greeting: form.greeting,
          persona: form.persona,
          voice: form.voice,
          language: form.language,
          timezone: form.timezone,
          businessHoursStart: form.businessHoursStart,
          businessHoursEnd: form.businessHoursEnd,
          fallbackMessage: form.fallbackMessage || undefined,
          status: form.status,
        },
      },
      {
        onSuccess: (agent) => {
          qc.invalidateQueries({ queryKey: getListVoiceAgentsQueryKey() });
          toast({ title: "Agent created!", description: `${form.name} is ready to go.` });
          navigate(`/agents/${agent.id}`);
        },
        onError: () => {
          toast({ title: "Failed to create agent", variant: "destructive" });
        },
      }
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Create Voice Agent</h1>
        <p className="text-muted-foreground mt-1">Set up a new AI phone receptionist in a few steps.</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.id}>
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                  step > s.id
                    ? "bg-primary text-primary-foreground"
                    : step === s.id
                    ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {step > s.id ? <Check className="w-4 h-4" /> : s.id}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${step === s.id ? "text-foreground" : "text-muted-foreground"}`}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 ${step > s.id ? "bg-primary" : "bg-border"} transition-colors`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-8 space-y-6">
          {step === 1 && (
            <>
              <div>
                <CardTitle className="text-lg mb-1">Identity</CardTitle>
                <CardDescription>Give your agent a name and opening greeting.</CardDescription>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Agent Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g. Alex - Main Line"
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Internal name — callers won't hear this.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="greeting">Greeting Script</Label>
                  <Textarea
                    id="greeting"
                    placeholder="e.g. Thanks for calling! You've reached our main line. I'm Alex, your AI assistant. How can I help you today?"
                    value={form.greeting}
                    onChange={(e) => update("greeting", e.target.value)}
                    className="min-h-[100px] resize-none"
                  />
                  <p className="text-xs text-muted-foreground">The first thing callers will hear.</p>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <CardTitle className="text-lg mb-1">Voice & Persona</CardTitle>
                <CardDescription>Define how your agent sounds and behaves.</CardDescription>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="persona">Agent Persona</Label>
                  <Textarea
                    id="persona"
                    placeholder="e.g. You are a friendly and professional receptionist for a plumbing company. Help callers schedule appointments and get quotes. Always be warm and efficient."
                    value={form.persona}
                    onChange={(e) => update("persona", e.target.value)}
                    className="min-h-[120px] resize-none"
                  />
                  <p className="text-xs text-muted-foreground">Instructions that shape how the AI handles conversations.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Voice</Label>
                    <Select value={form.voice} onValueChange={(v) => update("voice", v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {VOICES.map((v) => (
                          <SelectItem key={v.value} value={v.value}>
                            <div>
                              <p className="font-medium">{v.label}</p>
                              <p className="text-xs text-muted-foreground">{v.description}</p>
                            </div>
                          </SelectItem>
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
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <CardTitle className="text-lg mb-1">Schedule</CardTitle>
                <CardDescription>Set business hours and what happens after hours.</CardDescription>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Select value={form.timezone} onValueChange={(v) => update("timezone", v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz} value={tz}>
                          {tz.replace("America/", "").replace("Pacific/", "Pacific / ").replace("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Business Hours Start</Label>
                    <Input
                      type="time"
                      value={form.businessHoursStart}
                      onChange={(e) => update("businessHoursStart", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Business Hours End</Label>
                    <Input
                      type="time"
                      value={form.businessHoursEnd}
                      onChange={(e) => update("businessHoursEnd", e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>After-Hours Message</Label>
                  <Textarea
                    placeholder="e.g. We're currently outside business hours. Please call back from 9am to 5pm."
                    value={form.fallbackMessage}
                    onChange={(e) => update("fallbackMessage", e.target.value)}
                    className="min-h-[80px] resize-none"
                  />
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div>
                <CardTitle className="text-lg mb-1">Review & Launch</CardTitle>
                <CardDescription>Confirm your agent details before creating.</CardDescription>
              </div>
              <div className="space-y-4">
                <div className="rounded-xl bg-secondary/50 p-5 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Name</span>
                    <span className="font-medium">{form.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Voice</span>
                    <span className="font-medium capitalize">{form.voice}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Language</span>
                    <span className="font-medium">{form.language.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Business Hours</span>
                    <span className="font-medium">{form.businessHoursStart} – {form.businessHoursEnd}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Timezone</span>
                    <span className="font-medium">{form.timezone}</span>
                  </div>
                </div>
                <div className="rounded-xl bg-muted/50 p-4">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-2">Greeting</p>
                  <p className="text-sm">{form.greeting}</p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => step > 1 ? setStep(step - 1) : navigate("/agents")}
          className="gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          {step === 1 ? "Cancel" : "Back"}
        </Button>
        {step < 4 ? (
          <Button onClick={() => setStep(step + 1)} disabled={!canAdvance()} className="gap-2">
            Continue
            <ChevronRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button onClick={handleCreate} disabled={createAgent.isPending} className="gap-2">
            {createAgent.isPending ? "Creating..." : "Launch Agent"}
            <Phone className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
