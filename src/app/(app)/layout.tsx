import { SiteFrame } from "@/components/site/site-frame";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <SiteFrame>{children}</SiteFrame>;
}
