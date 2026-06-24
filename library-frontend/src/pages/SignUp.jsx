import   "../styles/signup.css";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
// import logo from "../assets/logo.png";
function SignUp(){
    const navigate=useNavigate();
     const [formData,setFormData]=useState({
        firstName:"",
        lastName:"",
        mobNo:"",
        email:"",
        addr:"",
        password:""
    });
    const [error,setError]=useState("");
    const [loading,setLoading]=useState(false);

    const handleChange=(e) =>{
        setFormData({
            ...formData,
            [e.target.name]:e.target.value
        });
        setError("");
    };
    const handleSubmit = async (e) => {

    e.preventDefault();
    setLoading(true);
    setError("");

    try {

        const response = await axios.post(
            "http://localhost:8080/auth/register",
            formData
        );

         const { message, userName } = response.data;
            alert(`${message}\n${userName}`);
            navigate("/login");

    } catch (error) {
        if(error.response){
              const status = error.response.status;
                const data = error.response.data;

                if (status === 400) {
                    // Validation errors from @Valid
                    if (data.errors) {
                        // Spring returns field errors as an object
                        const messages = Object.values(data.errors).join(", ");
                        setError(messages);
                    } else {
                        setError(data.message || "Invalid input. Please check your details.");
                    }
                } else if (status === 409) {
                    setError("An account with this email or mobile already exists.");
                } else if (status === 500) {
                    setError("Server error. Please try again later.");
                } else {
                    setError(data.message || "Something went wrong.");
                }

            } else if (error.request) {
                // Request was made but no response received (network issue / CORS)
                setError("Cannot connect to server. Please check your connection.");
            } else {
                setError("Unexpected error: " + error.message);
            }
        } finally {
            setLoading(false);
        }
        
    
    };
return(
<div className="signup-page">
<div className="signup-container">
<div className="left-side"> 
    <div className="card">
        <h1>Sign Up</h1>
    </div>
</div>
<div className="right-side">
<div className="form-card">
    <div className="back-link" onClick={() => navigate("/")}>
        ← Back to Home
    </div>
    {error && <div className="error-banner">
                                <span> {error}</span>
                                <button onClick={() => setError("")}>✕</button>
                            </div>}

        <form onSubmit={handleSubmit}>

            <div className="row">

                <div className="input-group">
                    <label>First Name</label>
                    <input
                        type="text"
                        name="firstName"
                         value={formData.firstName}
                        onChange={handleChange}
                        placeholder="First Name"
                        required
                    />
                </div>

                <div className="input-group">
                    <label>Last Name</label>
                    <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="Last Name"
                        required
                    />
                </div>

            </div>

            <div className="input-group">
                <label>Mobile Number</label>
                <input
                    type="text"
                    name="mobNo"
                    value={formData.mobNo}
                    onChange={handleChange}
                    placeholder="Mobile Number"
                    required
                />
            </div>

            <div className="input-group">
                <label>Email Address</label>
                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email Address"
                    required
                />
            </div>

            <div className="input-group">
                <label>Address</label>
                <input
                    type="text"
                    name="addr"
                    value={formData.addr}
                        onChange={handleChange}
                    placeholder="Address"
                    required
                />
            </div>

            <div className="input-group">
                <label>Password</label>
                <input
                    type="password"
                    name="password"
                    value={formData.password}
                        onChange={handleChange}
                    placeholder="Password"
                    required    
                />
            </div>

            <button type="submit" className="signup-btn">
                {loading? "Signing Up...":"Sign Up"}
            </button>
                    <p className="login-link">
            Already have an account?
            <span onClick={()=>navigate("/login", { replace: true })}> Sign In </span>
        </p>

        </form>

    </div>
    </div>
</div>
</div>

);
}
export default SignUp;