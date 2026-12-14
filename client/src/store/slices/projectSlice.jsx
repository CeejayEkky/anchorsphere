import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";

export const downloadProjectFile = createAsyncThunk(
  "downloadProjectFile",
  async ({ projectId, fileId }, thunkAPI) => {
    try {
      const res = await axiosInstance.get(
        `/project/${projectId}/files/${fileId}/download`, // ← was missing /project
        { responseType: "blob" },
      );
      return { blob: res.data, projectId, fileId };
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to download file");
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  },
);

export const deleteProjectFile = createAsyncThunk(
  "deleteProjectFile",
  async ({ projectId, fileId }, thunkAPI) => {
    try {
      const res = await axiosInstance.delete(
        `/project/${projectId}/files/${fileId}`, // matches backend route
      );
      toast.success(res.data.message || "File deleted");
      return { projectId, fileId };
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete file");
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  },
);

const projectSlice = createSlice({
  name: "project",
  initialState: { projects: [], selected: null },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(deleteProjectFile.fulfilled, (state, action) => {
      const { projectId, fileId } = action.payload;
      const project = state.projects.find((p) => p._id === projectId);
      if (project) {
        project.files = project.files.filter((f) => f._id !== fileId);
      }
    });
  },
});

export default projectSlice.reducer;
