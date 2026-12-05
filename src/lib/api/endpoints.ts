/** Routes on this Next app. Browser code calls these through `api()`. */
export const endpoints = {
  login: "/api/auth/login",
  register: "/api/auth/register",
  forgotPassword: "/api/auth/forgot-password",
  resetPassword: "/api/auth/reset-password",
  logout: "/api/auth/logout",
  session: "/api/auth/session",
  refresh: "/api/auth/refresh",
  ticketing: {
    attendeeRegister: "/api/ticketing/attendees/register",
    organizerRegister: "/api/ticketing/organizers/register",
    profile: "/api/ticketing/profile",
    events: "/api/ticketing/events",
    eventCreate: "/api/ticketing/events/create",
    eventById: (id: string) => `/api/ticketing/events/${id}`,
    eventUpdate: (id: string) => `/api/ticketing/events/${id}/update`,
    eventPublish: (id: string) => `/api/ticketing/events/${id}/publish`,
    eventCancel: (id: string) => `/api/ticketing/events/${id}/cancel`,
    ticketTypes: "/api/ticketing/ticket-types",
    ticketTypeCreate: "/api/ticketing/ticket-types/create",
    ticketTypeUpdate: (id: string) =>
      `/api/ticketing/ticket-types/${id}/update`,
    bookings: "/api/ticketing/bookings",
    bookingCreate: "/api/ticketing/bookings/create",
    bookingById: (id: string) => `/api/ticketing/bookings/${id}`,
    bookingPaymentCreate: (id: string) =>
      `/api/ticketing/bookings/${id}/payments`,
    paymentSimulate: (id: string) => `/api/ticketing/payments/${id}/simulate`,
    posSales: "/api/ticketing/pos-sales",
    posSaleCreate: "/api/ticketing/pos-sales/create",
    tickets: "/api/ticketing/tickets",
    ticketValidate: "/api/ticketing/tickets/validate",
    checkIns: "/api/ticketing/check-ins",
    organizerMe: "/api/ticketing/organizers/me",
    organizerMeUpdate: "/api/ticketing/organizers/me/update",
    organizers: "/api/ticketing/organizers",
    organizerApprove: (id: string) => `/api/ticketing/organizers/${id}/approve`,
    organizerReject: (id: string) => `/api/ticketing/organizers/${id}/reject`,
    posAccounts: "/api/ticketing/pos-accounts",
    posAccountCreate: "/api/ticketing/pos-accounts/create",
    posAccountUpdate: (id: string) =>
      `/api/ticketing/pos-accounts/${id}/update`,
    scannerAccounts: "/api/ticketing/scanner-accounts",
    scannerAccountCreate: "/api/ticketing/scanner-accounts/create",
    scannerAccountUpdate: (id: string) =>
      `/api/ticketing/scanner-accounts/${id}/update`,
    posAssignmentCreate: "/api/ticketing/pos-assignments/create",
    scannerAssignmentCreate: "/api/ticketing/scanner-assignments/create",
    balance: "/api/ticketing/balance",
    payoutAccounts: "/api/ticketing/payout-accounts",
    payoutAccountCreate: "/api/ticketing/payout-accounts/create",
    payoutAccountUpdate: (id: string) =>
      `/api/ticketing/payout-accounts/${id}/update`,
    payouts: "/api/ticketing/payouts",
    payoutCreate: "/api/ticketing/payouts/create",
    payoutApprove: (id: string) => `/api/ticketing/payouts/${id}/approve`,
    payoutReject: (id: string) => `/api/ticketing/payouts/${id}/reject`,
    platformSettings: "/api/ticketing/platform-settings",
    platformSettingsUpdate: "/api/ticketing/platform-settings/update",
    dashboard: "/api/ticketing/dashboard",
  },
} as const;

export type Endpoint = string;

/** Paths on the external API. Joined with `API_URL` by `backendUrl()`. */
export const backendEndpoints = {
  login: "/api/v1/authentication/token/",
  me: "/api/v1/authentication/me/",
  logout: "/api/v1/authentication/token/blacklist/",
  refresh: "/api/v1/authentication/token/refresh/",
  resetPassword: "/api/v1/authentication/password-reset/confirm/",
  attendeeRegister: "/api/v1/ticketing/attendees/register/",
  organizerRegister: "/api/v1/ticketing/organizers/register/",
} as const;

export type BackendEndpoint =
  (typeof backendEndpoints)[keyof typeof backendEndpoints];

export const publicEndpoints = new Set<Endpoint>([
  endpoints.login,
  endpoints.register,
  endpoints.forgotPassword,
  endpoints.resetPassword,
  endpoints.logout,
  endpoints.refresh,
]);
