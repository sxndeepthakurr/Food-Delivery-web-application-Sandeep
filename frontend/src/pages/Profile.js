import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, Mail, Shield, Key, ShoppingBag, LogOut, Lock, AlertCircle, CheckCircle, ArrowRight } from "lucide-react";
import { API_BASE_URL } from "../config";

function Profile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("details"); // "details" | "password"
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState({ name: "", email: "", role: "" });
  const [profileForm, setProfileForm] = useState({ name: "", email: "" });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" }); // type: "success" | "error"
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

  const token = localStorage.getItem("token");

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setUser(data);
        setProfileForm({ name: data.name, email: data.email });
      } else {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      // Fallback decode if offline/failed
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUser({ name: payload.name || "User", email: "", role: payload.role || "user" });
        setProfileForm({ name: payload.name || "User", email: "" });
      } catch {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchProfile();
  }, [token, navigate, fetchProfile]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: "", text: "" });

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: profileForm.name, email: profileForm.email })
      });
      const data = await response.json();

      if (response.ok) {
        setProfileMsg({ type: "success", text: "Profile details updated successfully!" });
        setUser(data.user);
        if (data.token) {
          localStorage.setItem("token", data.token);
        }
        // Force refresh the App state/Navbar
        setTimeout(() => {
          window.dispatchEvent(new Event("storage"));
          window.location.reload();
        }, 1200);
      } else {
        setProfileMsg({ type: "error", text: data.message || "Failed to update profile" });
      }
    } catch (err) {
      setProfileMsg({ type: "error", text: "An error occurred. Please try again." });
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: "", text: "" });

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({ type: "error", text: "New passwords do not match!" });
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ 
          currentPassword: passwordForm.currentPassword, 
          newPassword: passwordForm.newPassword 
        })
      });
      const data = await response.json();

      if (response.ok) {
        setPasswordMsg({ type: "success", text: "Password changed successfully!" });
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setPasswordMsg({ type: "error", text: data.message || "Failed to update password" });
      }
    } catch (err) {
      setPasswordMsg({ type: "error", text: "An error occurred. Please try again." });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
    window.location.reload();
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  if (loading) {
    return (
      <div className="container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <div style={{ textAlign: "center" }}>
          <div className="spinner" style={{
            width: "50px",
            height: "50px",
            border: "5px solid #cbd5e1",
            borderTop: "5px solid var(--primary)",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto 1rem auto"
          }}></div>
          <p style={{ color: "var(--text-light)", fontWeight: 500 }}>Loading profile...</p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "2rem 1.5rem" }}>
      {/* Page Title */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2.25rem", fontWeight: 700, color: "var(--text-dark)", marginBottom: "0.5rem" }}>
          My Account
        </h1>
        <p style={{ color: "var(--text-light)", fontSize: "1rem" }}>
          Manage your personal details, credentials, and settings.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2rem", alignItems: "start" }} className="md:grid-cols-3">
        
        {/* Left Column - User Profile Card */}
        <div className="glass md:grid-cols-1" style={{
          padding: "2.5rem 2rem",
          borderRadius: "var(--radius-lg)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          boxShadow: "var(--shadow-md)",
          gridColumn: "span 1"
        }}>
          {/* Avatar Icon */}
          <div style={{
            width: "90px",
            height: "90px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--primary) 0%, #f97316 100%)",
            color: "var(--white)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "2rem",
            fontWeight: 700,
            marginBottom: "1.5rem",
            boxShadow: "0 10px 20px rgba(249, 115, 22, 0.3)"
          }}>
            {getInitials(user.name)}
          </div>

          <h2 style={{ fontSize: "1.5rem", fontWeight: 600, color: "var(--text-dark)", marginBottom: "0.25rem" }}>
            {user.name}
          </h2>
          <p style={{ color: "var(--text-light)", fontSize: "0.95rem", marginBottom: "1.25rem", wordBreak: "break-all" }}>
            {user.email}
          </p>

          {/* Role Status Badge */}
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.5rem 1rem",
            borderRadius: "50px",
            backgroundColor: user.role === "admin" ? "rgba(249, 115, 22, 0.1)" : "rgba(30, 41, 59, 0.05)",
            color: user.role === "admin" ? "var(--primary)" : "var(--text-dark)",
            fontSize: "0.85rem",
            fontWeight: 600,
            marginBottom: "2rem",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            border: user.role === "admin" ? "1px solid rgba(249, 115, 22, 0.2)" : "1px solid rgba(30, 41, 59, 0.1)"
          }}>
            <Shield size={14} />
            <span>{user.role === "admin" ? "Administrator" : "Standard Account"}</span>
          </div>

          {/* Quick Action Navigation */}
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <Link to="/orders" className="btn btn-outline" style={{ 
              width: "100%", 
              justifyContent: "center", 
              padding: "0.65rem 1rem",
              fontSize: "0.95rem"
            }}>
              <ShoppingBag size={18} />
              <span>View My Orders</span>
            </Link>

            <button onClick={handleLogout} className="btn" style={{
              width: "100%",
              justifyContent: "center",
              padding: "0.65rem 1rem",
              fontSize: "0.95rem",
              backgroundColor: "#ef4444"
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = "#dc2626"}
            onMouseLeave={(e) => e.target.style.backgroundColor = "#ef4444"}>
              <LogOut size={18} />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Right Column - Config Form Details */}
        <div className="glass md:grid-cols-2" style={{
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-md)",
          gridColumn: "span 2",
          overflow: "hidden"
        }}>
          {/* Tab Selection */}
          <div style={{
            display: "flex",
            borderBottom: "1px solid var(--glass-border)",
            backgroundColor: "rgba(255, 255, 255, 0.3)"
          }}>
            <button 
              onClick={() => setActiveTab("details")}
              style={{
                flex: 1,
                padding: "1.25rem 1.5rem",
                background: "none",
                border: "none",
                borderBottom: activeTab === "details" ? "3px solid var(--primary)" : "3px solid transparent",
                fontWeight: 600,
                color: activeTab === "details" ? "var(--primary)" : "var(--text-light)",
                fontSize: "1rem",
                cursor: "pointer",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem"
              }}>
              <User size={18} />
              Profile Details
            </button>
            <button 
              onClick={() => setActiveTab("password")}
              style={{
                flex: 1,
                padding: "1.25rem 1.5rem",
                background: "none",
                border: "none",
                borderBottom: activeTab === "password" ? "3px solid var(--primary)" : "3px solid transparent",
                fontWeight: 600,
                color: activeTab === "password" ? "var(--primary)" : "var(--text-light)",
                fontSize: "1rem",
                cursor: "pointer",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem"
              }}>
              <Key size={18} />
              Change Password
            </button>
          </div>

          {/* Form Content */}
          <div style={{ padding: "2.5rem 2rem" }}>
            {activeTab === "details" ? (
              <div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "1.5rem", color: "var(--text-dark)" }}>
                  Personal Information
                </h3>

                {profileMsg.text && (
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "1rem",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: profileMsg.type === "success" ? "#ecfdf5" : "#fef2f2",
                    color: profileMsg.type === "success" ? "#047857" : "#b91c1c",
                    border: `1px solid ${profileMsg.type === "success" ? "#a7f3d0" : "#fecaca"}`,
                    marginBottom: "1.5rem",
                    fontSize: "0.95rem"
                  }}>
                    {profileMsg.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    <span>{profileMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handleProfileUpdate} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  <div>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, fontSize: "0.95rem" }}>Full Name</label>
                    <div style={{ position: "relative" }}>
                      <input
                        className="input-field"
                        type="text"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        required
                        style={{ paddingLeft: "2.75rem" }}
                      />
                      <User size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, fontSize: "0.95rem" }}>Email Address</label>
                    <div style={{ position: "relative" }}>
                      <input
                        className="input-field"
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        required
                        style={{ paddingLeft: "2.75rem" }}
                      />
                      <Mail size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
                    </div>
                  </div>

                  <div style={{ marginTop: "1rem" }}>
                    <button type="submit" className="btn" style={{ padding: "0.75rem 2rem" }}>
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "1.5rem", color: "var(--text-dark)" }}>
                  Change Password
                </h3>

                {passwordMsg.text && (
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "1rem",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: passwordMsg.type === "success" ? "#ecfdf5" : "#fef2f2",
                    color: passwordMsg.type === "success" ? "#047857" : "#b91c1c",
                    border: `1px solid ${passwordMsg.type === "success" ? "#a7f3d0" : "#fecaca"}`,
                    marginBottom: "1.5rem",
                    fontSize: "0.95rem"
                  }}>
                    {passwordMsg.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    <span>{passwordMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handlePasswordUpdate} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  <div>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, fontSize: "0.95rem" }}>Current Password</label>
                    <div style={{ position: "relative" }}>
                      <input
                        className="input-field"
                        type="password"
                        placeholder="••••••••"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        required
                        style={{ paddingLeft: "2.75rem" }}
                      />
                      <Lock size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, fontSize: "0.95rem" }}>New Password</label>
                    <div style={{ position: "relative" }}>
                      <input
                        className="input-field"
                        type="password"
                        placeholder="••••••••"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        required
                        style={{ paddingLeft: "2.75rem" }}
                      />
                      <Lock size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, fontSize: "0.95rem" }}>Confirm New Password</label>
                    <div style={{ position: "relative" }}>
                      <input
                        className="input-field"
                        type="password"
                        placeholder="••••••••"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                        required
                        style={{ paddingLeft: "2.75rem" }}
                      />
                      <Lock size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
                    </div>
                  </div>

                  <div style={{ marginTop: "1rem" }}>
                    <button type="submit" className="btn" style={{ padding: "0.75rem 2rem" }}>
                      Update Password
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Helpful Navigation Cards Footer */}
      <div style={{ marginTop: "3rem" }}>
        <h3 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--text-dark)", marginBottom: "1.25rem" }}>
          Explore FoodExpress
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem" }} className="sm:grid-cols-2">
          
          <Link to="/" style={{ display: "block" }}>
            <div className="glass" style={{
              padding: "1.75rem",
              borderRadius: "var(--radius-md)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              cursor: "pointer",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              boxShadow: "var(--shadow-sm)"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "var(--shadow-md)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "var(--shadow-sm)";
            }}>
              <div>
                <h4 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--primary)", marginBottom: "0.25rem" }}>Browse Food Items</h4>
                <p style={{ color: "var(--text-light)", fontSize: "0.9rem", margin: 0 }}>Hungry? Add top-tier items to your cart and place orders instantly.</p>
              </div>
              <ArrowRight size={20} style={{ color: "var(--primary)", marginLeft: "1rem", flexShrink: 0 }} />
            </div>
          </Link>

          <Link to="/restaurants" style={{ display: "block" }}>
            <div className="glass" style={{
              padding: "1.75rem",
              borderRadius: "var(--radius-md)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              cursor: "pointer",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              boxShadow: "var(--shadow-sm)"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "var(--shadow-md)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "var(--shadow-sm)";
            }}>
              <div>
                <h4 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--primary)", marginBottom: "0.25rem" }}>Discover Restaurants</h4>
                <p style={{ color: "var(--text-light)", fontSize: "0.9rem", margin: 0 }}>Explore diverse restaurants, menus, ratings, and special cuisines near you.</p>
              </div>
              <ArrowRight size={20} style={{ color: "var(--primary)", marginLeft: "1rem", flexShrink: 0 }} />
            </div>
          </Link>

        </div>
      </div>
    </div>
  );
}

export default Profile;
