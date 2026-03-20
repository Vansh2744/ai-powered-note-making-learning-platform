import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000/api/v1",
});

export const uploadResume = (formData: FormData) =>
  API.post("/interview/upload-resume", formData);

export const submitAnswer = (answer: string) =>
  API.post("/interview/submit-answer", null, {
    params: { answer },
  });

export const evaluateInterview = () => API.get("/interview/evaluate");
