import React, { useEffect } from "react";
import AuthButtons from "./AuthButton";

const LoginPage = () => {
  useEffect(() => {
    // Disable scrolling
    document.body.style.overflow = "hidden";
    return () => {
      // Restore scrolling when leaving login page
      document.body.style.overflow = "";
    };
  }, []);

  return (
  <div
    style={{
      minHeight: "80vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center"
    }}
  >
    <img
      src="/imgs/Logo_wide_1.svg"
      alt="The Nettle Index Logo"
      style={{ maxWidth: "80%", marginBottom: "2rem" }}
    />
    <h2>Welcome to The Nettle Index</h2>
    <p>Please log in to continue.</p>
    <AuthButtons />
  </div> )
};

export default LoginPage;