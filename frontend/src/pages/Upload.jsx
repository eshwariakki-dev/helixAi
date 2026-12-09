
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { createIncident } from "../api/incidentApi";

import {
  UploadCloud,
  Brain,
  FileText,
  CheckCircle,
} from "lucide-react";

import "../styles/upload/upload.css";

function Upload() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const submitting = useRef(false);

  const [formData, setFormData] = useState({
    title: "",
    sector: "Manufacturing",
    category: "Machine Failure",
    severity: "Critical",
    location: "",
    description: "",
  });

  const handleFileChange = (e) => {
    setFileName(e.target.files?.[0]?.name || "");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async () => {
    if (submitting.current) return;

    setError("");

    const location = formData.location.trim();
    const description = formData.description.trim();

    if (!location) {
      setError("Please enter the incident location.");
      return;
    }

    if (!description) {
      setError("Please enter the incident description.");
      return;
    }

    submitting.current = true;
    setLoading(true);

    try {
      const payload = {
        ...formData,
        location,
        description,
        title:
          formData.title.trim() ||
          `${formData.category} - ${location}`,
      };

      const result = await createIncident(payload);

      alert("Incident analyzed successfully!");

      navigate("/decision-center", {
        state: result,
      });
    } catch (error) {
      console.error("Incident submission failed:", error);

      if (error.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (error.response?.status === 422) {
        setError("Please check your incident details and try again.");
      } else if (error.response?.status >= 500) {
        setError("Server error. Please try again later.");
      } else {
        setError("Unable to analyze the incident. Please try again.");
      }
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="upload-page">
      <div className="upload-header">
        <div>
          <h1>Incident Upload</h1>
          <p>
            Submit incidents for AI powered analysis and decision intelligence.
          </p>
        </div>
      </div>

      <div className="upload-grid">
        <div className="upload-form-card">
          <div className="form-row">
            <div className="form-group">
              <label>Domain</label>

              <select
                name="sector"
                value={formData.sector}
                onChange={handleChange}
                disabled={loading}
              >
                <option>Manufacturing</option>
                <option>Healthcare</option>
              </select>
            </div>

            <div className="form-group">
              <label>Incident Type</label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                disabled={loading}
              >
                <option>Machine Failure</option>
                <option>Worker Safety</option>
                <option>Medicine Shortage</option>
                <option>ICU Capacity</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Priority</label>

              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                disabled={loading}
              >
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>

            <div className="form-group">
              <label>Location</label>

              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Plant A / Hospital B"
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>

            <textarea
              rows="6"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the incident..."
              disabled={loading}
            ></textarea>
          </div>

          <div className="upload-box">
            <UploadCloud size={48} />

            <h3>Drag & Drop Evidence</h3>

            <p>PDF, Images, CSV, DOCX</p>

            <input
              type="file"
              onChange={handleFileChange}
              disabled={loading}
            />
          </div>

          {fileName && (
            <div className="selected-file">
              <FileText size={18} />
              <span>{fileName}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              style={{
                color: "#b91c1c",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                padding: "12px",
                borderRadius: "8px",
                margin: "12px 0",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="button"
            className="analyze-btn"
            onClick={handleSubmit}
            disabled={loading}
            aria-busy={loading}
          >
            <Brain size={20} />

            {loading
              ? "Analyzing Incident..."
              : "Analyze Incident"}
          </button>
        </div>

        <div className="ai-card">
          <h2>AI Processing Pipeline</h2>

          <div className="pipeline">
            <div>
              <CheckCircle size={18} />
              OCR & Document Reading
            </div>

            <div>
              <CheckCircle size={18} />
              Incident Classification
            </div>

            <div>
              <CheckCircle size={18} />
              Risk Prediction
            </div>

            <div>
              <CheckCircle size={18} />
              Ripple Analysis
            </div>

            <div>
              <CheckCircle size={18} />
              Executive Recommendation
            </div>
          </div>

          <div className="processing-note">
            <h3>Estimated Processing</h3>

            <h1>5-10 sec</h1>

            <p>
              AI analyzes uploaded evidence and prepares recommendations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Upload;
