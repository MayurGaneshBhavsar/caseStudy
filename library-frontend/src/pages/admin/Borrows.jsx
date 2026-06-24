import { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/borrows.css";

function Borrows() {
    const [borrows, setBorrows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [view, setView] = useState("list");
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState("");
    const [refresh, setRefresh] = useState(false);

    const [formData, setFormData] = useState({ userId: "", title: "" });

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        const fetchBorrows = async () => {
            setLoading(true);
            setError("");
            try {
                const res = await axios.get("http://localhost:8080/borrows", { headers });
                setBorrows(res.data);
            } catch (err) {
                setError("Failed to load borrows.", err);
            } finally {
                setLoading(false);
            }
        };
        fetchBorrows();
    }, [refresh]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setFormError("");
    };

    const handleIssue = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError("");
        try {
            await axios.post("http://localhost:8080/borrows", formData, { headers });
            setSuccess("Book issued successfully!");
            setFormData({ userId: "", title: "" });
            setView("list");
            setRefresh((prev) => !prev);
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to issue book.");
        } finally {
            setFormLoading(false);
        }
    };

    const handleReturn = async (id) => {
        if (!window.confirm("Mark this book as returned?")) return;
        setError(""); setSuccess("");
        try {
            await axios.put(`http://localhost:8080/borrows/return/${id}`, {}, { headers });
            setSuccess("Book returned successfully!");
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

    if (view === "list") {
        return (
            <div>
                <div className="borrows-header">
                    <h1 className="borrows-title">Borrows</h1>
                    <button
                        className="btn-add"
                        onClick={() => { setView("add"); setFormData({ userId: "", title: "" }); setFormError(""); setSuccess(""); }}
                    >
                        + Issue Book
                    </button>
                </div>

                {success && (
                    <div className="borrows-success-banner">
                        <span>✓ {success}</span>
                        <button onClick={() => setSuccess("")}>✕</button>
                    </div>
                )}
                {error && (
                    <div className="borrows-error-banner">
                        <span>⚠ {error}</span>
                        <button onClick={() => setError("")}>✕</button>
                    </div>
                )}

                {loading ? (
                    <p className="borrows-loading">Loading borrows...</p>
                ) : (
                    <div className="borrows-table-card">
                        <table className="borrows-table">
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
                                    <tr><td colSpan="6" className="borrows-empty">No borrows found.</td></tr>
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
                                                <div className="borrows-actions">
                                                    {b.status === "ISSUED" && (
                                                        <>
                                                            <button className="btn-return" onClick={() => handleReturn(b.id)}>Return</button>
                                                            <button className="btn-extend" onClick={() => handleExtend(b.id)}>Extend</button>
                                                        </>
                                                    )}
                                                    {b.status !== "ISSUED" && <span className="borrows-done">—</span>}
                                                </div>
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

    return (
        <div>
            <div className="borrows-form-header">
                <h1 className="borrows-title">Issue Book</h1>
                <button className="btn-back" onClick={() => { setView("list"); setFormError(""); }}>
                    ← Back to list
                </button>
            </div>

            <div className="borrows-form-card">
                <form onSubmit={handleIssue}>
                    {formError && (
                        <div className="borrows-error-banner">
                            <span>⚠ {formError}</span>
                            <button type="button" onClick={() => setFormError("")}>✕</button>
                        </div>
                    )}

                    <div className="borrows-input-group">
                        <label>User ID</label>
                        <input
                            type="text"
                            name="userId"
                            value={formData.userId}
                            onChange={handleChange}
                            placeholder="Enter user ID"
                            required
                        />
                    </div>

                    <div className="borrows-input-group">
                        <label>Book Title</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter exact book title"
                            required
                        />
                    </div>

                    <button type="submit" className="borrows-submit-btn" disabled={formLoading}>
                        {formLoading ? "Issuing..." : "Issue Book"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Borrows;
