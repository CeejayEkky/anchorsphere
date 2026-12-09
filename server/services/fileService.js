import fs from "fs";
import ErrorHandler from "../middlewares/error.js";

export const streamDownload = (filePath, res, originalName) => {   // ← was fileUrl
  try {
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: "File not found" });
    }
    res.download(filePath, originalName, (err) => {
      if (err && !res.headersSent) {
        return res.status(500).json({ success: false, error: "Error downloading file" });
      }
    });
  } catch (err) {
    if (!res.headersSent) {
      return res.status(500).json({ success: false, error: "Error streaming file" });
    }
  }
};