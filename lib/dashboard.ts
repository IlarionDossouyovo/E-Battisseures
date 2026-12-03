import type { Role } from "@prisma/client";
import { db } from "./db";
import { can } from "./rbac";

export type DashboardSection = { href: string; label: string; icon: string };

const STAFF_ROLES = new Set<Role>([
  "FOUNDER",
  "ADMIN",
  "MANAGER",
  "SALES",
  "WAREHOUSE",
  "DRIVER",
  "ACCOUNTANT",
  "SUPPORT",
]);

export function isStaffRole(role: Role): boolean {
  return STAFF_ROLES.has(role);
}

export function dashboardSections(role: Role): DashboardSection[] {
  const sections: DashboardSection[] = [
    { href: "/espace", label: "Vue d'ensemble", icon: "home" },
    { href: "/espace/commandes", label: "Commandes", icon: "truck" },
    { href: "/espace/devis", label: "Devis", icon: "doc" },
  ];

  if (isStaffRole(role)) {
    sections.push({ href: "/espace/operations", label: "Opérations", icon: "box" });
    if (can(role, "erp:read")) sections.push({ href: "/espace/finance", label: "Finance", icon: "wallet" });
    if (can(role, "users:manage")) sections.push({ href: "/espace/equipe", label: "Équipe", icon: "users" });
  } else {
    sections.push({ href: "/espace/projets", label: "Mes projets", icon: "briefcase" });
  }

  return sections;
}

export async function getClientDashboard(userId: string) {
  const [orders, projects, quotes, referrals, user] = await Promise.all([
    db.order.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, include: { lines: true, invoices: true } }),
    db.project.findMany({
      where: { userId },
      include: { _count: { select: { metres: true, documents: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.quote.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 10 }),
    db.referral.findMany({ where: { referrerId: userId }, include: { referee: { select: { name: true } } } }),
    db.user.findUnique({ where: { id: userId }, include: { organisation: true } }),
  ]);

  const activeOrders = orders.filter((order) => !["CANCELLED"].includes(order.status));
  const totalSpent = activeOrders.reduce((sum, order) => sum + order.totalXof, 0);

  return {
    orders,
    projects,
    quotes,
    referrals,
    user,
    activeOrders,
    totalSpent,
    openOrders: orders.filter((order) => !["DELIVERED", "CANCELLED"].includes(order.status)),
  };
}

export async function getStaffDashboard(userId: string, role: Role) {
  const isDriver = role === "DRIVER";
  const [orders, stocks, deliveries, invoices, quotes, team, purchaseOrders] = await Promise.all([
    db.order.findMany({
      where: isDriver ? { delivery: { is: { driverId: userId } } } : {},
      orderBy: { createdAt: "desc" },
      take: 12,
      include: { lines: true, delivery: true },
    }),
    isDriver
      ? Promise.resolve([])
      : db.stock.findMany({
          orderBy: { quantity: "asc" },
          take: 200,
          include: {
            product: { select: { name: true, slug: true, unit: true } },
            warehouse: { select: { name: true, city: true } },
          },
        }),
    db.delivery.findMany({
      where: isDriver ? { driverId: userId } : {},
      orderBy: { createdAt: "desc" },
      take: 12,
      include: {
        order: { select: { id: true, number: true, totalXof: true, deliveryCity: true } },
        driver: { select: { name: true } },
        route: { select: { code: true } },
      },
    }),
    can(role, "erp:read")
      ? db.invoice.findMany({
          orderBy: { createdAt: "desc" },
          take: 12,
          include: { order: { select: { number: true } } },
        })
      : Promise.resolve([]),
    isDriver ? Promise.resolve([]) : db.quote.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { _count: { select: { lines: true } } } }),
    can(role, "users:manage")
      ? db.user.groupBy({ by: ["role"], _count: { _all: true } })
      : Promise.resolve([]),
    can(role, "erp:read")
      ? db.purchaseOrder.findMany({
          orderBy: { createdAt: "desc" },
          take: 8,
          include: { supplier: true, lines: true },
        })
      : Promise.resolve([]),
  ]);

  const lowStock = stocks.filter((stock) => stock.quantity <= stock.minLevel).slice(0, 10);
  const activeOrders = orders.filter((order) => !["CANCELLED"].includes(order.status));
  const revenue = activeOrders.reduce((sum, order) => sum + order.totalXof, 0);
  const openInvoices = invoices.filter((invoice) => !["PAID", "VOID"].includes(invoice.status));
  const openInvoicesXof = openInvoices.reduce((sum, invoice) => sum + invoice.totalXof, 0);
  const activeDeliveries = deliveries.filter((delivery) => !["DELIVERED", "FAILED"].includes(delivery.status));

  return {
    orders,
    stocks,
    lowStock,
    deliveries,
    activeDeliveries,
    invoices,
    openInvoices,
    openInvoicesXof,
    quotes,
    team,
    purchaseOrders,
    revenue,
    pendingOrders: orders.filter((order) => order.status === "PENDING"),
    totalTeam: team.reduce((sum, row) => sum + row._count._all, 0),
  };
}
