import { createContext, useEffect, useState } from 'react';

export const AuthContext = createContext(null);

const DEMO_USER = {
  name: 'AutoCare User',
  email: 'demo@autocare.com',
  password: 'AutoCare@123',
};

const USERS_KEY = 'automate-users';
const SESSION_KEY = 'autocare-user';

const getSavedUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = sessionStorage.getItem(SESSION_KEY);

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        sessionStorage.removeItem(SESSION_KEY);
      }
    }

    setLoading(false);
  }, []);

  const login = (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();

    // Existing demo account
    if (
      normalizedEmail === DEMO_USER.email &&
      password === DEMO_USER.password
    ) {
      const userData = {
        name: DEMO_USER.name,
        email: DEMO_USER.email,
      };

      sessionStorage.setItem(SESSION_KEY, JSON.stringify(userData));
      setUser(userData);

      return { success: true };
    }

    // Registered accounts
    const users = getSavedUsers();

    const matchedUser = users.find(
      (savedUser) =>
        savedUser.email === normalizedEmail &&
        savedUser.password === password
    );

    if (!matchedUser) {
      return {
        success: false,
        message: 'Invalid email or password.',
      };
    }

    const userData = {
      name: matchedUser.name,
      email: matchedUser.email,
    };

    sessionStorage.setItem(SESSION_KEY, JSON.stringify(userData));
    setUser(userData);

    return { success: true };
  };

  const register = (name, email, password) => {
    const normalizedEmail = email.trim().toLowerCase();

    const users = getSavedUsers();

    const emailExists =
      normalizedEmail === DEMO_USER.email ||
      users.some((savedUser) => savedUser.email === normalizedEmail);

    if (emailExists) {
      return {
        success: false,
        message: 'An account with this email already exists.',
      };
    }

    const newUser = {
      name: name.trim(),
      email: normalizedEmail,
      password,
    };

    users.push(newUser);

    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    return { success: true };
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};