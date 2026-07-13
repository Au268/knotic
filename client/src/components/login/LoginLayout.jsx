import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../../api/auth";

const LoginLayout = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState("");
  const [status, setStatus] = useState("idle"); // 'idle' | 'loading' | 'success'
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    identifier: "",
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const data = await login(formData);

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

      console.log("Logged in successfully!");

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
    <div className="bg-[#031427] text-[#d3e4fe] min-h-screen flex items-center justify-center p-4 relative font-sans overflow-hidden selection:bg-[#b8c3ff] selection:text-[#002388]">
      
      {/* Ambient Animated Background Waves */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div 
          className="absolute w-[200%] h-[200%] top-0 left-0 bg-[radial-gradient(circle_at_50%_50%,rgba(46,91,255,0.15)_0%,transparent_50%)] animate-spin"
          style={{ animationDuration: "20s" }}
        />
        <div 
          className="absolute w-[200%] h-[200%] top-0 left-0 bg-[radial-gradient(circle_at_30%_70%,rgba(111,0,190,0.1)_0%,transparent_40%)] animate-[spin_25s_linear_infinite_reverse]"
        />
      </div>

      {/* Login Main Container */}
      <main className="w-full max-w-[440px] z-10 transition-all duration-500">
        
        {/* Header / Logo */}
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-[#b8c3ff] tracking-tight mb-1">
            Knotic <span className="text-[#ddb7ff]">Digital</span>
          </h1>
          <p className="text-base text-[#c4c5d9] opacity-80">
            Your digital home, now even better.
          </p>
        </div>

        {/* Glassmorphic Card */}
        <div className="bg-[#102034]/65 backdrop-blur-[24px] border border-white/10 rounded-xl p-6 md:p-10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <h2 className="text-2xl font-semibold text-[#efefff] mb-2">Welcome back</h2>
          <p className="text-sm font-semibold text-[#c4c5d9] mb-6">Enter your details to continue your journey.</p>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-[#ffb2b7] text-sm px-4 py-3 rounded-lg mb-6 flex items-center gap-3 animate-in fade-in duration-300">
              <span className="material-symbols-outlined text-lg">error</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Username or Email Field */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold block ml-1 text-[#d3e4fe]" htmlFor="identifier">
                Username or Email
              </label>
              <div className="relative">
                <span className={`material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-base transition-colors select-none ${focusedField === "identifier" ? "text-[#b8c3ff]" : "text-[#8e90a2]"}`}>
                  person
                </span>
                <input
                  onFocus={() => setFocusedField("identifier")}
                  onBlur={() => setFocusedField("")}
                  className="w-full bg-[#000f21]/40 border border-[#434656]/30 rounded-lg py-3 pl-11 pr-4 text-base text-[#d3e4fe] placeholder:text-[#8e90a2]/50 transition-all outline-none focus:border-[#b8c3ff] focus:shadow-[0_0_10px_rgba(184,195,255,0.3)]"
                  id="identifier"
                  name="identifier"
                  placeholder="alex_m or alex@example.com"
                  type="text"
                  value={formData.identifier}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center px-1">
                <label className="text-sm font-semibold block text-[#d3e4fe]" htmlFor="password">
                  Password
                </label>
                <a className="text-sm font-semibold text-[#b8c3ff] hover:text-[#ddb7ff] transition-colors" href="#">
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <span className={`material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-base transition-colors select-none ${focusedField === "password" ? "text-[#b8c3ff]" : "text-[#8e90a2]"}`}>
                  lock
                </span>
                <input
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField("")}
                  className="w-full bg-[#000f21]/40 border border-[#434656]/30 rounded-lg py-3 pl-11 pr-12 text-base text-[#d3e4fe] placeholder:text-[#8e90a2]/50 transition-all outline-none focus:border-[#b8c3ff] focus:shadow-[0_0_10px_rgba(184,195,255,0.3)]"
                  id="password"
                  name="password"
                  placeholder="••••••••"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8e90a2] hover:text-[#d3e4fe] transition-colors"
                >
                  <span className="material-symbols-outlined select-none">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center px-1">
              <input
                className="w-4 h-4 rounded border-[#434656]/30 bg-[#102034] text-[#2e5bff] focus:ring-[#2e5bff] transition-all cursor-pointer"
                id="remember"
                type="checkbox"
              />
              <label className="ml-3 text-sm font-semibold text-[#c4c5d9] cursor-pointer" htmlFor="remember">
                Remember me
              </label>
            </div>

            {/* Login Button */}
            <button
              disabled={status !== "idle"}
              style={{
                background: status === "success" ? "#00c853" : "linear-gradient(to right, #2e5bff, #6f00be)"
              }}
              className="w-full text-white text-sm font-bold tracking-wide py-4 rounded-lg mt-2 transition-all duration-300 hover:brightness-110 hover:-translate-y-[2px] hover:shadow-[0_0_20px_rgba(46,91,255,0.4)] active:scale-95 disabled:pointer-events-none flex items-center justify-center gap-2"
              type="submit"
            >
              {status === "idle" && <span>Login</span>}
              {status === "loading" && (
                <>
                  <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                  <span>Logging in...</span>
                </>
              )}
              {status === "success" && (
                <>
                  <span className="material-symbols-outlined text-sm">check_circle</span>
                  <span>Redirecting...</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-[#434656]/20" />
            </div>
            <div className="relative flex justify-center text-sm uppercase">
              <span className="bg-[#102034] px-3 text-[#8e90a2]">OR</span>
            </div>
          </div>

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-3">
            <button className="bg-white/5 border border-white/10 flex items-center justify-center py-3 rounded-lg gap-3 group transition-all hover:bg-white/10 hover:border-white/20 active:scale-95">
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.9 3.14-1.92 4.14-1.22 1.22-3.1 2.54-6.4 2.54-5.16 0-9.28-4.18-9.28-9.34S7.32 2.2 12.48 2.2c2.8 0 4.94 1.1 6.7 2.76l2.3-2.3C19.12 1.08 16.12 0 12.48 0 5.6 0 0 5.6 0 12.48S5.6 24.96 12.48 24.96c3.7 0 6.5-1.22 8.7-3.5 2.26-2.26 2.96-5.42 2.96-7.96 0-.76-.06-1.48-.18-2.14h-11.48z" fill="#EA4335" />
              </svg>
              <span className="text-sm font-semibold text-[#c4c5d9] group-hover:text-[#d3e4fe]">Google</span>
            </button>
            <button className="bg-white/5 border border-white/10 flex items-center justify-center py-3 rounded-lg gap-3 group transition-all hover:bg-white/10 hover:border-white/20 active:scale-95">
              <svg className="w-5 h-5 fill-[#c4c5d9] group-hover:scale-110 group-hover:fill-[#d3e4fe] transition-all" viewBox="0 0 24 24">
                <path d="M17.05 20.28c-.98.95-2.05 1.61-3.19 1.61-1.12 0-1.5-.68-2.73-.68-1.25 0-1.68.66-2.71.66-1.14 0-2.28-.73-3.29-1.74-2.07-2.07-3.16-5.46-3.16-7.98 0-3.13 1.87-4.82 4.09-4.82 1.14 0 2 .67 2.72.67.72 0 1.63-.67 2.82-.67 1.1 0 2.23.44 3.03 1.23-1.83 1.14-1.53 3.65.34 4.5 0 0 .15.34.25.56-.25.59-.59 1.18-.97 1.66zM12.03 7.25c-.02-2.3 1.83-4.21 4.14-4.25.04 2.29-1.84 4.25-4.14 4.25z" />
              </svg>
              <span className="text-sm font-semibold text-[#c4c5d9] group-hover:text-[#d3e4fe]">Apple</span>
            </button>
          </div>
        </div>

        {/* Footer Link to Signup/Register */}
        <p className="text-center mt-6 text-base text-[#c4c5d9]">
          Don't have an account?{" "}
          <Link className="text-[#b8c3ff] font-semibold hover:underline" to="/signup">
            Register
          </Link>
        </p>

        {/* Essential Links */}
        <div className="mt-16 flex flex-wrap justify-center gap-6 opacity-40 hover:opacity-100 transition-opacity">
          <a className="text-xs hover:text-[#b8c3ff] transition-colors" href="#">Privacy Policy</a>
          <a className="text-xs hover:text-[#b8c3ff] transition-colors" href="#">Terms of Service</a>
          <a className="text-xs hover:text-[#b8c3ff] transition-colors" href="#">Help Center</a>
        </div>
      </main>

      {/* Fixed Footer Copyright */}
      <footer className="fixed bottom-4 w-full flex justify-center pointer-events-none">
        <span className="text-xs text-[#c4c5d9] opacity-30">© 2026 Knotic Digital. Made with love.</span>
      </footer>
    </div>
  );
};

export default LoginLayout;
