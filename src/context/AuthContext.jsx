import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { authAPI } from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem("auth_token");
    const userId = localStorage.getItem("user_id");

    if (!token || !userId) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await authAPI.getProfile(userId);

      setUser(data);
    } catch (err) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user_id");
      console.error("error: ", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);

    localStorage.setItem("auth_token", data.accessToken);

    localStorage.setItem("refresh_token", data.refreshToken);

    localStorage.setItem("user_id", data.user.sub);

    const defaultOrgId =
      data.user.organizationId || data.user.organization_id || null;

    if (defaultOrgId) {
      localStorage.setItem("organization_id", defaultOrgId);

      localStorage.setItem("active_organization_id", defaultOrgId);
    }

    // initialize organizations list
    const existingOrganizations = JSON.parse(
      localStorage.getItem("organizations") || "[]",
    );

    // user org object
    const defaultOrganization = {
      id: defaultOrgId,
      name:
        data.user.organizationName ||
        data.user.organization?.name ||
        "Default Organization",
    };

    // avoid duplicates
    const alreadyExists = existingOrganizations.some(
      (o) => o.id === defaultOrganization.id,
    );

    if (defaultOrganization.id && !alreadyExists) {
      localStorage.setItem(
        "organizations",
        JSON.stringify([...existingOrganizations, defaultOrganization]),
      );
    }

    setUser(data.user);

    return data;
  };

  //Register
  const register = async (data) => {
    const { data: res } = await authAPI.register(data);
    return res;
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.error("error: ", err);
    }

    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, register, refetch: fetchUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
