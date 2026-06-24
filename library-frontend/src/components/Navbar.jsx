import "../styles/Navbar.css";
import logo_book from "../assets/logo_book.png";
import { useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();
    return (
        <nav className="navbar">
            <div className="logo" onClick={() => navigate("/")}>
                <img src={logo_book} alt="logo" />
            </div>
            <ul className="nav-links">
                <li className="active">Home</li>
                <li>About</li>
                <li>Contact</li>
            </ul>
            <div className="buttons">
                <button className="login-btn" onClick={() => navigate("/login")}>Login</button>
                <button className="register-btn" onClick={() => navigate("/signup")}>Sign Up</button>
            </div>
        </nav>
    );
}

export default Navbar;
