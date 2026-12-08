import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'swiftparcel_auth';

function decodeJwtPayload(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { customer: null, token: null, role: null };

    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.customer) {
      localStorage.removeItem(STORAGE_KEY);
      return { customer: null, token: null, role: null };
    }

    const payload = decodeJwtPayload(parsed.token);
    if (payload?.exp && payload.exp * 1000 <= Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      return { customer: null, token: null, role: null };
    }

    return {
      customer: parsed.customer,
      token: parsed.token,
      role: parsed.role || parsed.customer.role || null
    };
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return { customer: null, token: null, role: null };
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initial = loadStoredAuth();
  const [customer, setCustomer] = useState(initial.customer);
  const [token, setToken] = useState(initial.token);
  const [role, setRole] = useState(initial.role);

  const login = (customerData, authToken) => {
    const resolvedRole = customerData?.role || 'customer';
    setCustomer(customerData);
    setToken(authToken);
    setRole(resolvedRole);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        customer: customerData,
        token: authToken,
        role: resolvedRole
      })
    );
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
