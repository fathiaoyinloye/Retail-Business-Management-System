import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { ShopFeature } from './features/shop/ShopFeature';
import { ProductFeature } from './features/product/ProductFeature';
import { BusinessFeature } from './features/business/BusinessFeature';
import { IdentityFeature } from './features/identity/IdentityFeature';
import { InventoryFeature } from './features/inventory/InventoryFeature';
import { PurchaseFeature } from './features/purchase/PurchaseFeature';
import { useAuth } from './hooks/useAuth';
/** Gate for every authenticated screen: waits for the session check, then
 *  either renders the app shell or bounces to the sign-in screen (401/expiry). */
const RequireAuth = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    if (loading) {
        return (_jsx("div", { className: "page", children: _jsx("div", { className: "loading", role: "status", children: "Checking your session\u2026" }) }));
    }
    if (!isAuthenticated) {
        return _jsx(Navigate, { to: "/identity", replace: true });
    }
    return _jsx(_Fragment, { children: children });
};
export function App() {
    return (_jsx(Router, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/identity", element: _jsx(IdentityFeature, {}) }), _jsx(Route, { path: "/*", element: _jsx(RequireAuth, { children: _jsx(MainLayout, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(Navigate, { to: "/business", replace: true }) }), _jsx(Route, { path: "business", element: _jsx(BusinessFeature, {}) }), _jsx(Route, { path: "shop", element: _jsx(ShopFeature, {}) }), _jsx(Route, { path: "product", element: _jsx(ProductFeature, {}) }), _jsx(Route, { path: "inventory", element: _jsx(InventoryFeature, {}) }), _jsx(Route, { path: "purchase", element: _jsx(PurchaseFeature, {}) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/business", replace: true }) })] }) }) }) })] }) }));
}
//# sourceMappingURL=App.js.map