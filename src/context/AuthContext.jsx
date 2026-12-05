import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { travelPackages as defaultPackages } from '../data/packages';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const USERS_KEY = 'waylanka_users_v1';
const SESSION_KEY = 'waylanka_session_v1';
const TOKEN_KEY = 'waylanka_token_v1';
const ENQUIRIES_KEY = 'waylanka_enquiries_v1';
const PACKAGES_KEY = 'waylanka_packages_v1';
const CUSTOM_PLACES_KEY = 'waylanka_custom_places_v1';

const SEED_USERS = [
  {
    id: 'admin-1',
    name: 'WayLanka Admin',
    email: 'admin@waylanka.lk',
    password: 'Admin@123',
    role: 'admin',
    joinedAt: '2026-01-15',
  },
  {
    id: 'user-1',
    name: 'Kasun Perera',
    email: 'traveller@waylanka.lk',
    password: 'Travel@123',
    role: 'user',
    joinedAt: '2026-03-10',
  },
];

const SEED_ENQUIRIES = [
  {
    id: 'enq-1',
    fullName: 'Claire Bennett',
    email: 'claire.bennett@example.co.uk',
    interest: 'Hill Country Adventure (5 Days)',
    themes: ['Scenic Rail', 'Boutique Coast'],
    message: 'Looking for a 5-day private itinerary covering Kandy, Nuwara Eliya, and Ella in July.',
    status: 'New',
    createdAt: '2026-12-04 09:40',
  },
  {
    id: 'enq-2',
    fullName: 'Kasun Perera',
    email: 'traveller@waylanka.lk',
    interest: 'Island Discovery (7 Days)',
    themes: ['Private Safari', 'Cultural Heritage'],
    message: 'Interested in Sigiriya, Yala safari, and Galle Fort for 2 guests.',
    status: 'Contacted',
    createdAt: '2026-12-03 16:15',
  },
];

