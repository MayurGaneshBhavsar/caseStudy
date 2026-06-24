import { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/members.css";

function Members() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [view, setView] = useState("list"); // "list" | "add"
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState("");
    const [refresh, setRefresh] = useState(false);

    const [formData, setFormData] = useState({ userId: "" });

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        const fetchMembers = async () => {
            setLoading(true);
            setError("");
            try {
                const response = await axios.get("http://localhost:8080/members", { headers });
                setMembers(response.data);
            } catch (err) {
                setError("Failed to load members.", err);
            } finally {
                setLoading(false);
            }
        };
        fetchMembers();
    }, [refresh]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setFormError("");
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError("");
        try {
            await axios.post("http://localhost:8080/members", formData, { headers });
            setSuccess("Membership created successfully!");
            setFormData({ userId: "" });
            setView("list");
            setRefresh((prev) => !prev);
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to create membership.");
        } finally {
            setFormLoading(false);
        }
    };

    const handleRenew = async (id) => {
        setError("");
        setSuccess("");
        try {
            await axios.put(`http://localhost:8080/members/renew/${id}`, {}, { headers });
            setSuccess("Membership renewed successfully!");
            setRefresh((prev) => !prev);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to renew membership.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this membership?")) return;
        setError("");
        setSuccess("");
        try {
            await axios.delete(`http://localhost:8080/members/${id}`, { headers });
            setSuccess("Membership deleted successfully!");
            setRefresh((prev) => !prev);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete membership.");
        }
    };

    const handleCancel = () => {
        setFormData({ userId: "" });
        setFormError("");
        setView("list");
    };

    // ── LIST VIEW ─────────────────────────────────────────────
    if (view === "list") {
        return (
            <div>
                <div className="members-header">
                    <h1 className="members-title">Members</h1>
                    <button
                        className="btn-add"
                        onClick={() => { setView("add"); setFormData({ userId: "" }); setFormError(""); setSuccess(""); }}
                    >
                        + Add Member
                    </button>
                </div>

                {success && (
                    <div className="members-success-banner">
                        <span>✓ {success}</span>
                        <button onClick={() => setSuccess("")}>✕</button>
                    </div>
                )}

                {error && (
                    <div className="members-error-banner">
                        <span>⚠ {error}</span>
                        <button onClick={() => setError("")}>✕</button>
                    </div>
                )}

                {loading ? (
                    <p className="members-loading">Loading members...</p>
                ) : (
                    <div className="members-table-card">
                        <table className="members-table">
                            <thead>
                                <tr>
                                    <th>Member ID</th>
                                    <th>User ID</th>
                                    <th>Membership End</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {members.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="members-empty">No members found.</td>
                                    </tr>
                                ) : (
                                    members.map((member) => (
                                        <tr key={member.id}>
                                            <td>{member.id}</td>
                                            <td>{member.userId}</td>
                                            <td>{member.membershipEnd}</td>
                                            <td>
                                                <span className={
                                                    member.status === "ACTIVE"
                                                        ? "status-active"
                                                        : "status-inactive"
                                                }>
                                                    {member.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="members-actions">
                                                    <button
                                                        className="btn-renew"
                                                        onClick={() => handleRenew(member.id)}
                                                    >
                                                        Renew
                                                    </button>
                                                    <button
                                                        className="btn-delete"
                                                        onClick={() => handleDelete(member.id)}
                                                    >
                                                        Delete
                                                    </button>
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

    // ── ADD FORM VIEW ─────────────────────────────────────────
    return (
        <div>
            <div className="members-form-header">
                <h1 className="members-title">Add Member</h1>
                <button className="btn-back" onClick={handleCancel}>
                    ← Back to list
                </button>
            </div>

            <div className="members-form-card">
                <form onSubmit={handleAdd}>

                    {formError && (
                        <div className="members-error-banner">
                            <span>⚠ {formError}</span>
                            <button type="button" onClick={() => setFormError("")}>✕</button>
                        </div>
                    )}

                    <div className="members-input-group">
                        <label>User ID</label>
                        <input
                            type="text"
                            name="userId"
                            value={formData.userId}
                            onChange={handleChange}
                            placeholder="Enter User ID (e.g. LIB001)"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="members-submit-btn"
                        disabled={formLoading}
                    >
                        {formLoading ? "Saving..." : "Create Membership"}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default Members;
