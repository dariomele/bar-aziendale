import { Coffee } from "lucide-react";
import { LoginForm } from "@/components/shared/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 md:min-h-screen">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Coffee className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-xl font-semibold">Bar Aziendale</h1>
          <p className="text-sm text-muted-foreground">
            Accedi per gestire i consumi e i pagamenti
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
