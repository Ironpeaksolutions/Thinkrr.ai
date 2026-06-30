import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { User, Bell, Shield, Building, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { toast } = useToast();
  const [saved, setSaved] = useState(false);

  const [profile, setProfile] = useState({
    name: "Sarah Mitchell",
    email: "sarah@acmeplumbing.com",
    company: "Acme Plumbing Co.",
    timezone: "America/New_York",
  });

  const [notifs, setNotifs] = useState({
    missedCalls: true,
    dailySummary: true,
    weeklyReport: false,
    agentErrors: true,
  });

  function handleSave() {
    setSaved(true);
    toast({ title: "Settings saved" });
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
      </div>

      {/* Profile */}
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-muted-foreground" />
            <CardTitle className="text-base">Profile</CardTitle>
          </div>
          <CardDescription>Your personal account information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Company Name</Label>
            <Input
              value={profile.company}
              onChange={(e) => setProfile((p) => ({ ...p, company: e.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-muted-foreground" />
            <CardTitle className="text-base">Notifications</CardTitle>
          </div>
          <CardDescription>Choose what updates you want to receive.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: "missedCalls", label: "Missed call alerts", description: "Get notified when a caller couldn't be helped" },
            { key: "dailySummary", label: "Daily call summary", description: "A brief recap of the day's call activity" },
            { key: "weeklyReport", label: "Weekly report", description: "Detailed weekly performance analytics" },
            { key: "agentErrors", label: "Agent errors", description: "Alerts when an agent encounters an issue" },
          ].map(({ key, label, description }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{label}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
              </div>
              <Switch
                checked={notifs[key as keyof typeof notifs]}
                onCheckedChange={(v) => setNotifs((n) => ({ ...n, [key]: v }))}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Plan */}
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-muted-foreground" />
            <CardTitle className="text-base">Plan & Usage</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Pro Plan</p>
              <p className="text-sm text-muted-foreground">Up to 10 agents, 1,000 calls/mo</p>
            </div>
            <Badge className="bg-primary/10 text-primary border-primary/20">Active</Badge>
          </div>
          <Separator />
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="rounded-xl bg-secondary/50 p-3">
              <p className="text-2xl font-display font-bold">3</p>
              <p className="text-xs text-muted-foreground mt-0.5">Agents used</p>
            </div>
            <div className="rounded-xl bg-secondary/50 p-3">
              <p className="text-2xl font-display font-bold">209</p>
              <p className="text-xs text-muted-foreground mt-0.5">Calls this month</p>
            </div>
            <div className="rounded-xl bg-secondary/50 p-3">
              <p className="text-2xl font-display font-bold">3</p>
              <p className="text-xs text-muted-foreground mt-0.5">Phone numbers</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-muted-foreground" />
            <CardTitle className="text-base">Security</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Password</p>
              <p className="text-xs text-muted-foreground">Last changed 3 months ago</p>
            </div>
            <Button variant="outline" size="sm">Change</Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Two-factor authentication</p>
              <p className="text-xs text-muted-foreground">Adds an extra layer of security</p>
            </div>
            <Badge variant="outline" className="text-xs bg-muted text-muted-foreground">Not enabled</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="gap-2" disabled={saved}>
          {saved ? <Check className="w-4 h-4" /> : null}
          {saved ? "Saved!" : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
