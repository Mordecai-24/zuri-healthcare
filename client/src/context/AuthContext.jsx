import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("zuri_token");

        if (!token) {
            setLoading(false);
            return;
        }

        const loadUser = async () => {
            try {
                const response = await api("/auth/me");
                setUser(response.user);
            } catch (error) {
                localStorage.removeItem("zuri_token");
                localStorage.removeItem("zuri_user");
            } finally {
                setLoading(false);
            }
        };

        loadUser();
    }, []);

    const login = async (email, password) => {
        const response = await api("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });

        localStorage.setItem("zuri_token", response.token);
        localStorage.setItem("zuri_user", JSON.stringify(response.user));

        setUser(response.user);

        return response.user;
    };

    const logout = () => {
        localStorage.removeItem("zuri_token");
        localStorage.removeItem("zuri_user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                setUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};