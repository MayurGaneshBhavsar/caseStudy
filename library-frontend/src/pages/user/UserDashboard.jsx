import { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/user.css";

function UserDashboard() {
    const [member, setMember] = useState(null);
    const [borrows, setBorrows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const userName = localStorage.getItem("userName");
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError("");
            try {
                const memberRes = await axios.get(
                    `http://localhost:8080/members/user/${userId}`,
                    { headers }
                );
                const m = memberRes.data;
                setMember(m);

                const borrowRes = await axios.get(
                    `http://localhost:8080/borrows/member/${m.id}`,
                    { headers }
                );
                setBorrows(borrowRes.data);
            } catch (err) {
                if (err.response?.status === 404) {
                    setMember(null);
                } else {
                    setError("Failed to load dashboard.");
                }
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return (
        <div style={{ padding: "28px" }}>
            <p className="user-loading">Loading...</p>
        </div>
    );

    const activeBorrows  = borrows.filter((b) => b.status === "ISSUED").length;
    const overdueBorrows = borrows.filter((b) => b.status === "OVERDUE").length;
    const isInactive     = member && member.status === "INACTIVE";
    const hasOverdue     = overdueBorrows > 0;
    const canBorrow      = member && !isInactive && !hasOverdue;

    return (
        <div>
            <h1 className="user-page-title">Welcome, {userName}</h1>

            {error && (
                <div className="user-error-banner">
                    <span>⚠ {error}</span>
                    <button onClick={() => setError("")}>✕</button>
                </div>
            )}

            {!member ? (
                <div className="no-membership-card">
                    <p>You don't have a membership yet.</p>
                    <p>Please contact the library admin to register.</p>
                </div>
            ) : (
                <>
                    {/* ── Membership Card ── */}
                    <div className="user-membership-card">
                        <div className="user-membership-info">
                            <h3>Membership</h3>
                            <p>ID: <strong>{member.id}</strong> &nbsp;|&nbsp; Expires: <strong>{member.membershipEnd}</strong></p>
                        </div>
                        <span className={`status-pill ${member.status.toLowerCase()}`}>
                            {member.status}
                        </span>
                    </div>

                    {/* ── Alerts ── */}
                    {isInactive && (
                        <div className="user-error-banner">
                            <span>⚠ Your membership has expired. Contact admin to renew before borrowing books.</span>
                        </div>
                    )}
                    {hasOverdue && (
                        <div className="user-error-banner">
                            <span>⚠ You have {overdueBorrows} overdue book(s). Return them before borrowing new books.</span>
                        </div>
                    )}
                    {canBorrow && (
                        <div className="user-success-banner">
                            <span>✓ Your account is in good standing. You can borrow books.</span>
                        </div>
                    )}

                    {/* ── Stat Cards ── */}
                    <div className="user-stat-grid">
                        <div className="user-stat-card">
                            <p className="user-stat-label">Active Borrows</p>
                            <h2 className="user-stat-value">{activeBorrows}</h2>
                            {overdueBorrows > 0 && (
                                <p className="user-stat-sub">{overdueBorrows} overdue</p>
                            )}
                        </div>
                        <div className="user-stat-card">
                            <p className="user-stat-label">Total Borrows</p>
                            <h2 className="user-stat-value">{borrows.length}</h2>
                        </div>
                        <div className="user-stat-card">
                            <p className="user-stat-label">Check My Fines</p>
                            <h2 className="user-stat-value" style={{ fontSize: "16px", paddingTop: "6px" }}>My Fines →</h2>
                        </div>
                    </div>

                    {/* ── Recent Borrows ── */}
                    {borrows.length > 0 && (
                        <div className="user-table-card">
                            <h3>Recent Borrows</h3>
                            <table className="user-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Book ISBN</th>
                                        <th>Issue Date</th>
                                        <th>Due Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {borrows.slice(-5).reverse().map((b) => (
                                        <tr key={b.id}>
                                            <td>#{b.id}</td>
                                            <td>{b.bookIsbn}</td>
                                            <td>{b.issueDate}</td>
                                            <td>{b.dueDate}</td>
                                            <td>
                                                <span className={`status-pill ${b.status.toLowerCase()}`}>
                                                    {b.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default UserDashboard;
