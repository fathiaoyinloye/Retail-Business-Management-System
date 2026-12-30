import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { fetchCurrentStock, fetchStockMovements } from '@/features/inventory/api';
export const ReportingFeature = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, role } = useAuth();
    const [currentStock, setCurrentStock] = useState(null);
    const [stockMovements, setStockMovements] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [shopId, setShopId] = useState(null);
    // Load current stock when shop changes
    useEffect(() => {
        if (shopId !== null) {
            setLoading(true);
            setError(null);
            fetchCurrentStock(shopId, 0).then(data => {
                setCurrentStock(data instanceof Array ? data[0] : data);
                setLoading(false);
            }).catch(err => {
                setError('Failed to fetch current stock');
                setLoading(false);
            });
        }
    }, [shopId]);
    // Load stock movements
    useEffect(() => {
        if (shopId !== null) {
            setLoading(true);
            fetchStockMovements(shopId, 0).then(data => {
                setStockMovements(data instanceof Array ? data : []);
                setLoading(false);
            }).catch(err => {
                setError('Failed to fetch stock movements');
                setLoading(false);
            });
        }
    }, [shopId]);
    return (_jsx("div", { className: "app", children: _jsxs("main", { className: "app-body", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h2", { className: "text-xl font-bold mb-4", children: "Inventory Reports" }), isAuthenticated ? (_jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-sm font-medium text-main-text mb-2", children: "Shop:" }), _jsxs("select", { onChange: (e) => setShopId(parseInt(e.target.value, 10)), disabled: loading, className: "flex rounded-md border-2 border-border w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed", children: [_jsx("option", { value: "", children: "-- Select Shop --" }), _jsx("option", { value: "1", children: "Shop 1" }), _jsx("option", { value: "2", children: "Shop 2" })] })] })) : (_jsx("p", { className: "text-muted-text", children: "Please sign in to view reports" })), _jsxs("div", { children: [_jsx("h3", { children: "Current Stock" }), loading ? (_jsx("p", { children: "Loading current stock..." })) : currentStock ? (_jsxs("div", { className: "p-3 rounded-md bg-blue-50 border border-blue-200", children: [_jsxs("p", { children: ["Product: ", currentStock.productId] }), _jsxs("p", { children: ["Quantity: ", currentStock.quantity] }), _jsxs("p", { children: ["Last Updated: ", currentStock.lastUpdated ? new Date(currentStock.lastUpdated).toLocaleString() : 'N/A'] })] })) : (_jsx("p", { className: "text-muted-text", children: "No stock data available." }))] }), _jsxs("div", { children: [_jsx("h3", { children: "Stock Movement Ledger" }), loading ? (_jsx("p", { children: "Loading movements..." })) : stockMovements.length === 0 ? (_jsx("p", { children: "No stock movements recorded." })) : (_jsx("ul", { children: stockMovements.map((sm, idx) => (_jsxs("li", { children: [_jsx("strong", { children: "Reason:" }), " ", sm.reason, _jsx("strong", { children: "Delta:" }), " ", sm.deltaQuantity, _jsx("strong", { children: "User:" }), " ", sm.userId] }, idx))) }))] })] }), error && (_jsx("div", { className: "mt-4 p-3 rounded-md bg-red-100 border border-red-200 text-sm text-red-800", children: error }))] }) }));
};
//# sourceMappingURL=ReportingFeature.js.map