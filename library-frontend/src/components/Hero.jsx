import "../styles/Hero.css";
import { useNavigate } from "react-router-dom";

function Hero() {
    const navigate = useNavigate();
    return (
        <section className="hero">
            <div className="hero-left">
                <h1>Library Management
                    <br />
                    System</h1>
                <p></p>
                <div className="hero-btn">
                    <button className="start-btn" onClick={() => navigate("/login")}>
                        Get Started
                    </button>
                    <button className="register-btn" onClick={() => navigate("/signup")}>
                        Sign Up Here
                    </button>
                </div>
            </div>
        </section>
    );
}

export default Hero;
