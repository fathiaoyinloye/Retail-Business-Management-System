import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import '../styles/tokens.css';
import { Topbar } from './Topbar';
import { Sidebar } from './Sidebar';
export const MainLayout = ({ children }) => {
    return (_jsxs("div", { className: "min-h-screen bg-background", children: [_jsx(Topbar, {}), _jsx(Sidebar, {}), _jsx("div", { className: "p-4 overflow-auto", children: children })] }));
};
//# sourceMappingURL=MainLayout.js.map