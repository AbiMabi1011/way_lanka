import { createContext, useContext, useState, useEffect } from 'react';
import { travelPackages as defaultPackages } from '../data/packages';

const USERS_KEY = 'waylanka_users_v1';
const SESSION_KEY = 'waylanka_session_v1';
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
  const [enquiries, setEnquiries] = useState(() => loadStorage(ENQUIRIES_KEY, SEED_ENQUIRIES));
  const [packages, setPackages] = useState(() => loadStorage(PACKAGES_KEY, defaultPackages));
  const [customPlaces, setCustomPlaces] = useState(() => loadStorage(CUSTOM_PLACES_KEY, []));

  useEffect(() => {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {}
  }, [users]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {}
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(enquiries));
    } catch {}
  }, [enquiries]);

  useEffect(() => {
    try {
      localStorage.setItem(PACKAGES_KEY, JSON.stringify(packages));
    } catch {}
  }, [packages]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_PLACES_KEY, JSON.stringify(customPlaces));
    } catch {}
  }, [customPlaces]);

  const login = (email, password) => {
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

  const register = (name, email, password) => {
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

  const logout = () => setCurrentUser(null);

  const addEnquiry = (enquiry) => {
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

  const updateEnquiryStatus = (id, status) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  };

  const deleteEnquiry = (id) => {
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
  };

  const updatePackage = (id, updates) => {
    setPackages((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const resetPackages = () => setPackages(defaultPackages);

  const addCustomPlace = (placeEntry) => {
    setCustomPlaces((prev) => [
      { id: `custom-${Date.now()}`, ...placeEntry },
      ...prev,
    ]);
  };

  const deleteCustomPlace = (id) => {
    setCustomPlaces((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <AuthContext.Provider
      value={{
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
