import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Supplier State
  const [token, setToken] = useState(() => localStorage.getItem('struct_auth_token'));
  const [owner, setOwner] = useState(() => {
    try {
      const saved = localStorage.getItem('struct_auth_owner');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Buyer User State
  const [userToken, setUserToken] = useState(() => localStorage.getItem('buildplus_user_token'));
  const [buyerUser, setBuyerUser] = useState(() => {
    try {
      const saved = localStorage.getItem('buildplus_buyer_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Admin Session State
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('buildplus_admin_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Sync cross-tab changes
  useEffect(() => {
    const handleAuthChange = () => {
      setToken(localStorage.getItem('struct_auth_token'));
      try {
        const savedOwner = localStorage.getItem('struct_auth_owner');
        setOwner(savedOwner ? JSON.parse(savedOwner) : null);
      } catch {
        setOwner(null);
      }

      setUserToken(localStorage.getItem('buildplus_user_token'));
      try {
        const savedUser = localStorage.getItem('buildplus_buyer_user');
        setBuyerUser(savedUser ? JSON.parse(savedUser) : null);
      } catch {
        setBuyerUser(null);
      }

      try {
        const savedAdmin = localStorage.getItem('buildplus_admin_session');
        setAdmin(savedAdmin ? JSON.parse(savedAdmin) : null);
      } catch {
        setAdmin(null);
      }
    };

    window.addEventListener('storage', handleAuthChange);
    return () => window.removeEventListener('storage', handleAuthChange);
  }, []);

  // --- Supplier Methods ---
  const loginSupplier = async (email, password) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: jwtToken, owner: ownerData } = res.data;

      // Enforce single active role: clear any existing buyer session
      localStorage.removeItem('buildplus_user_token');
      localStorage.removeItem('buildplus_buyer_user');
      setUserToken(null);
      setBuyerUser(null);

      localStorage.setItem('struct_auth_token', jwtToken);
      localStorage.setItem('struct_auth_owner', JSON.stringify(ownerData));
      setToken(jwtToken);
      setOwner(ownerData);
      return { success: true, owner: ownerData };
    } catch (err) {
      const message = err.response?.data?.message || 'Supplier authentication failed.';
      setAuthError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const registerSupplier = async (supplierData) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/register', supplierData);
      const { token: jwtToken, owner: ownerData } = res.data;

      // Enforce single active role: clear any existing buyer session
      localStorage.removeItem('buildplus_user_token');
      localStorage.removeItem('buildplus_buyer_user');
      setUserToken(null);
      setBuyerUser(null);

      localStorage.setItem('struct_auth_token', jwtToken);
      localStorage.setItem('struct_auth_owner', JSON.stringify(ownerData));
      setToken(jwtToken);
      setOwner(ownerData);
      return { success: true, owner: ownerData };
    } catch (err) {
      const message = err.response?.data?.message || 'Supplier registration failed.';
      setAuthError(message);
      return { success: false, message, errors: err.response?.data?.errors };
    } finally {
      setLoading(false);
    }
  };

  const logoutSupplier = () => {
    localStorage.removeItem('struct_auth_token');
    localStorage.removeItem('struct_auth_owner');
    setToken(null);
    setOwner(null);
  };

  // --- Buyer / User Methods ---
  const loginUser = async (email, password) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/user/login', { email, password });
      const { token: jwtToken, user: userData } = res.data;

      // Enforce single active role: clear any existing supplier session
      localStorage.removeItem('struct_auth_token');
      localStorage.removeItem('struct_auth_owner');
      setToken(null);
      setOwner(null);

      localStorage.setItem('buildplus_user_token', jwtToken);
      localStorage.setItem('buildplus_buyer_user', JSON.stringify(userData));
      setUserToken(jwtToken);
      setBuyerUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      const message = err.response?.data?.message || 'User login failed. Please check your credentials.';
      setAuthError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (userData) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/user/register', userData);
      const { token: jwtToken, user: createdUser } = res.data;

      // Enforce single active role: clear any existing supplier session
      localStorage.removeItem('struct_auth_token');
      localStorage.removeItem('struct_auth_owner');
      setToken(null);
      setOwner(null);

      localStorage.setItem('buildplus_user_token', jwtToken);
      localStorage.setItem('buildplus_buyer_user', JSON.stringify(createdUser));
      setUserToken(jwtToken);
      setBuyerUser(createdUser);
      return { success: true, user: createdUser };
    } catch (err) {
      const message = err.response?.data?.message || 'User registration failed.';
      setAuthError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = () => {
    localStorage.removeItem('buildplus_user_token');
    localStorage.removeItem('buildplus_buyer_user');
    setUserToken(null);
    setBuyerUser(null);
  };

  const updateSupplierProfile = async (profileData) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.put('/auth/profile', profileData);
      if (res.data?.success && res.data?.owner) {
        localStorage.setItem('struct_auth_owner', JSON.stringify(res.data.owner));
        setOwner(res.data.owner);
        return { success: true, owner: res.data.owner };
      }
      return { success: false, message: 'Failed to update profile.' };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update supplier profile.';
      setAuthError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const updateUserProfile = async (profileData) => {
    setLoading(true);
    setAuthError(null);
    try {
      const activeUserToken = userToken || localStorage.getItem('buildplus_user_token');
      const res = await api.put('/auth/user/profile', profileData, {
        headers: activeUserToken ? { Authorization: `Bearer ${activeUserToken}` } : {},
      });
      if (res.data?.success && res.data?.user) {
        localStorage.setItem('buildplus_buyer_user', JSON.stringify(res.data.user));
        setBuyerUser(res.data.user);
        return { success: true, user: res.data.user };
      }
      return { success: false, message: 'Failed to update profile.' };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update user profile.';
      setAuthError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const loginWithWhatsApp = async ({ phone, accountType = 'buyer', fullName = '', preferredCity = 'Bhilai' }) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/whatsapp-login', {
        phone,
        accountType,
        fullName,
        preferredCity,
      });

      if (accountType === 'supplier' && res.data?.owner) {
        localStorage.removeItem('buildplus_user_token');
        localStorage.removeItem('buildplus_buyer_user');
        setUserToken(null);
        setBuyerUser(null);

        localStorage.setItem('struct_auth_token', res.data.token);
        localStorage.setItem('struct_auth_owner', JSON.stringify(res.data.owner));
        setToken(res.data.token);
        setOwner(res.data.owner);
        return { success: true, owner: res.data.owner };
      }

      if (res.data?.user) {
        localStorage.removeItem('struct_auth_token');
        localStorage.removeItem('struct_auth_owner');
        setToken(null);
        setOwner(null);

        localStorage.setItem('buildplus_user_token', res.data.token);
        localStorage.setItem('buildplus_buyer_user', JSON.stringify(res.data.user));
        setUserToken(res.data.token);
        setBuyerUser(res.data.user);
        return { success: true, user: res.data.user };
      }

      return { success: false, message: 'WhatsApp authentication failed.' };
    } catch (err) {
      const message = err.response?.data?.message || 'WhatsApp login failed.';
      setAuthError(message);
      return {
        success: false,
        message,
        needsRegistration: Boolean(err.response?.data?.needsRegistration),
      };
    } finally {
      setLoading(false);
    }
  };
  // --- Admin Secret Login Methods ---
  const loginAdmin = async (secretKey, username = 'admin@buildplus.cg') => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/admin/login', { secretKey, username });
      if (res.data?.success && res.data?.token) {
        const adminSession = res.data.admin || {
          role: 'SUPER_ADMIN',
          username,
          sessionStart: new Date().toISOString(),
        };
        localStorage.setItem('buildplus_admin_token', res.data.token);
        localStorage.setItem('buildplus_admin_session', JSON.stringify(adminSession));
        setAdmin(adminSession);
        return { success: true, admin: adminSession, token: res.data.token };
      }
      return { success: false, message: 'Invalid Admin Secret Key.' };
    } catch (err) {
      const message = err.response?.data?.message || 'Invalid Admin Secret Key.';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logoutAdmin = () => {
    localStorage.removeItem('buildplus_admin_token');
    localStorage.removeItem('buildplus_admin_session');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        // Supplier
        token,
        owner,
        isAuthenticated: !!token && !!owner,
        isSupplierAuthenticated: !!token && !!owner,
        login: loginSupplier,
        register: registerSupplier,
        logout: logoutSupplier,
        loginSupplier,
        registerSupplier,
        logoutSupplier,
        updateSupplierProfile,

        // User / Buyer
        userToken,
        buyerUser,
        isUserAuthenticated: !!buyerUser,
        loginUser,
        registerUser,
        logoutUser,
        updateUserProfile,
        loginWithWhatsApp,

        // Admin
        admin,
        isAdminAuthenticated: !!admin,
        loginAdmin,
        logoutAdmin,

        // Shared
        loading,
        authError,
        setAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
