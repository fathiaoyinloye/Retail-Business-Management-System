import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useCallback } from 'react';
import { fetchBusinesses } from '../business/api';
import { fetchShops } from '../shop/api';
import { fetchUsers, createUser, assignManager, removeManager, fetchAttendantProfiles, createAttendantProfile } from './api';
import { useAuth } from '../../hooks/useAuth';
import { ApiError } from '../../utils/fetchWithCookies';
/**
 * Phase 3 administration: user accounts, shop manager assignment and
 * attendant profiles. All three are business-owner only on the backend
 * (UserService.requireOwner / ShopService owner checks), mirrored here.
 */
export const UsersFeature = () => {
    const { role, loading: authLoading } = useAuth();
    const isOwner = role === 'OWNER';
    const [businesses, setBusinesses] = useState([]);
    const [businessId, setBusinessId] = useState(null);
    const [shops, setShops] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedShopId, setSelectedShopId] = useState(null);
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    // Create-user form
    const [newUsername, setNewUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newRole, setNewRole] = useState('EMPLOYEE');
    const [newShopId, setNewShopId] = useState('');
    const [submittingUser, setSubmittingUser] = useState(false);
    // Manager assignment
    const [managerUserId, setManagerUserId] = useState('');
    const [submittingManager, setSubmittingManager] = useState(false);
    // Attendant profile form
    const [attendantUserId, setAttendantUserId] = useState('');
    const [attendantPin, setAttendantPin] = useState('');
    const [submittingAttendant, setSubmittingAttendant] = useState(false);
    // Businesses for the selector
    useEffect(() => {
        fetchBusinesses().then((data) => setBusinesses(Array.isArray(data) ? data : []), (err) => setError(err instanceof ApiError ? err.message : 'Failed to fetch businesses'));
    }, []);
    // Shops + users for the selected business
    useEffect(() => {
        if (businessId === null || !isOwner) {
            setShops([]);
            setUsers([]);
            return;
        }
        setLoading(true);
        setError(null);
        Promise.all([
            fetchShops(businessId).catch(() => []),
            fetchUsers(businessId).catch(() => [])
        ]).then(([shopData, userData]) => {
            setShops(Array.isArray(shopData) ? shopData : []);
            setUsers(Array.isArray(userData) ? userData : []);
            setLoading(false);
        });
    }, [businessId, isOwner]);
    // Attendant profiles for the selected shop
    useEffect(() => {
        if (selectedShopId === null || !isOwner) {
            setProfiles([]);
            return;
        }
        fetchAttendantProfiles(selectedShopId).then((data) => setProfiles(Array.isArray(data) ? data : []), (err) => setError(err instanceof ApiError ? err.message : 'Failed to fetch attendant profiles'));
    }, [selectedShopId, isOwner]);
    const refreshUsers = useCallback(() => {
        if (businessId === null)
            return;
        fetchUsers(businessId).then((data) => setUsers(Array.isArray(data) ? data : []), () => undefined);
    }, [businessId]);
    const refreshShops = useCallback(() => {
        if (businessId === null)
            return;
        fetchShops(businessId).then((data) => setShops(Array.isArray(data) ? data : []), () => undefined);
    }, [businessId]);
    const handleCreateUser = async (e) => {
        e.preventDefault();
        if (businessId === null) {
            setError('Select a business first');
            return;
        }
        if (newShopId === '') {
            setError('Select a shop for this account');
            return;
        }
        if (!newUsername.trim()) {
            setError('Username is required');
            return;
        }
        if (!newPassword) {
            setError('Password is required');
            return;
        }
        setError(null);
        setSuccess(null);
        setSubmittingUser(true);
        try {
            const created = await createUser({
                username: newUsername.trim(),
                password: newPassword,
                role: newRole,
                businessId,
                shopId: newShopId
            });
            setUsers((prev) => [...prev, created]);
            setNewUsername('');
            setNewPassword('');
            setSuccess(`Account "${created.username}" (${created.role}) created.`);
        }
        catch (err) {
            setError(err instanceof ApiError
                ? err.message
                : 'Unable to connect to the server. Please try again later.');
        }
        finally {
            setSubmittingUser(false);
        }
    };
    const handleAssignManager = async () => {
        if (selectedShopId === null || managerUserId === '') {
            setError('Select a shop and a user to assign as manager');
            return;
        }
        setError(null);
        setSuccess(null);
        setSubmittingManager(true);
        try {
            await assignManager(selectedShopId, managerUserId);
            setSuccess('Shop manager assigned.');
            refreshShops();
        }
        catch (err) {
            setError(err instanceof ApiError
                ? err.message
                : 'Unable to connect to the server. Please try again later.');
        }
        finally {
            setSubmittingManager(false);
        }
    };
    const handleRemoveManager = async () => {
        const shop = shops.find((s) => s.shopId === selectedShopId);
        if (!shop || shop.managerUserId == null) {
            setError('This shop has no assigned manager to remove');
            return;
        }
        setError(null);
        setSuccess(null);
        setSubmittingManager(true);
        try {
            await removeManager(selectedShopId, shop.managerUserId);
            setSuccess('Shop manager assignment removed.');
            refreshShops();
        }
        catch (err) {
            setError(err instanceof ApiError
                ? err.message
                : 'Unable to connect to the server. Please try again later.');
        }
        finally {
            setSubmittingManager(false);
        }
    };
    const handleCreateAttendant = async (e) => {
        e.preventDefault();
        if (selectedShopId === null) {
            setError('Select a shop first');
            return;
        }
        if (attendantUserId === '') {
            setError('Select a user for this attendant profile');
            return;
        }
        if (!attendantPin.trim()) {
            setError('PIN is required');
            return;
        }
        setError(null);
        setSuccess(null);
        setSubmittingAttendant(true);
        try {
            const created = await createAttendantProfile({
                userId: attendantUserId,
                shopId: selectedShopId,
                pin: attendantPin.trim()
            });
            setProfiles((prev) => [...prev, created]);
            setAttendantUserId('');
            setAttendantPin('');
            setSuccess(`Attendant profile created for ${created.username ?? `user ${created.userId}`}.`);
        }
        catch (err) {
            setError(err instanceof ApiError
                ? err.message
                : 'Unable to connect to the server. Please try again later.');
        }
        finally {
            setSubmittingAttendant(false);
        }
    };
    const usernameFor = (userId) => users.find((u) => u.userId === userId)?.username ?? `User ${userId}`;
    const shopName = (id) => shops.find((s) => s.shopId === id)?.name ?? `Shop ${id}`;
    const selectedShop = shops.find((s) => s.shopId === selectedShopId);
    if (authLoading) {
        return (_jsxs("div", { className: "page", children: [_jsx("h2", { className: "page-title", children: "Users & Staff" }), _jsx("div", { className: "loading", role: "status", children: "Checking access\u2026" })] }));
    }
    if (!isOwner) {
        return (_jsxs("div", { className: "page", children: [_jsx("h2", { className: "page-title", children: "Users & Staff" }), _jsxs("div", { className: "empty", children: [_jsx("p", { className: "empty-title", children: "Owner access required" }), _jsx("p", { className: "empty-description", children: "User accounts, shop manager assignment and attendant profiles are managed by the Business Owner." })] })] }));
    }
    return (_jsxs("div", { className: "page", children: [_jsx("h2", { className: "page-title", children: "Users & Staff" }), error && (_jsx("div", { className: "alert alert-error", role: "alert", children: error })), success && (_jsx("div", { className: "alert alert-success", role: "status", children: success })), _jsxs("section", { className: "section", children: [_jsx("h3", { className: "section-title", children: "Business Context" }), _jsxs("div", { className: "form-group", children: [_jsx("label", { className: "label", htmlFor: "users-business", children: "Business" }), _jsxs("select", { id: "users-business", className: "select", value: businessId ?? '', onChange: (e) => {
                                    setBusinessId(e.target.value ? parseInt(e.target.value, 10) : null);
                                    setSelectedShopId(null);
                                    setNewShopId('');
                                }, children: [_jsx("option", { value: "", children: "-- Select Business --" }), businesses.map((b) => (_jsx("option", { value: b.businessId, children: b.name }, b.businessId)))] })] })] }), businessId !== null && (_jsxs(_Fragment, { children: [_jsxs("section", { className: "section", children: [_jsx("h3", { className: "section-title", children: "User Accounts" }), _jsx("p", { className: "hint mb-4", children: "Accounts are created for a specific shop with the MANAGER or EMPLOYEE role. Passwords are hashed (BCrypt) and never displayed." }), loading ? (_jsx("div", { className: "loading", role: "status", children: "Loading accounts\u2026" })) : users.length === 0 ? (_jsxs("div", { className: "empty mb-4", children: [_jsx("p", { className: "empty-title", children: "No accounts yet" }), _jsx("p", { className: "empty-description", children: "Create the first shop account below." })] })) : (_jsx("div", { className: "table-wrap mb-4", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: "Username" }), _jsx("th", { scope: "col", children: "Role" }), _jsx("th", { scope: "col", children: "Shop" }), _jsx("th", { scope: "col", children: "Created" })] }) }), _jsx("tbody", { children: users.map((u) => (_jsxs("tr", { children: [_jsx("td", { children: u.username }), _jsx("td", { children: _jsx("span", { className: u.role === 'OWNER' ? 'badge badge-warning' : 'badge', children: u.role }) }), _jsx("td", { children: u.shopId != null ? shopName(u.shopId) : '—' }), _jsx("td", { className: "caption", children: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—' })] }, u.userId))) })] }) })), _jsxs("form", { className: "form", onSubmit: handleCreateUser, noValidate: true, children: [_jsxs("div", { className: "form-row", children: [_jsxs("div", { className: "form-group", children: [_jsxs("label", { className: "label", htmlFor: "user-username", children: ["Username ", _jsx("span", { className: "required", children: "*" })] }), _jsx("input", { id: "user-username", className: "input", type: "text", value: newUsername, onChange: (e) => setNewUsername(e.target.value), placeholder: "e.g. anna", disabled: submittingUser || shops.length === 0, autoComplete: "off", required: true })] }), _jsxs("div", { className: "form-group", children: [_jsxs("label", { className: "label", htmlFor: "user-password", children: ["Password ", _jsx("span", { className: "required", children: "*" })] }), _jsx("input", { id: "user-password", className: "input", type: "password", value: newPassword, onChange: (e) => setNewPassword(e.target.value), placeholder: "Initial password", disabled: submittingUser || shops.length === 0, autoComplete: "new-password", required: true })] }), _jsxs("div", { className: "form-group", children: [_jsx("label", { className: "label", htmlFor: "user-role", children: "Role" }), _jsxs("select", { id: "user-role", className: "select", value: newRole, onChange: (e) => setNewRole(e.target.value), disabled: submittingUser, children: [_jsx("option", { value: "EMPLOYEE", children: "EMPLOYEE" }), _jsx("option", { value: "MANAGER", children: "MANAGER" })] })] }), _jsxs("div", { className: "form-group", children: [_jsxs("label", { className: "label", htmlFor: "user-shop", children: ["Shop ", _jsx("span", { className: "required", children: "*" })] }), _jsxs("select", { id: "user-shop", className: "select", value: newShopId, onChange: (e) => setNewShopId(e.target.value ? parseInt(e.target.value, 10) : ''), disabled: submittingUser || shops.length === 0, children: [_jsx("option", { value: "", children: "-- Select Shop --" }), shops.map((s) => (_jsx("option", { value: s.shopId, children: s.name }, s.shopId)))] })] })] }), _jsxs("div", { children: [_jsx("button", { type: "submit", className: "btn btn-primary", disabled: submittingUser || shops.length === 0, children: submittingUser ? 'Creating…' : 'Create Account' }), shops.length === 0 && (_jsx("span", { className: "hint", style: { marginLeft: '12px' }, children: "Create a shop first (Shops screen)." }))] })] })] }), _jsxs("section", { className: "section", children: [_jsx("h3", { className: "section-title", children: "Shop Manager Assignment" }), _jsx("p", { className: "hint mb-4", children: "The owner has ultimate authority; a MANAGER or EMPLOYEE account can be assigned as a shop\u2019s manager. Owners cannot be assigned as managers." }), _jsxs("div", { className: "form-row", children: [_jsxs("div", { className: "form-group", children: [_jsx("label", { className: "label", htmlFor: "manager-shop", children: "Shop" }), _jsxs("select", { id: "manager-shop", className: "select", value: selectedShopId ?? '', onChange: (e) => setSelectedShopId(e.target.value ? parseInt(e.target.value, 10) : null), disabled: shops.length === 0, children: [_jsx("option", { value: "", children: "-- Select Shop --" }), shops.map((s) => (_jsx("option", { value: s.shopId, children: s.name }, s.shopId)))] })] }), _jsxs("div", { className: "form-group", children: [_jsx("label", { className: "label", htmlFor: "manager-user", children: "Assign as manager" }), _jsxs("select", { id: "manager-user", className: "select", value: managerUserId, onChange: (e) => setManagerUserId(e.target.value ? parseInt(e.target.value, 10) : ''), disabled: submittingManager || users.length === 0, children: [_jsx("option", { value: "", children: "-- Select User --" }), users
                                                        .filter((u) => u.role !== 'OWNER')
                                                        .map((u) => (_jsxs("option", { value: u.userId, children: [u.username, " (", u.role, ")"] }, u.userId)))] })] })] }), selectedShop && (_jsxs("div", { className: "banner mt-4", children: [_jsxs("span", { children: ["Current manager:", ' ', _jsx("strong", { children: selectedShop.managerUserId != null
                                                    ? usernameFor(selectedShop.managerUserId)
                                                    : 'None assigned' })] }), _jsx("span", { className: "spacer caption", children: selectedShop.name })] })), _jsxs("div", { className: "row mt-4", children: [_jsx("button", { type: "button", className: "btn btn-primary", onClick: handleAssignManager, disabled: submittingManager || selectedShopId === null || managerUserId === '', children: submittingManager ? 'Saving…' : 'Assign Manager' }), _jsx("button", { type: "button", className: "btn btn-secondary", onClick: handleRemoveManager, disabled: submittingManager ||
                                            selectedShopId === null ||
                                            selectedShop?.managerUserId == null, children: "Remove Current Manager" })] })] }), _jsxs("section", { className: "section", children: [_jsx("h3", { className: "section-title", children: "Attendant Profiles" }), _jsx("p", { className: "hint mb-4", children: "Attendant profiles give a user a shop PIN for shop-floor use. PINs are hashed (BCrypt) and never displayed after creation." }), selectedShopId === null ? (_jsxs("div", { className: "empty", children: [_jsx("p", { className: "empty-title", children: "No shop selected" }), _jsx("p", { className: "empty-description", children: "Choose a shop above to manage its attendant profiles." })] })) : (_jsxs(_Fragment, { children: [profiles.length === 0 ? (_jsxs("div", { className: "empty mb-4", children: [_jsx("p", { className: "empty-title", children: "No attendant profiles" }), _jsxs("p", { className: "empty-description", children: ["Create the first attendant profile below for ", selectedShop?.name, "."] })] })) : (_jsx("div", { className: "table-wrap mb-4", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: "User" }), _jsx("th", { scope: "col", children: "Shop" }), _jsx("th", { scope: "col", children: "Created" })] }) }), _jsx("tbody", { children: profiles.map((p) => (_jsxs("tr", { children: [_jsx("td", { children: p.username ?? `User ${p.userId}` }), _jsx("td", { children: shopName(p.shopId) }), _jsx("td", { className: "caption", children: p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—' })] }, p.attendantProfileId))) })] }) })), _jsxs("form", { className: "form", onSubmit: handleCreateAttendant, noValidate: true, children: [_jsxs("div", { className: "form-row", children: [_jsxs("div", { className: "form-group", children: [_jsxs("label", { className: "label", htmlFor: "attendant-user", children: ["User ", _jsx("span", { className: "required", children: "*" })] }), _jsxs("select", { id: "attendant-user", className: "select", value: attendantUserId, onChange: (e) => setAttendantUserId(e.target.value ? parseInt(e.target.value, 10) : ''), disabled: submittingAttendant || users.length === 0, children: [_jsx("option", { value: "", children: "-- Select User --" }), users
                                                                        .filter((u) => u.role !== 'OWNER')
                                                                        .map((u) => (_jsxs("option", { value: u.userId, children: [u.username, " (", u.role, ")"] }, u.userId)))] })] }), _jsxs("div", { className: "form-group", children: [_jsxs("label", { className: "label", htmlFor: "attendant-pin", children: ["PIN ", _jsx("span", { className: "required", children: "*" })] }), _jsx("input", { id: "attendant-pin", className: "input", type: "password", value: attendantPin, onChange: (e) => setAttendantPin(e.target.value), placeholder: "Shop-floor PIN", disabled: submittingAttendant, autoComplete: "off", required: true })] })] }), _jsx("div", { children: _jsx("button", { type: "submit", className: "btn btn-primary", disabled: submittingAttendant || selectedShopId === null, children: submittingAttendant ? 'Creating…' : 'Create Attendant Profile' }) })] })] }))] })] }))] }));
};
//# sourceMappingURL=UsersFeature.js.map