import {useEffect,useState} from "react";
import axios from "axios";

function AdminDashboard(){
    const[books,setBooks]=useState([]);
    const [members,setMembers]=useState([]);
    const[borrows,setBorrows]=useState([]);
    const[fines,setFines]=useState([]);
    const[loading,setLoading]=useState(true);
    const[error,setError]=useState("");

    const token=localStorage.getItem("token");

    const headers={
        Authorization:`Bearer ${token}`
    };

    useEffect(()=>{
        const fetchData=async()=>{
            try{
                const[b,m,br,f]=await Promise.all([
                    axios.get("http://localhost:8080/books",{headers}),
                    axios.get("http://localhost:8080/members",{headers}),
                    axios.get("http://localhost:8080/borrows",{headers}),
                    axios.get("http://localhost:8080/borrows/fines",{headers}),
                ]);
                setBooks(b.data);
                setMembers(m.data);
                setBorrows(br.data);
                setFines(f.data);
            }catch(error){
                setError("Faild to load dashboard",error);
            }
            finally{
                setLoading(false);
            }
        };
        fetchData();
    },[]);

    if (loading) return <p className="loading-text">Loading...</p>;
 
    const activeborrows  = borrows.filter(b => b.status === "ISSUED").length;
    const overdueCount   = borrows.filter(b => b.status === "OVERDUE").length;
    const pendingFines   = fines.filter(f => f.status === "PENDING").length;
    const pendingAmount  = fines
        .filter(f => f.status === "PENDING")
        .reduce((sum, f) => sum + f.amount, 0);
 
    return (
        <div>
            <h1 className="page-title">Dashboard</h1>
 
            {error && <p className="error-text">{error}</p>}
 
            {/* Stat cards */}
            <div className="stat-grid">
                <div className="stat-card">
                    <p className="stat-label">Total Books</p>
                    <h2 className="stat-value">{books.length}</h2>
                </div>
                <div className="stat-card">
                    <p className="stat-label">Total Members</p>
                    <h2 className="stat-value">{members.length}</h2>
                </div>
                <div className="stat-card">
                    <p className="stat-label">Active Borrows</p>
                    <h2 className="stat-value">{activeborrows}</h2>
                    {overdueCount > 0 && (
                        <p className="stat-warn">{overdueCount} overdue</p>
                    )}
                </div>
                <div className="stat-card">
                    <p className="stat-label">Pending Fines</p>
                    <h2 className="stat-value">₹{pendingAmount}</h2>
                    {pendingFines > 0 && (
                        <p className="stat-warn">{pendingFines} unpaid</p>
                    )}
                </div>
            </div>
 
            {/* Recent borrows */}
            <div className="dashboard-table-card">
                <h3>Recent Borrows</h3>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Borrow ID</th>
                            <th>Book ISBN</th>
                            <th>Due Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {borrows.slice(-5).reverse().map((b) => (
                            <tr key={b.id}>
                                <td>#{b.id}</td>
                                <td>{b.bookIsbn}</td>
                                <td>{b.dueDate}</td>
                                <td>
                                    <span className={`status-pill ${b.status.toLowerCase()}`}>
                                        {b.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {borrows.length === 0 && (
                            <tr><td colSpan="4">No borrows yet</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
 
            {/* Recent fines */}
            <div className="dashboard-table-card">
                <h3>Recent Fines</h3>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Member ID</th>
                            <th>Borrow ID</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {fines.slice(-5).reverse().map((f, i) => (
                            <tr key={i}>
                                <td>{f.memberId}</td>
                                <td>#{f.borrowId}</td>
                                <td>₹{f.amount}</td>
                                <td>
                                    <span className={`status-pill ${f.status.toLowerCase()}`}>
                                        {f.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {fines.length === 0 && (
                            <tr><td colSpan="4">No fines yet</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
export default AdminDashboard;
