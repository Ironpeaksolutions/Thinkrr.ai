import React, { useState } from "react";
import {
  useListPhoneNumbers,
  useCreatePhoneNumber,
  useDeletePhoneNumber,
  useListVoiceAgents,
  getListPhoneNumbersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Phone, Plus, Trash2, Link, PhoneCall, Settings, BarChart2, Pencil } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

function statusBadge(status: string) {
  const map: Record<string, string> = {
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    inactive: "bg-gray-100 text-gray-500 border-gray-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return map[status] ?? "";
}

export default function PhoneNumbers() {
  const { data: numbers = [], isLoading } = useListPhoneNumbers();
  const { data: agents = [] } = useListVoiceAgents();
  const createNumber = useCreatePhoneNumber();
  const deleteNumber = useDeletePhoneNumber();
  const [renaming, setRenaming] = useState(false);
  const qc = useQueryClient();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [addOpen, setAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [renameTarget, setRenameTarget] = useState<{ id: number; label: string } | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [form, setForm] = useState({ number: "", label: "", provider: "twilio", agentId: "none" });

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListPhoneNumbersQueryKey() });
  }

  async function handleCreate() {
    await createNumber.mutateAsync(
      {
        data: {
          number: form.number,
          label: form.label || undefined,
          provider: form.provider,
          agentId: form.agentId !== "none" ? Number(form.agentId) : null,
        },
      },
      {
        onSuccess: () => {
          invalidate();
          setAddOpen(false);
          setForm({ number: "", label: "", provider: "twilio", agentId: "none" });
          toast({ title: "Phone number added" });
        },
      }
    );
  }

  async function handleDelete(id: number) {
    await deleteNumber.mutateAsync(
      { numberId: id },
      {
        onSuccess: () => {
          invalidate();
          setDeleteId(null);
          toast({ title: "Phone number removed" });
        },
      }
    );
  }

  async function handleRename() {
    if (!renameTarget) return;
    setRenaming(true);
    try {
      const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
      const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiZGVtb0B0aGlua3JyLmFpIiwidGVuYW50SWQiOjEsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc4MjgzMzc1MCwiZXhwIjoxODE0MzY5NzUwfQ.L8y46SL40pZLfu8h6W4spJjZWtH82f6Qi27QvExoJjs";
      await fetch(`/api/thinkrr/phone-numbers/${renameTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ label: renameValue }),
      });
      invalidate();
      setRenameTarget(null);
      toast({ title: "Label updated" });
    } finally {
      setRenaming(false);
    }
  }

  const getAgentName = (agentId: number | null | undefined) => {
    if (!agentId) return null;
    return agents.find((a) => a.id === agentId)?.name ?? null;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Phone Numbers</h1>
          <p className="text-muted-foreground mt-1">Manage numbers assigned to your AI agents.</p>
        </div>
        <Button className="gap-2" onClick={() => setAddOpen(true)}>
          <Plus className="w-4 h-4" />
          Add Number
        </Button>
      </div>

      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && numbers.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Phone className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold text-lg">No phone numbers yet</h3>
            <p className="text-muted-foreground mt-1 max-w-xs text-sm">
              Add a phone number and connect it to an agent so callers can reach your business.
            </p>
            <Button className="mt-6 gap-2" onClick={() => setAddOpen(true)}>
              <Plus className="w-4 h-4" />
              Add Your First Number
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {numbers.map((num) => {
          const agentName = getAgentName(num.agentId);
          return (
            <Card key={num.id} className="shadow-sm hover:shadow-md transition-shadow group">
              <CardContent className="p-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-lg tracking-wide">{num.number}</span>
                        <Badge variant="outline" className={`text-xs ${statusBadge(num.status)}`}>
                          {num.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                        {num.label && <span className="font-medium text-foreground/70">{num.label}</span>}
                        {num.label && <span>·</span>}
                        <span className="capitalize">{num.provider}</span>
                        {agentName && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <Link className="w-3 h-3" />
                              {agentName}
                            </span>
                          </>
                        )}
                        <span>·</span>
                        <span>Added {format(new Date(num.createdAt), "MMM d, yyyy")}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                          asChild
                        >
                          <a href={`tel:${num.number}`}>
                            <PhoneCall className="w-4 h-4" />
                          </a>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Call</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                          onClick={() => navigate(`/phone-numbers/${num.id}`)}
                        >
                          <Settings className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Configure</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                          onClick={() => navigate(`/phone-numbers/${num.id}?tab=analytics`)}
                        >
                          <BarChart2 className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Analytics</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-amber-600 hover:bg-amber-50"
                          onClick={() => {
                            setRenameTarget({ id: num.id, label: num.label ?? "" });
                            setRenameValue(num.label ?? "");
                          }}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Rename</TooltipContent>
                    </Tooltip>

                    <div className="w-px h-5 bg-border mx-1" />

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeleteId(num.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Delete</TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Phone Number</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                placeholder="+1 (555) 000-0000"
                value={form.number}
                onChange={(e) => setForm((f) => ({ ...f, number: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Label (optional)</Label>
              <Input
                placeholder="e.g. Main Business Line"
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Provider</Label>
              <Select value={form.provider} onValueChange={(v) => setForm((f) => ({ ...f, provider: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="twilio">Twilio</SelectItem>
                  <SelectItem value="vonage">Vonage</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Assign to Agent (optional)</Label>
              <Select value={form.agentId} onValueChange={(v) => setForm((f) => ({ ...f, agentId: v }))}>
                <SelectTrigger><SelectValue placeholder="Not assigned" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not assigned</SelectItem>
                  {agents.map((a) => (
                    <SelectItem key={a.id} value={String(a.id)}>{a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!form.number || createNumber.isPending}>
              {createNumber.isPending ? "Adding..." : "Add Number"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename dialog */}
      <Dialog open={!!renameTarget} onOpenChange={(o) => !o && setRenameTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename number</DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-2">
            <Label>Label</Label>
            <Input
              placeholder="e.g. Main Business Line"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRename()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameTarget(null)}>Cancel</Button>
            <Button onClick={handleRename} disabled={renaming}>
              {renaming ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={deleteId !== null} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove phone number?</AlertDialogTitle>
            <AlertDialogDescription>
              This will release the number and disconnect it from any agent.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && handleDelete(deleteId)}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
