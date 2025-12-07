// src/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000", // your backend URL
});

// =======================
// 🔹 TASKS API
// =======================
export const getTasks = () => API.get("/api/tasks");
export const createTask = (data) => API.post("/api/tasks", data);
export const updateTask = (id, data) => API.put(`/api/tasks/${id}`, data);
export const deleteTask = (id) => API.delete(`/api/tasks/${id}`);

// =======================
// 🔹 NOTES API
// =======================
export const getNotes = () => API.get("/api/notes");
export const getNoteById = (id) => API.get(`/api/notes/${id}`);
export const createNote = (data) => API.post("/api/notes", data);
export const updateNote = (id, data) => API.put(`/api/notes/${id}`, data);
export const deleteNote = (id) => API.delete(`/api/notes/${id}`);

// =======================
// 🔹 CALENDAR API
// =======================
export const getCalendarEntries = () => API.get("/api/calendar");
export const getCalendarEntryById = (id) => API.get(`/api/calendar/${id}`);
export const createCalendarEntry = (data) => API.post("/api/calendar", data);
export const updateCalendarEntry = (id, data) => API.put(`/api/calendar/${id}`, data);
export const deleteCalendarEntry = (id) => API.delete(`/api/calendar/${id}`);
