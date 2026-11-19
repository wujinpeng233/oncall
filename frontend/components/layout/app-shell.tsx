"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Blocks } from "lucide-react";

const navItems = [
  { href: "/", label: "Workspace" },
  { href: "/knowledge", label: "项目知识" },
  { href: "/rag", label: "RAG 工作室" },
  { href: "/repos", label: "Repos" },
  { href: "/action-drafts", label: "Drafts" },
  { href: "/workflow-runs", label: "Runs" },
  { href: "/workspaces", label: "Reports" },
  { href: "/code-graph", label: "Code Graph" },
  { href: "/evals", label: "Evals" }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <main className="app-shell min-h-screen">
      <header className="app-header">
        <Link href="/" className="app-brand">
          <span className="brand-mark"><Blocks size={19} strokeWidth={1.8} /></span>
          <span>DevFlow <span className="text-indigo-300">AI</span></span>
        </Link>
        <nav aria-label="主导航" className="app-nav">
          {navItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`app-nav-link ${active ? "is-active" : ""}`}>
              {item.label}
            </Link>
            );
          })}
        </nav>
      </header>
      <div className="app-content w-full">{children}</div>
    </main>
  );
}
