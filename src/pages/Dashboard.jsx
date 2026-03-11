export default function Dashboard() {
  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white p-6">
      <h1 className="text-3xl font-bold mb-6">
        HumanOS Dashboard
      </h1>

      <div className="grid grid-cols-3 gap-6">
        <Widget title="Goals Progress" value="78%" />
        <Widget title="Notes Written" value="18" />
        <Widget title="Focus Time" value="3.2h" />
      </div>
      <button
  onClick={() => {
    localStorage.removeItem("token");
    window.location.href = "/";
  }}
  className="bg-red-500 p-2 rounded"
>
  Logout
</button>
    </div>
    
  );
}

function Widget({ title, value }) {
  return (
    <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10">
      <p className="opacity-70">{title}</p>
      <h2 className="text-3xl mt-2">{value}</h2>
    </div>
  );
}