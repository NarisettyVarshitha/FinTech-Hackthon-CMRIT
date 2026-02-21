import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, FileText, Key, Zap, Lock, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";

const features = [
  {
    icon: Lock,
    title: "Store Once, Use Everywhere",
    description: "Store your verified identity data securely. No repeated submissions across services.",
  },
  {
    icon: Zap,
    title: "Smart Auto-Fill",
    description: "Browser extensions can auto-populate forms using your vault data with your consent.",
  },
  {
    icon: Key,
    title: "API-Key Access",
    description: "Generate API keys with field-level permissions. You control exactly what gets shared.",
  },
];

const Index = () => {
  const { user } = useAuth();

  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden py-24 text-primary-foreground">
        <div className="container relative z-10 text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl vault-gradient glow-primary">
            <Shield className="h-10 w-10" />
          </div>
          <h1 className="mb-4 font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Smart KYC Vault
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg opacity-80 sm:text-xl">
            Stop filling KYC forms repeatedly. Store your verified identity once, share selectively, and let services auto-fill — all under your control.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to={user ? "/vault" : "/auth"}>
              <Button size="lg" className="vault-gradient text-primary-foreground border-0 glow-primary gap-2">
                {user ? "Access Vault" : "Get Started"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to={user ? "/documents" : "/auth"}>
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                <FileText className="mr-2 h-4 w-4" />
                My Documents
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="mb-3 font-display text-3xl font-bold">How It Works</h2>
            <p className="text-muted-foreground">A unified KYC vault that eliminates redundant identity verification.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {features.map((feature, i) => (
              <Card key={i} className="group border-border/50 transition-all hover:border-primary/30 hover:shadow-lg">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl vault-gradient text-primary-foreground">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 font-display text-lg font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>Smart KYC Vault — Your identity, your control.</p>
        </div>
      </footer>
    </>
  );
};

export default Index;
