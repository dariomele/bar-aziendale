import Link from "next/link";
import { Banknote, Coffee, LayoutDashboard, List, Receipt, Wallet, BarChart3, LogOut } from "lucide-react";
import { getUtenteCorrente, logout } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/consumi", label: "Consumi", icon: Receipt },
  { href: "/pagamenti", label: "Pagamenti", icon: Wallet },
  { href: "/listino", label: "Listino", icon: List },
  { href: "/spese", label: "Spese", icon: Banknote },
  { href: "/statistiche", label: "Statistiche", icon: BarChart3 },
];

export async function Nav() {
  const utente = await getUtenteCorrente();

  return (
    <>
      {/* Header desktop */}
      <header className="hidden border-b bg-background/80 backdrop-blur md:block">
        <div className="container flex h-16 max-w-5xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Coffee className="h-5 w-5 text-primary" />
            Bar Aziendale
          </Link>
          <nav className="flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <l.icon className="h-4 w-4" />
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            {utente && <span className="text-sm text-muted-foreground">{utente.email}</span>}
            {utente && (
              <form action={logout}>
                <Button variant="ghost" size="sm" type="submit">
                  <LogOut className="h-4 w-4" />
                  Esci
                </Button>
              </form>
            )}
          </div>
        </div>
      </header>

      {/* Header mobile semplice */}
      <header className="flex h-14 items-center justify-between border-b bg-background px-4 md:hidden">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Coffee className="h-5 w-5 text-primary" />
          Bar Aziendale
        </Link>
        {utente && (
          <form action={logout}>
            <Button variant="ghost" size="icon" type="submit" aria-label="Esci">
              <LogOut className="h-4 w-4" />
            </Button>
          </form>
        )}
      </header>

      {/* Tab bar mobile in basso */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t bg-background/95 backdrop-blur md:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors active:text-primary"
          >
            <l.icon className="h-4 w-4" />
            <span className="leading-none">{l.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
