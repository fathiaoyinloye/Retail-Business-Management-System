import { jsx as _jsx } from "react/jsx-runtime";
import './tokens.css';
export const PrimaryButton = ({ children, onClick, disabled, className }) => {
    return (_jsx("button", { onClick: onClick, disabled: disabled, className: `px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark transition-colors ${className}`, children: children }));
};
export const SecondaryButton = ({ children, onClick, disabled, className }) => {
    return (_jsx("button", { onClick: onClick, disabled: disabled, className: `px-4 py-2 bg-background border border-primary text-primary rounded hover:bg-primary-transition transition-colors ${className}`, children: children }));
};
//# sourceMappingURL=ui-button.js.map