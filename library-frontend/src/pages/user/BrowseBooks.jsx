import { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/user.css";

function BrowseBooks() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [searchType, setSearchType] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [borrowingId, setBorrowingId] = useState(null);

    // membership status checks
    const [member, setMember] = useState(null);
    const [blockReason, setBlockReason] = useState("");

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const userName = localStorage.getItem("userName");
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            setError("");
            try {
                // fetch books always
                const bookRes = await axios.get("http://localhost:8080/books", { headers });
                setBooks(bookRes.data);

                // fetch member separately so books still show even if member not found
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

                    const hasOverdue = borrowRes.data.some((b) => b.status === "OVERDUE");

                    if (m.status === "INACTIVE") {
                        setBlockReason("Your membership has expired. Contact admin to renew.");
                    } else if (hasOverdue) {
                        setBlockReason("You have overdue books. Return them before borrowing new ones.");
                    }
                } catch (memberErr) {
                    if (memberErr.response?.status === 404) {
                        setBlockReason("You don't have a membership. Contact admin to register.");
                    }
                }
            } catch (err) {
                setError("Failed to load books.");
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    const handleSearch = async () => {
        if (searchType !== "all" && !searchQuery.trim()) return;
        setSearching(true);
        setError("");
        try {
            let res;
            if (searchType === "all") {
                res = await axios.get("http://localhost:8080/books", { headers });
            } else {
                res = await axios.get(
                    `http://localhost:8080/books/${searchType}/${encodeURIComponent(searchQuery.trim())}`,
                    { headers }
                );
            }
            setBooks(res.data);
        } catch (err) {
            setError(err.response?.data?.message || "No books found.");
            setBooks([]);
        } finally {
            setSearching(false);
        }
    };

    const handleBorrow = async (title) => {
        if (blockReason) {
            setError(blockReason);
            return;
        }
        setBorrowingId(title);
        setError("");
        setSuccess("");
        try {
            await axios.post(
                "http://localhost:8080/borrows",
                { userId, title },
                { headers }
            );
            setSuccess(`"${title}" borrowed successfully! Due in 15 days.`);
            // refresh books to update available copies
            const res = await axios.get("http://localhost:8080/books", { headers });
            setBooks(res.data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to borrow book.");
        } finally {
            setBorrowingId(null);
        }
    };

    return (
        <div>
            <h1 className="user-page-title">Browse Books</h1>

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
            {blockReason && !error && (
                <div className="user-error-banner">
                    <span>⚠ {blockReason}</span>
                </div>
            )}

            <div className="user-search-bar">
                <select value={searchType} onChange={(e) => { setSearchType(e.target.value); setSearchQuery(""); }}>
                    <option value="all">All Books</option>
                    <option value="title">By Title</option>
                    <option value="author">By Author</option>
                    <option value="category">By Category</option>
                </select>
                {searchType !== "all" && (
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={`Search by ${searchType}...`}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    />
                )}
                <button className="user-search-btn" onClick={handleSearch} disabled={searching}>
                    {searching ? "Searching..." : "Search"}
                </button>
            </div>

            {loading ? (
                <p className="user-loading">Loading books...</p>
            ) : (
                <div className="user-table-card">
                    <table className="user-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Author</th>
                                <th>Category</th>
                                <th>Available</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {books.length === 0 ? (
                                <tr><td colSpan="5" className="user-table-empty">No books found.</td></tr>
                            ) : (
                                books.map((book) => (
                                    <tr key={book.isbn}>
                                        <td>{book.title}</td>
                                        <td>{book.author}</td>
                                        <td>{book.category}</td>
                                        <td>
                                            <span className={
                                                book.availableCopies === 0
                                                    ? "status-pill inactive"
                                                    : "status-pill active"
                                            }>
                                                {book.availableCopies === 0 ? "Unavailable" : book.availableCopies}
                                            </span>
                                        </td>
                                        <td>
                                            {book.availableCopies > 0 && !blockReason ? (
                                                <button
                                                    className="user-borrow-btn"
                                                    onClick={() => handleBorrow(book.title)}
                                                    disabled={borrowingId === book.title}
                                                >
                                                    {borrowingId === book.title ? "Borrowing..." : "Borrow"}
                                                </button>
                                            ) : (
                                                <span className="user-done">—</span>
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

export default BrowseBooks;
