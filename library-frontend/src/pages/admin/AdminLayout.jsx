import '../../styles/admin.css'
import { useLocation,useNavigate,Routes,Route} from "react-router-dom";
import AdminDashboard from './AdminDashboard';
import Books from './Books';
import Members from './Members';
import Borrows from './Borrows';
import Fines from './Fines';

function AdminLayout(){
    const navigate=useNavigate();
    const userName=localStorage.getItem("userName");
    const location=useLocation();
    const handleLogout=()=>{
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        localStorage.removeItem("role");

        navigate("/login");
    };
    const isActive=(path)=>{
        if(path==="/admin") 
            return location.pathname==="/admin";
        return location.pathname.startsWith(path);
            };


    return(
        <div className="admin-page">
            <div className="admin-sidebar">
                <div className="sidebar-header">
                    <h2>Admin Dashboard</h2>
                </div>

                <nav>
                    <button className={isActive("/admin")?"nav-btn active":"nav-btn"}
                    onClick={()=>navigate("/admin")}
                    >
                    Dashboard
                    </button>
                     <button
                        className={isActive("/admin/books") ? "nav-btn active" : "nav-btn"}
                        onClick={() => navigate("/admin/books")}
                    >
                        Books
                    </button>
                    <button
                        className={isActive("/admin/members") ? "nav-btn active" : "nav-btn"}
                        onClick={() => navigate("/admin/members")}
                    >
                        Members
                    </button>
                    <button
                        className={isActive("/admin/borrows") ? "nav-btn active" : "nav-btn"}
                        onClick={() => navigate("/admin/borrows")}
                    >
                        Borrows
                    </button>
                    <button
                        className={isActive("/admin/fines") ? "nav-btn active" : "nav-btn"}
                        onClick={() => navigate("/admin/fines")}
                    >
                        Fines
                    </button>
                </nav>
                 <div className="sidebar-footer">
                    <p>{userName}</p>
                    <button className="logout-btn" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </div>
             <div className="admin-main">
                <Routes>
                    <Route index element={<AdminDashboard />} />
                    <Route path="books" element={<Books />} />
                    <Route path="members" element={<Members />} />
                    <Route path="borrows" element={<Borrows />} />
                    <Route path="fines" element={<Fines />} />
                </Routes>
            </div>
        </div>
    )
}
export default AdminLayout;