import { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/fines.css";

function Fines() {
    const [fines, setFines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [refresh, setRefresh] = useState(false);

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        const fetchFines = async () => {
            setLoading(true);
            setError("");
            try {
                const res = await axios.get("http://localhost:8080/borrows/fines", { headers });
                setFines(res.data);
            } catch (err) {
                setError("Failed to load fines.", err);
            } finally {
                setLoading(false);
            }
        };
        fetchFines();
    }, [refresh]);

    const handlePayFine = async (fineId) => {
        if (!window.confirm("Mark this fine as paid?")) return;
        setError(""); setSuccess("");
        try {
            await axios.put(`http://localhost:8080/borrows/pay-fine/${fineId}`, {}, { headers });
            setSuccess("Fine marked as paid!");
            setRefresh((prev) => !prev);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to pay fine.");
        }
    };

    const pendingTotal = fines
        .filter((f) => f.status === "PENDING")
        .reduce((sum, f) => sum + f.amount, 0);

    return (
        <div>
            <div className="fines-header">
                <h1 className="fines-title">Fines</h1>
                {pendingTotal > 0 && (
                    <span className="fines-total">Total Pending: ₹{pendingTotal}</span>
                )}
            </div>

            {success && (
                <div className="fines-success-banner">
                    <span>✓ {success}</span>
                    <button onClick={() => setSuccess("")}>✕</button>
                </div>
            )}
            {error && (
                <div className="fines-error-banner">
                    <span>⚠ {error}</span>
                    <button onClick={() => setError("")}>✕</button>
                </div>
            )}

            {loading ? (
                <p className="fines-loading">Loading fines...</p>
            ) : (
                <div className="fines-table-card">
                    <table className="fines-table">
                        <thead>
                            <tr>
                                <th>Fine ID</th>
                                <th>Member ID</th>
                                <th>Borrow ID</th>
                                <th>Amount</th>
                                <th>Payment Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fines.length === 0 ? (
                                <tr><td colSpan="7" className="fines-empty">No fines found.</td></tr>
                            ) : (
                                fines.map((f) => (
                                    <tr key={f.id}>
                                        <td>#{f.id}</td>
                                        <td>{f.memberId}</td>
                                        <td>#{f.borrowId}</td>
                                        <td>₹{f.amount}</td>
                                        <td>{f.paymentDate || "—"}</td>
                                        <td>
                                            <span className={`status-pill ${f.status.toLowerCase()}`}>
                                                {f.status}
                                            </span>
                                        </td>
                                        <td>
                                            {f.status === "PENDING" ? (
                                                <button className="btn-pay" onClick={() => handlePayFine(f.id)}>
                                                    Pay Fine
                                                </button>
                                            ) : (
                                                <span className="fines-done">—</span>
                                            )}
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

export default Fines;
