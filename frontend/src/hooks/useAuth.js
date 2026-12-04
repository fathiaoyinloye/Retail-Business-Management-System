import { useState, useEffect } from 'react';
export const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    useEffect(() => {
        // TODO: Check authentication status from cookies/backend
        const checkAuth = async () => {
            // Authentication status will be determined by cookie session
        };
        checkAuth();
    }, []);
    return { isAuthenticated, user };
};
//# sourceMappingURL=useAuth.js.map