const API_BASE = "/api";

export const API_ENDPOINTS = {
  // Auth
  AUTH_PROVIDERS: `${API_BASE}/auth/providers`,
  AUTH_REGISTER: `${API_BASE}/auth/register`,
  AUTH_LOGIN: `${API_BASE}/auth/login`,
  AUTH_ME: `${API_BASE}/auth/me`,
  AUTH_PASSWORD: `${API_BASE}/auth/password`,
  AUTH_LOGOUT: `${API_BASE}/auth/logout`,
  AUTH_SOCIAL: `${API_BASE}/auth/social`,
  AUTH_PASSWORD_RESET: `${API_BASE}/auth/password-reset`,
  AUTH_PASSWORD_RESET_CONFIRM: `${API_BASE}/auth/password-reset/confirm`,
  AUTH_EMAIL_CODE: `${API_BASE}/auth/email-code`,
  AUTH_EMAIL_CONFIRM: `${API_BASE}/auth/email-confirm`,

  // Account
  APP_ACCOUNT: `${API_BASE}/app/account`,
  APP_ACCOUNT_DELETE_CODE: `${API_BASE}/app/account/delete-code`,
  APP_ACCOUNT_MARKETING_CONSENT: `${API_BASE}/app/account/marketing-consent`,

  // App (authenticated)
  APP_STATS: `${API_BASE}/app/stats`,
  APP_ALERTS: `${API_BASE}/app/alerts`,
  APP_ALERTS_SEEN: `${API_BASE}/app/alerts/seen`,
  APP_CALLS: `${API_BASE}/app/calls`,
  APP_CALL_RESULTS: `${API_BASE}/app/call-results`,
  APP_CALL_RESULTS_SEEN: `${API_BASE}/app/call-results/seen`,
  APP_CALLS_EXPORT: `${API_BASE}/app/calls/export`,
  APP_AGENTS: `${API_BASE}/app/agents`,
  APP_CHAT: `${API_BASE}/app/chat`,
  APP_CHAT_BUSINESS_LINK: `${API_BASE}/app/chat/business-link`,
  APP_CHAT_BOT: `${API_BASE}/app/chat/bot`,
  APP_CHAT_AGENTS: `${API_BASE}/app/chat/agents`,
  APP_CHAT_TEMPLATES: `${API_BASE}/app/chat/templates`,
  APP_CAMPAIGNS: `${API_BASE}/app/campaigns`,
  APP_CAMPAIGNS_CONTROL: `${API_BASE}/app/campaigns/control`,
  APP_VERIFICATION: `${API_BASE}/app/verification`,
  APP_VOICES: `${API_BASE}/app/voices`,
  APP_AGENT_TEMPLATES: `${API_BASE}/app/agent-templates`,
  APP_AGENT_TEMPLATES_FROM_SITE: `${API_BASE}/app/agent-templates/from-site`,
  APP_NUMBERS: `${API_BASE}/app/numbers`,
  APP_NUMBERS_POOL: `${API_BASE}/app/numbers/pool`,
  APP_NUMBERS_CLAIM: `${API_BASE}/app/numbers/claim`,
  APP_NUMBERS_SIP: `${API_BASE}/app/numbers/sip`,
  APP_NUMBERS_SIP_VERIFY: `${API_BASE}/app/numbers/sip/verify`,
  APP_CONTACT_BASES: `${API_BASE}/app/contact-bases`,
  APP_CONTACTS: `${API_BASE}/app/contacts`,
  APP_CONTACTS_UPLOAD: `${API_BASE}/app/contacts/upload`,
  APP_CONTACTS_UPLOAD_PREVIEW: `${API_BASE}/app/contacts/upload/preview`,
  APP_CONTACTS_EXPORT: `${API_BASE}/app/contacts/export`,
  APP_CONTACT_TAGS: `${API_BASE}/app/contact-tags`,
  APP_TEST_CALL: `${API_BASE}/app/agents/test-call`,

  // Integrations
  APP_INTEGRATIONS: `${API_BASE}/app/integrations`,
  APP_INTEGRATIONS_GOOGLE_SHEETS_AUTH_URL: `${API_BASE}/app/integrations/google-sheets/auth-url`,
  APP_INTEGRATIONS_GOOGLE_SHEETS: `${API_BASE}/app/integrations/google-sheets`,
  APP_INTEGRATIONS_GOOGLE_SHEETS_PREVIEW: `${API_BASE}/app/integrations/google-sheets/preview`,
  APP_INTEGRATIONS_GOOGLE_SHEETS_IMPORT: `${API_BASE}/app/integrations/google-sheets/import`,
  APP_CONTACTS_EXPORT_PREVIEW: `${API_BASE}/app/contacts/export/preview`,
  APP_INTEGRATIONS_CRM: `${API_BASE}/app/integrations/crm`,
  APP_INTEGRATIONS_CRM_TEST: `${API_BASE}/app/integrations/crm/test`,
  APP_WEBHOOKS: `${API_BASE}/app/webhooks`,
  APP_WEBHOOK_DELIVERIES: `${API_BASE}/app/webhooks/deliveries`,
  APP_API_KEYS: `${API_BASE}/app/api-keys`,

  // Team & Settings
  APP_TEAM: `${API_BASE}/app/team`,
  APP_NOTIFICATIONS: `${API_BASE}/app/notifications`,
  APP_AUDIT: `${API_BASE}/app/audit`,
  APP_CONNECTIONS: `${API_BASE}/app/connections`,

  // Billing
  APP_BILLING_PLANS: `${API_BASE}/app/billing/plans`,
  APP_BILLING_CHECKOUT: `${API_BASE}/app/billing/checkout`,
  APP_BILLING_BALANCE: `${API_BASE}/app/billing/balance`,
  APP_BILLING_BALANCE_TOPUP: `${API_BASE}/app/billing/balance/topup`,
  APP_BILLING_AUTO_RENEW: `${API_BASE}/app/billing/auto-renew`,
  APP_BILLING_STATUS: `${API_BASE}/app/billing/status`,
  APP_BILLING_HISTORY: `${API_BASE}/app/billing/history`,
  APP_BILLING_PAYMENT_METHOD: `${API_BASE}/app/billing/payment-method`,

  // Support
  APP_ASSISTANT: `${API_BASE}/app/assistant`,
  APP_ASSISTANT_CONFIRM: `${API_BASE}/app/assistant/confirm`,
  APP_CUSTDEV: `${API_BASE}/app/custdev`,

  // Landing page (public)
  DEMO_CALL: `${API_BASE}/demo-call`,
  LEAD: `${API_BASE}/website/lead`,
  FEEDBACK: `${API_BASE}/website/feedback`,
  WEB_AGENT: `${API_BASE}/web-agent/start`,
  PRESETS: `${API_BASE}/constructor/presets`,
} as const;

