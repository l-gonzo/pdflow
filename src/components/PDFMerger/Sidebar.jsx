import React, { useState } from "react";
import { FaBars, FaTimes, FaMoon, FaSun, FaFilePdf } from "react-icons/fa";
import { TbFileText } from "react-icons/tb";
import { RiPageSeparator } from "react-icons/ri";
import { BiMerge } from "react-icons/bi";
import { TbFileZip } from "react-icons/tb";

export default function Sidebar({ theme, toggleTheme }) {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
            <div className="sidebar-header">
                <button onClick={() => setCollapsed(!collapsed)} className="menu-btn">
                    {collapsed ? <FaBars /> : <FaTimes />}
                </button>
                {!collapsed && <h2 className="sidebar-title"><TbFileText /> PDFlow</h2>}
            </div>

            {!collapsed && (
                <nav className="sidebar-nav">
                    <button className="nav-item active"><BiMerge /> Unir PDFs</button>
                    {/* <button className="nav-item"><RiPageSeparator /> Dividir PDFs</button>
                    <button className="nav-item"><TbFileZip /> Comprimir PDFs</button> */}
                </nav>
            )}

            <div className="theme-switch" onClick={toggleTheme}>
                {theme === "dark" ? <FaSun /> : <FaMoon />}
            </div>
        </aside>
    );
}
