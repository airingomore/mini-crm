import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Leads from "./pages/Leads.jsx";
import Accounts from "./pages/Accounts.jsx";
import Pipeline from "./pages/Pipeline.jsx";
import Tasks from "./pages/Tasks.jsx";
import Contacts from "./pages/Contacts.jsx";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/pipeline" element={<Pipeline />} />
        <Route path="/tasks" element={<Tasks />} />

        {/* Keep it accessible but not in the sidebar */}
        <Route path="/contacts" element={<Contacts />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
