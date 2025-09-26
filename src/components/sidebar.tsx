"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";

function LogoutIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default function Sidebar({ email, role }: { email: string; role: "system" | "admin" }) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = useCallback((href: string) => pathname === href, [pathname]);

  const onLogout = useCallback(async () => {
    try {
      await fetch("/api/auth/signout", { method: "POST" });
    } catch {}
    router.replace("/signin");
  }, [router]);

  return (
    <aside className="flex h-full w-64 flex-col border-r border-zinc-200 dark:border-zinc-800">
      <div className="p-4 text-lg font-semibold">管理后台</div>
      <nav className="flex-1 px-2">
        <Link
          href="/books"
          className={`block rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
            isActive("/books") ? "bg-zinc-100 dark:bg-zinc-800" : ""
          }`}
        >
          单词书管理
        </Link>
        {role === "system" && (
          <Link
            href="/admin-users"
            className={`mt-1 block rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
              isActive("/admin-users") ? "bg-zinc-100 dark:bg-zinc-800" : ""
            }`}
          >
            管理员管理
          </Link>
        )}
      </nav>
      <div className="border-t border-zinc-200 dark:border-zinc-800 p-3 flex items-center justify-between text-sm">
        <div className="truncate text-zinc-600 dark:text-zinc-300" title={email}>
          {email}
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          title="退出登录"
        >
          <LogoutIcon className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
