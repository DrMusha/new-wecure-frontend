import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The terms and conditions for using WeCure Pharmacy online.",
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page max-w-3xl py-6 sm:py-8">
        <PageBreadcrumbs items={[{ label: "Terms of service" }]} />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Terms of service</h1>
        <p className="mt-2 text-sm text-ink-700">Questions about this page? Email info@wecurepharmacy.com or call +260 771 230 217.</p>
        <div className="mt-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">1. Introduction</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										Welcome to WeCure Pharmacy, a digital platform operated
										under the business name WeCure Pharmacy. By accessing or
										using the WeCure Pharmacy Progressive Web App (hereinafter
										referred to as the "website"), you agree to be bound by these
										Terms and Conditions. These Terms form a legal agreement
										between you (the "user") and WeCure Pharmacy. Please read
										them carefully before accessing or using the website.
									</li>
									<li>
										If you do not agree to these Terms, you may not access the
										services provided by WeCure Pharmacy. By continuing to use
										the website, you acknowledge that you have read, understood, and
										agreed to these Terms in full.
									</li>
									<li>
										WeCure Pharmacy reserves the right to modify these Terms at
										any time without prior notice. Your continued use of the website
										after any changes are made to these Terms constitutes
										acceptance of the revised Terms.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">2. Eligibility</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>2.1 Age Requirement:</strong> The services provided
										on the website are available only to individuals who are 18
										years of age or older. Users under the age of 18 must have
										parental or guardian consent to use the website.
									</li>
									<li>
										<strong>2.2 Compliance with Laws:</strong> The website is
										intended for use only by individuals who are legally capable
										of entering into binding contracts. You agree to comply with
										all applicable Zambian laws, including ZAMRA regulations and
										HPCZ guidelines, when using the website. Failure to adhere to
										any applicable law or regulation may result in the
										suspension or termination of your account.
									</li>
									<li>
										<strong>2.3 Geographic Restrictions:</strong> The services
										offered by WeCure Pharmacy are restricted to users in
										Zambia. We do not warrant that the website or its content is
										available for use in other jurisdictions.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">3. User Accounts</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>3.1 Account Registration:</strong> To use certain
										features of the website, you may be required to create an
										account by providing accurate, current, and complete
										information about yourself. You are responsible for
										maintaining the confidentiality of your login credentials
										and for all activities that occur under your account. WeCure
										Pharmacy is not responsible for any unauthorized access to
										your account.
									</li>
									<li>
										<strong>3.2 Account Termination:</strong> WeCure Pharmacy
										reserves the right to suspend or terminate your account at
										any time if you violate these Terms, engage in unlawful
										activities, or provide false information during account
										registration. You may also terminate your account by
										contacting customer support, but WeCure Pharmacy will retain
										certain data as required by law.
									</li>
								</ul>
							</div>
						</section>

						{/* Continue with the rest of the sections */}
						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">4. Services Provided</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>4.1 Overview of Services:</strong> The website provides
										users with access to a wide range of pharmaceutical
										services, including:
										<ul>
											<li>
												Ordering prescription, over-the-counter medications,
												cosmetics, baby products, agrovet products, and herbal
												medicine;
											</li>
											<li>
												Access to medical consultations with licensed healthcare
												professionals;
											</li>
											<li>
												Access to personalized health tracking tools for
												managing chronic conditions such as diabetes and
												hypertension;
											</li>
											<li>
												Access to quizzes and reading material for medical
												conditions.
											</li>
										</ul>
									</li>
									<li>
										<strong>4.2 Prescription Verification:</strong> For certain
										medications, you must provide a valid prescription issued by
										a licensed healthcare professional. WeCure Pharmacy reserves
										the right to verify prescriptions with the issuing physician
										or pharmacist before processing your order.
									</li>
									<li>
										<strong>4.3 Pharmacist Consultations:</strong> Pharmacist
										consultation services provided via the website are intended to
										supplement, not replace, in-person medical consultations.
										WeCure Pharmacy is not responsible for any miscommunication
										or incorrect diagnosis resulting from telemedicine services.
										All consultations are subject to medical privacy and
										confidentiality as mandated by law. In times of medical
										emergencies or critical care situations that might occur to
										you, you are expected to go to your nearest health facility
										for assistance and not use the WeCure Pharmacy website for
										treatment.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">5. Ordering and Payment</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>5.1 Placing Orders:</strong> By placing an order
										through the website, you agree to provide accurate information
										about the products you wish to purchase. Orders are subject
										to availability and confirmation of the purchase price.
									</li>
									<li>
										<strong>5.2 Payment Methods:</strong> WeCure Pharmacy
										accepts payments via credit/debit cards, mobile money, and
										other authorized payment methods. Payment must be made in
										full, including the delivery fee, before the product is
										delivered. WeCure Pharmacy reserves the right to reject or
										cancel any order for any reason, including price errors or
										product availability issues.
									</li>
									<li>
										<strong>5.3 Pricing and Availability:</strong> Prices for
										products listed on the website are subject to change without
										notice. While WeCure Pharmacy endeavors to provide accurate
										pricing information, errors may occur, and in such cases, we
										reserve the right to cancel or modify your order.
									</li>
									<li>
										<strong>5.4 Currency:</strong> All transactions are
										processed in Zambian Kwacha (ZMW). If you are using a
										different currency, your financial institution may apply
										foreign exchange fees, for which WeCure Pharmacy is not
										responsible.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">6. Shipping and Delivery</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>6.1 Shipping Methods:</strong> WeCure Pharmacy
										offers delivery services to specified locations within
										Zambia. Delivery times may vary depending on your location
										and the availability of products. WeCure Pharmacy will make
										every reasonable effort to deliver your order within the
										estimated time frame, but delivery times are not guaranteed.
									</li>
									<li>
										<strong>6.2 Risk of Loss:</strong> All products purchased
										via the website are made pursuant to a shipment contract. This
										means that the risk of loss and title for such products
										passes to you upon delivery to the carrier.
									</li>
									<li>
										<strong>6.3 Delivery Issues:</strong> If your product is not
										delivered within the estimated delivery time, please contact
										our customer service team for assistance. However, WeCure
										Pharmacy is not liable for delays caused by third-party
										delivery providers or external factors such as strikes,
										weather, or regulatory restrictions.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">
								7. Product Information and Usage
							</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>7.1 Product Descriptions:</strong> WeCure Pharmacy
										strives to provide accurate descriptions of the products
										listed on the website. However, we do not guarantee that product
										descriptions are complete, reliable, or free of errors. We
										reserve the right to correct any errors, inaccuracies, or
										omissions and to update product information at any time. You
										are required to read the package inserts for more
										information on side effects, dosage, and constituents of
										your purchased products/drugs. Also, keep in mind that the
										images of products that might be used are for having a
										general idea of the product only and that the real product
										may differ slightly from the displayed image.
									</li>
									<li>
										<strong>7.2 Product Usage:</strong> All products available
										on the website are intended for use as directed by a healthcare
										provider. You agree to follow all instructions provided by
										WeCure Pharmacy or your healthcare provider concerning the
										safe use of medications. WeCure Pharmacy is not responsible
										for any adverse effects resulting from the use or misuse of
										pharmaceutical products.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">8. Health Advice Disclaimer</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>8.1 No Substitute for Medical Advice:</strong> The
										information provided on the website, including any
										health-related content, articles, or AI-generated
										recommendations, is for informational purposes only and
										should not be considered medical advice. Always consult with
										a licensed healthcare provider for diagnosis and treatment
										options. The use of the website does not establish a
										doctor-patient relationship.
									</li>
									<li>
										<strong>8.2 Liability for Health Outcomes:</strong> WeCure
										Pharmacy disclaims all liability for any health outcomes
										that result from the use of the website, including the improper
										use of medications or the reliance on AI-generated health
										recommendations. You assume full responsibility for the use
										of any products or services obtained through the website.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">9. Returns and Refunds</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>9.1 Return Policy:</strong> Due to the nature of
										pharmaceutical products, returns are limited to defective,
										damaged, or incorrectly delivered items. Medications that
										have been opened, tampered with, or partially used cannot be
										returned or refunded under any circumstances. All returns
										must be made within 7 days of receiving the product.
									</li>
									<li>
										<strong>9.2 Refund Process:</strong> If you are eligible for
										a refund, it will be processed using the same payment method
										you used for the original transaction. Refunds may take up
										to 14 business days to reflect in your account, depending on
										your financial institution.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">10. Limitation of Liability</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>10.1 General Limitation:</strong> To the maximum
										extent permitted by Zambian law, WeCure Pharmacy shall not
										be liable for any direct, indirect, incidental, or
										consequential damages arising from your use of the website or
										any services provided through the platform, including but
										not limited to errors in pricing, delays in delivery,
										product defects, or data breaches.
									</li>
									<li>
										<strong>10.2 Force Majeure:</strong> WeCure Pharmacy will
										not be held responsible for any failure to perform its
										obligations under these Terms due to unforeseen events
										beyond its reasonable control, including but not limited to
										natural disasters, strikes, regulatory changes, or
										pandemics.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">11. Intellectual Property</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>11.1 Ownership:</strong> All content available on
										the website, including but not limited to logos, product
										descriptions, software, and images, are the intellectual
										property of WeCure Pharmacy and are protected under
										applicable copyright, trademark, and other intellectual
										property laws.
									</li>
									<li>
										<strong>11.2 License to Use:</strong> You are granted a
										limited, non-exclusive, non-transferable, revocable license
										to use the website solely for personal, non-commercial purposes.
										Any unauthorized use of the website or its content is strictly
										prohibited and may result in termination of your account.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">12. Governing Law</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>12.1 Applicable Law:</strong> These Terms and any
										disputes arising out of or related to the use of the website
										shall be governed by the laws of Zambia. By using the website,
										you consent to the jurisdiction and venue of the courts
										located in Zambia, Lusaka for the resolution of any legal
										matters.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">13. Dispute Resolution</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>13.1 Dispute Mechanism:</strong> In the event of any
										dispute, claim, or controversy arising out of or relating to
										your use of the website or these Terms, WeCure Pharmacy will
										attempt to resolve the issue amicably through negotiation.
										If negotiation fails, the parties agree to submit the
										dispute to confidential mediation. If mediation fails, the
										dispute will be resolved in accordance with the arbitration
										laws of Zambia.
									</li>
									<li>
										<strong>13.2 Arbitration:</strong> Any dispute not resolved
										through mediation will be subject to binding arbitration,
										conducted in Lusaka, Zambia, in accordance with the rules of
										the Zambian Arbitration Act. The decision of the arbitrator
										will be final and binding, and may be entered into any court
										of competent jurisdiction for enforcement.
									</li>
									<li>
										<strong>13.3 Legal Fees:</strong> In any legal action to
										enforce or interpret these Terms, the prevailing party will
										be entitled to recover its legal fees and costs incurred in
										connection with the dispute.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">14. Indemnification</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>14.1 User Indemnity:</strong> You agree to
										indemnify, defend, and hold harmless WeCure Pharmacy, its
										officers, directors, employees, affiliates, and agents from
										and against any and all claims, liabilities, damages,
										losses, and expenses, including reasonable attorneys' fees,
										arising from or in any way related to your use of the website,
										violation of these Terms, or violation of any applicable
										law.
									</li>
									<li>
										<strong>14.2 Company Indemnity:</strong> WeCure Pharmacy
										will indemnify and hold harmless users from any legal
										liability caused by gross negligence or willful misconduct
										on the part of the company. However, this indemnification
										does not extend to damages resulting from third-party
										actions or unforeseeable events.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">15. Termination of Service</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>15.1 Termination by User:</strong> You may terminate
										your account at any time by notifying customer support. Upon
										termination, you must cease all use of the website, but WeCure
										Pharmacy may retain certain information in compliance with
										legal and regulatory requirements.
									</li>
									<li>
										<strong>15.2 Termination by WeCure Pharmacy:</strong> WeCure
										Pharmacy reserves the right to suspend or terminate your
										access to the website at any time, with or without cause,
										including for violation of these Terms or any applicable
										laws, or for any conduct that WeCure Pharmacy believes is
										harmful to the business.
									</li>
									<li>
										<strong>15.3 Effect of Termination:</strong> Upon
										termination of your account, you will lose access to any
										services or products purchased via the website, and WeCure
										Pharmacy is under no obligation to refund any payments made
										prior to termination.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">
								16. Data Protection and Privacy
							</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>16.1 User Information:</strong> WeCure Pharmacy
										collects and processes your personal information in
										accordance with our Privacy Policy, which outlines the types
										of information collected, the purposes for which they are
										used, and your rights with respect to your personal data.
									</li>
									<li>
										<strong>16.2 Data Retention:</strong> WeCure Pharmacy
										retains your personal data for as long as necessary to
										fulfill the purposes outlined in the Privacy Policy or as
										required by applicable law. Upon account termination,
										certain data may still be retained for regulatory
										compliance.
									</li>
								</ul>
							</div>
						</section>

						<section className="scroll-mt-40 border-t border-sand-200 py-6">
							<h2 className="text-lg font-semibold text-ink-950">17. Limitation of Warranties</h2>
							<div className="mt-3 space-y-3 text-[15px] leading-7 text-ink-800">
								<ul className="list-disc pl-6 space-y-2">
									<li>
										<strong>17.1 No Warranty:</strong> To the fullest extent
										permitted by law, WeCure Pharmacy disclaims all warranties,
										express or implied, including but not limited to warranties
										of merchantability, fitness for a particular purpose, and
										non-infringement. We do not guarantee that the website will
										operate uninterrupted, be error-free, or that all defects
										will be corrected.
									</li>
									<li>
										<strong>17.2 Availability of Service:</strong> WeCure
										Pharmacy makes no representation or warranty that the website or
										any content available through it will be accessible in all
										locations at all times. We reserve the right to suspend or
										discontinue the website, or any part of it, at any time.
									</li>
								</ul>
							</div>
						</section>
					
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
