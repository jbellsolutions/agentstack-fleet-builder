import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — RemoveNews AI",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
