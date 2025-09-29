import React from "react";
// import { makeServer } from "./server"; // MIRAGEJS DISABLED - USING REAL BACKEND
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ChakraProvider } from "@chakra-ui/react";
import { PageStructure } from "./PageStructure";
import "./index.css";

// MirageJS disabled - using real backend API
// makeServer(); // MIRAGEJS DISABLED
console.log('🚀 Using real backend API only');

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <ChakraProvider>
        <PageStructure />
      </ChakraProvider>
    </BrowserRouter>
  </React.StrictMode>
);
