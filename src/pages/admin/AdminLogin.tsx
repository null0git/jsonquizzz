import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { adminCall, setAdminSession, getAdminSession } from "@/lib/admin-client";
import { toast } from "sonner";
import { SEO } from "@/components/SEO";
import { Loader2, Shield } from "lucide-react";
import { AdminTurnstile, type AdminTurnstileHandle } from "@/components/admin/AdminTurnstile";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationToken, setVerificationToken] = useState("");
  const verification = useRef<AdminTurnstileHandle>(null);

  useEffect(() => {
    if (getAdminSession()) navigate("/forrealbro/dashboard", { replace: true });
  }, [navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || !verificationToken) return;
    setLoading(true);
    try {
      const res = await adminCall<{ token: string; email: string; username: string }>("login", {
        identifier: identifier.trim(),
        password,
        "cf-turnstile-response": verificationToken,
      });
      setAdminSession({ token: res.token, email: res.email, username: res.username });
      toast.success("Signed in");
      navigate("/forrealbro/dashboard", { replace: true });
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally {
      verification.current?.reset();
      setVerificationToken("");
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Admin Sign-in" description="Administrator access" noIndex />
      <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>Admin sign-in</CardTitle>
            <CardDescription>Restricted area. Authorized users only.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="identifier">Email or username</Label>
                <Input
                  id="identifier"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <AdminTurnstile ref={verification} onToken={setVerificationToken} />
              <Button type="submit" className="w-full" disabled={loading || !verificationToken}>
                {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Sign in
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
