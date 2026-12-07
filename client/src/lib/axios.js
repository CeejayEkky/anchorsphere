import axios from "axios";

export const axiosInstance = axios.create({
    baseURL: "http://localhost:5000/api/v1", // Replace with your backend API URL
    withCredentials: true, // Include credentials (cookies) in requests
})