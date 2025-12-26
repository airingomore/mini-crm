import React from "react";
import { NavLink } from "react-router-dom";
import { useCrm } from "../state/CrmStore.jsx";

export default function Layout({ children }) {
  const { resetDemo } = useCrm();

  return (
    <div className="appShell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brandBadge">CRM</div>
          <div>
            <div className="brandTitle">Mini CRM</div>
            <div className="brandSub">Local demo</div>
          </div>
        </div>

        <nav className="sideNav">
<NavLink to="/" className={({ isActive }) => (isActive ? "sideLink active" : "sideLink")}>
  Dashboard
</NavLink>

<NavLink to="/leads" className={({ isActive }) => (isActive ? "sideLink active" : "sideLink")}>
  Leads
</NavLink>

<NavLink to="/accounts" className={({ isActive }) => (isActive ? "sideLink active" : "sideLink")}>
  Accounts
</NavLink>

<NavLink to="/pipeline" className={({ isActive }) => (isActive ? "sideLink active" : "sideLink")}>
  Opportunities
</NavLink>

<NavLink to="/tasks" className={({ isActive }) => (isActive ? "sideLink active" : "sideLink")}>
  Tasks
</NavLink>


        </nav>

        <div className="sidebarFooter">
          <div className="hintBox">Tip: drag leads in Pipeline</div>
          <button className="btn danger" onClick={resetDemo}>
            Reset demo
          </button>
        </div>
      </aside>

      <main className="mainContent">
        <div className="container">{children}</div>
      </main>
    </div>
  );
}
