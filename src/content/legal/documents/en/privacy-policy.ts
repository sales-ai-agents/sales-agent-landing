import { COMPANY_INFO, LEGAL_PAGES } from "@/lib/constants";

import {
  contacts,
  list,
  paragraph,
  section,
  table,
  translationIntro,
  updatedOn,
} from "../../builders";
import { LEGAL_ENTITY } from "../../entity";
import type { LegalTranslation } from "../../types";

export const privacyPolicyEn: LegalTranslation = {
  title: "Privacy Policy",
  metaTitle: "Privacy Policy",
  metaDescription:
    "How calls4u.ai collects, processes, stores and protects the personal data of its users, list of subprocessors and data subject rights.",
  updatedNote: updatedOn("en", "27 November 2026"),
  intro: translationIntro("en"),
  sections: [
    section(
      "1. General provisions",
      paragraph(
        'This Privacy Policy sets out how we collect, process, store and protect the personal data of users of the calls4u.ai website (the "Website") and the Calls4U service of the same name (the "Service").'
      ),
      contacts([
        {
          label: "Data controller",
          value: LEGAL_ENTITY.en.legalName,
        },
        { label: "Tax ID (RNOKPP)", value: COMPANY_INFO.taxId },
        { label: "Address", value: LEGAL_ENTITY.en.address },
        { label: "Email", value: COMPANY_INFO.email },
        { label: "Phone", value: COMPANY_INFO.phone },
      ]),
      paragraph(
        "By using the Website and the Service, you confirm that you have read this Policy and agree to the terms on which your personal data are processed. If you do not agree with the terms of this Policy, please stop using the Website and the Service."
      ),
      paragraph(
        'This Policy has been prepared in accordance with the Law of Ukraine "On Personal Data Protection" No. 2297-VI and, for users in the European Union, taking into account the requirements of the GDPR (Regulation (EU) 2016/679) to the extent they apply to our activities.'
      )
    ),
    section(
      "2. Personal data we collect",
      paragraph("Data you provide yourself:"),
      list([
        ["first name and last name;"],
        ["phone number;"],
        ["email address;"],
        ["company name and position (for clients that are legal entities or sole proprietors);"],
        ["credentials for signing in to your account;"],
        [
          "payment data to the extent needed to pay through WayForPay (calls4u.ai does not store full bank card details; they are processed by the payment service in line with the PCI DSS standard).",
        ],
      ]),
      paragraph(
        "Data generated when you use the voice AI agent: audio recordings of phone calls made through the Service; text transcripts of these calls; call metadata (date, time, duration, phone number, result); voice data generated during speech synthesis and speech recognition."
      ),
      paragraph(
        "The Service client, as the party that initiates the calls, is responsible for obtaining the consent of the people it calls to the recording of the call, in accordance with the law that applies in the client's jurisdiction."
      ),
      paragraph(
        "Technical data: IP address, browser type and version, device data, cookies (see the separate ",
        { label: "Cookie Policy", href: LEGAL_PAGES.cookiePolicy.href },
        ") and logs of actions in the Service."
      )
    ),
    section(
      "3. Purposes of processing",
      list([
        ["registering and identifying users and giving them access to their account;"],
        [
          "providing the Service (setting up and running the AI agent, placing and processing calls);",
        ],
        ["billing and subscription payments through WayForPay;"],
        ["technical support and communication with users;"],
        ["analytics and improving the quality of the Service;"],
        ["meeting legal requirements (tax and accounting);"],
        ["with separate consent, sending informational and marketing messages."],
      ])
    ),
    section(
      "4. Legal bases for processing",
      paragraph(
        "We process personal data on the following bases: the consent of the data subject; the need to perform a contract (the public offer); compliance with legal obligations (in particular, requirements of the tax authorities); and the legitimate interests of the data controller (security, fraud prevention and improving the Service)."
      )
    ),
    section(
      "5. Who receives the data (subprocessors)",
      paragraph(
        "To run the Service, we engage technical partners. Each partner receives only the data needed for its technical function:"
      ),
      list([
        [
          "providers of artificial intelligence models, including OpenAI, Google (Gemini) and Groq;",
        ],
        ["speech recognition (speech-to-text) providers, including Deepgram;"],
        ["speech synthesis (text-to-speech) providers, including ElevenLabs;"],
        [
          "telephony and voice infrastructure (SIP/VoIP) providers, including LiveKit, and telephone carriers (Twilio, Vonage, Zadarma), depending on the configuration;",
        ],
        ["the payment system WayForPay (WayForPay LLC);"],
        ["the hosting provider and the server infrastructure provider;"],
        ["communication services: Telegram (notifications and bot) and an email service."],
      ]),
      paragraph(
        "Some partners may process data on servers outside Ukraine, including in the EU and the USA. In such cases we take reasonable measures to ensure an adequate level of data protection. We do not sell personal data to third parties."
      )
    ),
    section(
      "6. Artificial intelligence and call recording",
      paragraph(
        "The Calls4U voice agent is an artificial intelligence system, not a human. At the start of a call the agent introduces itself as a virtual assistant, and it answers honestly when the other person asks directly whether it is a robot."
      ),
      paragraph(
        "Calls made through the Service are recorded and transcribed automatically: the audio recording is converted into a text transcript. Recordings and transcripts are available to the Service client in the call log and are used to provide the Service: to show the result of the call, for analytics and to pass data to the integrations the client has connected."
      ),
      paragraph(
        "To recognize speech and generate the agent's replies, parts of the calls are processed by the providers listed in Section 5. Retention periods for recordings and transcripts are set out in Section 7."
      )
    ),
    section(
      "7. Data retention",
      paragraph(
        "Personal data are kept for as long as needed to achieve the purpose of processing, in particular for the term of the contract and, after it ends, for the periods required by the law of Ukraine."
      ),
      table(
        ["Data", "Retention period"],
        [
          [
            "Call recordings (audio)",
            "90 days by default; can be set from 0 to 365 days in the settings",
          ],
          [
            "Transcripts and call result cards",
            "For the life of the account + 30 days after deletion",
          ],
          ["Contacts", "Until you delete them or close the account"],
          ["Tool call log (MCP)", "90 days"],
          ["Payment and accounting documents", "3 years (requirements of Ukrainian tax law)"],
        ]
      )
    ),
    section(
      "8. Your rights",
      list([
        ["obtain information about which of your data are processed;"],
        ["request the correction of inaccurate data;"],
        ["withdraw your consent to processing (where processing is based on consent);"],
        [
          'request the erasure of your data (the "right to be forgotten") in the cases provided for by law;',
        ],
        ["object to the processing of your data for marketing purposes;"],
        [
          "if you are in the EU, exercise the additional rights you have under the GDPR, including the right to data portability and the right to lodge a complaint with a supervisory authority.",
        ],
      ]),
      paragraph(
        `You can exercise the right to be forgotten directly in your account (Settings → Delete account) or by writing to ${COMPANY_INFO.email}. Deletion is irreversible: the account, agents, contacts, call log, call recordings and transcripts are erased.`
      )
    ),
    section(
      "9. Data protection",
      paragraph(
        "We take technical and organizational measures to protect personal data against unauthorized access, loss, destruction or disclosure, including encryption of data in transit, access restricted to those who need it, and regular backups. Audio recordings and transcripts are kept in private storage; access to them is given only through signed URLs within the session of the user concerned."
      )
    ),
    section(
      "10. Changes to this Policy",
      paragraph(
        "We may update this Policy. The current version is always available on this page of the Website. If we make material changes, we will notify users through the Website or by email."
      )
    ),
    section(
      "11. Contacts",
      contacts([
        { label: "Email", value: COMPANY_INFO.email },
        { label: "Phone", value: COMPANY_INFO.phone },
        { label: "Address", value: LEGAL_ENTITY.en.address },
      ])
    ),
    section(
      "12. Integration with AI assistants (Claude, ChatGPT and other MCP clients)",
      paragraph(
        "12.1. You can connect your Calls4U account to an AI assistant that supports the Model Context Protocol (MCP), including Claude (Anthropic PBC) and ChatGPT (OpenAI). The connection is started by the user: you sign in to Calls4U and give explicit consent to the access."
      ),
      paragraph(
        "12.2. Through the connection, the AI assistant receives the data of your account when you ask it to: agent settings, the call log and call result cards, transcripts, client bookings, contacts, and integration and notification settings. On your instruction it can also change these data and, after your explicit confirmation, start calls."
      ),
      paragraph(
        "12.3. From the AI assistant we receive only the parameters of a specific request (for example, a date, an agent ID or the text of a note). We do not receive or store your conversations with the assistant, its memory or your other files."
      ),
      paragraph(
        "12.4. Data that the assistant receives from Calls4U are processed by the assistant's provider under its own privacy policy: for Claude — ",
        {
          label: "anthropic.com/legal/privacy",
          href: "https://www.anthropic.com/legal/privacy",
        },
        "; for ChatGPT — ",
        {
          label: "openai.com/policies/privacy-policy",
          href: "https://openai.com/policies/privacy-policy",
        },
        ". The assistant's provider is a separate recipient of the data. The transfer takes place at your request and within the access you have granted."
      ),
      paragraph(
        "12.5. Access is granted with OAuth 2.1 tokens that are valid for a limited time. You can revoke access at any time: in the assistant's connection settings (in Claude: Settings → Connectors → Disconnect; in ChatGPT: in the apps settings) or in your Calls4U account."
      ),
      paragraph(
        "12.6. We keep a technical log of tool calls (time, tool name and result, without the content of conversations) for security and support. The log is kept for 90 days."
      ),
      paragraph(
        "12.7. CRM keys and other integration secrets are stored encrypted and are never returned to the assistant's chat."
      ),
      paragraph(
        '12.8. At the start of a call, the agent tells the other person that they are speaking with a virtual (AI) assistant of the client company. The Calls4U client is responsible for having a legal basis for calling its contacts (consent or a contract), for informing them that the call is recorded and for honoring "do not call" requests. Such numbers are flagged in the system and are not called again.'
      )
    ),
  ],
};
