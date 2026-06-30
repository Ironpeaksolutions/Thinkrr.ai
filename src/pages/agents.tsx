import React, { useState } from "react";
import { Link } from "wouter";
import {
  useListVoiceAgents,
  useDeleteVoiceAgent,
  useUpdateVoiceAgent,
  getListVoiceAgentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Phone, Plus, MoreVertical, Settings, Trash2, Power, PhoneCall } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function statusColor(status: string) {
  if (status === "active") return "bg-emerald-500/10 text-emerald-600 border-emerald-200";
  if (status === "inactive") return "bg-gray-100 text-gray-500 border-gray-200";
  return "bg-amber-500/10 text-amber-600 border-amber-200";
}

function voiceLabel(voice: string) {
  const map: Record<string, string> = {
    nova: "Nova (F)",
    shimmer: "Shimmer (F)",
    alloy: "Alloy (N)",
    echo: "Echo (M)",
    fable: "Fable (M)",
    onyx: "Onyx (M)",
  };
  return map[voice] ?? voice;
}

export default function Agents() {
  const { data: agents = [], isLoading } = useListVoiceAgents();
  const deleteAgent = useDeleteVoiceAgent();
  const updateAgent = useUpdateVoiceAgent();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState<number | null>(null);

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListVoiceAgentsQueryKey() });
  }

  async function handleToggle(id: number, status: string) {
    const newStatus = status === "active" ? "inactive" : "active";
    await updateAgent.mutateAsync(
      { agentId: id, data: { status: newStatus } },
      {
        onSuccess: () => {
          invalidate();
          toast({ title: `Agent ${newStatus === "active" ? "activated" : "deactivated"}` });
        },
      }
    );
  }

  async function handleDelete(id: number) {
    await deleteAgent.mutateAsync(
      { agentId: id },
      {
        onSuccess: () => {
          invalidate();
          setDeleteId(null);
          toast({ title: "Agent deleted" });
        },
      }
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Voice Agents</h1>
          <p className="text-muted-foreground mt-1">Configure and manage your AI phone receptionists.</p>
        </div>
        <Link href="/agents/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            New Agent
          </Button>
        </Link>
      </div>

      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && agents.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Phone className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold text-lg">No agents yet</h3>
            <p className="text-muted-foreground mt-1 max-w-xs">
              Create your first AI voice agent to start answering calls automatically.
            </p>
            <Link href="/agents/new">
              <Button className="mt-6 gap-2">
                <Plus className="w-4 h-4" />
                Create Your First Agent
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {agents.map((agent) => (
          <Card key={agent.id} className="border shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-semibold text-lg truncate">{agent.name}</h3>
                      <Badge variant="outline" className={`text-xs ${statusColor(agent.status)}`}>
                        {agent.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{agent.greeting}</p>
                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <PhoneCall className="w-3.5 h-3.5" />
                        {agent.callCount} calls
                      </span>
                      <span>Voice: {voiceLabel(agent.voice)}</span>
                      <span>Lang: {agent.language.toUpperCase()}</span>
                      {agent.businessHoursStart && (
                        <span>Hours: {agent.businessHoursStart}–{agent.businessHoursEnd}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link href={`/agents/${agent.id}`}>
                    <Button variant="outline" size="sm" className="gap-1.5">
                      <Settings className="w-3.5 h-3.5" />
                      Configure
                    </Button>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleToggle(agent.id, agent.status)} className="gap-2">
                        <Power className="w-4 h-4" />
                        {agent.status === "active" ? "Deactivate" : "Activate"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setDeleteId(agent.id)}
                        className="text-destructive gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete Agent
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete agent?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the agent and all its configuration. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && handleDelete(deleteId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
