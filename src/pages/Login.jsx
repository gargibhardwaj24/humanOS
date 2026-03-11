import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import loginImage from "../assets/loginimg.png";
import googlepng from "../assets/google.png";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  const login = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.token) {
        localStorage.setItem("token", data.token);
        nav("/dashboard");
      } else {
        alert(data.msg || "Login failed");
      }
    } catch (e) {
      alert("Server error ");
    } finally {
      setLoading(false);
    }
  };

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
      <div className="bg-white/5 backdrop-blur-xl p-8 absolute right-20 rounded-2xl border border-white/10 w-4/2">
        <h1 className="text-2xl mb-10 text-center">Hi! Human.</h1>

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
          onClick={login}
          disabled={loading}
          className="w-full h-14 bg-[#07323C] py-2 rounded-lg font-bold hover:bg-[#0a4754] transition"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
        <p className="mt-4 text-sm text-center">
          No account?{" "}
          <span
            className="text-blue-400 cursor-pointer"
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

        <div className="w-full flex justify-center items-center content-center">
          <div className="w-full border border-white/20 rounded-lg h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 transition relative overflow-hidden content-center">
            <img
              src={googlepng}
              alt="google"
              className="w-5 h-5 mr-3"
            />
            <span className="text-white/80 font-medium">Google</span>

            <div className="absolute opacity-0 w-200 h-full">
              <GoogleLogin
                onSuccess={async (credentialResponse) => {
                  setLoading(true);
                  try {
                    const res = await fetch(
                      "http://localhost:5000/api/auth/google",
                      {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          token: credentialResponse.credential,
                        }),
                      }
                    );

                    const data = await res.json();
                    localStorage.setItem("token", data.token);
                    nav("/dashboard");
                  } catch (e) {
                    alert("Google login failed");
                  }
                  setLoading(false);
                }}
                onError={() => console.log("Google Login Failed")}
              />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}