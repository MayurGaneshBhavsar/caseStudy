import { useLocation, useNavigate, Routes, Route } from "react-router-dom";
import "../styles/user.css";
import UserDashboard from "./user/UserDashboard";
import BrowseBooks from "./user/BrowseBooks";
import MyBorrows from "./user/MyBorrows";
import MyFines from "./user/MyFines";

function UserLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const userName = localStorage.getItem("userName");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        localStorage.removeItem("role");
        navigate("/login");
    };

    const isActive = (path) => {
        if (path === "/user") return location.pathname === "/user";
        return location.pathname.startsWith(path);
    };

    return (
        <div className="user-page">
            <div className="user-sidebar">
                <div className="user-sidebar-header">
                    <h2>Library</h2>
                    <span>Member Portal</span>
                </div>

                <nav>
                    <button
                        className={isActive("/user") ? "user-nav-btn active" : "user-nav-btn"}
                        onClick={() => navigate("/user")}
                    >
                        Dashboard
                    </button>
                    <button
                        className={isActive("/user/browse") ? "user-nav-btn active" : "user-nav-btn"}
                        onClick={() => navigate("/user/browse")}
                    >
                        Browse Books
                    </button>
                    <button
                        className={isActive("/user/borrows") ? "user-nav-btn active" : "user-nav-btn"}
                        onClick={() => navigate("/user/borrows")}
                    >
                        My Borrows
                    </button>
                    <button
                        className={isActive("/user/fines") ? "user-nav-btn active" : "user-nav-btn"}
                        onClick={() => navigate("/user/fines")}
                    >
                        My Fines
                    </button>
                </nav>

                <div className="user-sidebar-footer">
                    <p>{userName}</p>
                    <button className="user-logout-btn" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </div>

            <div className="user-main">
                <Routes>
                    <Route index element={<UserDashboard />} />
                    <Route path="browse" element={<BrowseBooks />} />
                    <Route path="borrows" element={<MyBorrows />} />
                    <Route path="fines" element={<MyFines />} />
                </Routes>
            </div>
        </div>
    );
}

export default UserLayout;
