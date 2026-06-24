import { useNavigate } from "react-router-dom";
import "../styles/login.css";
import axios from "axios";
import {useState} from "react";
// import { useState } from "react";
function Login(){
    const navigate=useNavigate();
   const[formData,setFormData]=useState({
    userName:"",
    password:""
   });
   const[error,setError]=useState("");
   const[loading,setLoading]=useState(false);
   const handleChange=(e)=>{
    setFormData({
        ...formData,
        [e.target.name]:e.target.value
    });
    setError("");
   }
   const handleSubmit= async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(""); 
    try{
        const response = await axios.post(
            "http://localhost:8080/auth/login",
            formData
        )
        const { message, token, role, userId } = response.data;

        //storing token 
        localStorage.setItem("token", token);
        localStorage.setItem("userId", userId);
        localStorage.setItem("userName", formData.userName);
        localStorage.setItem("role", role);

        alert(message);
            if (role === "ADMIN") {
                navigate("/admin");
            } else {
                navigate("/user");
            }
    }
     catch (error) {
    if (error.response) {
        const status = error.response.status;
        const data = error.response.data;

        if (status === 400) {
            setError(data.message || "Invalid username or password.");
        } else if (status === 401) {
            setError("Unauthorized. Please check your credentials.");
        } else if (status === 500) {
            setError("Server error. Please try again later.");
        } else {
            setError(data.message || "Something went wrong.");
        }

    } else if (error.request) {       
        setError("Cannot connect to server. Please check your connection.");
    } else {
        setError("Unexpected error: " + error.message);
    }
}
         finally {
            setLoading(false);
        }
   };
    return(
        <div className="login-page">
            <div className="login-container">
                <div className="left-side">
                    <div className="card">
                        <h1>Welcome Back!!!</h1>
                    </div>
                </div>
                <div className="right-side">
                    <div className="form-card">
                        <div className="back-link" onClick={() => navigate("/")}>
                            ← Back to Home
                        </div>
                        <h2>Login</h2>
                        {error && (
                            <div className="error-banner">
                                <span> {error}</span>
                                <button onClick={() => setError("")}>✕</button>
                            </div>
                        )}
                        <form onSubmit={handleSubmit}>
                            <div className="input-group">
                                <label>Username</label>
                                <input type="text" placeholder="Username"
                                   onChange={handleChange}
                                    name="userName"
                                    value={formData.userName}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label>Password</label>
                                <input type="password" placeholder="Paaword"
                                 name="password"
                                   onChange={handleChange}
                                   value={formData.password}
                                   required
                                />
                            </div>
                            <button className="login-btn" type="submit" disabled={loading}>
                                {loading?"Logging in...":"Login"}
                            </button>
                             <p className="signup-link">
                                Don't have an account?
                                <span
                                    onClick={() => navigate("/signup", { replace: true })}>
                                    Sign Up
                                </span>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default Login;