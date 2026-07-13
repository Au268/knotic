import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import InputField from "./InputField";
import { signup } from "../../api/auth.js";

const SignupForm = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState("idle"); // 'idle' | 'loading' | 'success'
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    displayName: "",
    username: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error message when user starts typing again
    if (error) setError("");
  };

  const handleRipple = (e) => {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ripple = document.createElement("span");
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.className = "absolute bg-white/20 rounded-full w-2 h-2 pointer-events-none transform -translate-x-1/2 -translate-y-1/2 animate-ping";
    
    button.appendChild(ripple);
    setTimeout(() => ripple.remove(), 1000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const data = await signup(formData);

      setStatus("success");
      
      // Store token and user details in localStorage
      localStorage.setItem("token", data.data.token);
      localStorage.setItem("user", JSON.stringify({
        _id: data.data._id,
        username: data.data.username,
        email: data.data.email,
        displayName: data.data.displayName,
        avatar: data.data.avatar,
      }));

      console.log("Account created successfully!");
      
      // Short delay for visual welcome feedback before redirecting
      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (err) {
      console.error(err);
      setError(err.message);
      setStatus("idle");
    }
  };

  return (
    <div className="w-full max-w-lg bg-[#102034]/70 backdrop-blur-[20px] border border-white/10 rounded-xl p-6 md:p-10 shadow-2xl animate-in fade-in zoom-in-95 duration-1000 delay-150">
      
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-[#ffb2b7] text-sm px-4 py-3 rounded-lg mb-6 flex items-center gap-3 animate-in fade-in duration-300">
          <span className="material-symbols-outlined text-lg">error</span>
          <span>{error}</span>
        </div>
      )}

      <form className="space-y-6" onSubmit={handleSubmit}>
        
        <InputField 
          label="Full Name" 
          id="displayName" 
          icon="person" 
          placeholder="Alex Knotic" 
          required={false}
          value={formData.displayName}
          onChange={handleChange}
        />
        
        <InputField 
          label="Email Address" 
          id="email" 
          icon="mail" 
          placeholder="alex@example.com" 
          type="email" 
          value={formData.email}
          onChange={handleChange}
        />

        {/* Responsive Grid for Username & Password */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputField 
            label="Username" 
            id="username" 
            icon="alternate_email" 
            placeholder="alex_m" 
            value={formData.username}
            onChange={handleChange}
          />
          <InputField 
            label="Password" 
            id="password" 
            icon="lock" 
            placeholder="••••••••" 
            type="password" 
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        {/* Terms & Conditions */}
        <div className="flex items-start gap-3 py-1">
          <div className="flex items-center h-5">
            <input
              className="w-5 h-5 rounded border-[#434656] bg-[#26364a] text-[#2e5bff] focus:ring-[#b8c3ff] focus:ring-offset-[#031427] transition-all cursor-pointer"
              id="terms"
              required
              type="checkbox"
            />
          </div>
          <label className="text-xs font-normal text-[#c4c5d9]" htmlFor="terms">
            I agree to the{" "}
            <a className="text-[#b8c3ff] hover:underline transition-all" href="#">Terms of Service</a>
            {" "}and{" "}
            <a className="text-[#b8c3ff] hover:underline transition-all" href="#">Privacy Policy</a>.
          </label>
        </div>

        {/* Action Button */}
        <button
          onClick={handleRipple}
          disabled={status !== "idle"}
          style={{
            background: status === "success" ? "#00c853" : "linear-gradient(135deg, #2e5bff 0%, #6f00be 100%)"
          }}
          className="relative overflow-hidden w-full h-14 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-3 active:scale-[0.98] transition-all duration-300 hover:shadow-[0_0_20px_rgba(46,91,255,0.4)] hover:-translate-y-[1px] disabled:pointer-events-none"
          type="submit"
        >
          {status === "idle" && (
            <>
              <span>Create Account</span>
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </>
          )}
          {status === "loading" && (
            <>
              <span className="material-symbols-outlined animate-spin">sync</span>
              <span>Creating...</span>
            </>
          )}
          {status === "success" && (
            <>
              <span className="material-symbols-outlined">check_circle</span>
              <span>Welcome!</span>
            </>
          )}
        </button>
      </form>

      {/* Secondary Action */}
      <div className="mt-6 text-center">
        <p className="text-base font-normal text-[#c4c5d9]">
          Already have an account?{" "}
          <Link className="text-[#b8c3ff] font-bold hover:text-[#dde1ff] transition-colors" to="/login">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupForm;