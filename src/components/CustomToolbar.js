import React from "react";

const CustomToolbar = ({ label, onNavigate }) => {
    return (
        <div className="rbc-toolbar" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            
            {/* Left - Custom Buttons */}
            <div>
                <button
                    className="rbc-btn"
                    onClick={() => onNavigate("TODAY")}
                    style={{
                        padding: "4px 10px",
                        borderRadius: "4px",
                        border: "1px solid #1890ff",
                        background: "#1890ff",
                        color: "white",
                        cursor: "pointer"
                    }}
                >
                    This Week
                </button>
            </div>

            {/* Center - Label */}
            <span className="rbc-toolbar-label" style={{ fontSize: "16px", fontWeight: "bold" }}>
                {label}
            </span>

            {/* Right - Empty to balance layout */}
            <div style={{ width: "90px" }}></div>
        </div>
    );
};

export default CustomToolbar;
