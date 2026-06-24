import { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/user.css";

function MyBorrows() {
    const [borrows, setBorrows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [memberId, setMemberId] = useState(null);
    const [refresh, setRefresh] = useState(false);

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const userName = localStorage.getItem("userName");
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        const fetchBorrows = async () => {
            setLoading(true);
            setError("");
            try {
                const memberRes = await axios.get(
                    `http://localhost:8080/members/user/${userId}`,
                    { headers }
                );
                const mid = memberRes.data.id;
                setMemberId(mid);
                const res = await axios.get(`http://localhost:8080/borrows/member/${mid}`, { headers });
                setBorrows(res.data);
            } catch (err) {
                setError("Failed to load borrows.");
            } finally {
                setLoading(false);
            }
        };
        fetchBorrows();
    }, [refresh]);

    const handleReturn = async (id) => {
        if (!window.confirm("Return this book?")) return;
        setError(""); setSuccess("");
        try {
            const res = await axios.put(`http://localhost:8080/borrows/return/${id}`, {}, { headers });
            // backend returns a plain string message
            setSuccess(typeof res.data === "string" ? res.data : "Book returned successfully!");
            setRefresh((prev) => !prev);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to return book.");
        }
    };

    const handleExtend = async (id) => {
        setError(""); setSuccess("");
        try {
            await axios.put(`http://localhost:8080/borrows/extend/${id}`, {}, { headers });
            setSuccess("Due date extended by 7 days!");
            setRefresh((prev) => !prev);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to extend due date.");
        }
    };

    const activeCount  = borrows.filter((b) => b.status === "ISSUED").length;
    const overdueCount = borrows.filter((b) => b.status === "OVERDUE").length;

    return (
        <div>
            <h1 className="user-page-title">My Borrows</h1>

            {success && (
                <div className="user-success-banner">
                    <span>✓ {success}</span>
                    <button onClick={() => setSuccess("")}>✕</button>
                </div>
            )}
            {error && (
                <div className="user-error-banner">
                    <span>⚠ {error}</span>
                    <button onClick={() => setError("")}>✕</button>
                </div>
            )}

            {/* ── overdue alert ── */}
            {overdueCount > 0 && (
                <div className="user-error-banner">
                    <span>⚠ You have {overdueCount} overdue book(s). Return them to avoid more fines and to borrow again.</span>
                </div>
            )}

            {loading ? (
                <p className="user-loading">Loading borrows...</p>
            ) : (
                <>
                    {/* ── summary strip ── */}
                    {borrows.length > 0 && (
                        <div className="user-borrow-summary">
                            <span>Total: <strong>{borrows.length}</strong></span>
                            <span>Active: <strong>{activeCount}</strong></span>
                            {overdueCount > 0 && (
                                <span className="summary-overdue">Overdue: <strong>{overdueCount}</strong></span>
                            )}
                        </div>
                    )}

                    <div className="user-table-card">
                        <table className="user-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Book ISBN</th>
                                    <th>Issue Date</th>
                                    <th>Due Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {borrows.length === 0 ? (
                                    <tr><td colSpan="6" className="user-table-empty">No borrows found.</td></tr>
                                ) : (
                                    borrows.map((b) => (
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
                                            <td>
                                                <div className="user-actions">
                                                    {b.status === "ISSUED" && (
                                                        <>
                                                            <button
                                                                className="user-return-btn"
                                                                onClick={() => handleReturn(b.id)}
                                                            >
                                                                Return
                                                            </button>
                                                            <button
                                                                className="user-extend-btn"
                                                                onClick={() => handleExtend(b.id)}
                                                                title="Extend due date by 7 days (once only)"
                                                            >
                                                                Extend
                                                            </button>
                                                        </>
                                                    )}
                                                    {b.status === "OVERDUE" && (
                                                        <button
                                                            className="user-return-btn"
                                                            onClick={() => handleReturn(b.id)}
                                                        >
                                                            Return
                                                        </button>
                                                    )}
                                                    {(b.status === "RETURNED") && (
                                                        <span className="user-done">—</span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}

export default MyBorrows;