const AuthContext = createContext(null);

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => loadStorage(USERS_KEY, SEED_USERS));
  const [currentUser, setCurrentUser] = useState(() => loadStorage(SESSION_KEY, null));
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [enquiries, setEnquiries] = useState(() => loadStorage(ENQUIRIES_KEY, SEED_ENQUIRIES));
  const [packages, setPackages] = useState(() => loadStorage(PACKAGES_KEY, defaultPackages));
  const [customPlaces, setCustomPlaces] = useState(() => loadStorage(CUSTOM_PLACES_KEY, []));

  const apiFetch = useCallback(
    async (endpoint, options = {}) => {
      const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      };
      const activeToken = options.token ?? token;
      if (activeToken) {
        headers.Authorization = `Bearer ${activeToken}`;
      }
      const res = await fetch(`${API_BASE}/${endpoint}`, {
        ...options,
        headers,
      });
      return res.json();
    },
    [token]
  );

  // Sync live PHP backend data on mount when VITE_API_BASE_URL is configured
  useEffect(() => {
    if (!API_BASE) return;

    apiFetch('packages.php')
      .then((data) => {
        if (data?.ok && Array.isArray(data.packages) && data.packages.length) {
          setPackages((prev) =>
            prev.map((localPkg) => {
              const remote = data.packages.find((rp) => rp.id === localPkg.id);
              return remote ? { ...localPkg, ...remote } : localPkg;
            })
          );
        }
      })
      .catch(() => {});

    apiFetch('places.php')
      .then((data) => {
        if (data?.ok && Array.isArray(data.places)) {
          setCustomPlaces(data.places);
        }
      })
      .catch(() => {});
  }, [apiFetch]);

  // Sync authenticated enquiries & users from PHP backend when signed in
  useEffect(() => {
    if (!API_BASE || !token || !currentUser) return;

    apiFetch('enquiries.php')
      .then((data) => {
        if (data?.ok && Array.isArray(data.enquiries)) {
          setEnquiries(data.enquiries);
        }
      })
      .catch(() => {});

    if (currentUser.role === 'admin') {
      apiFetch('auth.php?action=users')
        .then((data) => {
          if (data?.ok && Array.isArray(data.users)) {
            setUsers(data.users);
          }
        })
        .catch(() => {});
    }
  }, [apiFetch, token, currentUser]);

  // Local persistence fallback
  useEffect(() => {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(enquiries));
      localStorage.setItem(PACKAGES_KEY, JSON.stringify(packages));
      localStorage.setItem(CUSTOM_PLACES_KEY, JSON.stringify(customPlaces));
      if (currentUser) localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
      else localStorage.removeItem(SESSION_KEY);
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {}
  }, [users, currentUser, token, enquiries, packages, customPlaces]);

  const login = async (email, password) => {
    if (API_BASE) {
      try {
        const data = await apiFetch('auth.php?action=login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        if (!data.ok) return { ok: false, error: data.error || 'Login failed.' };
        setToken(data.token);
        setCurrentUser(data.user);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Could not reach PHP backend. Check VITE_API_BASE_URL.' };
      }
    }

    const cleanEmail = email.trim().toLowerCase();
    const found = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!found) {
      return { ok: false, error: 'Invalid email or password. Try the demo credentials below.' };
    }
    const safeSession = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
      joinedAt: found.joinedAt,
    };
    setCurrentUser(safeSession);
    return { ok: true, user: safeSession };
  };

  const register = async (name, email, password) => {
    if (API_BASE) {
      try {
        const data = await apiFetch('auth.php?action=register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password }),
        });
        if (!data.ok) return { ok: false, error: data.error || 'Registration failed.' };
        setToken(data.token);
        setCurrentUser(data.user);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Could not reach PHP backend. Check VITE_API_BASE_URL.' };
      }
    }

    const cleanEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password,
      role: 'user',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setUsers((prev) => [newUser, ...prev]);
    const safeSession = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      joinedAt: newUser.joinedAt,
    };
    setCurrentUser(safeSession);
    return { ok: true, user: safeSession };
  };

  const logout = async () => {
    if (API_BASE && token) {
      apiFetch('auth.php?action=logout', { method: 'POST' }).catch(() => {});
    }
    setToken('');
    setCurrentUser(null);
  };

  const addEnquiry = async (enquiry) => {
    if (API_BASE) {
      try {
        const data = await apiFetch('enquiries.php', {
          method: 'POST',
          body: JSON.stringify(enquiry),
        });
        if (data?.ok && data.enquiry) {
          setEnquiries((prev) => [data.enquiry, ...prev]);
          return;
        }
      } catch {}
    }

    const record = {
      id: `enq-${Date.now()}`,
      ...enquiry,
      status: 'New',
      createdAt: new Date().toLocaleString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setEnquiries((prev) => [record, ...prev]);
  };

  const updateEnquiryStatus = async (id, status) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    if (API_BASE) {
      apiFetch(`enquiries.php?id=${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }).catch(() => {});
    }
  };

  const deleteEnquiry = async (id) => {
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
    if (API_BASE) {
      apiFetch(`enquiries.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  const updatePackage = async (id, updates) => {
    setPackages((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    if (API_BASE) {
      apiFetch(`packages.php?id=${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      }).catch(() => {});
    }
  };

  const resetPackages = () => setPackages(defaultPackages);

  const addCustomPlace = async (placeEntry) => {
    if (API_BASE) {
      try {
        const data = await apiFetch('places.php', {
          method: 'POST',
          body: JSON.stringify(placeEntry),
        });
        if (data?.ok && data.place) {
          setCustomPlaces((prev) => [data.place, ...prev]);
          return;
        }
      } catch {}
    }
    setCustomPlaces((prev) => [{ id: `custom-${Date.now()}`, ...placeEntry }, ...prev]);
  };

  const deleteCustomPlace = async (id) => {
    setCustomPlaces((prev) => prev.filter((p) => p.id !== id));
    if (API_BASE) {
      apiFetch(`places.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isPhpConnected: Boolean(API_BASE),
        users,
        currentUser,
        enquiries,
        packages,
        customPlaces,
        login,
        register,
        logout,
        addEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
        updatePackage,
        resetPackages,
        addCustomPlace,
        deleteCustomPlace,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
