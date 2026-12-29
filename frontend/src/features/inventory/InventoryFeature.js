import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { fetchCurrentStock, recordOpeningStock } from '@/features/inventory/api';
export const InventoryFeature = () => {
    const [shopId, setShopId] = useState(null);
    const [productId, setProductId] = useState(null);
    const [variationId, setVariationId] = useState(null);
    const [quantity, setQuantity] = useState(0);
    const [userId, setUserId] = useState(1); // Default user, would come from auth
    const [currentStock, setCurrentStock] = useState(null);
    const [stockMovements, setStockMovements] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [products, setProducts] = useState([]);
    // Fetch current stock when shop changes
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
    // Fetch products when shop changes
    useEffect(() => {
        if (shopId !== null) {
            fetchCurrentStock(shopId, 0).then(data => {
                // In a full implementation, would fetch products from a dedicated endpoint
                // For now, use a minimal set based on what's available
                const productData = Array.isArray(data) ? data : [data].filter(d => d !== null);
                setProducts(productData.map((p) => ({ productId: p.productId, name: p.productId })));
                setLoading(false);
            }).catch(err => {
                setError('Failed to fetch products');
                setLoading(false);
            });
        }
        else {
            setProducts([]);
        }
    }, [shopId]);
    const handleOpenStockSubmit = () => {
        if (!shopId || !productId || quantity <= 0) {
            setError('Please fill in all required fields: shop, product, and valid quantity');
            return;
        }
        setLoading(true);
        setError(null);
        setSuccess(null);
        recordOpeningStock(shopId, productId, quantity, userId, variationId ?? undefined).then(data => {
            setSuccess('Opening stock recorded successfully!');
            setQuantity(0);
            setLoading(false);
            // Refresh current stock
            fetchCurrentStock(shopId, productId).then(data => setCurrentStock(data instanceof Array ? data[0] : data));
        }).catch(err => {
            setError('Failed to record opening stock: ' + (err.message || err));
            setLoading(false);
        });
    };
    const handleViewMovements = () => {
        if (!shopId)
            return;
        setLoading(true);
        fetchCurrentStock(shopId, 0).then(data => {
            // In a full implementation, would fetch stock movements separately
            setStockMovements([]);
            setLoading(false);
        }).catch(err => {
            setError('Failed to fetch stock movements');
            setLoading(false);
        });
    };
    return (_jsxs("div", { className: "inventory-feature", children: [_jsx("h2", { children: "Inventory Management" }), _jsxs("div", { className: "form-group", children: [_jsx("label", { children: "Shop:" }), _jsxs("select", { onChange: (e) => {
                            const newShopId = parseInt(e.target.value, 10);
                            setShopId(newShopId);
                            setProductId(null);
                            setVariationId(null);
                            setQuantity(0);
                            setCurrentStock(null);
                            setStockMovements([]);
                        }, children: [_jsx("option", { value: "", children: "-- Select Shop --" }), _jsx("option", { value: "1", children: "Shop 1" }), _jsx("option", { value: "2", children: "Shop 2" }), _jsx("option", { value: "3", children: "Shop 3" })] })] }), _jsxs("div", { className: "form-group", children: [_jsx("label", { children: "Product:" }), _jsxs("select", { onChange: (e) => {
                            const newProductId = parseInt(e.target.value, 10);
                            setProductId(newProductId);
                            setVariationId(null);
                            setQuantity(0);
                        }, children: [_jsx("option", { value: "", children: "-- Select Product --" }), products.map((p) => (_jsx("option", { value: p.productId, children: p.name }, p.productId)))] })] }), productId !== null ? (_jsxs("div", { className: "form-group", children: [_jsx("label", { children: "Variation:" }), _jsxs("select", { onChange: (e) => {
                            const newVariationId = parseInt(e.target.value, 10);
                            setVariationId(newVariationId === 0 ? null : newVariationId);
                            setQuantity(0);
                        }, children: [_jsx("option", { value: "", children: "-- Select Variation --" }), _jsx("option", { value: "1", children: "Variation 1" }), _jsx("option", { value: "2", children: "Variation 2" }), _jsx("option", { value: "", children: "No Variation" })] })] })) : (_jsxs("div", { className: "form-group", children: [_jsx("label", { children: "Variation:" }), _jsx("select", { children: _jsx("option", { value: "", children: "-- No Product Selected --" }) })] })), _jsxs("div", { className: "form-group", children: [_jsx("label", { children: "Initial Quantity:" }), _jsx("input", { type: "number", value: quantity, onChange: (e) => setQuantity(parseInt(e.target.value, 10) || 0), min: "0", disabled: loading })] }), _jsx("button", { onClick: handleOpenStockSubmit, disabled: loading || !shopId || !productId, className: "btn-primary", children: loading ? 'Recording...' : 'Record Opening Stock' }), error && (_jsx("div", { className: "error-message", children: error })), success && (_jsx("div", { className: "success-message", children: success })), currentStock && (_jsxs("div", { className: "stock-balance", children: [_jsx("h3", { children: "Current Stock Balance" }), _jsxs("p", { children: ["Product: ", currentStock.productId] }), _jsxs("p", { children: ["Quantity: ", currentStock.quantity] }), _jsxs("p", { children: ["Last Updated: ", currentStock.lastUpdated ? new Date(currentStock.lastUpdated).toLocaleString() : 'N/A'] })] })), _jsxs("div", { className: "stock-ledger", children: [_jsx("h3", { children: "Stock Movement Ledger" }), loading ? (_jsx("p", { children: "Loading movements..." })) : stockMovements.length === 0 ? (_jsx("p", { children: "No stock movements recorded." })) : (_jsx("ul", { children: stockMovements.map((sm, idx) => (_jsxs("li", { children: [sm.reason, ": delta=", sm.deltaQuantity, ", user=", sm.userId, ", at=", sm.createdAt] }, idx))) }))] }), _jsx("button", { onClick: handleViewMovements, disabled: loading, className: "btn-secondary", children: "View Stock Movements" })] }));
};
//# sourceMappingURL=InventoryFeature.js.map