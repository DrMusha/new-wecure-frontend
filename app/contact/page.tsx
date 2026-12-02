import { PageShell } from "@/components/page-shell";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-mesh-radial text-ink-950">
      <SiteHeader />
      <main id="content">
        <PageShell
          eyebrow="Contact"
          title="Talk to the team."
          description="Call +260 771 230 217, email info@wecurepharmacy.com, or visit Avondale, Chalala, or Cairo Road. Our pharmacy team is available 24/7."
        />
      </main>
      <SiteFooter />
    </div>
  );
}
