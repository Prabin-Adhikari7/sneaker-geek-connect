import React, { createContext, useContext, useReducer, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Modal from "react-modal";
import { v4 as uuid } from "uuid";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import { Navigate, useLocation } from "react-router-dom";

// Configure axios for real backend API
axios.defaults.baseURL = 'http://localhost:5000';
axios.defaults.headers.common['Content-Type'] = 'application/json';

console.log('🚀 Axios configured for backend API at http://localhost:5000');

// Add request interceptor to include auth token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for error handling
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
    }
    const errorMessage = error.response?.data?.error || 
                        error.response?.data?.errors?.[0]?.msg || 
                        "Request failed";
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
);

export {
  createContext,
  useContext,
  useState,
  Link,
  useNavigate,
  useEffect,
  axios,
  toast,
  Modal,
  Tab,
  Tabs,
  TabList,
  TabPanel,
  Navigate,
  useLocation,
  React,
  uuid,
  useParams,
  useReducer,
};
