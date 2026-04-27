import { AuthForm } from "@/components/auth/auth-form";
import { ThemeToggle } from "@/components/theme-toggle";

export default function RegisterPage() {
  return (
    <main className="from-background to-muted/40 relative flex flex-1 items-center justify-center bg-linear-to-b px-4 py-12">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <AuthForm mode="register" />
    </main>
  );
}
