import { useNavigate, NavLink } from "react-router-dom";
import dashboardImage from "../assets/dashboardbg.png";
import logoutIcon from "../assets/logout.png";
import moodImg from "../assets/mood.png";
import focusImg from "../assets/bullseye.png";
import goalsImg from "../assets/goal.png";
import visionImg from "../assets/star.png";
export default function Dashboard() {
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white p-6" style={{
      backgroundImage: `url(${dashboardImage})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    }}>
      <div className="nav flex mb-8 mt-16 content-center items-center justify-center gap-5">
        <ul className="flex w-1/2 justify-around text-lg font-medium bg-[#BED773] p-4 rounded-full border-4 border-white/80">

          <NavLink to="/dashboard" className="flex flex-col items-center text-white">
            {({ isActive }) => (
              <>
                <span className={isActive ? "font-bold" : "font-medium"}>
                  Home
                </span>

                {isActive && (
                  <span className="w-6 h-[3px] bg-white rounded-full mt-1"></span>
                )}
              </>
            )}
          </NavLink>

          <NavLink to="/tasks" className="flex flex-col items-center text-white">
            {({ isActive }) => (
              <>
                <span className={isActive ? "font-bold" : "font-medium"}>
                  Tasks
                </span>

                {isActive && (
                  <span className="w-6 h-[3px] bg-white rounded-full mt-1"></span>
                )}
              </>
            )}
          </NavLink>

          <NavLink to="/growth" className="flex flex-col items-center text-white">
            {({ isActive }) => (
              <>
                <span className={isActive ? "font-bold" : "font-medium"}>
                  Growth
                </span>

                {isActive && (
                  <span className="w-6 h-[3px] bg-white rounded-full mt-1"></span>
                )}
              </>
            )}
          </NavLink>
          <NavLink to="/recap" className="flex flex-col items-center text-white">
            {({ isActive }) => (
              <>
                <span className={isActive ? "font-bold" : "font-medium"}>
                  Recap
                </span>

                {isActive && (
                  <span className="w-6 h-[3px] bg-white rounded-full mt-1"></span>
                )}
              </>
            )}
          </NavLink>

        </ul>
        <div className="logout">
          <button
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/";
            }}
            className="bg-[#BED773] p-5 rounded-full border-4 border-white/80"
          > <img src={logoutIcon} width="24" height="24" alt="Logout" />
          </button>
        </div>
      </div>
      <div className="components flex mb-20 content-center items-center justify-center gap-32 mt-16">
        <div onClick={() => nav("/mood")} className="mood text-center items-center hover:cursor-pointer">
          <img src={moodImg} className="bg-[#BED773] p-5 rounded-full border-2 border-white/80" width="100" height="100" alt="Mood" /><span className="font-bold text-[#837F7F] text-2xl">MOOD</span></div>
        <div onClick={() => nav("/focus")} className="focus text-center items-center hover:cursor-pointer">
          <img src={focusImg} className="bg-[#BED773] p-5 rounded-full border-2 border-white/80" width="100" height="100" alt="Focus" /><span className="font-bold text-[#837F7F] text-2xl">FOCUS</span></div>
        <div onClick={() => nav("/goals")} className="goals text-center items-center hover:cursor-pointer ">
          <img src={goalsImg} className="bg-[#BED773] p-5 rounded-full border-2 border-white/80" width="100" height="100" alt="Goals" /><span className="font-bold text-[#837F7F] text-2xl">GOALS</span></div>
        <div onClick={() => nav("/vision")} className="vision text-center items-center hover:cursor-pointer">
          <img src={visionImg} className="bg-[#BED773] p-5 rounded-full border-2 border-white/80" width="100" height="100" alt="Vision" /><span className="font-bold text-[#837F7F] text-2xl">VISION</span></div>
      </div>
      {/* <h1 className="text-3xl font-bold mb-6 text-center text-green-800">
        HumanOS Dashboard
      </h1> */}

      <div className="flex justify-center gap-10">
        <Widget style={{ height: "400px", width: "300px", backgroundColor: "#BED773" }} title="Goals Progress" value="78%" />
        <div className="small ">
          <Widget style={{ height: "190px", marginBottom: "20px", width: "300px", backgroundColor: "#BED773" }} title="Notes Written" value="18" />
          <Widget style={{ height: "190px", width: "300px", backgroundColor: "#BED773" }} title="Notes Written" value="18" />
        </div>
        <Widget style={{ height: "400px", width: "300px", backgroundColor: "#BED773" }} title="Focus Time" value="3.2h" />
      </div>
    </div>

  );
}

function Widget({ style, title, value }) {
  return (
    <div className="bg-black/50 backdrop-blur-xl p-6 rounded-2xl border border-white/10" style={style}>
      <p className="opacity-70">{title}</p>
      <h2 className="text-3xl mt-2">{value}</h2>
    </div>
  );
}