export const apiUrl = {
  stats: (params: { days: number; agent_id?: number; number_id?: number }) => {
    const sp = new URLSearchParams({ days: String(params.days) });
    if (params.agent_id) sp.set("agent_id", String(params.agent_id));
    if (params.number_id) sp.set("number_id", String(params.number_id));
    return `${API_ENDPOINTS.APP_STATS}?${sp.toString()}`;
  },
  agent: (id: number | string) => `${API_ENDPOINTS.APP_AGENTS}/${id}`,
  voiceSample: (voiceKey: string) =>
    `${API_ENDPOINTS.APP_VOICES}/${encodeURIComponent(voiceKey)}/sample`,
  agents: (params?: { stats?: boolean; days?: number }) => {
    const url = API_ENDPOINTS.APP_AGENTS;
    if (!params?.stats) return url;

    const sp = new URLSearchParams();
    sp.set("stats", "1");
    if (params.days !== undefined) sp.set("days", String(params.days));

    return `${url}?${sp.toString()}`;
  },
  chatChannel: (id: number) => `${API_ENDPOINTS.APP_CHAT}/channels/${id}`,
  chatAgent: (id: number | string) => `${API_ENDPOINTS.APP_CHAT_AGENTS}/${id}`,
  chatAgents: (days?: number) => {
    const url = API_ENDPOINTS.APP_CHAT_AGENTS;
    return days === undefined ? url : `${url}?days=${days}`;
  },
  contact: (id: number | string) => `${API_ENDPOINTS.APP_CONTACTS}/${id}`,
  contactBase: (id: number | string) => `${API_ENDPOINTS.APP_CONTACT_BASES}/${id}`,
  number: (id: number | string) => `${API_ENDPOINTS.APP_NUMBERS}/${id}`,
  call: (id: string) => `${API_ENDPOINTS.APP_CALLS}/${id}`,
  calls: (params?: {
    limit?: number;
    offset?: number;
    date_from?: string;
    date_to?: string;
    status?: string;
    agent_id?: number;
    phone?: string;
  }) => {
    const url = API_ENDPOINTS.APP_CALLS;

    if (!params) return url;

    const sp = new URLSearchParams();

    if (params.limit !== undefined) sp.set("limit", String(params.limit));
    if (params.offset !== undefined) sp.set("offset", String(params.offset));
    if (params.date_from) sp.set("date_from", params.date_from);
    if (params.date_to) sp.set("date_to", params.date_to);
    if (params.status) sp.set("status", params.status);
    if (params.agent_id !== undefined) sp.set("agent_id", String(params.agent_id));
    if (params.phone) sp.set("phone", params.phone);

    const qs = sp.toString();

    return qs ? `${url}?${qs}` : url;
  },
  callResults: (params?: { limit?: number; offset?: number; unseen?: boolean }) => {
    const url = API_ENDPOINTS.APP_CALL_RESULTS;
    if (!params) return url;

    const sp = new URLSearchParams();
    if (params.limit !== undefined) sp.set("limit", String(params.limit));
    if (params.offset !== undefined) sp.set("offset", String(params.offset));
    if (params.unseen) sp.set("unseen", "1");

    const qs = sp.toString();
    return qs ? `${url}?${qs}` : url;
  },
  contacts: (params?: { search?: string; tag?: string; base_id?: number }) => {
    const url = API_ENDPOINTS.APP_CONTACTS;
    if (!params) return url;

    const sp = new URLSearchParams();
    if (params.search) sp.set("search", params.search);
    if (params.tag) sp.set("tag", params.tag);
    if (params.base_id !== undefined) sp.set("base_id", String(params.base_id));

    const qs = sp.toString();
    return qs ? `${url}?${qs}` : url;
  },
  billingStatus: (invoiceId: string) =>
    `${API_ENDPOINTS.APP_BILLING_STATUS}?invoice_id=${encodeURIComponent(invoiceId)}`,
  callAudio: (callId: string) => `${API_ENDPOINTS.APP_CALLS}/${callId}/audio`,
  callCrmStatus: (callId: string) => `${API_ENDPOINTS.APP_CALLS}/${callId}/crm-status`,
  callCrmRetry: (callId: string) => `${API_ENDPOINTS.APP_CALLS}/${callId}/crm-retry`,
  callNote: (callId: string) => `${API_ENDPOINTS.APP_CALLS}/${callId}/note`,
  callsExport: (params?: {
    date_from?: string;
    date_to?: string;
    status?: string;
    agent_id?: number;
    number_id?: number;
    phone?: string;
    ids?: string;
  }) => {
    const url = API_ENDPOINTS.APP_CALLS_EXPORT;
    if (!params) return url;
    const sp = new URLSearchParams();
    if (params.date_from) sp.set("date_from", params.date_from);
    if (params.date_to) sp.set("date_to", params.date_to);
    if (params.status) sp.set("status", params.status);
    if (params.agent_id !== undefined) sp.set("agent_id", String(params.agent_id));
    if (params.number_id !== undefined) sp.set("number_id", String(params.number_id));
    if (params.phone) sp.set("phone", params.phone);
    if (params.ids) sp.set("ids", params.ids);
    const qs = sp.toString();
    return qs ? `${url}?${qs}` : url;
  },
  contactsExport: (search?: string) => {
    const url = API_ENDPOINTS.APP_CONTACTS_EXPORT;
    if (!search) return url;
    return `${url}?search=${encodeURIComponent(search)}`;
  },
  contactsExportPreview: (search?: string) => {
    const url = API_ENDPOINTS.APP_CONTACTS_EXPORT_PREVIEW;
    if (!search) return url;
    return `${url}?search=${encodeURIComponent(search)}`;
  },
  googleSheetsPreview: (spreadsheetId: string, sheet?: string) => {
    const sp = new URLSearchParams({ spreadsheet_id: spreadsheetId });
    if (sheet) sp.set("sheet", sheet);
    return `${API_ENDPOINTS.APP_INTEGRATIONS_GOOGLE_SHEETS_PREVIEW}?${sp.toString()}`;
  },
  webhook: (id: number) => `${API_ENDPOINTS.APP_WEBHOOKS}/${id}`,
  webhookTest: (id: number) => `${API_ENDPOINTS.APP_WEBHOOKS}/${id}/test`,
  webhookSecret: (id: number) => `${API_ENDPOINTS.APP_WEBHOOKS}/${id}/secret`,
  webhookDeliveries: (webhookId?: number, limit?: number) => {
    const url = API_ENDPOINTS.APP_WEBHOOK_DELIVERIES;
    const sp = new URLSearchParams();
    if (webhookId !== undefined) sp.set("webhook_id", String(webhookId));
    if (limit !== undefined) sp.set("limit", String(limit));
    const qs = sp.toString();
    return qs ? `${url}?${qs}` : url;
  },
  apiKey: (id: number) => `${API_ENDPOINTS.APP_API_KEYS}/${id}`,
  contactTag: (tag: string) => `${API_ENDPOINTS.APP_CONTACT_TAGS}/${encodeURIComponent(tag)}`,
  teamMember: (id: number) => `${API_ENDPOINTS.APP_TEAM}/${id}`,
  connection: (id: string) => `${API_ENDPOINTS.APP_CONNECTIONS}/${encodeURIComponent(id)}`,
  audit: (params?: { limit?: number; offset?: number }) => {
    const url = API_ENDPOINTS.APP_AUDIT;
    if (!params) return url;
    const sp = new URLSearchParams();
    if (params.limit !== undefined) sp.set("limit", String(params.limit));
    if (params.offset !== undefined) sp.set("offset", String(params.offset));
    const qs = sp.toString();
    return qs ? `${url}?${qs}` : url;
  },
} as const;
