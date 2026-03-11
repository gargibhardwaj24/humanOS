import { useState } from "react";
import { useNavigate } from "react-router-dom";
import loginImage from "../assets/loginimg.png";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  const signup = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Account created successfully! Please login.");
        nav("/");   // go to login
      } else {
        alert(data.error || "Signup failed");
      }
    } catch (e) {
      alert("Server error occurred");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0d0d] text-white" style={{
            backgroundImage: `url(${loginImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}>
      <div className="bg-white/5 backdrop-blur-xl p-8 absolute right-20 rounded-2xl border border-white/10 w-1/4">
        <h1 className="text-2xl mb-6 text-center">
          Create Account
        </h1>

        <input
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          className="w-full h-14 p-2 mb-5 bg-black/0 border-white/20 border rounded-lg"
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          className="w-full h-14 p-2 mb-5 bg-black/0 border-white/20 border rounded-lg"
        />

        <button
          onClick={signup}
          className="w-full h-14 bg-[#07323C] py-2 rounded-lg font-bold hover:bg-[#0a4754] transition"
        >
          Sign Up
        </button>
      </div>
    </div>
  );
}