import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Upload.css";
// Components
import UploadImage from "./UploadImage/UploadImage";
import CaptureImage from "./CaptureImage/CaptureImage";
import Preview from "./Preview/Preview";
import UploadTabs from "./UploadTabs/UploadTabs";

function Upload() {
    const [activeTab, setActiveTab] = useState("upload"); // Default tab: "upload"
    const [preview, setPreview] = useState(null); // For previewing images
    const [fileData, setFileData] = useState(null); // Raw file or captured data for submission
    const [loading, setLoading] = useState(false); // Loading state for submission
    const [confidenceThreshold, setConfidenceThreshold] = useState(
        sessionStorage.getItem("confidenceThreshold") || "50"
    ); // Default to 50%
    const [crusherType, setCrusherType] = useState(
        sessionStorage.getItem("crusherType") || "No Selection"
    ); // Default crusher selection

    const navigate = useNavigate();

    // Crusher type descriptions
    const crusherDescriptions = {
        "Jaw Crusher": "✅ Best for Large rocks. ⚠️ Handles some Medium rocks. ❌ Not suitable for Small rocks or Gravel.",
        "Gyratory Crusher": "✅ Best for Large and Medium rocks. ⚠️ May process Small rocks inefficiently. ❌ Not suitable for Gravel.",
        "Cone Crusher": "✅ Best for Medium and Small rocks. ⚠️ Can handle some Large rocks but not ideal. ❌ Not suitable for Gravel.",
        "Impact Crusher": "✅ Best for Small rocks and Gravel. ⚠️ May handle some Medium rocks but inefficiently. ❌ Not suitable for Large rocks.",
    };

    // Handle tab switching
    const switchTab = (tab) => {
        setActiveTab(tab);
        resetState(); // Reset the form when switching tabs
    };

    // Reset state
    const resetState = () => {
        setPreview(null);
        setFileData(null);
    };

    // Handle file upload
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file && file.type.startsWith("image/")) {
            setPreview(URL.createObjectURL(file));
            setFileData(file);
        } else {
            alert("Please upload a valid image file.");
        }
    };

    // Handle webcam capture
    const handleCapture = (imageSrc) => {
        setPreview(imageSrc); // Base64 string for preview
        setFileData(imageSrc); // Base64 image for submission
    };

    // Handle confidence threshold change
    const handleConfidenceChange = (event) => {
        let value = event.target.value;

        // Ensure the threshold is between 0 and 100
        value = Math.min(100, Math.max(0, Number(value)));

        setConfidenceThreshold(value);
        sessionStorage.setItem("confidenceThreshold", value);
    };

    // Handle crusher type change
    const handleCrusherTypeChange = (event) => {
        const selectedCrusher = event.target.value;
        
        // Update only if there's a change
        if (selectedCrusher !== crusherType) {
            setCrusherType(selectedCrusher);
            sessionStorage.setItem("crusherType", selectedCrusher);
        }
    };

    // Handle submission
    const handleSubmit = async () => {
        if (!fileData) {
            alert("Please upload or capture an image before submitting.");
            return;
        }

        setLoading(true); // Show loading indicator

        const formData = new FormData();
        if (typeof fileData === "string") {
            const blob = await (await fetch(fileData)).blob();
            formData.append("image", blob, "captured-image.jpg");
        } else {
            formData.append("image", fileData);
        }

        // Include confidence threshold and crusher type in request
        formData.append("confidenceThreshold", confidenceThreshold);
        formData.append("crusherType", crusherType);

        try {
            const response = await fetch("http://127.0.0.1:5001/classify", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                throw new Error("Failed to process the image. Please try again.");
            }

            const result = await response.json();
            console.log(result);

            // Save response data to sessionStorage
            sessionStorage.setItem("resultImage", result.annotated_image);
            sessionStorage.setItem("detection", JSON.stringify(result.detections));
            sessionStorage.setItem("timestamp", result.timestamp);

            if (result.image_dimensions) {
                sessionStorage.setItem("imageDimensions", JSON.stringify(result.image_dimensions));
            } else {
                console.warn("Image dimensions are missing in the API response.");
            }

            navigate("/results"); // Redirect to results page
        } catch (error) {
            console.error("Error submitting image:", error);
            alert("Error processing the image. Please try again.");
        } finally {
            setLoading(false); // Hide loading indicator
        }
    };

    return (
        <div className="upload-container">
            <UploadTabs activeTab={activeTab} switchTab={switchTab} />

            <div className="content-area">
                <div className="input-section">
                    {activeTab === "upload" && <UploadImage handleFileChange={handleFileChange} />}
                    {activeTab === "capture" && <CaptureImage handleCapture={handleCapture} />}
                </div>

                <div className="preview-section">
                    <Preview preview={preview} />
                </div>
            </div>

            {/* Confidence Threshold Input */}
            <div className="confidence-section">
                <label>Minimum Confidence Threshold:</label>
                <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={confidenceThreshold}
                    onChange={handleConfidenceChange}
                />
            </div>

            {/* Crusher Type Dropdown */}
            <div className="crusher-selection">
                <label>Select Crusher Type:</label>
                <select value={crusherType} onChange={handleCrusherTypeChange}>
                    <option value="No Selection">No Selection</option>
                    <option value="Jaw Crusher">Jaw Crusher</option>
                    <option value="Gyratory Crusher">Gyratory Crusher</option>
                    <option value="Cone Crusher">Cone Crusher</option>
                    <option value="Impact Crusher">Impact Crusher</option>
                </select>
            </div>

            {/* Crusher Type Description (Visible Only When a Crusher is Selected) */}
            {crusherType !== "No Selection" && (
                <div className="crusher-description">
                    <p>{crusherDescriptions[crusherType]}</p>
                </div>
            )}

            <button
                type="button"
                className="submit-button"
                onClick={handleSubmit}
                disabled={loading}
            >
                {loading ? "Processing..." : "Submit"}
            </button>
        </div>
    );
}

export default Upload;