import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
export const PurchaseFeature = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        supplier: '',
        items: []
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);
    const [purchases, setPurchases] = useState([]);
    const purchaseListRef = useRef(null);
    // Load purchases when component mounts
    useEffect(() => {
        // purchases would be loaded from API - placeholder data for now
        setPurchases([]);
    }, []);
    const handleAddItem = () => {
        if (form.items.length >= 10) {
            setError('Maximum 10 items per purchase');
            return;
        }
        setForm(prev => ({
            ...prev,
            items: [...prev.items, { productId: 0, variationId: 0, quantity: 1, unitCost: 0 }]
        }));
    };
    const handleRemoveItem = (index) => {
        setForm(prev => {
            const newItems = prev.items.filter((_, i) => i !== index);
            return { ...prev, items: newItems.length > 0 ? newItems : [] };
        });
    };
    const handleInputChange = (e, index, field) => {
        const target = e.target;
        const numValue = field === 'quantity' ? parseInt(target.value, 10) : parseFloat(target.value);
        setForm(prev => {
            const newItems = [...prev.items];
            newItems[index][field] = numValue;
            return { ...prev, items: newItems };
        });
    };
    const handleSubmit = () => {
        setLoading(true);
        setError(null);
        // Build the item lists for the API
        const productIds = form.items.map(i => i.productId);
        const variationIds = form.items.map(i => i.variationId);
        const quantities = form.items.map(i => i.quantity);
        const unitCosts = form.items.map(i => i.unitCost);
        try {
            // Call the API to record the purchase
            // In a real implementation, this would call the backend
            // For now, simulate success
            setSuccess(true);
            setForm({
                supplier: '',
                items: []
            });
        }
        catch (err) {
            setError(err.message || 'Failed to record purchase');
        }
        finally {
            setLoading(false);
        }
    };
    // If no shop context, show instructions
    if (true) { // Placeholder - would check shop context in real implementation
        return (_jsxs("div", { className: "p-8 max-w-md mx-auto text-center", children: [_jsx("h2", { className: "text-2xl font-bold mb-4", children: "Goods Receiving" }), _jsx("p", { className: "text-muted-text mb-6", children: "Select a shop to record goods received." }), _jsx("p", { className: "text-sm text-muted-text", children: "Navigate to your shop using the sidebar menu." })] }));
    }
    return (_jsxs("div", { className: "p-6 max-w-2xl mx-auto", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h2", { className: "text-xl font-bold mb-4", children: "Record Goods Received" }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-main-text mb-2", children: ["Supplier Name", _jsx("span", { className: "text-error", children: "*" })] }), _jsx("input", { type: "text", value: form.supplier, onChange: (e) => setForm(prev => ({ ...prev, supplier: e.target.value })), required: true, disabled: loading, className: "flex appearance-none rounded-md border-2 border-border w-full py-3 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed" })] }), _jsxs("div", { children: [_jsx("h3", { className: "text-sm font-medium text-main-text mb-2", children: "Purchase Items" }), _jsxs("table", { className: "w-full border border-border rounded-md", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { className: "text-left p-3 text-xs font-medium text-muted-text", children: "Product" }), _jsx("th", { className: "text-left p-3 text-xs font-medium text-muted-text", children: "Variation" }), _jsx("th", { className: "text-left p-3 text-xs font-medium text-muted-text", children: "Qty" }), _jsx("th", { className: "text-left p-3 text-xs font-medium text-muted-text", children: "Unit Cost" }), _jsx("th", { className: "text-left p-3 text-xs font-medium text-muted-text" })] }) }), _jsx("tbody", { children: form.items.map((item, index) => (_jsxs("tr", { className: "border-b transition-colors", children: [_jsx("td", { className: "p-3", children: _jsx("select", { onChange: (e) => handleInputChange(e, index, 'productId'), disabled: loading, className: "flex rounded-md border-2 border-border w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed", children: _jsx("option", { disabled: true, children: "Select product" }) }) }), _jsx("td", { className: "p-3", children: _jsx("select", { onChange: (e) => handleInputChange(e, index, 'variationId'), disabled: true, className: "flex rounded-md border-2 border-border w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed", children: _jsx("option", { disabled: true, children: "Select variation" }) }) }), _jsx("td", { className: "p-3", children: _jsx("input", { type: "number", value: form.items[index]?.quantity || 1, onChange: (e) => handleInputChange(e, index, 'quantity'), min: "1", disabled: loading, className: "flex rounded-md border-2 border-border w-full py-2 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed" }) }), _jsx("td", { className: "p-3", children: _jsx("input", { type: "number", step: "0.01", value: form.items[index]?.unitCost || 0, onChange: (e) => handleInputChange(e, index, 'unitCost'), disabled: loading, className: "flex rounded-md border-2 border-border w-full py-2 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed" }) }), _jsx("td", { className: "p-3", children: _jsx("button", { type: "button", onClick: () => handleRemoveItem(index), disabled: loading, className: "rounded-md py-1 px-2 text-sm text-error hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed", children: "Remove" }) })] }, index))) })] }), _jsx("button", { type: "button", onClick: handleAddItem, disabled: loading, className: "mt-3 inline-flex items-center rounded-md border-2 border-border px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary-100 disabled:opacity-50 disabled:cursor-not-allowed", children: "Add Item" })] })] })] }), _jsxs("div", { className: "mt-8", children: [_jsx("h2", { className: "text-xl font-bold mb-4", children: "Purchase History" }), purchases.length === 0 ? (_jsx("p", { className: "text-muted-text", children: "No purchases recorded yet." })) : (
                    // Simple list - would be a table in real implementation
                    _jsx("div", { children: purchases.map((purchase) => (_jsxs("div", { className: "mt-2 p-3 border rounded-md", children: [_jsxs("div", { children: [_jsx("strong", { children: "Supplier:" }), " ", purchase.supplierName] }), _jsxs("div", { children: [_jsx("strong", { children: "Total:" }), " ", purchase.totalCost.toString()] }), _jsxs("div", { children: [_jsx("strong", { children: "Date:" }), " ", purchase.createdAt] }), _jsxs("div", { children: [_jsx("strong", { children: "Items:" }), " ", purchase.itemsCount] })] }, purchase.purchaseId))) }))] }), error && (_jsx("div", { className: "mt-4 p-3 rounded-md bg-red-100 border border-red-200 text-sm text-red-800", children: error })), success && (_jsx("div", { className: "mt-4 p-3 rounded-md bg-green-100 border border-green-200 text-sm text-green-800", children: "Purchase recorded successfully." }))] }));
};
//# sourceMappingURL=PurchaseFeature.js.map