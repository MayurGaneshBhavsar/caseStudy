import { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/books.css";

function Books() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [view, setView] = useState("list"); // "list" | "add" | "edit"
    const [editBook, setEditBook] = useState(null);
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState("");

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const emptyForm = {
        isbn: "",
        title: "",
        author: "",
        category: "",
        totalCopies: "",
        availableCopies: ""
    };
    const [formData, setFormData] = useState(emptyForm);

    const fetchBooks = async () => {
        setLoading(true);
        setError("");
        try {
            const response = await axios.get("http://localhost:8080/books", { headers });
            setBooks(response.data);
        } catch (err) {
            setError("Failed to load books.", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setFormError("");
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError("");
        try {
            await axios.post("http://localhost:8080/books", formData, { headers });
            setSuccess("Book added successfully!");
            setFormData(emptyForm);
            setView("list");
            fetchBooks();
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to add book.");
        } finally {
            setFormLoading(false);
        }
    };

    const openEdit = (book) => {
        setEditBook(book);
        setFormData({
            isbn: book.isbn,
            title: book.title,
            author: book.author,
            category: book.category,
            totalCopies: book.totalCopies,
            availableCopies: book.availableCopies
        });
        setFormError("");
        setView("edit");
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError("");
        try {
            await axios.put(
                `http://localhost:8080/books/${editBook.isbn}`,
                formData,
                { headers }
            );
            setSuccess("Book updated successfully!");
            setFormData(emptyForm);
            setEditBook(null);
            setView("list");
            fetchBooks();
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to update book.");
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async (isbn) => {
        if (!window.confirm("Are you sure you want to delete this book?")) return;
        setError("");
        setSuccess("");
        try {
            await axios.delete(`http://localhost:8080/books/${isbn}`, { headers });
            setSuccess("Book deleted successfully!");
            fetchBooks();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete book.");
        }
    };

    const handleCancel = () => {
        setFormData(emptyForm);
        setFormError("");
        setEditBook(null);
        setView("list");
    };

    // ── LIST VIEW ─────────────────────────────────────────────
    if (view === "list") {
        return (
            <div>
                <div className="books-header">
                    <h1 className="books-title">Books</h1>
                    <button
                        className="btn-add"
                        onClick={() => { setView("add"); setFormData(emptyForm); setFormError(""); setSuccess(""); }}
                    >
                        + Add Book
                    </button>
                </div>

                {success && (
                    <div className="success-banner">
                        <span>✓ {success}</span>
                        <button onClick={() => setSuccess("")}>✕</button>
                    </div>
                )}

                {error && (
                    <div className="books-error-banner">
                        <span>⚠ {error}</span>
                        <button onClick={() => setError("")}>✕</button>
                    </div>
                )}

                {loading ? (
                    <p className="books-loading">Loading books...</p>
                ) : (
                    <div className="books-table-card">
                        <table className="books-table">
                            <thead>
                                <tr>
                                    <th>ISBN</th>
                                    <th>Title</th>
                                    <th>Author</th>
                                    <th>Category</th>
                                    <th>Total</th>
                                    <th>Available</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {books.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="books-empty">No books found.</td>
                                    </tr>
                                ) : (
                                    books.map((book) => (
                                        <tr key={book.isbn}>
                                            <td>{book.isbn}</td>
                                            <td>{book.title}</td>
                                            <td>{book.author}</td>
                                            <td>{book.category}</td>
                                            <td>{book.totalCopies}</td>
                                            <td>
                                                <span className={
                                                    book.availableCopies === 0
                                                        ? "copies-unavailable"
                                                        : "copies-available"
                                                }>
                                                    {book.availableCopies}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="books-actions">
                                                    <button
                                                        className="btn-edit"
                                                        onClick={() => openEdit(book)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="btn-delete"
                                                        onClick={() => handleDelete(book.isbn)}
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

    // ── ADD / EDIT FORM VIEW ──────────────────────────────────
    return (
        <div>
            <div className="books-form-header">
                <h1 className="books-title">
                    {view === "add" ? "Add Book" : "Edit Book"}
                </h1>
                <button className="btn-back" onClick={handleCancel}>
                    ← Back to list
                </button>
            </div>

            <div className="books-form-card">
                <form onSubmit={view === "add" ? handleAdd : handleUpdate}>

                    {formError && (
                        <div className="books-error-banner">
                            <span>⚠ {formError}</span>
                            <button type="button" onClick={() => setFormError("")}>✕</button>
                        </div>
                    )}

                    <div className="books-input-group">
                        <label>ISBN</label>
                        <input
                            type="text"
                            name="isbn"
                            value={formData.isbn}
                            onChange={handleChange}
                            placeholder="Enter ISBN"
                            required
                            disabled={view === "edit"}
                        />
                        {view === "edit" && <small>ISBN cannot be changed.</small>}
                    </div>

                    <div className="books-input-group">
                        <label>Title</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter book title"
                            required
                        />
                    </div>

                    <div className="books-input-group">
                        <label>Author</label>
                        <input
                            type="text"
                            name="author"
                            value={formData.author}
                            onChange={handleChange}
                            placeholder="Enter author name"
                            required
                        />
                    </div>

                    <div className="books-input-group">
                        <label>Category</label>
                        <input
                            type="text"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            placeholder="Enter category"
                            required
                        />
                    </div>

                    <div className="books-form-row">
                        <div className="books-input-group">
                            <label>Total Copies</label>
                            <input
                                type="number"
                                name="totalCopies"
                                value={formData.totalCopies}
                                onChange={handleChange}
                                placeholder="e.g. 5"
                                min="1"
                                required
                            />
                        </div>

                        <div className="books-input-group">
                            <label>Available Copies</label>
                            <input
                                type="number"
                                name="availableCopies"
                                value={formData.availableCopies}
                                onChange={handleChange}
                                placeholder="e.g. 5"
                                min="0"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="books-submit-btn"
                        disabled={formLoading}
                    >
                        {formLoading
                            ? (view === "add" ? "Adding..." : "Updating...")
                            : (view === "add" ? "Add Book" : "Update Book")}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default Books;
