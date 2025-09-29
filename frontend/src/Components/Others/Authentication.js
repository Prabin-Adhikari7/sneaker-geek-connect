import { React, Navigate, useLocation } from "../../Utils/CustomUtils";
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Authentication({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");



  useEffect(() => {
    if (!token) {
      navigate("/LoginPage", { state: { from: location }, replace: true });
    }
  }, [token, location, navigate]);

  return token ? children : null;
}

export default Authentication;
