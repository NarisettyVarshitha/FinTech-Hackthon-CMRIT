import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Save, User, FileCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Navbar } from "@/components/Navbar";

const VaultPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    gender: "",
    dob: "",
    address: "",
  });

  const [kyc, setKyc] = useState({
    aadhaar_number: "",
    pan_number: "",
    father_name: "",
    mother_name: "",
  });

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    const [profileRes, kycRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", user!.id).single(),
      supabase
        .from("kyc_data")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle(),
    ]);

    if (profileRes.data) {
      setProfile({
        full_name: profileRes.data.full_name || "",
        email: profileRes.data.email || "",
        phone: profileRes.data.phone || "",
        gender: profileRes.data.gender || "",
        dob: profileRes.data.dob || "",
        address: profileRes.data.address || "",
      });
    }

    if (kycRes.data) {
      setKyc({
        aadhaar_number: kycRes.data.aadhaar_number || "",
        pan_number: kycRes.data.pan_number || "",
        father_name: kycRes.data.father_name || "",
        mother_name: kycRes.data.mother_name || "",
      });
    }

    setLoading(false);
  };

  // 👉 Send OTP (Demo)
  const handleSendOtp = async () => {
    toast({ title: "OTP Sent", description: "OTP sent" });

    // Demo OTP generation
    const demoOtp = "792005";
    console.log("OTP:", demoOtp);

    setOtpSent(true);
  };

  // 👉 Verify OTP
  const handleVerifyOtp = () => {
    if (otp === "123456") {
      setIsVerified(true);
      toast({ title: "Mobile Verified ✅" });
    } else {
      toast({ title: "Invalid OTP ❌", variant: "destructive" });
    }
  };

  const saveProfile = async () => {
    if (!isVerified) {
      toast({
        title: "Verification Required",
        description: "Please verify mobile number before saving.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update(profile)
      .eq("user_id", user!.id);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Saved", description: "Profile updated successfully." });
    }
    setSaving(false);
  };

  const saveKyc = async () => {
    setSaving(true);
    // Upsert KYC data
    const { data: existing } = await supabase
      .from("kyc_data")
      .select("id")
      .eq("user_id", user!.id)
      .maybeSingle();

    let error;
    if (existing) {
      ({ error } = await supabase
        .from("kyc_data")
        .update(kyc)
        .eq("user_id", user!.id));
    } else {
      ({ error } = await supabase
        .from("kyc_data")
        .insert({ ...kyc, user_id: user!.id }));
    }

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Saved", description: "KYC data updated successfully." });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-[80vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container max-w-3xl py-8">
        <h1 className="mb-6 font-display text-3xl font-bold">My Vault</h1>

        <Tabs defaultValue="profile">
          <TabsList className="mb-6 w-full">
            <TabsTrigger value="profile" className="flex-1 gap-2">
              <User className="h-4 w-4" />
              Personal Info
            </TabsTrigger>
            <TabsTrigger value="kyc" className="flex-1 gap-2">
              <FileCheck className="h-4 w-4" />
              KYC Details
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input
                      value={profile.full_name}
                      onChange={(e) =>
                        setProfile({ ...profile, full_name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile({ ...profile, email: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>

                    <Input
                      value={profile.phone}
                      onChange={(e) => {
                        setProfile({ ...profile, phone: e.target.value });
                        setIsVerified(false); // reset verification if number changes
                      }}
                    />

                    {!isVerified && !otpSent && (
                      <Button
                        type="button"
                        onClick={handleSendOtp}
                        variant="outline"
                      >
                        Verify Mobile
                      </Button>
                    )}

                    {otpSent && !isVerified && (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter OTP"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                        />
                        <Button type="button" onClick={handleVerifyOtp}>
                          Verify OTP
                        </Button>
                      </div>
                    )}

                    {isVerified && (
                      <p className="text-sm text-green-600">
                        ✔ Mobile Verified
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select
                      value={profile.gender}
                      onValueChange={(v) =>
                        setProfile({ ...profile, gender: v })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Date of Birth</Label>
                    <Input
                      type="date"
                      value={profile.dob}
                      onChange={(e) =>
                        setProfile({ ...profile, dob: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input
                    value={profile.address}
                    onChange={(e) =>
                      setProfile({ ...profile, address: e.target.value })
                    }
                  />
                </div>
                <Button
                  onClick={saveProfile}
                  disabled={saving}
                  className="vault-gradient text-primary-foreground border-0"
                >
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save Profile
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="kyc">
            <Card>
              <CardHeader>
                <CardTitle>KYC Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Aadhaar Number</Label>
                    <Input
                      value={kyc.aadhaar_number}
                      onChange={(e) =>
                        setKyc({ ...kyc, aadhaar_number: e.target.value })
                      }
                      placeholder="XXXX XXXX XXXX"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>PAN Number</Label>
                    <Input
                      value={kyc.pan_number}
                      onChange={(e) =>
                        setKyc({ ...kyc, pan_number: e.target.value })
                      }
                      placeholder="ABCDE1234F"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Father's Name</Label>
                    <Input
                      value={kyc.father_name}
                      onChange={(e) =>
                        setKyc({ ...kyc, father_name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Mother's Name</Label>
                    <Input
                      value={kyc.mother_name}
                      onChange={(e) =>
                        setKyc({ ...kyc, mother_name: e.target.value })
                      }
                    />
                  </div>
                </div>
                <Button
                  onClick={saveKyc}
                  disabled={saving}
                  className="vault-gradient text-primary-foreground border-0"
                >
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save KYC Data
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default VaultPage;
