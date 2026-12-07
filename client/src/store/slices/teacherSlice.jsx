import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";

export const getTeacherDashboardStats = createAsyncThunk(
  "getTeacherDashboardStats",
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get("/lecturer/fetch-dashboard-stats");
      return res.data.data?.dashboardStats || res.data.data;
    } catch (error) {
      toast.error(
        error.response.data.message || "Failed to fetch dashboard stats",
      );
      return thunkAPI.rejectWithValue(error.response.data.message);
    }
  },
);

export const getTeacherRequests = createAsyncThunk(
  "getTeacherRequests",
  async (supervisorId, thunkAPI) => {
    try {
      const res = await axiosInstance.get(
        `/lecturer/requests?supervisor=${supervisorId}`,
      );
      return res.data.data?.requests || res.data.data;
    } catch (error) {
      toast.error(error.response.data.message || "Failed to fetch requests");
      return thunkAPI.rejectWithValue(error.response.data.message);
    }
  },
);

export const acceptRequest = createAsyncThunk(
  "acceptRequest",
  async (requestId, thunkAPI) => {
    try {
      const res = await axiosInstance.put(
        `/lecturer/requests/${requestId}/accept`,
      );
      toast.success(
        res.data.data?.request || "Request accepted successfully ✅",
      );
      return res.data.data?.requests || res.data.data;
    } catch (error) {
      toast.error(error.response.data.message || "Failed to accept request");
      return thunkAPI.rejectWithValue(error.response.data.message);
    }
  },
);

export const rejectRequest = createAsyncThunk(
  "rejectRequest",
  async (requestId, thunkAPI) => {
    try {
      const res = await axiosInstance.put(
        `/lecturer/requests/${requestId}/reject`,
      );
      toast.success(res.data.data?.request || "Request rejected ❌");
      return res.data.data?.requests || res.data.data;
    } catch (error) {
      toast.error(error.response.data.message || "Failed to reject request");
      return thunkAPI.rejectWithValue(error.response.data.message);
    }
  },
);

export const markComplete = createAsyncThunk(
  "markComplete",
  async (projectId, thunkAPI) => {
    try {
      const res = await axiosInstance.post(
        `teacher/mark-complete/${projectId}`,
      );
      toast.success(res.data.message || "Mark completed ✅✅");
      return { projectId };
    } catch (error) {
      toast.error(error.response.data.message || "Failed to mark complete");
      return thunkAPI.rejectWithValue(error.response.data.message);
    }
  },
);

export const addFeedback = createAsyncThunk(
  "addFeedback",
  async ({ projectId, payload }, thunkAPI) => {
    try {
      const res = await axiosInstance.post(
        `teacher/feedback/${projectId}`,
        payload,
      );
      toast.success(res.data.message || "Feedback posted");
      return {
        projectId,
        feedback: res.data.data?.feedback || res.data.data || res.data,
      };
    } catch (error) {
      toast.error(error.response.data.message || "Failed to post feedback");
      return thunkAPI.rejectWithValue(error.response.data.message);
    }
  },
);

export const getAssignedStudents = createAsyncThunk(
  "getAssignedStudents",
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.post(`teacher/assigned-students`);
      return res.data.data?.students || res.data.data || res.data;
    } catch (error) {
      toast.error(
        error.response.data.message || "Failed to fetch assigned students",
      );
      return thunkAPI.rejectWithValue(error.response.data.message);
    }
  },
);

export const downloadSupervisorFile = createAsyncThunk(
  "downloadSupervisorFile",
  async ({ projectId, fileId }, thunkAPI) => {
    try {
      const res = await axiosInstance.get(
        `/student/download/${projectId}/${fileId}`,
        {
          responseType: "blob",
        },
      );
      return { blob: res.data, projectId, fileId };
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to download file");
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  },
);

export const getFiles = createAsyncThunk(
  "getFiles",
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get(
        `/lecturer/files`
      );
      return res.data?.data?.files || res.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch supervisor files");
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  },
);

const teacherSlice = createSlice({
  name: "teacher",
  initialState: {
    assignedStudents: [],
    files: [],
    pendingRequests: [],
    dashboardStats: null,
    loading: false,
    error: null,
    list: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getAssignedStudents.pending, (state, action) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getAssignedStudents.fulfilled, (state, action) => {
      state.loading = false;
      state.assignedStudents = action.payload?.students || action.payload || [];
    });
    builder.addCase(getAssignedStudents.rejected, (state, action) => {
      state.error = action.payload || "Failed to fetch assigned students";
      state.loading = false;
    });
    builder.addCase(addFeedback.fulfilled, (state, action) => {
      const { projectId, feedback } = action.payload;
      state.assignedStudents = state.assignedStudents.map((s) =>
        s.projectId === projectId ? { ...s, feedback } : s,
      ); 
    });
    builder.addCase(markComplete.fulfilled, (state, action) => {
      const projectId = action.payload;
      state.assignedStudents = state.assignedStudents.map(s => {
        if (s.project._id === projectId) {
          return {
            ...s,
            project: {
              ...s.project,
              status: "completed",
            }
          }
        }
        return s;
      })
      
    });
    builder.addCase(getTeacherDashboardStats.fulfilled, (state, action) => {
      state.dashboardStats = action.payload;
    });
    builder.addCase(getFiles.fulfilled, (state, action) => {
      state.files = action.payload?.files || action.payload || [];
    });
    builder.addCase(getTeacherRequests.fulfilled, (state, action) => {
      state.list = action.payload?.requests || action.payload;
    });
    builder.addCase(acceptRequest.fulfilled, (state, action) => {
      const updatedRequest = action.payload;
      state.list = state.list.map((r) =>
        r._id === updatedRequest._id ? updatedRequest : r,
      );
    });
    builder.addCase(rejectRequest.fulfilled, (state, action) => {
      const rejectedRequest = action.payload;
      state.list = state.list.filter((r) => r._id !== rejectedRequest._id);
    });
  },
});

export default teacherSlice.reducer;
