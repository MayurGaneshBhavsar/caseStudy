import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import AdminLayout from "./pages/admin/AdminLayout";
import UserLayout from "./pages/UserLayout";

function AlreadyLoggedIn({ children }) {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token && role === "ADMIN") return <Navigate to="/admin" replace />;
    if (token && role === "USER")  return <Navigate to="/user" replace />;
    return children;
}

function ProtectedAdminRoute({ children }) {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token)           return <Navigate to="/login" replace />;
    if (role !== "ADMIN") return <Navigate to="/login" replace />;
    return children;
}

function ProtectedUserRoute({ children }) {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token)          return <Navigate to="/login" replace />;
    if (role !== "USER") return <Navigate to="/login" replace />;
    return children;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route
                    path="/"
                    element={<LandingPage />}
                />

                <Route
                    path="/signup"
                    element={
                        <AlreadyLoggedIn>
                            <SignUp />
                        </AlreadyLoggedIn>
                    }
                />

                <Route
                    path="/login"
                    element={
                        <AlreadyLoggedIn>
                            <Login />
                        </AlreadyLoggedIn>
                    }
                />

                <Route
                    path="/admin/*"
                    element={
                        <ProtectedAdminRoute>
                            <AdminLayout />
                        </ProtectedAdminRoute>
                    }
                />

                <Route
                    path="/user/*"
                    element={
                        <ProtectedUserRoute>
                            <UserLayout />
                        </ProtectedUserRoute>
                    }
                />

                <Route path="*" element={<Navigate to="/" replace />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
