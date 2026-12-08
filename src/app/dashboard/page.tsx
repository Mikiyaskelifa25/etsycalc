import { SellerDashboard } from "@/components/dashboard/seller-dashboard";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Seller Profit & Sales Tax Nexus Dashboard for Etsy, Amazon & Shopify",
  description: "Free seller dashboard for Etsy, Amazon, Shopify, and ecommerce sellers. Track profit inputs, sales tax nexus status, and quick tools in one private browser-based workspace.",
  path: "/dashboard",
});

export default function DashboardPage() {
  return <SellerDashboard />;
}
