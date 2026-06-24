import { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/user.css";
import "../../styles/fines.css";

function MyFines() {
    const [fines, setFines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const userName = localStorage.getItem("userName");
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        const fetchFines = async () => {
            setLoading(true);
            setError("");
            try {
                const memberRes = await axios.get(
                    `http://localhost:8080/members/user/${userId}`,
                    { headers }
                );
                const mid = memberRes.data.id;
                const res = await axios.get(
                    `http://localhost:8080/borrows/fines/member/${mid}`,
                    { headers }
                );
                setFines(res.data);
            } catch (err) {
                setError("Failed to load fines.");
            } finally {
                setLoading(false);
            }
        };
        fetchFines();
    }, []);

    const pendingFines  = fines.filter((f) => f.status === "PENDING");
    const pendingAmount = pendingFines.reduce((sum, f) => sum + f.amount, 0);

    return (
        <div>
            <div className="fines-header">
                <h1 className="fines-title">My Fines</h1>
                {pendingAmount > 0 && (
                    <span className="fines-total">Total Pending: ₹{pendingAmount}</span>
                )}
            </div>

            {error && (
                <div className="user-error-banner">
                    <span>⚠ {error}</span>
                    <button onClick={() => setError("")}>✕</button>
                </div>
            )}

            <div className="user-fine-info-card">
                <p>📋 Fines are generated when a book is returned after the due date.</p>
                <p>💰 Rate: ₹10 per overdue day. Payment must be made at the library counter.</p>
            </div>

            {pendingFines.length > 0 && (
                <div className="user-error-banner">
                    <span>
                        ⚠ You have {pendingFines.length} pending fine(s) totalling ₹{pendingAmount}.
                        Please visit the library counter to pay. You cannot borrow books until fines are cleared.
                    </span>
                </div>
            )}

            {loading ? (
                <p className="user-loading">Loading fines...</p>
            ) : (
                <div className="user-table-card">
                    <table className="user-table">
                        <thead>
                            <tr>
                                <th>Fine ID</th>
                                <th>Borrow ID</th>
                                <th>Amount</th>
                                <th>Payment Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fines.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="user-table-empty">No fines found. Keep returning books on time!</td>
                                </tr>
                            ) : (
                                fines.map((f) => (
                                    <tr key={f.id}>
                                        <td>#{f.id}</td>
                                        <td>#{f.borrowId}</td>
                                        <td>₹{f.amount}</td>
                                        <td>{f.paymentDate || "—"}</td>
                                        <td>
                                            <span className={`status-pill ${f.status.toLowerCase()}`}>
                                                {f.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default MyFines;
