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
};