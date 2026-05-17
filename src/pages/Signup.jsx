import { useState } from "react";
import { useNavigate } from "react-router-dom";
import loginImage from "../assets/loginimg.png";
import { SERVER_URL } from "../config";
import { setToken } from "../utils/authToken";
import { useToast } from "../context/ToastContext";

export default function Signup() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const toast = useToast();

  const signup = async () => {
    if (!email || !password) return toast.error("Please fill all fields.");
    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Account created! You can now log in.");
        nav("/");
      } else {
        toast.error(data.error || "Signup failed");
      }
    } catch (e) {
      toast.error("Server error occurred");
    }
    setLoading(false);
  };

  const verifyOTP = async () => {
    if (!otp) return toast.error("Please enter the OTP.");
    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/auth/verify-signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (res.ok && data.token) {
        setToken(data.token);
        nav("/dashboard");
      } else {
        toast.error(data.error || "Verification failed");
      }
    } catch (e) {
      toast.error("Server error occurred");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0d0d] text-white" style={{
            backgroundImage: `url(${loginImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}>
      <div className="bg-white/5 backdrop-blur-xl p-8 absolute right-20 rounded-2xl border border-white/10 w-1/4 min-w-[320px]">
        
        {step === 1 ? (
          <>
            <h1 className="text-2xl mb-6 text-center font-bold">Create Account</h1>

            <input
              placeholder="Full Name"
              onChange={(e) => setName(e.target.value)}
              className="w-full h-14 p-2 mb-4 bg-black/0 border-white/20 border rounded-lg focus:outline-none focus:border-[#0a4754]"
            />

            <input
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-14 p-2 mb-4 bg-black/0 border-white/20 border rounded-lg focus:outline-none focus:border-[#0a4754]"
            />

            <input
              type="password"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && signup()}
              className="w-full h-14 p-2 mb-6 bg-black/0 border-white/20 border rounded-lg focus:outline-none focus:border-[#0a4754]"
            />

            <button
              onClick={signup}
              disabled={loading}
              className="w-full h-14 bg-[#07323C] py-2 rounded-lg font-bold hover:bg-[#0a4754] transition disabled:opacity-50"
            >
              {loading ? "Sending Code..." : "Sign Up"}
            </button>
            <p className="mt-4 text-sm text-center">
              Already have an account?{" "}
              <span className="text-blue-400 cursor-pointer" onClick={() => nav("/")}>
                Log in
              </span>
            </p>
          </>
        ) : (
          <>
            <h1 className="text-2xl mb-2 text-center font-bold">Verify Email</h1>
            <p className="text-sm text-center text-white/70 mb-6">We've sent a 6-digit code to {email}</p>

            <input
              placeholder="6-digit OTP"
              onChange={(e) => setOtp(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && verifyOTP()}
              className="w-full h-14 p-2 mb-6 bg-black/0 border-white/20 border rounded-lg text-center tracking-widest text-xl focus:outline-none focus:border-[#0a4754]"
              maxLength={6}
            />

            <button
              onClick={verifyOTP}
              disabled={loading}
              className="w-full h-14 bg-[#07323C] py-2 rounded-lg font-bold hover:bg-[#0a4754] transition disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Start"}
            </button>
            <div className="flex justify-between items-center mt-4 text-sm text-blue-400">
              <span className="cursor-pointer" onClick={() => setStep(1)}>Back</span>
              <span className="cursor-pointer" onClick={signup}>Resend Code</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}