import React, { useState, useEffect } from "react";
import "./Results.css";
import Table from "../../components/ResultTable/Table";

function Results() {
    const [resultImage, setResultImage] = useState(null);
    const [detection, setDetection] = useState([]);
    const [timestamp, setTimestamp] = useState(null);
    const [imageDimensions, setImageDimensions] = useState(null);
    const [crusherType, setCrusherType] = useState("No Selection"); // Default crusher type

    useEffect(() => {
        const storedImage = sessionStorage.getItem("resultImage");
        const storedDetections = sessionStorage.getItem("detection");
        const storedTimestamp = sessionStorage.getItem("timestamp");
        const storedImageDimensions = sessionStorage.getItem("imageDimensions");
        const storedCrusherType = sessionStorage.getItem("crusherType") || "No Selection";

        if (storedImage) setResultImage(storedImage);
        if (storedDetections) setDetection(JSON.parse(storedDetections));
        if (storedTimestamp) setTimestamp(new Date(storedTimestamp).toLocaleString());
        if (storedImageDimensions) setImageDimensions(JSON.parse(storedImageDimensions));
        if (storedCrusherType) setCrusherType(storedCrusherType);
    }, []);

    // Function to add compatibility icons to Rock Count Summary
    const getRockCountLabel = (rockSize) => {
        const compatibilityMatrix = {
            "Jaw Crusher": { best: ["Large"], acceptable: ["Medium"], incompatible: ["Small", "Gravel"] },
            "Gyratory Crusher": { best: ["Large", "Medium"], acceptable: ["Small"], incompatible: ["Gravel"] },
            "Cone Crusher": { best: ["Medium", "Small"], acceptable: ["Large"], incompatible: ["Gravel"] },
            "Impact Crusher": { best: ["Small", "Gravel"], acceptable: ["Medium"], incompatible: ["Large"] },
        };

        if (crusherType === "No Selection") return ""; // No icons when no crusher is selected

        const { best, acceptable, incompatible } = compatibilityMatrix[crusherType] || {};
        if (best?.includes(rockSize)) return "✅";
        if (acceptable?.includes(rockSize)) return "⚠️";
        if (incompatible?.includes(rockSize)) return "❌";
        return "";
    };

    // Calculate counts for each rock size
    const rockCounts = detection.reduce(
        (acc, item) => {
            if (item.class === "Large") acc.Large++;
            else if (item.class === "Medium") acc.Medium++;
            else if (item.class === "Small") acc.Small++;
            else if (item.class === "Gravel") acc.Gravel++;
            return acc;
        },
        { Large: 0, Medium: 0, Small: 0, Gravel: 0 }
    );

    return (
        <div className="results-container">
            <h1 className="results-title">Classification Results</h1>

            {/* Rock Summary Box (Matches History Page) */}
            <div className="rock-summary">
                <p>
                    {crusherType !== "No Selection" && <><strong>Crusher Type:</strong> {crusherType} | </>}
                    Large: {rockCounts.Large} {getRockCountLabel("Large")},  
                    Medium: {rockCounts.Medium} {getRockCountLabel("Medium")},  
                    Small: {rockCounts.Small} {getRockCountLabel("Small")},  
                    Gravel: {rockCounts.Gravel} {getRockCountLabel("Gravel")}
                </p>
            </div>

            <div className="results-content">
                {/* Image Section */}
                <div className="image-wrapper">
                    {resultImage ? (
                        <img src={resultImage} alt="Annotated Result" className="result-image" />
                    ) : (
                        <p className="no-results-message">
                            No result available. Please upload or capture an image first.
                        </p>
                    )}
                </div>

                {/* Table Section */}
                <div className="table-wrapper">
                    <Table data={detection} imageDimensions={imageDimensions} crusherType={crusherType} /> {/* Pass crusherType */}
                </div>
            </div>
        </div>
    );
}

export default Results;