import { Suspense } from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';

import { getCachedLoggedInVerifiedSupabaseUser } from '@/rsc-data/supabase';
import { AppSidebarContent } from './app-sidebar-client';

async function SidebarContentWrapper() {
  const { user } = await getCachedLoggedInVerifiedSupabaseUser();
  return <AppSidebarContent user={user} />;
}

export async function AppSidebar() {
  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-white/10 [--sidebar:#101715] [--sidebar-foreground:#d1d5db] [--sidebar-accent:#17382d] [--sidebar-accent-foreground:#34d399] [--sidebar-border:#26332e]"
    >
      <SidebarHeader className="p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="PayFlow">
              <Link href="/dashboard">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white">
                  <FileText className="size-5" />
                </div>
                <div className="grid flex-1 text-left">
                  <span className="text-lg font-bold text-white">
                    Pay<span className="text-emerald-400">Flow</span>
                  </span>
                  <span className="text-xs text-slate-400">
                    Управление финансами
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <Suspense fallback={null}>
        <SidebarContentWrapper />
      </Suspense>
    </Sidebar>
  );
}
