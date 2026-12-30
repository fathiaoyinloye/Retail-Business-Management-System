import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useNavigate, useParams, Navigate, Routes, Route } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { fetchBusinesses, fetchBusiness, fetchShopsByBusiness, createBusiness } from '@/features/business/api';
export const BusinessFeature = () => {
    // Sub-component definitions (function declarations for hoisting)
    const BusinessDashboard = () => {
        const { user, isAuthenticated, role } = useAuth();
        const { businessId } = useParams();
        if (!isAuthenticated || !businessId) {
            return _jsx(Navigate, { to: "/business", replace: true });
        }
        return (_jsxs("section", { className: "section", children: [_jsx("h2", { className: "page-title", children: "Business Dashboard" }), role === 'OWNER' ? (_jsxs("div", { className: "row stack-3", children: [_jsxs("div", { children: [_jsx("h3", { children: "Businesses" }), _jsx("button", { className: "btn btn-secondary mb-3", onClick: () => navigate('/businesses', { replace: true }), children: "Manage Businesses" }), businesses.map((b) => (_jsx("div", { className: "banner", onClick: () => handleSelectBusiness(b.businessId), children: _jsx("span", { children: b.name }) }, b.businessId)))] }), _jsxs("div", { children: [_jsx("h3", { children: "Shops" }), _jsx("button", { className: "btn btn-secondary mb-3", onClick: () => navigate('/businesses/new', { replace: true }), children: "Create Business" })] })] })) : (_jsxs("div", { children: [_jsxs("h3", { children: ["Business: ", selectedBusiness?.name] }), _jsx("p", { className: "muted", children: "Shop management restricted to Business Owners." })] }))] }));
    };
    const BusinessesList = () => {
        const { user, isAuthenticated, role } = useAuth();
        if (!isAuthenticated || role !== 'OWNER') {
            return _jsx(Navigate, { to: "/business/dashboard", replace: true });
        }
        return (_jsxs("section", { className: "section", children: [_jsx("h2", { className: "page-title", children: "Businesses" }), _jsx("button", { className: "btn btn-primary mb-3", onClick: () => navigate('/businesses/new', { replace: true }), children: "Create Business" }), _jsxs("div", { children: [businesses.map((b) => (_jsx("div", { className: "banner", onClick: () => handleSelectBusiness(b.businessId), children: _jsx("span", { children: b.name }) }, b.businessId))), businesses.length === 0 && (_jsx("p", { className: "muted", children: "No businesses found." }))] })] }));
    };
    const ShopDetail = () => {
        const { user, isAuthenticated, role } = useAuth();
        const { shopId } = useParams();
        if (!isAuthenticated || !shopId) {
            return _jsx(Navigate, { to: "/business", replace: true });
        }
        return (_jsxs("section", { className: "section", children: [_jsx("h2", { className: "page-title", children: "Shop Detail" }), _jsxs("div", { children: [_jsxs("h3", { children: ["Shop: ", shopId] }), _jsx("p", { className: "muted", children: "Shop details are under development." })] })] }));
    };
    const BusinessForm = () => {
        const { user, isAuthenticated, role } = useAuth();
        if (!isAuthenticated || role !== 'OWNER') {
            return _jsx(Navigate, { to: "/business/dashboard", replace: true });
        }
        return (_jsxs("section", { className: "section", children: [_jsx("h2", { className: "page-title", children: "Create Business" }), _jsxs("form", { onSubmit: (e) => {
                        e.preventDefault();
                        handleCreateBusiness();
                    }, children: [_jsxs("div", { className: "form-group", children: [_jsxs("label", { className: "label", children: ["Business Name ", _jsx("span", { className: "required", children: "*" })] }), _jsx("input", { type: "text", value: newBusinessName, onChange: (e) => setNewBusinessName(e.target.value), placeholder: "Enter business name", required: true, className: "input" })] }), _jsx("button", { type: "submit", className: "btn btn-primary", children: "Create Business" }), _jsx("button", { type: "button", className: "btn btn-secondary", onClick: () => navigate('/business/dashboard', { replace: true }), children: "Cancel" })] })] }));
    };
    const navigate = useNavigate();
    const { businessId } = useParams();
    const { user, isAuthenticated, role } = useAuth();
    const [businesses, setBusinesses] = useState([]);
    const [shops, setShops] = useState([]);
    const [selectedBusiness, setSelectedBusiness] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [newBusinessName, setNewBusinessName] = useState('');
    // Load businesses on mount
    useEffect(() => {
        setLoading(true);
        setError(null);
        if (role === 'OWNER') {
            fetchBusinesses().then(data => {
                setBusinesses(data);
                setLoading(false);
            }, err => {
                setError('Failed to load businesses');
                setLoading(false);
            });
        }
        else {
            // Manager/Employee - try to load their assigned business
            if (businessId) {
                const parsedId = Number(businessId);
                fetchBusiness(parsedId).then(data => {
                    setSelectedBusiness(data);
                    setShops([]);
                    fetchShopsByBusiness(parsedId).then(s => setShops(s), err => setError('Failed to load shops'));
                    setLoading(false);
                }, err => {
                    setError('Failed to load business');
                    setLoading(false);
                });
            }
            else {
                setLoading(false);
            }
        }
    }, [role, Number(businessId)]);
    const handleCreateBusiness = async () => {
        if (!newBusinessName.trim())
            return;
        setLoading(true);
        setError(null);
        try {
            const business = await createBusiness(newBusinessName.trim());
            setBusinesses(prev => [...prev, business]);
            setNewBusinessName('');
            setSelectedBusiness(business);
            setShops([]);
        }
        catch (err) {
            setError('Failed to create business');
        }
        finally {
            setLoading(false);
        }
    };
    const handleSelectBusiness = (bid) => {
        setSelectedBusiness(businesses.find(b => b.businessId === bid) || null);
        setShops([]);
        if (selectedBusiness) {
            fetchShopsByBusiness(selectedBusiness.businessId).then(s => setShops(s), err => setError('Failed to load shops'));
        }
    };
    if (!isAuthenticated) {
        return _jsx(Navigate, { to: "/identity", replace: true });
    }
    return (_jsx("div", { className: "app", children: _jsx("main", { className: "app-body", children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(Navigate, { to: "/business/dashboard", replace: true }) }), _jsx(Route, { path: "dashboard", element: _jsx(BusinessDashboard, {}) }), _jsx(Route, { path: "businesses", element: _jsx(BusinessesList, {}) }), _jsx(Route, { path: "businesses/new", element: _jsx(BusinessForm, {}) }), _jsx(Route, { path: "shop/:shopId", element: _jsx(ShopDetail, {}) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/business/dashboard", replace: true }) })] }) }) }));
};
//# sourceMappingURL=BusinessFeature.js.map