import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How WeCure Pharmacy collects, uses and protects your personal and health information.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page max-w-3xl py-6 sm:py-8">
        <PageBreadcrumbs items={[{ label: "Privacy policy" }]} />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Privacy policy</h1>
        <p className="mt-2 text-sm text-ink-700">Questions about this page? Email info@wecurepharmacy.com or call +260 771 230 217.</p>
        <div className="mt-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">

					<section className="scroll-mt-40 border-t border-sand-200 py-6">
						<h2 className="text-lg font-semibold text-ink-950">1. Introduction</h2>
						<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
							<p>
								WeCure Pharmacy is committed to protecting the privacy of users
								and ensuring that your personal data is handled in a secure and
								responsible manner. This Privacy Policy explains how we collect,
								use, and protect your personal information, and outlines your
								rights regarding your data.
							</p>
						</div>
					</section>

					<section className="scroll-mt-40 border-t border-sand-200 py-6">
						<h2 className="text-lg font-semibold text-ink-950">2. Data We Collect</h2>
						<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
							<ul className="list-disc pl-6 space-y-2">
								<li>
									<strong>2.1 Personal Information:</strong> We may collect
									personal information such as your name, contact details,
									medical history, and prescription information when you create
									an account, place orders, or schedule telemedicine
									consultations through the website.
								</li>
								<li>
									<strong>2.2 Usage Data:</strong> We may also collect data on
									how you use the website, such as the pages visited, links clicked,
									and the amount of time spent on different sections. This data
									helps us improve the user experience and is collected through
									cookies and similar tracking technologies.
								</li>
							</ul>
						</div>
					</section>

					<section className="scroll-mt-40 border-t border-sand-200 py-6">
						<h2 className="text-lg font-semibold text-ink-950">3. Use of Data</h2>
						<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
							<ul className="list-disc pl-6 space-y-2">
								<li>
									<strong>3.1 Service Delivery:</strong> We use your personal
									information to process your orders, deliver medications,
									schedule consultations, and provide health-tracking services.
								</li>
								<li>
									<strong>3.2 Marketing:</strong> With your consent, we may use
									your contact information to send you promotions and updates
									related to WeCure Pharmacy. You can opt-out of receiving these
									communications at any time.
								</li>
							</ul>
						</div>
					</section>

					<section className="scroll-mt-40 border-t border-sand-200 py-6">
						<h2 className="text-lg font-semibold text-ink-950">4. Data Sharing</h2>
						<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
							<ul className="list-disc pl-6 space-y-2">
								<li>
									<strong>4.1 Third-Party Service Providers:</strong> We may
									share your personal data with third-party service providers
									who assist with payment processing, delivery logistics, or
									telemedicine services. These providers are obligated to handle
									your data in accordance with our Privacy Policy and applicable
									laws.
								</li>
								<li>
									<strong>4.2 Legal Obligations:</strong> We may also disclose
									your information if required by law, such as to comply with
									court orders, regulatory requirements, or to protect our
									rights.
								</li>
							</ul>
						</div>
					</section>

					<section className="scroll-mt-40 border-t border-sand-200 py-6">
						<h2 className="text-lg font-semibold text-ink-950">5. Data Security</h2>
						<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
							<p>
								WeCure Pharmacy implements robust security measures to protect
								your personal data, including encryption, firewalls, and secure
								data storage. While we take all reasonable steps to safeguard
								your data, no system is entirely foolproof, and we cannot
								guarantee absolute security.
							</p>
						</div>
					</section>

					<section className="scroll-mt-40 border-t border-sand-200 py-6">
						<h2 className="text-lg font-semibold text-ink-950">6. Your Rights</h2>
						<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
							<ul className="list-disc pl-6 space-y-2">
								<li>
									<strong>6.1 Right to Access:</strong> You have the right to
									request access to the personal information we hold about you.
								</li>
								<li>
									<strong>6.2 Right to Correction:</strong> If your data is
									inaccurate, you have the right to request corrections.
								</li>
								<li>
									<strong>6.3 Right to Erasure:</strong> In certain
									circumstances, you may request the deletion of your personal
									data.
								</li>
								<li>
									<strong>6.4 Right to Withdraw Consent:</strong> If you have
									consented to our use of your personal data, you may withdraw
									your consent at any time, subject to legal restrictions.
								</li>
							</ul>
						</div>
					</section>

					<section className="scroll-mt-40 border-t border-sand-200 py-6">
						<h2 className="text-lg font-semibold text-ink-950">7. Cookies</h2>
						<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
							<p>
								The website uses cookies to enhance user experience by remembering
								your preferences, login details, and providing personalized
								content. You can adjust your cookie preferences via your browser
								settings, but disabling cookies may affect your ability to use
								certain features of the website.
							</p>
						</div>
					</section>

					<section className="scroll-mt-40 border-t border-sand-200 py-6">
						<h2 className="text-lg font-semibold text-ink-950">8. Amendments</h2>
						<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
							<p>
								We reserve the right to modify this Privacy Policy at any time.
								Any changes will be posted on this page, and your continued use
								of the website signifies your acceptance of the revised policy.
							</p>
						</div>
					</section>
				
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
