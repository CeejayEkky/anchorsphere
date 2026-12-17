import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  downloadFile,
  fetchProject,
  uploadFiles,
} from "../../store/slices/studentSlice";
import {
  Archive,
  File,
  FileCodeCorner,
  FilePlus,
  FileText,
  Loader,
} from "lucide-react";

const UploadFiles = () => {
  const dispatch = useDispatch();
  const { project, files } = useSelector((state) => state.student);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const reportRef = useRef(null);
  const pressRef = useRef(null);
  const codeRef = useRef(null);

  useEffect(() => {
    if (!project) dispatch(fetchProject());
  }, [dispatch, project]);

  const handleFilePick = (e) => {
    const list = Array.from(e.target.files || []);
    setSelectedFiles((prev) => [...prev, ...list]);
    e.target.value = "";
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    if (!project?._id) {
      return; // button is disabled anyway
    }
    setUploading(true);
    try {
      await dispatch(
        uploadFiles({ projectId: project._id, files: selectedFiles })
      ).unwrap();
      setSelectedFiles([]);
    } catch {
      // toast is fired by the thunk
    } finally {
      setUploading(false);
    }
  };

  const removeSelected = (name) => {
    setSelectedFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const getFileIcon = (fileName) => {
    const ext = fileName?.split(".").pop().toLowerCase();
    const color =
      ext === "pdf" ? "text-red-500"
      : ["doc", "docx"].includes(ext) ? "text-blue-500"
      : ["ppt", "pptx"].includes(ext) ? "text-orange-500"
      : "text-slate-500";
    return <File className={`w-8 h-8 ${color}`} />;
  };

  const handleDownloadFile = async (file) => {
    if (!project?._id || !file?._id) return;
    setDownloadingId(file._id);
    try {
      const res = await dispatch(
        downloadFile({ projectId: project._id, fileId: file._id })
      ).unwrap();
      if (!res?.blob) return;
      const url = window.URL.createObjectURL(new Blob([res.blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", file.originalName || "download");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      // toast handled by thunk
    } finally {
      setDownloadingId(null);
    }
  };

  const canUpload = !!project?._id && project.status !== "rejected";
  const filesArray = files || [];

  return (
    <div className="space-y-6">
      {/* Picker */}
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Upload Project Files</h1>
          <p className="card-subtitle">
            Upload your project documents including reports, presentations and
            code files.
          </p>
        </div>

        {!project?._id && (
          <div className="mx-6 mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              You need to submit a project proposal before uploading files.
            </p>
          </div>
        )}
        {project?.status === "rejected" && (
          <div className="mx-6 mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">
              Your project was rejected — you can't upload files until you
              resubmit an approved proposal.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-6">
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
            <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-800 mb-2">Report</h3>
            <p className="text-sm text-slate-600 mb-4">
              Upload your project report (PDF, DOC)
            </p>
            <label className={`btn-outline cursor-pointer ${!canUpload ? "opacity-50 pointer-events-none" : ""}`}>
              Choose File
              <input
                type="file"
                ref={reportRef}
                className="hidden"
                accept=".pdf,.doc,.docx"
                onChange={handleFilePick}
                multiple
                disabled={!canUpload}
              />
            </label>
          </div>

          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
            <Archive className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-800 mb-2">Presentation</h3>
            <p className="text-sm text-slate-600 mb-4">
              Upload your presentation (PPT, PPTX, PDF)
            </p>
            <label className={`btn-outline cursor-pointer ${!canUpload ? "opacity-50 pointer-events-none" : ""}`}>
              Choose File
              <input
                type="file"
                ref={pressRef}
                className="hidden"
                accept=".ppt,.pptx,.pdf"
                onChange={handleFilePick}
                multiple
                disabled={!canUpload}
              />
            </label>
          </div>

          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
            <FileCodeCorner className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-800 mb-2">Code Files</h3>
            <p className="text-sm text-slate-600 mb-4">
              Upload your code archive (ZIP, RAR)
            </p>
            <label className={`btn-outline cursor-pointer ${!canUpload ? "opacity-50 pointer-events-none" : ""}`}>
              Choose File
              <input
                type="file"
                ref={codeRef}
                className="hidden"
                accept=".zip,.rar,.tar,.gz"
                onChange={handleFilePick}
                multiple
                disabled={!canUpload}
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end px-6 pb-6">
          <button
            onClick={handleUpload}
            className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={selectedFiles.length === 0 || uploading || !canUpload}
          >
            {uploading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" /> Uploading...
              </>
            ) : (
              `Upload Selected Files${selectedFiles.length ? ` (${selectedFiles.length})` : ""}`
            )}
          </button>
        </div>
      </div>

      {/* Ready to Upload */}
      {selectedFiles.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Ready to Upload</h2>
          </div>
          <div className="space-y-3 p-4">
            {selectedFiles.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  {getFileIcon(file.name)}
                  <div>
                    <p className="font-medium text-slate-800">{file.name}</p>
                    <p className="text-sm text-slate-600">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeSelected(file.name)}
                  className="btn-danger btn-small"
                  disabled={uploading}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Uploaded files list */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Uploaded Files</h2>
          <p className="card-subtitle">Manage your uploaded project files</p>
        </div>

        {filesArray.length === 0 ? (
          <div className="text-center py-8">
            <FilePlus className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No files uploaded yet</p>
          </div>
        ) : (
          <div className="space-y-3 p-4">
            {filesArray.map((file) => (
              <div
                key={file._id || file.fileUrl}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  {getFileIcon(file.originalName)}
                  <div>
                    <p className="font-medium text-slate-800">
                      {file.originalName}
                    </p>
                    <p className="text-sm text-slate-600">
                      {file.fileType || "file"}
                    </p>
                  </div>
                </div>
                <button
                  className="btn-outline btn-small flex items-center gap-2 disabled:opacity-50"
                  onClick={() => handleDownloadFile(file)}
                  disabled={downloadingId === file._id}
                >
                  {downloadingId === file._id ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" /> Downloading...
                    </>
                  ) : (
                    "Download"
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadFiles;