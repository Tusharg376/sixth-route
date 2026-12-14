import type { ReactNode } from "react";
import { CONTACT_HREF, EMAIL } from "./content";

/**
 * Privacy Policy and Terms of Service copy, word for word from the client's documents
 * (sixthroute-privacy-policy.html and sixthroute-terms-of-service.html, 04 December 2026).
 * Rendered by pages/Legal.tsx; only the internal links were pointed at this site's routes, and
 * the three drafting notes addressed to the site owner were left out of the Privacy Policy.
 */

export type LegalSection = {
  id: string;
  /** The small label above the heading, e.g. "01 / Introduction". */
  label: string;
  /** Name in the "On this page" index (sometimes shorter than the heading). */
  toc: string;
  title: string;
  body: ReactNode;
};

export type LegalDoc = {
  eyebrow: string;
  /** Headline lines; the last is followed by an orange full stop. */
  title: string[];
  lead: string;
  updated: string;
  notice: ReactNode;
  sections: LegalSection[];
  closing: { eyebrow: string; title: string[]; body: string; link: string };
};

export const PRIVACY_HREF = "/privacy/";
export const TERMS_HREF = "/terms/";

const mail = (
  <a className="lg-link" href={`mailto:${EMAIL}`}>
    <strong>{EMAIL}</strong>
  </a>
);
const site = (
  <a className="lg-link" href="https://sixthroute.com">
    https://sixthroute.com
  </a>
);

export const PRIVACY: LegalDoc = {
  eyebrow: "Sixthroute / Privacy",
  title: ["Privacy", "Policy"],
  lead: "Your information matters. Here's how we handle personal information when you visit our website, contact us or work with our team.",
  updated: "04 December 2026",
  notice: (
    <>
      This Privacy Policy explains how Sixthroute (“Sixthroute”, “we”, “us” or “our”) may collect, use, store, disclose and
      otherwise process personal information in connection with{" "}
      <a className="lg-link" href="https://sixthroute.com">
        sixthroute.com
      </a>
      , our communications and our services. It should be read together with our{" "}
      <a className="lg-link" href={TERMS_HREF}>
        Terms of Service
      </a>
      .
    </>
  ),
  sections: [
    {
      id: "overview",
      label: "01 / Introduction",
      toc: "Overview",
      title: "Overview",
      body: (
        <>
          <p>
            Sixthroute is a creative and digital agency providing services that may include creative and design, branding,
            marketing and advertising, social media, content and production, 3D and visualisation, technology and web, SEO and
            strategy.
          </p>
          <p>
            This Policy applies to visitors to our website, people who contact us, prospective clients, clients and other
            individuals whose personal information we process in connection with our business.
          </p>
          <p>
            For the purposes of applicable Indian data protection law, Sixthroute may act as the entity determining the purpose and
            means of processing personal data that it collects.
          </p>
        </>
      ),
    },
    {
      id: "information",
      label: "02 / Data categories",
      toc: "Information We Collect",
      title: "Information We Collect",
      body: (
        <>
          <p>
            The information we collect depends on how you interact with us. It may include the following categories, where you
            choose to provide them or where they are generated through your use of the website:
          </p>
          <p className="lg-sub">Information you provide</p>
          <ul>
            <li>Contact details, such as your name, email address, telephone number and business or organisation name.</li>
            <li>
              Enquiry details, such as the message, service interest, project brief, budget range, timeline and other information
              you include in a form, email or message.
            </li>
            <li>
              Client and project information, such as brand assets, content, feedback, approvals, deliverable requirements and
              correspondence.
            </li>
            <li>
              Billing or transaction-related information necessary to administer a client engagement. Payment card or bank details
              should be handled by the relevant payment provider where one is used; do not send full payment credentials to us by
              ordinary email or message.
            </li>
          </ul>
          <p className="lg-sub">Information collected through website use</p>
          <ul>
            <li>
              Technical information such as IP address, browser type, device type, operating system, referring page and
              approximate usage or diagnostic data, where made available by hosting, security or analytics services.
            </li>
            <li>
              Website interaction information, such as pages viewed, approximate visit time, clicks and referring sources, if
              analytics or similar tools are enabled.
            </li>
            <li>
              Cookie identifiers and related information, depending on your browser settings and the cookie technologies actually
              used on the website.
            </li>
          </ul>
          <p>
            We do not intend to collect information that is unnecessary for the purposes described in this Policy. Please avoid
            sending sensitive personal information unless it is genuinely needed for a specific engagement and we have agreed on an
            appropriate way to handle it.
          </p>
        </>
      ),
    },
    {
      id: "sources",
      label: "03 / Collection",
      toc: "How We Collect It",
      title: "How We Collect Information",
      body: (
        <>
          <p>We may collect personal information:</p>
          <ul>
            <li>
              Directly from you when you submit a website enquiry, email us, contact us through WhatsApp or another channel,
              request a quotation, or engage our services.
            </li>
            <li>During project discussions, onboarding, delivery, feedback and ongoing client communications.</li>
            <li>
              Automatically through server logs, essential website technologies, security tools and analytics technologies, where
              those tools are enabled.
            </li>
            <li>
              From service providers or business contacts where they lawfully share information with us in connection with a
              project or enquiry.
            </li>
          </ul>
          <p>
            If a form or feature is not present on our website, this Policy does not mean that we currently collect information
            through that feature.
          </p>
        </>
      ),
    },
    {
      id: "purposes",
      label: "04 / Use of information",
      toc: "How We Use Information",
      title: "How We Use Information",
      body: (
        <>
          <p>We may use personal information for purposes such as:</p>
          <ul>
            <li>Responding to enquiries, questions and requests.</li>
            <li>Preparing proposals, quotations and project plans.</li>
            <li>Providing, managing and improving our creative, marketing, design, technology and production services.</li>
            <li>Communicating about projects, deliverables, approvals, invoices and support.</li>
            <li>Maintaining business records, accounts and internal administration.</li>
            <li>Protecting our website, systems, clients and business against fraud, misuse and security threats.</li>
            <li>Understanding website performance and improving our website, where analytics are used.</li>
            <li>Sending updates or promotional communications where permitted and where any required consent has been obtained.</li>
            <li>Meeting legal obligations and establishing, exercising or defending legal claims.</li>
          </ul>
          <p>
            We will not use personal information for a purpose that is incompatible with the purpose communicated to you, except
            where permitted or required by applicable law.
          </p>
        </>
      ),
    },
    {
      id: "cookies",
      label: "05 / Website technologies",
      toc: "Cookies and Analytics",
      title: "Cookies and Analytics",
      body: (
        <>
          <p>
            Our website or its service providers may use cookies, pixels, local storage or similar technologies to support website
            functionality, security, performance measurement and, if enabled, advertising measurement.
          </p>
          <p>
            Depending on the tools actually installed, these technologies may collect information about your device, browser,
            pages visited, interactions and referral source. Third-party tools may process this information under their own
            privacy terms.
          </p>
          <p>
            You can manage cookies through your browser settings. Blocking certain cookies may affect website functionality. Where
            consent is required for a non-essential cookie or tracking technology, we will seek that consent through an
            appropriate mechanism before activating it.
          </p>
        </>
      ),
    },
    {
      id: "sharing",
      label: "06 / Disclosure",
      toc: "Sharing Information",
      title: "Sharing Information",
      body: (
        <>
          <p>
            We do not sell personal information as a standalone data product. We may disclose or make information available only
            where reasonably necessary for the purposes described in this Policy, including to:
          </p>
          <ul>
            <li>
              Service providers supporting website hosting, cloud storage, email, communications, analytics, security, project
              management, payment processing or other business operations.
            </li>
            <li>
              Freelancers, contractors or collaborators working on a project, subject to appropriate confidentiality and access
              controls.
            </li>
            <li>Professional advisers, auditors, insurers or legal representatives where required for legitimate business purposes.</li>
            <li>Government authorities, regulators, courts or law enforcement agencies where disclosure is required or permitted by law.</li>
            <li>
              A successor or transaction party in connection with a merger, restructuring, acquisition or transfer of relevant
              business assets, subject to applicable law.
            </li>
          </ul>
          <p>
            We expect service providers handling information on our behalf to use it only for authorised purposes and to apply
            appropriate safeguards. We do not control the independent privacy practices of third-party platforms that you choose to
            use.
          </p>
        </>
      ),
    },
    {
      id: "transfers",
      label: "07 / Locations",
      toc: "International Transfers",
      title: "International Transfers",
      body: (
        <>
          <p>
            Sixthroute operates from India and may use service providers whose systems or personnel are located in India or other
            countries. As a result, personal information may be processed or stored outside the place where you live, subject to
            applicable law and any restrictions imposed by the relevant authorities.
          </p>
          <p>
            Where required, we will take appropriate steps to ensure that an international transfer is handled in accordance with
            applicable data protection requirements.
          </p>
        </>
      ),
    },
    {
      id: "retention",
      label: "08 / Storage",
      toc: "Data Retention",
      title: "Data Retention",
      body: (
        <>
          <p>
            We retain personal information only for as long as reasonably necessary for the purpose for which it was collected,
            including responding to enquiries, delivering services, maintaining project and business records, resolving disputes,
            enforcing agreements and meeting legal or accounting obligations.
          </p>
          <p>
            Retention periods may vary depending on the type of information, the nature of the engagement, legal requirements and
            whether a dispute or other matter requires the information to be preserved. When information is no longer required, we
            will take reasonable steps to delete it or make it unusable, subject to applicable law and legitimate recordkeeping
            requirements.
          </p>
        </>
      ),
    },
    {
      id: "security",
      label: "09 / Safeguards",
      toc: "Data Security",
      title: "Data Security",
      body: (
        <>
          <p>
            We use reasonable technical and organisational measures designed to protect personal information against unauthorised
            access, loss, misuse, alteration or disclosure. These measures may include access controls, account protections, secure
            service providers and limiting access to people who need information for their work.
          </p>
          <p>
            No website, internet transmission or storage system can be guaranteed to be completely secure. If a personal data
            breach occurs, we will take steps required by applicable law, which may include investigating, mitigating the incident
            and notifying affected individuals or authorities where required.
          </p>
        </>
      ),
    },
    {
      id: "rights",
      label: "10 / Your choices",
      toc: "Your Choices and Rights",
      title: "Your Choices and Rights",
      body: (
        <>
          <p>Depending on applicable law and the circumstances of the processing, you may have rights to:</p>
          <ul>
            <li>Request information about personal data we process about you.</li>
            <li>Request correction or completion of inaccurate or incomplete personal data.</li>
            <li>Request erasure of personal data where applicable, subject to lawful retention requirements.</li>
            <li>
              Withdraw consent where processing is based on consent. Withdrawal does not affect processing lawfully carried out
              before withdrawal.
            </li>
            <li>Raise a grievance or complaint about our handling of your personal data.</li>
            <li>Nominate another individual to exercise rights in the event of death or incapacity, where provided under applicable law.</li>
          </ul>
          <p>
            To make a request, contact us using the details in the Contact Us section. Please provide enough information for us to
            understand and verify your request. We may need to ask for additional information to confirm your identity and protect
            your information. We will respond within the period required by applicable law.
          </p>
          <p>
            You can opt out of promotional emails by using the unsubscribe method included in the message, where available, or by
            contacting us. You may still receive essential service-related or administrative communications.
          </p>
        </>
      ),
    },
    {
      id: "children",
      label: "11 / Age",
      toc: "Children's Privacy",
      title: "Children's Privacy",
      body: (
        <p>
          Our website and services are intended for businesses, professionals and individuals able to engage with our services. We
          do not knowingly seek to collect personal data from children in circumstances where parental consent or other safeguards
          are required by applicable law. If you believe a child has provided personal information to us improperly, please contact
          us so we can review the matter and take appropriate steps.
        </p>
      ),
    },
    {
      id: "third-party",
      label: "12 / External websites",
      toc: "Third-Party Links",
      title: "Third-Party Links and Services",
      body: (
        <p>
          Our website may contain links to third-party websites, social media platforms, embedded content or external services.
          Those services are operated independently and have their own privacy policies and practices. We are not responsible for
          the privacy, security or content practices of third-party websites. We encourage you to review their policies before
          providing information to them.
        </p>
      ),
    },
    {
      id: "changes",
      label: "13 / Policy updates",
      toc: "Policy Updates",
      title: "Changes to This Privacy Policy",
      body: (
        <p>
          We may update this Privacy Policy to reflect changes in our services, website technologies, business practices or legal
          requirements. When we make changes, we will update the “Last updated” date at the top of this page. Where required by
          applicable law, we will provide additional notice or seek consent for material changes in processing.
        </p>
      ),
    },
    {
      id: "contact",
      label: "14 / Contact and grievances",
      toc: "Contact Us",
      title: "Contact Us",
      body: (
        <>
          <p>
            If you have questions about this Privacy Policy, want to make a privacy request, or wish to raise a concern about how
            your personal information is handled, contact:
          </p>
          <p>
            <strong>Sixthroute</strong>
            <br />
            Website: {site}
            <br />
            Privacy contact / Grievance contact: {mail}
            <br />
            Business location: <strong>Chandigarh, India</strong>
          </p>
          <p>
            Please use the subject line “Privacy Request” so your message can be directed appropriately. We will review and respond
            in accordance with applicable law.
          </p>
        </>
      ),
    },
  ],
  closing: {
    eyebrow: "Your privacy matters",
    title: ["Questions about your data?"],
    body: "If you have a privacy-related question or request, reach out to our team through our official contact channel.",
    link: "Contact Sixthroute",
  },
};

