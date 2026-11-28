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
};
