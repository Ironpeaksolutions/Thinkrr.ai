import React, { useState } from "react";
import { useListVoiceAgents, useGetWidgetConfig, getGetWidgetConfigQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Code2, Copy, Check, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function EmbedCode({ agentId, name }: { agentId: number; name: string }) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const code = `<!-- Thinkrr.ai Widget — ${name} -->
<script
  src="https://cdn.thinkrr.ai/widget.js"
  data-agent-id="${agentId}"
  async
></script>`;

  const iframeCode = `<iframe
  src="${window.location.origin}/thinkrr-ai/widget/${agentId}"
  width="400"
  height="600"
  frameborder="0"
  allow="microphone"
></iframe>`;

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      toast({ title: "Copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium">Script Embed</p>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 h-7 text-xs"
            onClick={() => copyToClipboard(code)}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied!" : "Copy"}
          </Button>
        </div>
        <div className="bg-muted rounded-lg p-4 font-mono text-xs text-foreground overflow-x-auto whitespace-pre leading-relaxed">
          {code}
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium">iFrame Embed</p>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 h-7 text-xs"
            onClick={() => copyToClipboard(iframeCode)}
          >
            <Copy className="w-3.5 h-3.5" />
            Copy
          </Button>
        </div>
        <div className="bg-muted rounded-lg p-4 font-mono text-xs text-foreground overflow-x-auto whitespace-pre leading-relaxed">
          {iframeCode}
        </div>
      </div>
    </div>
  );
}

export default function Embed() {
  const { data: agents = [], isLoading } = useListVoiceAgents();
  const [selectedId, setSelectedId] = useState<string>("");

  const activeAgents = agents.filter((a) => a.status === "active");
  const selected = agents.find((a) => String(a.id) === selectedId);

  const { data: widgetConfig } = useGetWidgetConfig(Number(selectedId), {
    query: {
      enabled: !!selectedId,
      queryKey: getGetWidgetConfigQueryKey(Number(selectedId)),
    },
  });

  if (!isLoading && activeAgents.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Widget Embed</h1>
          <p className="text-muted-foreground mt-1">Embed your AI receptionist on any website.</p>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Code2 className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold">No active agents</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Activate an agent first, then come back here to get your embed code.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Widget Embed</h1>
        <p className="text-muted-foreground mt-1">Add your AI receptionist to any website in seconds.</p>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Select Agent</CardTitle>
          <CardDescription>Choose which agent to embed on your site.</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedId} onValueChange={setSelectedId}>
            <SelectTrigger>
              <SelectValue placeholder="Choose an agent..." />
            </SelectTrigger>
            <SelectContent>
              {activeAgents.map((a) => (
                <SelectItem key={a.id} value={String(a.id)}>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    {a.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selected && widgetConfig && (
        <>
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Agent Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl bg-secondary/50 p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">{widgetConfig.name}</p>
                    <div className="flex gap-2 mt-0.5">
                      <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
                        active
                      </Badge>
                      <span className="text-xs text-muted-foreground capitalize">{widgetConfig.voice} voice</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg bg-background/60 p-3">
                  <p className="text-xs text-muted-foreground font-medium mb-1 uppercase tracking-wide">Greeting</p>
                  <p className="text-sm">{widgetConfig.greeting}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Code2 className="w-5 h-5 text-primary" />
                Embed Code
              </CardTitle>
              <CardDescription>
                Paste either snippet into your website's HTML.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EmbedCode agentId={selected.id} name={selected.name} />
            </CardContent>
          </Card>
        </>
      )}

      {!selectedId && !isLoading && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Code2 className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Select an agent above to get your embed code.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
