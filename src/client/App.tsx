import { Routes, Route, Outlet } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Forgot from "./pages/Forgot";

import Dashboard from "./pages/Dashboard/Dashboard";
import Profile from "./pages/Profile/profile";
import Assistant from "./pages/Assistant/Assistant";
import AssistantResults from "./pages/Assistant/AssistantResults";
import SwipeAssistant from "./pages/Assistant/SwipeAssistant";


import Navbar from "./components/Navbar/Navbar";
import RequireAuth from "./components/auth/RequireAuth";

import Closet from "./pages/Closet";


function Home() {
  return (
    <div style={{ padding: 24 }}>
      <h2>Home ✅</h2>
      <p>If you can see this, routing is working.</p>
    </div>
  );
}

/** Layout only for authenticated pages */
function DashboardLayout() {
  return (
    <div>
      <Navbar />
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot" element={<Forgot />} />

      {/* Protected routes */}
      <Route element={<RequireAuth />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/assistant/swipe" element={<SwipeAssistant />} />
          <Route path="/assistant/results" element={<AssistantResults />} />
          <Route path="/closet" element={<Closet />} />
        </Route>
      </Route>

      <Route
        path="*"
        element={<div style={{ padding: 24 }}>Not Found ❌</div>}
      />
    </Routes>
  );
}
