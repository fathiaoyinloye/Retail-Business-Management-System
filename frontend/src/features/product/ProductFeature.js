import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { fetchProducts, fetchProductVariations, createProductVariation, createProduct } from '@/features/product/api';
export const ProductFeature = () => {
    const navigate = useNavigate();
    const { productId } = useParams();
    const { user, isAuthenticated, role } = useAuth();
    const [products, setProducts] = useState([]);
    const [variations, setVariations] = useState([]);
    const [newProductName, setNewProductName] = useState('');
    const [newVariationDimType, setNewVariationDimType] = useState('');
    const [newVariationDimValue, setNewVariationDimValue] = useState('');
    const canViewCost = role === 'OWNER';
    // Load products on mount
    useEffect(() => {
        fetchProducts().then(data => setProducts(data), err => console.error('Failed to load products', err));
    }, [role]);
    // Load variations for a business if productId is specified
    useEffect(() => {
        if (productId) {
            fetchProductVariations(Number(productId)).then(data => setVariations(data), err => console.error('Failed to load variations', err));
        }
    }, [productId, role]);
    const handleCreateProduct = async () => {
        if (!newProductName.trim())
            return;
        try {
            const product = await createProduct(newProductName.trim(), 1);
            setProducts(prev => [...prev, product]);
            setNewProductName('');
        }
        catch (err) {
            console.error('Failed to create product', err);
        }
    };
    const handleCreateVariation = async () => {
        if (!newVariationDimType || !newVariationDimValue)
            return;
        try {
            const variation = await createProductVariation(1, Number(productId), newVariationDimType, newVariationDimValue);
            setVariations(prev => [...prev, variation]);
            setNewVariationDimType('');
            setNewVariationDimValue('');
        }
        catch (err) {
            console.error('Failed to create variation', err);
        }
    };
    if (!isAuthenticated) {
        return _jsx(Navigate, { to: "/identity", replace: true });
    }
    // Compute product details
    const product = products.find(p => p.productId === Number(productId));
    return (_jsx("div", { className: "app", children: _jsxs("main", { className: "app-body", children: [_jsxs("section", { className: "section", children: [_jsx("h2", { className: "page-title", children: "Product Catalogue" }), _jsx("button", { className: "btn btn-primary mb-3", onClick: () => navigate('/product/new', { replace: false }), children: "Create Product" }), _jsxs("div", { children: [products.map((p) => (_jsxs("div", { className: "banner", onClick: () => navigate(`/product/${p.productId}`, { replace: false }), children: [_jsx("span", { children: p.name }), role === 'OWNER' && (_jsx("span", { className: "muted", children: "(Owner)" }))] }, p.productId))), products.length === 0 && (_jsx("p", { className: "muted", children: "No products found." }))] })] }), productId && (_jsxs("section", { className: "section", children: [_jsx("h2", { className: "page-title", children: "Product Detail" }), product ? (_jsxs("div", { className: "row stack-3", children: [_jsxs("div", { children: [_jsx("h3", { children: product.name }), _jsxs("p", { className: "muted", children: ["Product ID: ", product.productId] }), role === 'OWNER' && (_jsx("p", { className: "muted", children: "Owner-only information displayed here" }))] }), _jsxs("div", { children: [_jsx("h3", { children: "Variations" }), _jsxs("p", { children: [variations.length, " variations"] }), canViewCost && (_jsx("p", { className: "muted", children: "Cost pricing: available to owners" })), !canViewCost && (_jsx("p", { className: "muted", children: "Cost pricing restricted to Business Owners" }))] }), _jsxs("div", { children: [_jsx("h3", { children: "Pricing" }), canViewCost ? (_jsxs(_Fragment, { children: [_jsx("p", { children: "Cost Price: \u2014" }), _jsx("p", { children: "Min Selling Price: \u2014" })] })) : (_jsx("p", { children: "Cost-based pricing details restricted to Business Owners" })), _jsx("p", { children: "Minimum selling price enforcement active" })] })] })) : (_jsx("p", { children: "Product not found" })), product && role === 'OWNER' ? (_jsxs("div", { className: "row stack-3", children: [_jsxs("div", { children: [_jsx("h3", { children: "Add Variation" }), _jsxs("div", { className: "form-group", children: [_jsx("label", { className: "label", children: "Dimension Type" }), _jsx("input", { type: "text", value: newVariationDimType, onChange: (e) => setNewVariationDimType(e.target.value), placeholder: "e.g., Color, Size", className: "input" })] }), _jsxs("div", { className: "form-group", children: [_jsx("label", { className: "label", children: "Dimension Value" }), _jsx("input", { type: "text", value: newVariationDimValue, onChange: (e) => setNewVariationDimValue(e.target.value), placeholder: "e.g., Red, Large", className: "input" })] }), _jsx("button", { className: "btn btn-secondary", onClick: handleCreateVariation, children: "Add Variation" })] }), _jsxs("div", { children: [_jsx("h3", { children: "Shop Variation Pricing" }), canViewCost ? (_jsxs(_Fragment, { children: [_jsx("p", { children: "Cost Price: \u2014" }), _jsx("p", { children: "Min Selling Price: \u2014" }), _jsx("p", { children: "Pricing assignment restricted to Business Owners" })] })) : (_jsx("p", { children: "Cost-based pricing restricted to Business Owners" }))] })] })) : null] }))] }) }));
};
//# sourceMappingURL=ProductFeature.js.map