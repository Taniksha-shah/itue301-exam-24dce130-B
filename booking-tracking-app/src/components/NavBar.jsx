import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        SwiftParcel
      </Link>

      <div className="nav-links">
        {token ? (
          <>
            <Link to="/book">Book parcel</Link>
            <Link to="/my-parcels">My parcels</Link>
            {role === "agent" && <Link to="/agent">Agent panel</Link>}
            <span className="nav-user">{customer?.name}</span>
            <button className="btn btn-ghost" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <Link to="/">Log in</Link>
        )}
      </div>
    </nav>
  );
}
