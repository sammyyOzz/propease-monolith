export const createQueryString = (queryObject: Record<string, any>): string => {
  const queryString = Object.entries(queryObject)
    // eslint-disable-next-line no-unused-vars
    .filter(([_, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join("&");
  return queryString ? `?${queryString}` : "";
};

export const urlBuilder = {
  // Auth endpoints
  auth: {
    me(): string {
      return '/auth/me';
    },
    login(): string {
      return '/auth/login';
    },
    signup(): string {
      return '/auth/signup';
    },
    logout(): string {
      return '/auth/logout';
    },
    setPassword(): string {
      return '/auth/set-password';
    },
  },

  // Properties endpoints
  properties: {
    list(query?: Record<string, any>): string {
      const queryString = query ? createQueryString(query) : '';
      return `/properties${queryString}`;
    },
    mine(query?: { page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/properties/mine${queryString}`;
    },
    create(): string {
      return '/properties';
    },
    get(id: string): string {
      return `/properties/${id}`;
    },
    update(id: string): string {
      return `/properties/${id}`;
    },
    delete(id: string): string {
      return `/properties/${id}`;
    },
  },

  // Units endpoints
  units: {
    list(query?: { propertyId?: string }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/units${queryString}`;
    },
    available(query: { propertyId: string }): string {
      return `/units/available${createQueryString(query)}`;
    },
    vacant(query?: { propertyId?: string }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/units/vacant${queryString}`;
    },
    create(): string {
      return '/units';
    },
    get(id: string): string {
      return `/units/${id}`;
    },
    update(id: string): string {
      return `/units/${id}`;
    },
    delete(id: string): string {
      return `/units/${id}`;
    },
  },

  // Tenants endpoints
  tenants: {
    list(): string {
      return '/tenants';
    },
    mine(): string {
      return '/tenants/mine';
    },
    mineById(id: string): string {
      return `/tenants/mine/${id}`;
    },
    createAccount(id: string): string {
      return `/tenants/${id}/account`;
    },
    create(): string {
      return '/tenants';
    },
    get(id: string): string {
      return `/tenants/${id}`;
    },
    update(id: string): string {
      return `/tenants/${id}`;
    },
    delete(id: string): string {
      return `/tenants/${id}`;
    },
  },

  // Applications endpoints
  applications: {
    create(): string {
      return '/applications';
    },
    list(query?: { propertyId?: string; status?: string; page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/applications${queryString}`;
    },
    mine(query?: { page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/applications/mine${queryString}`;
    },
    withdraw(id: string): string {
      return `/applications/${id}/withdraw`;
    },
    approve(id: string): string {
      return `/applications/${id}/approve`;
    },
    reject(id: string): string {
      return `/applications/${id}/reject`;
    },
  },

  // Payments endpoints
  payments: {
    plans(): string {
      return '/payments/plans';
    },
    quote(query: { tenancyId: string; frequency: string }): string {
      return `/payments/quote${createQueryString(query)}`;
    },
    createInvoice(): string {
      return '/payments/invoices';
    },
    myInvoices(query: { tenancyId: string }): string {
      return `/payments/invoices/mine${createQueryString(query)}`;
    },
    pay(invoiceId: string, installmentId: string): string {
      return `/payments/invoices/${invoiceId}/installments/${installmentId}/pay`;
    },
    verify(reference: string): string {
      return `/payments/verify/${encodeURIComponent(reference)}`;
    },
    history(query: { tenancyId: string }): string {
      return `/payments/history${createQueryString(query)}`;
    },
  },

  // Payouts endpoints
  payouts: {
    list(query?: { status?: string; propertyId?: string; page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/payouts${queryString}`;
    },
    markPaid(id: string): string {
      return `/payouts/${id}/mark-paid`;
    },
  },

  // Service requests (maintenance & facility management)
  serviceRequests: {
    create(): string {
      return '/service-requests';
    },
    list(query?: { propertyId?: string; status?: string; kind?: string; page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/service-requests${queryString}`;
    },
    mine(query?: { status?: string; page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/service-requests/mine${queryString}`;
    },
    assign(id: string): string {
      return `/service-requests/${id}/assign`;
    },
    start(id: string): string {
      return `/service-requests/${id}/start`;
    },
    complete(id: string): string {
      return `/service-requests/${id}/complete`;
    },
    cancel(id: string): string {
      return `/service-requests/${id}/cancel`;
    },
  },

  // Vendors (admin)
  vendors: {
    list(query?: { service?: string; isActive?: boolean }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/vendors${queryString}`;
    },
    create(): string {
      return '/vendors';
    },
    update(id: string): string {
      return `/vendors/${id}`;
    },
    payments(query?: { status?: string; page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/vendors/payments${queryString}`;
    },
    markPaymentPaid(id: string): string {
      return `/vendors/payments/${id}/mark-paid`;
    },
  },

  // Expenses
  expenses: {
    list(query?: { propertyId?: string; bearer?: string; page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/expenses${queryString}`;
    },
  },

  // Inspections
  inspections: {
    create(): string {
      return '/inspections';
    },
    list(query?: { propertyId?: string; status?: string; page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/inspections${queryString}`;
    },
    schedule(id: string): string {
      return `/inspections/${id}/schedule`;
    },
    report(id: string): string {
      return `/inspections/${id}/report`;
    },
    cancel(id: string): string {
      return `/inspections/${id}/cancel`;
    },
  },

  // Screenings
  screenings: {
    open(): string {
      return '/screenings';
    },
    list(query?: { propertyId?: string; status?: string; page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/screenings${queryString}`;
    },
    get(id: string): string {
      return `/screenings/${id}`;
    },
    update(id: string): string {
      return `/screenings/${id}`;
    },
    identityCheck(id: string): string {
      return `/screenings/${id}/identity-check`;
    },
    decide(id: string): string {
      return `/screenings/${id}/decision`;
    },
  },

  // Documents
  documents: {
    upload(): string {
      return '/documents';
    },
    list(query: { propertyId: string } | { tenancyId: string }): string {
      return `/documents${createQueryString(query)}`;
    },
    delete(id: string): string {
      return `/documents/${id}`;
    },
  },

  // Messages
  conversations: {
    start(): string {
      return '/conversations';
    },
    list(query?: { unread?: boolean; page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/conversations${queryString}`;
    },
    unreadCount(): string {
      return '/conversations/unread-count';
    },
    get(id: string): string {
      return `/conversations/${id}`;
    },
    reply(id: string): string {
      return `/conversations/${id}/messages`;
    },
  },

  // Dashboards & statements
  dashboard: {
    landlord(query?: { propertyId?: string }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/dashboard/landlord${queryString}`;
    },
    statement(query: { propertyId?: string; landlordId?: string; from?: string; to?: string }): string {
      return `/dashboard/statement${createQueryString(query)}`;
    },
    admin(): string {
      return '/dashboard/admin';
    },
    overdue(): string {
      return '/dashboard/admin/overdue';
    },
  },

  // Users (admin)
  users: {
    list(query?: { search?: string; role?: string; page?: number; limit?: number }): string {
      const queryString = query ? createQueryString(query) : '';
      return `/users${queryString}`;
    },
    setRole(id: string): string {
      return `/users/${id}/role`;
    },
  },
};
