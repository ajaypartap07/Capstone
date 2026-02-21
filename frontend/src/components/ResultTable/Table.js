import React from "react";
import "./Table.css";

// Function to determine the crusher type based on the rock size
const getCrusherType = (rockClass) => {
    switch (rockClass) {
        case "Gravel":
            return "Impact Crusher";
        case "Small":
            return "Cone Crusher";
        case "Medium":
            return "Jaw Crusher";
        case "Large":
            return "Gyratory Crusher";
        default:
            return "Unknown";
    }
};

// Function to determine compatibility based on the selected crusher type
const getCompatibility = (rockClass, selectedCrusher) => {
    const compatibilityMatrix = {
        "Jaw Crusher": {
            best: ["Large"],
            acceptable: ["Medium"],
            incompatible: ["Small", "Gravel"],
        },
        "Gyratory Crusher": {
            best: ["Large", "Medium"],
            acceptable: ["Small"],
            incompatible: ["Gravel"],
        },
        "Cone Crusher": {
            best: ["Medium", "Small"],
            acceptable: ["Large"],
            incompatible: ["Gravel"],
        },
        "Impact Crusher": {
            best: ["Small", "Gravel"],
            acceptable: ["Medium"],
            incompatible: ["Large"],
        },
    };

    if (!selectedCrusher || selectedCrusher === "No Selection") return ""; // Hide column if no selection

    const { best, acceptable, incompatible } = compatibilityMatrix[selectedCrusher] || {};
    
    if (best?.includes(rockClass)) {
        return "✅ Compatible";
    } else if (acceptable?.includes(rockClass)) {
        return "⚠️ May Work";
    } else if (incompatible?.includes(rockClass)) {
        return "❌ Not Suitable";
    }
    return "Unknown";
};

function Table({ data, imageDimensions }) {
    const selectedCrusher = sessionStorage.getItem("crusherType") || "No Selection";

    return (
        <div className="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Rock #</th>
                        <th>Rock Size</th>
                        <th>Model Confidence</th>
                        <th>Bounding Box</th>
                        <th>% Area</th> {/* Moved left */}
                        <th>Crusher Type</th>
                        {selectedCrusher !== "No Selection" && <th>Compatibility</th>} {/* New column */}
                    </tr>
                </thead>
                <tbody>
                    {data.map((rock, index) => {
                        const { bounding_box, class: rockClass, confidence } = rock;
                        const { x1, y1, x2, y2 } = bounding_box;

                        // Get the crusher type based on rockClass
                        const crusherType = getCrusherType(rockClass);

                        // Calculate the area of the bounding box
                        const boundingBoxArea = (x2 - x1) * (y2 - y1);

                        let percentageArea = "N/A";
                        if (imageDimensions?.width && imageDimensions?.height) {
                            const totalImageArea =
                                imageDimensions.width * imageDimensions.height;
                            percentageArea = (
                                (boundingBoxArea / totalImageArea) *
                                100
                            ).toFixed(2);
                        }

                        // Determine compatibility
                        const compatibility = getCompatibility(rockClass, selectedCrusher);

                        return (
                            <tr key={index}>
                                <td>{index + 1}</td>
                                <td>{rockClass}</td>
                                <td>{(confidence * 100).toFixed(2)}%</td>
                                <td>
                                    x1: {x1.toFixed(2)}, y1: {y1.toFixed(2)}, x2:{" "}
                                    {x2.toFixed(2)}, y2: {y2.toFixed(2)}
                                </td>
                                <td>{percentageArea}%</td> {/* Moved left */}
                                <td>{crusherType}</td>
                                {selectedCrusher !== "No Selection" && <td className="compatibility-column">{compatibility}</td>}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default Table;