export const TERMS: LegalDoc = {
  eyebrow: "Sixthroute / Legal",
  title: ["Terms of", "Service"],
  lead: "The terms that guide our work, partnerships and digital experience.",
  updated: "04 December 2026",
  notice: (
    <>
      Welcome to Sixthroute. These Terms of Service (“Terms”) govern your access to and use of the Sixthroute website, services,
      content, and related offerings. Sixthroute (“we”, “our”, “us”, or “the Agency”) is a creative and digital agency providing
      services across creative, marketing, branding, technology, and production. By accessing our website, contacting us,
      requesting a quotation, or engaging our services, you agree to these Terms. If you do not agree with these Terms, please
      discontinue using our website and services.
    </>
  ),
  sections: [
    {
      id: "about",
      label: "01 / About Sixthroute",
      toc: "About Sixthroute",
      title: "About Sixthroute",
      body: (
        <>
          <p>
            Sixthroute is a full-stack creative agency focused on helping businesses, brands, and individuals build, communicate,
            and grow through creative and digital solutions.
          </p>
          <p>Our services may include, but are not limited to:</p>
          <ul>
            <li>
              <strong>Creative &amp; Design:</strong> Graphic design, visual communication, brand identity, and creative assets.
            </li>
            <li>
              <strong>Branding:</strong> Brand strategy, logo design, brand guidelines, and brand development.
            </li>
            <li>
              <strong>Marketing:</strong> Digital marketing, social media management, content strategy, and advertising campaigns.
            </li>
            <li>
              <strong>Technology:</strong> Website design, website development, digital solutions, and related technical services.
            </li>
            <li>
              <strong>Production:</strong> Video editing, motion graphics, animation, 3D design, and multimedia production.
            </li>
            <li>
              <strong>Content:</strong> Digital content creation, creative campaigns, and promotional materials.
            </li>
          </ul>
          <p>The scope and availability of services may change from time to time.</p>
        </>
      ),
    },
    {
      id: "acceptance",
      label: "02 / Acceptance",
      toc: "Acceptance of Terms",
      title: "Acceptance of Terms",
      body: (
        <>
          <p>By using this website or engaging Sixthroute for any service, you confirm that:</p>
          <ul>
            <li>You are legally capable of entering into a binding agreement.</li>
            <li>The information you provide to us is accurate and complete.</li>
            <li>You have the authority to share any materials, content, or intellectual property supplied to us.</li>
            <li>You agree to comply with these Terms and applicable laws.</li>
          </ul>
          <p>
            For business engagements, additional project-specific agreements, quotations, proposals, or statements of work may
            apply.
          </p>
        </>
      ),
    },
    {
      id: "website",
      label: "03 / Website use",
      toc: "Use of Our Website",
      title: "Use of Our Website",
      body: (
        <>
          <p>You agree to use our website only for lawful purposes. You must not:</p>
          <ul>
            <li>Use the website for fraudulent, unlawful, or misleading activities.</li>
            <li>Attempt to gain unauthorised access to our systems or servers.</li>
            <li>Distribute viruses, malicious code, or harmful software.</li>
            <li>Copy, reproduce, or exploit website content without permission.</li>
            <li>Interfere with the functionality, security, or performance of the website.</li>
            <li>Use our website in any way that could damage our reputation or business.</li>
          </ul>
          <p>We reserve the right to restrict or terminate access to our website if these conditions are violated.</p>
        </>
      ),
    },
    {
      id: "services",
      label: "04 / Engagements",
      toc: "Services and Projects",
      title: "Services and Project Engagements",
      body: (
        <>
          <p>All services provided by Sixthroute are subject to availability, project requirements, scope, and mutual agreement.</p>
          <p>Before starting a project, the following may be established:</p>
          <ul>
            <li>Project scope and deliverables.</li>
            <li>Project timeline and milestones.</li>
            <li>Pricing and payment structure.</li>
            <li>Number of revisions included.</li>
            <li>Client responsibilities.</li>
            <li>Additional requirements or third-party expenses.</li>
          </ul>
          <p>
            A project will generally begin after the client has approved the proposal or quotation and completed any required
            advance payment. Any work requested outside the agreed scope may be treated as an additional service and charged
            separately.
          </p>
        </>
      ),
    },
    {
      id: "payments",
      label: "05 / Commercial terms",
      toc: "Pricing and Payments",
      title: "Pricing and Payments",
      body: (
        <>
          <p>
            All project prices, service fees, and payment terms will be communicated through an official quotation, proposal,
            invoice, or written agreement.
          </p>
          <p>Unless otherwise agreed:</p>
          <ul>
            <li>An advance payment may be required before work begins.</li>
            <li>Remaining payments must be made according to the agreed payment schedule.</li>
            <li>Additional work outside the approved scope may incur additional charges.</li>
            <li>
              Third-party expenses, subscriptions, hosting, domain registrations, advertising budgets, stock assets, and software
              licences may be billed separately.
            </li>
            <li>Applicable taxes will be charged as required by law.</li>
          </ul>
          <p>
            Failure to make payments within the agreed period may result in delayed delivery, suspension of services, or
            termination of the project. Any applicable late payment charges must be communicated and agreed upon in advance.
          </p>
        </>
      ),
    },
    {
      id: "revisions",
      label: "06 / Scope changes",
      toc: "Revisions and Changes",
      title: "Revisions and Changes",
      body: (
        <>
          <p>
            Sixthroute aims to deliver work that aligns with the agreed creative direction and project requirements. Revision
            allowances will be specified in the relevant proposal or project agreement.
          </p>
          <ul>
            <li>Revisions must remain within the originally agreed scope.</li>
            <li>Major changes to the original concept or direction may be treated as additional work.</li>
            <li>New deliverables requested after project approval may require a separate quotation.</li>
            <li>Delays in client feedback or approvals may affect the delivery timeline.</li>
          </ul>
          <p>We reserve the right to charge for additional revisions or substantial changes beyond the agreed scope.</p>
        </>
      ),
    },
    {
      id: "responsibilities",
      label: "07 / Collaboration",
      toc: "Client Responsibilities",
      title: "Client Responsibilities",
      body: (
        <>
          <p>Successful project delivery requires cooperation between Sixthroute and the client. Clients agree to:</p>
          <ul>
            <li>Provide accurate project information and requirements.</li>
            <li>Supply necessary content, images, brand assets, and materials on time.</li>
            <li>Ensure they have the legal rights to all materials supplied.</li>
            <li>Review deliverables and provide feedback within reasonable timeframes.</li>
            <li>Make payments according to the agreed schedule.</li>
            <li>Obtain necessary approvals from relevant stakeholders.</li>
          </ul>
          <p>
            Sixthroute will not be responsible for delays caused by incomplete information, delayed feedback, or failure to provide
            required materials.
          </p>
        </>
      ),
    },
    {
      id: "ip",
      label: "08 / Ownership",
      toc: "Intellectual Property",
      title: "Intellectual Property Rights",
      body: (
        <>
          <p>Unless otherwise agreed in writing, all intellectual property rights remain with their respective owners.</p>
          <p className="lg-sub">Client Deliverables</p>
          <p>
            Upon receipt of full payment, the client will receive the agreed usage rights or ownership of final deliverables as
            specified in the project agreement.
          </p>
          <p className="lg-sub">Sixthroute's Intellectual Property</p>
          <p>
            Our website, branding, logos, original content, design systems, methodologies, processes, templates, and proprietary
            materials remain the property of Sixthroute unless otherwise agreed in writing.
          </p>
          <p className="lg-sub">Third-Party Assets</p>
          <p>
            Fonts, stock photographs, software, plugins, templates, music, and other third-party materials may be subject to
            separate licensing conditions. Clients are responsible for ongoing licences where applicable.
          </p>
          <p className="lg-sub">Unapproved Work</p>
          <p>
            Concepts, drafts, proposals, unused designs, and rejected creative directions remain the intellectual property of
            Sixthroute unless ownership is expressly transferred through a written agreement.
          </p>
        </>
      ),
    },
    {
      id: "portfolio",
      label: "09 / Promotion",
      toc: "Portfolio Rights",
      title: "Portfolio and Promotional Rights",
      body: (
        <>
          <p>
            Unless otherwise agreed in writing, Sixthroute may showcase completed projects, publicly released work, and final
            deliverables in its portfolio, website, presentations, and social media channels for promotional purposes.
          </p>
          <p>
            If a project is confidential or subject to a non-disclosure agreement, we will respect the agreed confidentiality
            requirements. Clients who require complete confidentiality should communicate this before the project begins.
          </p>
        </>
      ),
    },
    {
      id: "third-party",
      label: "10 / External platforms",
      toc: "Third-Party Services",
      title: "Third-Party Services and Platforms",
      body: (
        <>
          <p>
            Some of our services may involve third-party platforms, tools, software, hosting providers, advertising networks,
            plugins, or external service providers. Examples include Meta Platforms, Google, YouTube, Instagram, TikTok, Pinterest,
            Snapchat, cloud hosting providers, domain registrars, and software platforms.
          </p>
          <p>
            Sixthroute does not own or control these third-party services. We are not responsible for their independent policies,
            technical failures, service interruptions, pricing changes, account restrictions, or decisions. Clients must comply with
            the applicable terms and policies of these third-party platforms.
          </p>
        </>
      ),
    },
    {
      id: "timelines",
      label: "11 / Delivery",
      toc: "Timelines and Delivery",
      title: "Project Timelines and Delivery",
      body: (
        <>
          <p>
            Project timelines are estimates based on the agreed scope and availability of resources. We make reasonable efforts to
            meet agreed deadlines. However, delivery may be affected by:
          </p>
          <ul>
            <li>Delayed client feedback or approvals.</li>
            <li>Changes in project requirements.</li>
            <li>Technical difficulties.</li>
            <li>Third-party service interruptions.</li>
            <li>Unforeseen circumstances beyond our reasonable control.</li>
          </ul>
          <p>Any revised timelines will be communicated to the client where reasonably possible.</p>
        </>
      ),
    },
    {
      id: "cancellation",
      label: "12 / Cancellation",
      toc: "Cancellation and Refunds",
      title: "Cancellation and Refund Policy",
      body: (
        <>
          <p>If a client wishes to cancel a project, they must communicate the request in writing. Unless otherwise agreed:</p>
          <ul>
            <li>Payments for completed work are non-refundable.</li>
            <li>
              Payments for work already undertaken, resources allocated, or third-party expenses incurred may not be refundable.
            </li>
            <li>
              Any remaining balance or refund will be determined based on the work completed and the applicable project agreement.
            </li>
            <li>Advance payments are not automatically refundable upon cancellation.</li>
            <li>Refund requests will be assessed on a case-by-case basis, subject to applicable law.</li>
          </ul>
          <p>
            Sixthroute reserves the right to discontinue a project in cases of non-payment, abusive conduct, unlawful requests, or
            material breach of the agreed terms. Any refund or outstanding payment will be handled in accordance with the
            applicable agreement and law.
          </p>
        </>
      ),
    },
    {
      id: "confidentiality",
      label: "13 / Confidentiality",
      toc: "Confidentiality",
      title: "Confidentiality",
      body: (
        <>
          <p>
            Both parties agree to handle confidential information shared during a project responsibly. Confidential information may
            include business strategies and plans, marketing information, financial and commercial information, unreleased designs
            and creative concepts, customer and operational information, and login credentials or other sensitive access details.
          </p>
          <p>
            Neither party should disclose confidential information to unauthorised third parties without prior permission, except
            where disclosure is legally required. This obligation does not apply to information that is publicly available through
            no breach of confidentiality or was lawfully known to the receiving party.
          </p>
        </>
      ),
    },
    {
      id: "disclaimer",
      label: "14 / Disclaimer",
      toc: "Disclaimer",
      title: "Disclaimer of Warranties",
      body: (
        <>
          <p>
            Our website and its content are provided on an “as is” and “as available” basis. While we make reasonable efforts to
            ensure the accuracy and reliability of information on our website, we do not guarantee:
          </p>
          <ul>
            <li>Uninterrupted website availability.</li>
            <li>That all website information is always accurate or current.</li>
            <li>Specific business, marketing, advertising, or financial results.</li>
            <li>Guaranteed search engine rankings or website traffic.</li>
            <li>Guaranteed advertising performance, leads, conversions, or sales.</li>
            <li>Compatibility with every third-party platform or system.</li>
          </ul>
          <p>
            Marketing and creative outcomes depend on several factors, including market conditions, competition, audience
            behaviour, budgets, and client participation.
          </p>
        </>
      ),
    },
    {
      id: "liability",
      label: "15 / Liability",
      toc: "Limitation of Liability",
      title: "Limitation of Liability",
      body: (
        <>
          <p>
            To the maximum extent permitted by applicable law, Sixthroute shall not be liable for indirect, incidental, special, or
            consequential damages, including loss of profits, business opportunities, revenue, data, or reputation arising from the
            use of our website or services.
          </p>
          <p>
            Our liability for a particular project will be subject to the applicable project agreement and applicable law. Nothing
            in these Terms excludes or limits liability that cannot legally be excluded or limited.
          </p>
        </>
      ),
    },
    {
      id: "indemnification",
      label: "16 / Indemnification",
      toc: "Indemnification",
      title: "Indemnification",
      body: (
        <>
          <p>
            You agree to indemnify and hold Sixthroute, its team members, representatives, and associates harmless from claims,
            liabilities, damages, losses, and reasonable expenses arising from:
          </p>
          <ul>
            <li>Your misuse of our website or services.</li>
            <li>Your violation of these Terms.</li>
            <li>Your infringement of third-party intellectual property rights.</li>
            <li>Materials or content supplied by you that violate applicable laws or third-party rights.</li>
          </ul>
          <p>This provision applies to the extent permitted by applicable law.</p>
        </>
      ),
    },
    {
      id: "privacy",
      label: "17 / Data protection",
      toc: "Privacy and Data",
      title: "Privacy and Data Protection",
      body: (
        <>
          <p>
            Your use of our website may involve the collection and processing of personal information. We handle personal
            information in accordance with our{" "}
            <a className="lg-link" href={PRIVACY_HREF}>
              Privacy Policy
            </a>{" "}
            and applicable data protection laws.
          </p>
          <p>
            Please review our{" "}
            <a className="lg-link" href={PRIVACY_HREF}>
              Privacy Policy
            </a>{" "}
            to understand how information is collected, used, stored, and protected.
          </p>
        </>
      ),
    },
    {
      id: "force-majeure",
      label: "18 / Unforeseen events",
      toc: "Force Majeure",
      title: "Force Majeure",
      body: (
        <>
          <p>
            Sixthroute shall not be held responsible for delays or failures in performance caused by circumstances beyond
            reasonable control, including natural disasters, government actions, internet outages, cyber incidents, power failures,
            third-party service disruptions, or other unforeseen events.
          </p>
          <p>We will make reasonable efforts to communicate such circumstances and resume services when possible.</p>
        </>
      ),
    },
    {
      id: "changes",
      label: "19 / Updates",
      toc: "Changes to These Terms",
      title: "Changes to These Terms",
      body: (
        <>
          <p>
            Sixthroute reserves the right to update, modify, or replace these Terms at any time. Changes will become effective when
            published on this page, unless otherwise stated. The “Last Updated” date will be revised accordingly.
          </p>
          <p>
            Your continued use of the website after changes are published constitutes acceptance of the updated Terms, to the extent
            permitted by applicable law.
          </p>
        </>
      ),
    },
    {
      id: "law",
      label: "20 / Legal jurisdiction",
      toc: "Governing Law",
      title: "Governing Law and Jurisdiction",
      body: (
        <>
          <p>
            These Terms shall be governed by and interpreted in accordance with the laws of India, unless another applicable law is
            required.
          </p>
          <p>
            Any disputes arising from these Terms shall be subject to the jurisdiction of the competent courts at{" "}
            <strong>Chandigarh, India</strong>, subject to applicable law. For international clients, additional contractual terms
            may apply depending on the nature and location of the engagement.
          </p>
        </>
      ),
    },
    {
      id: "severability",
      label: "21 / Severability",
      toc: "Severability",
      title: "Severability",
      body: (
        <p>
          If any provision of these Terms is found to be invalid, unlawful, or unenforceable, the remaining provisions will continue
          to remain in effect to the maximum extent permitted by law.
        </p>
      ),
    },
    {
      id: "agreement",
      label: "22 / Agreement",
      toc: "Entire Agreement",
      title: "Entire Agreement",
      body: (
        <>
          <p>
            These Terms, together with any applicable proposals, quotations, project agreements, and written arrangements,
            constitute the understanding between Sixthroute and the user regarding the relevant services.
          </p>
          <p>
            Where a project-specific written agreement conflicts with these general Terms, the project-specific agreement will
            prevail for that particular project to the extent of the conflict.
          </p>
        </>
      ),
    },
    {
      id: "contact",
      label: "23 / Get in touch",
      toc: "Contact Us",
      title: "Contact Us",
      body: (
        <>
          <p>If you have any questions, concerns, or requests regarding these Terms of Service, please contact us:</p>
          <p>
            <strong>Sixthroute</strong>
            <br />
            Website: {site}
            <br />
            Email: {mail}
          </p>
          <p>
            For project-related enquiries, please contact us through our{" "}
            <a className="lg-link" href={CONTACT_HREF}>
              official communication channels
            </a>
            .
          </p>
        </>
      ),
    },
  ],
  closing: {
    eyebrow: "The next step",
    title: ["Clear terms.", "Better collaborations."],
    body: "Have a question about working with Sixthroute? Get in touch with our team.",
    link: "Contact Sixthroute",
  },
};
