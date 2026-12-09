import { SupervisorRequest } from "../models/supervisorReq.js";
import { User } from "../models/user.js";
import { Project } from "../models/project.js";
import ErrorHandler from "../middlewares/error.js";

export const createRequest = async (reqData) => {
  const existing = await SupervisorRequest.findOne({
    student: reqData.student,
    supervisor: reqData.supervisor,
    status: "pending",
  });
  if (existing) {
    throw new ErrorHandler(
      "You have already sent a request to this supervisor.",
      400
    );
  }
  return await SupervisorRequest.create(reqData);
};

export const getAllRequests = async (filters) => {
  const requests = await SupervisorRequest.find(filters)
    .populate("student", "name email")
    .populate("supervisor", "name email")
    .sort({ createdAt: -1 });
  const total = await SupervisorRequest.countDocuments(filters);
  return { requests, total };
};

export const acceptRequest = async (requestId, supervisorId) => {
  const request = await SupervisorRequest.findById(requestId)
    .populate("student", "name email supervisor project")
    .populate("supervisor", "name email assignedStudents maxStudents");

  if (!request) throw new ErrorHandler("Request not found", 404);
  if (request.supervisor._id.toString() !== supervisorId.toString())
    throw new ErrorHandler("Not authorized", 403);
  if (request.status !== "pending")
    throw new ErrorHandler("Request already processed", 400);

  const supervisor = await User.findById(supervisorId);
  if (!supervisor.hasCapacity())
    throw new ErrorHandler("Supervisor is at max capacity", 400);

  // Actually assign supervisor
  const student = await User.findById(request.student._id);
  student.supervisor = supervisorId;
  supervisor.assignedStudents.push(student._id);

  const project = await Project.findOne({ student: student._id });
  if (project) project.supervisor = supervisorId;

  request.status = "accepted";

  await Promise.all([
    student.save(),
    supervisor.save(),
    project ? project.save() : Promise.resolve(),
    request.save(),
  ]);

  // Cancel other pending requests from this student
  await SupervisorRequest.updateMany(
    { student: student._id, _id: { $ne: request._id }, status: "pending" },
    { status: "rejected" }
  );

  return request;
};

export const rejectRequest = async (requestId, supervisorId) => {
  const request = await SupervisorRequest.findById(requestId)
    .populate("student", "name email")
    .populate("supervisor", "name email");

  if (!request) throw new ErrorHandler("Request not found", 404);
  if (request.supervisor._id.toString() !== supervisorId.toString())
    throw new ErrorHandler("Not authorized", 403);
  if (request.status !== "pending")
    throw new ErrorHandler("Request already processed", 400);

  request.status = "rejected";
  await request.save();
  return request;
};