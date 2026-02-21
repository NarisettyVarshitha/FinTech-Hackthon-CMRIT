import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Trash2, Copy, Key } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Navbar } from "@/components/Navbar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const ALL_FIELDS = [
  { key: "full_name", label: "Full Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "gender", label: "Gender" },
  { key: "dob", label: "Date of Birth" },
  { key: "address", label: "Address" },
  { key: "aadhaar_number", label: "Aadhaar Number" },
  { key: "pan_number", label: "PAN Number" },
  { key: "father_name", label: "Father's Name" },
  { key: "mother_name", label: "Mother's Name" },
];

interface ApiKeyRecord {
  id: string;
  name: string;
  api_key: string;
  allowed_fields: string[];
  is_active: boolean;
  created_at: string;
  expires_at: string | null;
}

const ApiKeysPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [keys, setKeys] = useState<ApiKeyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [newName, setNewName] = useState("");
  const [selectedFields, setSelectedFields] = useState<string[]>([]);

  useEffect(() => {
    if (user) loadKeys();
  }, [user]);

  const loadKeys = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("api_keys")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false });

    if (data) setKeys(data);
    setLoading(false);
  };

  const generateKey = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let key = "kvault_";
    for (let i = 0; i < 32; i++) key += chars.charAt(Math.floor(Math.random() * chars.length));
    return key;
  };

  const createKey = async () => {
    if (!newName.trim() || selectedFields.length === 0) {
      toast({ title: "Error", description: "Provide a name and select at least one field.", variant: "destructive" });
      return;
    }

    setCreating(true);
    const apiKey = generateKey();

    const { error } = await supabase.from("api_keys").insert({
      user_id: user!.id,
      name: newName.trim(),
      api_key: apiKey,
      allowed_fields: selectedFields,
    });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "API Key Created", description: "Copy and store it securely." });
      setDialogOpen(false);
      setNewName("");
      setSelectedFields([]);
      loadKeys();
    }
    setCreating(false);
  };

  const deleteKey = async (id: string) => {
    await supabase.from("api_keys").delete().eq("id", id);
    toast({ title: "Deleted" });
    loadKeys();
  };

  const toggleField = (field: string) => {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  };

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    toast({ title: "Copied", description: "API key copied to clipboard." });
  };

  return (
    <>
      <Navbar />
      <div className="container max-w-4xl py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-3xl font-bold">API Keys</h1>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="vault-gradient text-primary-foreground border-0">
                <Plus className="mr-2 h-4 w-4" />
                New API Key
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create API Key</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Bank Form Integration" />
                </div>
                <div className="space-y-2">
                  <Label>Allowed Fields</Label>
                  <p className="text-sm text-muted-foreground">Select which fields this key can access</p>
                  <div className="grid grid-cols-2 gap-2">
                    {ALL_FIELDS.map((f) => (
                      <label key={f.key} className="flex items-center gap-2 rounded-md border border-border p-2 cursor-pointer hover:bg-accent/50">
                        <Checkbox
                          checked={selectedFields.includes(f.key)}
                          onCheckedChange={() => toggleField(f.key)}
                        />
                        <span className="text-sm">{f.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <Button onClick={createKey} disabled={creating} className="w-full vault-gradient text-primary-foreground border-0">
                  {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Generate Key
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="mb-4">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              API keys allow external services or browser extensions to request your KYC data. You control exactly which fields each key can access. Use the endpoint:
            </p>
            <code className="mt-2 block rounded-md bg-muted p-2 text-sm">
              GET {window.location.origin}/api/kyc?api_key=YOUR_KEY
            </code>
          </CardContent>
        </Card>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : keys.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Key className="mb-4 h-12 w-12" />
              <p>No API keys created yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {keys.map((k) => (
              <Card key={k.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{k.name}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <code className="rounded bg-muted px-2 py-0.5 text-xs">
                          {k.api_key.slice(0, 12)}...{k.api_key.slice(-4)}
                        </code>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyKey(k.api_key)}>
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {k.allowed_fields.map((f) => (
                          <Badge key={f} variant="secondary" className="text-xs">
                            {ALL_FIELDS.find((af) => af.key === f)?.label || f}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteKey(k.id)} className="text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default ApiKeysPage;
