import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  FolderKanban,
  Mail,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { requireAdmin } from "@/lib/supabase/auth";
import {
  getAdminActivities,
  getAdminDashboardStats,
  getAdminMessages,
} from "@/lib/supabase/data";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { formatRelativeTime } from "@/lib/utils";

export const instant = false;

export default async function AdminDashboardPage() {
  await requireAdmin();
  const [stats, activities, messages] = await Promise.all([
    getAdminDashboardStats(),
    getAdminActivities(8),
    getAdminMessages(),
  ]);

  const cards = [
    {
      label: "Total Projects",
      value: stats.projects,
      sub: `${stats.publishedProjects} published`,
      icon: FolderKanban,
      href: "/admin/projects",
    },
    {
      label: "Total Skills",
      value: stats.skills,
      sub: `${stats.publishedSkills} live`,
      icon: Sparkles,
      href: "/admin/skills",
    },
    {
      label: "Certificates",
      value: stats.certificates,
      sub: "Credentials stored",
      icon: Award,
      href: "/admin/certificates",
    },
    {
      label: "Messages",
      value: stats.messages,
      sub: `${stats.unreadMessages} unread`,
      icon: Mail,
      href: "/admin/messages",
    },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Real-time statistics from your Supabase database."
        action={
          <Link
            href="/"
            target="_blank"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-token px-3.5 text-xs font-medium text-subtle transition hover:text-[#9B5CFF]"
          >
            Open website <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href}>
              <Card className="group transition hover:border-[#9B5CFF]/40">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#9B5CFF]/25 bg-[#6D3BCE]/10 text-[#9B5CFF]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-subtle transition group-hover:text-[#9B5CFF]" />
                </div>
                <p className="mt-5 font-display text-3xl font-bold tracking-tight text-ink">
                  {card.value}
                </p>
                <p className="mt-1 text-xs font-medium text-subtle">
                  {card.label}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#22D3EE]">
                  {card.sub}
                </p>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        <Card className="p-0">
          <div className="flex items-center justify-between border-b border-token px-5 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Recent Activities
              </h2>
              <p className="text-xs text-subtle">Latest admin actions</p>
            </div>
            <TrendingUp className="h-4 w-4 text-[#9B5CFF]" />
          </div>
          {activities.length > 0 ? (
            <ul className="divide-y divide-[var(--border)]">
              {activities.map((activity) => (
                <li
                  key={activity.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs text-ink">
                      {activity.action}
                    </p>
                    <p className="truncate text-[11px] text-subtle">
                      {activity.admin_email ?? "System"} ·{" "}
                      {activity.entity_type ?? "—"}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-subtle">
                    {formatRelativeTime(activity.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <EmptyState
                title="No activity recorded"
                description="Your content changes will be logged here."
              />
            </div>
          )}
        </Card>

        <Card className="p-0">
          <div className="flex items-center justify-between border-b border-token px-5 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Latest Messages
              </h2>
              <p className="text-xs text-subtle">Incoming contact form submissions</p>
            </div>
            <Link
              href="/admin/messages"
              className="text-xs font-medium text-[#9B5CFF] hover:underline"
            >
              View all
            </Link>
          </div>
          {messages.length > 0 ? (
            <ul className="divide-y divide-[var(--border)]">
              {messages.slice(0, 6).map((message) => (
                <li
                  key={message.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {message.name}
                    </p>
                    <p className="truncate text-xs text-subtle">
                      {message.subject || message.email}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge
                      variant={
                        message.status === "unread"
                          ? "violet"
                          : message.status === "replied"
                            ? "success"
                            : "default"
                      }
                    >
                      {message.status}
                    </Badge>
                    <span className="font-mono text-[10px] text-subtle">
                      {formatRelativeTime(message.created_at)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <EmptyState
                title="No messages yet"
                description="Messages sent through the public Contact form will appear here."
              />
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
