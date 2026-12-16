import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";

export const login = createAsyncThunk("auth/login", async (data, thunkAPI) => {
  try {
    const res = await axiosInstance.post("/auth/login", data);

    if (res.data.token) localStorage.setItem("authToken", res.data.token);
    toast.success(res.data.message || "Logged in");
    return res.data.user;
  } catch (error) {
    const msg =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (error.response
        ? `Server error (${error.response.status})`
        : error.code === "ECONNABORTED"
          ? "Request timed out — server is waking up, try again in a moment"
          : "Cannot reach server — check your connection");
    toast.error(msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

export const register = createAsyncThunk(
  "auth/register",
  async (data, thunkAPI) => {
    try {
      const res = await axiosInstance.post("/auth/register", data);

      if (res.data.token) localStorage.setItem("authToken", res.data.token);

      toast.success(res.data.message || "Registered successfully");
      return res.data.user;
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (error.response
          ? `Server error (${error.response.status})`
          : "Cannot reach server — is the backend running?");
      toast.error(msg);
      return thunkAPI.rejectWithValue(msg);
    }
  },
);

export const forgotPassword = createAsyncThunk(
  "auth/forgot",
  async (data, thunkAPI) => {
    try {
      const res = await axiosInstance.post("/auth/password/forgot", data);
      toast.success(res.data.message || "Reset link sent");
      return null;
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to send reset link";
      toast.error(msg);
      return thunkAPI.rejectWithValue(msg);
    }
  },
);

export const resetPassword = createAsyncThunk(
  "auth/reset",
  async ({ token, password, confirmPassword }, thunkAPI) => {
    try {
      const res = await axiosInstance.put(`/auth/password/reset/${token}`, {
        password,
        confirmPassword,
      });

      if (res.data.token) localStorage.setItem("authToken", res.data.token);

      toast.success(res.data.message || "Password reset");
      return res.data.user;
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to reset password";
      toast.error(msg);
      return thunkAPI.rejectWithValue(msg);
    }
  },
);

export const getUser = createAsyncThunk("auth/me", async (_, thunkAPI) => {
  try {
    const res = await axiosInstance.get("/auth/me");
    return res.data.user;
  } catch (error) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message || "Failed to fetch user",
    );
  }
});

export const logout = createAsyncThunk("auth/logout", async (_, thunkAPI) => {
  try {
    await axiosInstance.get("/auth/logout");
    localStorage.removeItem("authToken"); // ← clear it

    return null;
  } catch (error) {
    const msg = error.response?.data?.message || "Failed to logout";
    toast.error(msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    authUser: null,
    isSigningUp: false,
    isLoggingIn: false,
    isUpdatingPassword: false,
    isRequestingForToken: false,
    isCheckingAuth: true,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (s) => {
        s.isLoggingIn = true;
      })
      .addCase(login.fulfilled, (s, a) => {
        s.isLoggingIn = false;
        s.authUser = a.payload;
      })
      .addCase(login.rejected, (s) => {
        s.isLoggingIn = false;
      })

      .addCase(register.pending, (s) => {
        s.isSigningUp = true;
      })
      .addCase(register.fulfilled, (s, a) => {
        s.isSigningUp = false;
        s.authUser = a.payload;
      })
      .addCase(register.rejected, (s) => {
        s.isSigningUp = false;
      })

      .addCase(getUser.pending, (s) => {
        s.isCheckingAuth = true;
      })
      .addCase(getUser.fulfilled, (s, a) => {
        s.isCheckingAuth = false;
        s.authUser = a.payload;
      })
      .addCase(getUser.rejected, (s) => {
        s.isCheckingAuth = false;
        s.authUser = null;
      })

      .addCase(logout.fulfilled, (s) => {
        s.authUser = null;
      })

      .addCase(forgotPassword.pending, (s) => {
        s.isRequestingForToken = true;
      })
      .addCase(forgotPassword.fulfilled, (s) => {
        s.isRequestingForToken = false;
      })
      .addCase(forgotPassword.rejected, (s) => {
        s.isRequestingForToken = false;
      })

      .addCase(resetPassword.pending, (s) => {
        s.isUpdatingPassword = true;
      })
      .addCase(resetPassword.fulfilled, (s, a) => {
        s.isUpdatingPassword = false;
        s.authUser = a.payload;
      })
      .addCase(resetPassword.rejected, (s) => {
        s.isUpdatingPassword = false;
      });
  },
});

export default authSlice.reducer;
