import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { ShopFeature } from './features/shop/ShopFeature';
import { ProductFeature } from './features/product/ProductFeature';
import { BusinessFeature } from './features/business/BusinessFeature';
import { IdentityFeature } from './features/identity/IdentityFeature';
import { PurchaseFeature } from './features/purchase/PurchaseFeature';
export function App() {
    return (_jsx(Router, { children: _jsx(MainLayout, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "shop", element: _jsx(ShopFeature, {}) }), _jsx(Route, { path: "product", element: _jsx(ProductFeature, {}) }), _jsx(Route, { path: "business", element: _jsx(BusinessFeature, {}) }), _jsx(Route, { path: "identity", element: _jsx(IdentityFeature, {}) }), _jsx(Route, { path: "purchase", element: _jsx(PurchaseFeature, {}) })] }) }) }));
}
//# sourceMappingURL=App.js.map