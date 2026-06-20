"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useSession, signOut } from "next-auth/react";

export function SiteHeader() {
  const { data: session } = useSession();

  return (
    <header className="px-6 h-16 flex items-center bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200/60 shadow-sm">
      <Link className="flex items-center gap-2 font-black text-2xl text-blue-900 tracking-tight" href="/">
        <span className="text-3xl">🚌</span> Mokoka<span className="text-orange-500">Transport</span>
      </Link>
      <nav className="ml-auto flex items-center gap-4 sm:gap-6">
        {!session ? (
          <>
            <Link className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors" href="/login">
              Login
            </Link>
            <Link href="/register">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all rounded-full px-6">
                Get Started
              </Button>
            </Link>
          </>
        ) : (
          <>
            <Link className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors" href="/dashboard">
              Dashboard
            </Link>
            <span className="text-sm text-slate-400 hidden sm:inline-block">|</span>
            <span className="text-sm font-medium text-slate-800 hidden sm:inline-block">{session.user?.name}</span>
            <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: '/' })} className="rounded-full">
              Logout
            </Button>
          </>
        )}
      </nav>
    </header>
  );
}
