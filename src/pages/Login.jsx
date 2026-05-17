import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import loginImage from "../assets/loginimg.png";
import googlepng from "../assets/google.png";
import { SERVER_URL, API_BASE } from "../config";
import { apiFetch } from "../utils/api";
import { useToast } from "../context/ToastContext";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Forgot password states
  const [view, setView] = useState("login"); // 'login' | 'forgot' | 'verifyForgot'
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  
  const nav = useNavigate();
  const toast = useToast();

  // Instagram-style auto-login: if we already have a valid session
  // (localStorage access token, or a refresh cookie that still works),
  // skip the login form and jump straight to the dashboard.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch(`${API_BASE}/profile`);
        if (!cancelled && res && res.ok) {
          window.location.replace("/dashboard");
          return;
        }
      } catch {
        // network error — fall through to the login form
      }
      if (!cancelled) setCheckingSession(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        const res = await fetch(
          `${SERVER_URL}/api/auth/google`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              token: tokenResponse.access_token,
              type: "access_token"
            }),
          }
        );

        const data = await res.json();
        
        if (data.token) {
          localStorage.setItem("token", data.token);
          window.location.href = "/dashboard";
        } else {
          toast.error(data.error || data.msg || "Google login failed");
        }
      } catch (e) {
        toast.error("Google login failed: " + e.message);
      }
      setLoading(false);
    },
    onError: () => console.log("Google Login Failed")
  });

  const login = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.status === 403 && data.requireVerification) {
        toast.error(data.error);
        nav("/signup"); // Or optionally add a direct verify view here
        return;
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
        window.location.href = "/dashboard";
      } else {
        toast.error(data.error || data.msg || "Login failed");
      }
    } catch (e) {
      toast.error("Server error ");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) return toast.error("Please enter your email first.");
    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setView("verifyForgot");
      } else {
        toast.error(data.error || "Failed to send reset email");
      }
    } catch (error) {
      toast.error("Server error.");
    }
    setLoading(false);
  };

  const resetPassword = async () => {
    if (!otp || !newPassword) return toast.error("Fill all fields.");
    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Password reset successful! Please log in.");
        setView("login");
        setPassword("");
        setOtp("");
      } else {
        toast.error(data.error || "Failed to reset password.");
      }
    } catch (error) {
      toast.error("Server error.");
    }
    setLoading(false);
  }

  if (checkingSession) {
    return <div className="min-h-screen bg-[#0d0d0d]" />;
  }

  return (
    <div
      className="min-h-screen flex items-center relative bg-[#0d0d0d] text-white"
      style={{
        backgroundImage: `url(${loginImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="bg-white/5 backdrop-blur-xl p-8 absolute right-20 rounded-2xl border border-white/10 w-1/4 min-w-[320px]">
        {view === "login" && (
          <>
            <h1 className="text-2xl mb-10 text-center font-bold">Hi! Human.</h1>

            <input
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-14 p-2 mb-5 bg-black/0 border-white/20 border rounded-lg focus:outline-none focus:border-[#0a4754]"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && login()}
              className="w-full h-14 p-2 mb-2 bg-black/0 border-white/20 border rounded-lg focus:outline-none focus:border-[#0a4754]"
            />
            
           {/* <div className="flex justify-end mb-5">
               <span className="text-xs text-blue-400 cursor-pointer hover:underline" onClick={() => setView("forgot")}>
                 Forgot password?
               </span>
            </div> */}

            <button
              onClick={login}
              disabled={loading}
              className="w-full h-14 bg-[#07323C] py-2 rounded-lg font-bold hover:bg-[#0a4754] transition"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
            <p className="mt-4 text-sm text-center">
              No account?{" "}
              <span
                className="text-blue-400 cursor-pointer hover:underline"
                onClick={() => nav("/signup")}
              >
                Sign up
              </span>
            </p>
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-[1px] bg-white/20"></div>
              <p className="text-white/60 text-sm whitespace-nowrap">
                Or sign in with
              </p>
              <div className="flex-1 h-[1px] bg-white/20"></div>
            </div>

            <div className="w-full flex justify-center items-center content-center relative mt-6">
              <div onClick={() => googleLogin()} className="w-full border border-white/20 rounded-lg h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 transition relative overflow-hidden cursor-pointer">
                <img
                  src={googlepng}
                  alt="google"
                  className="w-5 h-5 mr-3 pointer-events-none"
                />
                <span className="text-white/80 font-medium pointer-events-none">Google</span>
              </div>
            </div>
          </>
        )}

        {view === "forgot" && (
          <>
            <h1 className="text-2xl mb-2 text-center font-bold">Reset Password</h1>
            <p className="text-sm text-center text-white/70 mb-6">Enter your email to receive a recovery code.</p>

            <input
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleForgotPassword()}
              className="w-full h-14 p-2 mb-6 bg-black/0 border-white/20 border rounded-lg focus:outline-none focus:border-[#0a4754]"
            />

            <button
              onClick={handleForgotPassword}
              disabled={loading}
              className="w-full h-14 bg-[#07323C] py-2 rounded-lg font-bold hover:bg-[#0a4754] transition disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>

            <div className="mt-4 text-center">
              <span className="text-sm text-blue-400 cursor-pointer hover:underline" onClick={() => setView("login")}>Back to Login</span>
            </div>
          </>
        )}

        {view === "verifyForgot" && (
           <>
            <h1 className="text-2xl mb-2 text-center font-bold">New Password</h1>
            <p className="text-sm text-center text-white/70 mb-6">We've sent a code to {email}</p>

            <input
              placeholder="6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              className="w-full h-14 p-2 mb-4 bg-black/0 border-white/20 border rounded-lg text-center tracking-widest text-xl focus:outline-none focus:border-[#0a4754]"
            />

            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && resetPassword()}
              className="w-full h-14 p-2 mb-6 bg-black/0 border-white/20 border rounded-lg focus:outline-none focus:border-[#0a4754]"
            />

            <button
              onClick={resetPassword}
              disabled={loading}
              className="w-full h-14 bg-[#07323C] py-2 rounded-lg font-bold hover:bg-[#0a4754] transition disabled:opacity-50"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>

            <div className="flex justify-between items-center mt-4 text-sm text-blue-400">
              <span className="cursor-pointer hover:underline" onClick={() => setView("login")}>Cancel</span>
              <span className="cursor-pointer hover:underline" onClick={handleForgotPassword}>Resend Code</span>
            </div>
           </>
        )}
      </div>
    </div>
  );
}