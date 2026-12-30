import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, fetchSession } from './api';
import { ApiError } from '../../utils/fetchWithCookies';
export const IdentityFeature = () => {
    const navigate = useNavigate();
    const [checkingSession, setCheckingSession] = useState(true);
    const [authenticated, setAuthenticated] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [user, setUser] = useState(null);
    // Check the current session on mount (also handles session expiry on re-entry).
    useEffect(() => {
        let cancelled = false;
        fetchSession()
            .then((data) => {
            if (cancelled)
                return;
            if (data && data.authenticated) {
                setAuthenticated(true);
                setUser(data.user || null);
                navigate('/business', { replace: true });
            }
        })
            .catch(() => {
            // 401/404/5xx all mean "no usable session" — show the sign-in form.
            if (!cancelled) {
                setAuthenticated(false);
                setUser(null);
            }
        })
            .finally(() => {
            if (!cancelled)
                setCheckingSession(false);
        });
        return () => {
            cancelled = true;
        };
    }, [navigate]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username.trim() || !password) {
            setError('Username and password are required');
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            await login({ username: username.trim(), password });
            // Re-check the session so the UI reflects what the backend actually established.
            const session = await fetchSession().catch(() => null);
            // fetchSession already returns parsed data via apiRequest
            const data = session;
            if (data && data.authenticated) {
                setAuthenticated(true);
                setUser(data.user || null);
                setPassword('');
                navigate('/business', { replace: true });
            }
            else {
                setError('Sign-in did not establish a session. Please try again.');
            }
        }
        catch (err) {
            const message = err instanceof ApiError
                ? err.message
                : 'Unable to connect to the server. Please try again later.';
            setError(message);
        }
        finally {
            setSubmitting(false);
        }
    };
    if (checkingSession) {
        return (_jsx("div", { className: "page", children: _jsx("div", { className: "loading", role: "status", children: "Checking your session\u2026" }) }));
    }
    if (authenticated) {
        return (_jsxs("div", { className: "center-screen", children: [_jsx("h2", { className: "section-title", children: "You are signed in" }), _jsx("p", { className: "muted", children: "Redirecting to your workspace\u2026" })] }));
    }
    return (_jsxs("div", { className: "center-screen", children: [_jsx("h2", { className: "section-title", children: "Sign In" }), _jsx("p", { className: "caption mb-4", children: "This application uses cookie-based session authentication (HttpOnly, Secure, SameSite=Lax)." }), _jsxs("form", { className: "form", onSubmit: handleSubmit, noValidate: true, children: [_jsxs("div", { className: "form-group", children: [_jsxs("label", { className: "label", htmlFor: "login-username", children: ["Username ", _jsx("span", { className: "required", children: "*" })] }), _jsx("input", { id: "login-username", className: "input", type: "text", value: username, onChange: (e) => setUsername(e.target.value), placeholder: "Enter username", autoComplete: "username", disabled: submitting, required: true })] }), _jsxs("div", { className: "form-group", children: [_jsxs("label", { className: "label", htmlFor: "login-password", children: ["Password ", _jsx("span", { className: "required", children: "*" })] }), _jsx("input", { id: "login-password", className: "input", type: "password", value: password, onChange: (e) => setPassword(e.target.value), placeholder: "Enter password", autoComplete: "current-password", disabled: submitting, required: true })] }), _jsx("button", { type: "submit", className: "btn btn-primary btn-block", disabled: submitting, children: submitting ? 'Signing in…' : 'Sign In' })] }), error && (_jsx("div", { className: "alert alert-error", role: "alert", children: error }))] }));
};
//# sourceMappingURL=IdentityFeature.js.map