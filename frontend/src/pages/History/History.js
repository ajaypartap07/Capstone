import React, { useEffect, useState } from "react";
import "./History.css";
import Table from "../../components/ResultTable/Table";

function History() {
    const [objects, setObjects] = useState([]);
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showOriginal, setShowOriginal] = useState(false); // Track image toggle state
    const [deleteState, setDeleteState] = useState("idle"); // Track delete button state (idle, confirm, loading)

    useEffect(() => {
        const getData = async () => {
            try {
                const response = await fetch("http://127.0.0.1:5001/sidebar");
                if (!response.ok) {
                    throw new Error("Failed to fetch history data.");
                }
                const responseData = await response.json();
                const sortedObjects = responseData.objects.sort(
                    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
                );
                setObjects(responseData.objects || []);
                console.log("Fetched objects:", responseData.objects);
            } catch (error) {
                console.error("Error fetching history data:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };
        getData();
    }, []);

    const handleThumbnailClick = async (id) => {
        try {
            const response = await fetch(`http://127.0.0.1:5001/history/${id}`);
            if (!response.ok) {
                throw new Error("Failed to fetch the selected record details.");
            }
            const data = await response.json();

            if (data.object && data.object.image_dimensions) {
                const { width, height } = data.object.image_dimensions;

                const updatedDetections = data.object.detections.map((detection) => {
                    const { bounding_box } = detection;
                    const boxWidth = bounding_box.x2 - bounding_box.x1;
                    const boxHeight = bounding_box.y2 - bounding_box.y1;
                    const boxArea = boxWidth * boxHeight;
                    const imageArea = width * height;
                    const percentageArea = ((boxArea / imageArea) * 100).toFixed(2);

                    return {
                        ...detection,
                        percentageArea: `${percentageArea}%`,
                    };
                });

                setSelectedRecord({
                    ...data.object,
                    detections: updatedDetections,
                });
            } else {
                setSelectedRecord(data.object || null);
            }
            setShowOriginal(false);
            setDeleteState("idle");
        } catch (error) {
            console.error("Error fetching record details:", error);
            alert(error.message);
        }
    };

    const toggleImage = () => {
        setShowOriginal((prevState) => !prevState);
    };

    const handleDeleteClick = async () => {
        if (deleteState === "idle") {
            setDeleteState("confirm");
        } else if (deleteState === "confirm") {
            try {
                setDeleteState("loading");
                const response = await fetch(`http://127.0.0.1:5001/delete/${selectedRecord._id}`, {
                    method: "DELETE",
                });
                if (!response.ok) {
                    throw new Error("Failed to delete the record. Please try again.");
                }
                const result = await response.json();
                alert(result.message || "Record deleted successfully.");

                setObjects((prevObjects) => prevObjects.filter((obj) => obj._id !== selectedRecord._id));
                setSelectedRecord(null);
                setDeleteState("idle");
            } catch (error) {
                console.error("Error deleting record:", error);
                alert(error.message);
                setDeleteState("idle");
            }
        }
    };

    const cancelDelete = () => {
        setDeleteState("idle");
    };

    // Crusher type compatibility icons mapping
    const compatibilityIcons = {
        "Jaw Crusher": { Large: "✅", Medium: "⚠️", Small: "❌", Gravel: "❌" },
        "Gyratory Crusher": { Large: "✅", Medium: "✅", Small: "⚠️", Gravel: "❌" },
        "Cone Crusher": { Large: "⚠️", Medium: "✅", Small: "✅", Gravel: "❌" },
        "Impact Crusher": { Large: "❌", Medium: "⚠️", Small: "✅", Gravel: "✅" },
    };

    // Calculate counts for each rock size
    const rockCounts = selectedRecord?.detections.reduce(
        (acc, item) => {
            if (item.class === "Large") acc.Large++;
            else if (item.class === "Medium") acc.Medium++;
            else if (item.class === "Small") acc.Small++;
            else if (item.class === "Gravel") acc.Gravel++;
            return acc;
        },
        { Large: 0, Medium: 0, Small: 0, Gravel: 0 }
    );

    // Generate rock summary based on selected crusher
    const getRockSummary = (crusherType, rockCounts) => {
        if (!crusherType || crusherType === "No Selection") {
            return (
                <p className="rock-summary">
                    Large: {rockCounts.Large}, Medium: {rockCounts.Medium}, Small: {rockCounts.Small}, Gravel: {rockCounts.Gravel}
                </p>
            );
        } else {
            return (
                <p className="rock-summary">
                    <strong>Crusher Type:</strong> {crusherType} |  
                    Large: {rockCounts.Large} {compatibilityIcons[crusherType].Large},  
                    Medium: {rockCounts.Medium} {compatibilityIcons[crusherType].Medium},  
                    Small: {rockCounts.Small} {compatibilityIcons[crusherType].Small},  
                    Gravel: {rockCounts.Gravel} {compatibilityIcons[crusherType].Gravel}
                </p>
            );
        }
    };

    if (loading) return <p>Loading history...</p>;
    if (error) return <p>Error: {error}</p>;

    return (
        <div className="history-container">
            <h1>History of Classifications</h1>
            <p>Browse through previously classified images. Click on any thumbnail to view detailed results.</p>

            <div className="history-layout">
                <div className="sidebar">
                    {objects.map((object) => (
                        <div key={object._id} className={`thumbnail ${selectedRecord?._id === object._id ? "active" : ""}`}
                            onClick={() => handleThumbnailClick(object._id)}
                        >
                            {object.annotated_image_url ? (
                                <img src={object.annotated_image_url} alt={`Result for ${object._id}`} className="thumbnail-image" />
                            ) : (
                                <p>No image available</p>
                            )}
                            <p>{new Date(object.timestamp).toLocaleString()}</p>
                        </div>
                    ))}
                </div>

                <div className="details-section">
                    {selectedRecord && (
                        <>
                            {getRockSummary(selectedRecord.crusher_type, rockCounts)}

                            <div className="image-wrapper" onClick={toggleImage} style={{ cursor: "pointer" }}>
                                <img
                                    src={showOriginal ? selectedRecord.original_image_url : selectedRecord.annotated_image_url}
                                    alt={showOriginal ? "Original Image" : "Annotated Result"}
                                />
                            </div>

                            <div className="button-group">
                                {deleteState === "idle" && (
                                    <button className="toggle-button" onClick={toggleImage}>
                                        {showOriginal ? "View Annotated Result" : "View Original"}
                                    </button>
                                )}

                                {deleteState === "confirm" ? (
                                    <div className="delete-confirmation">
                                        <p>Are you sure you want to delete this record?</p>
                                        <div className="confirm-button">
                                            <button className="confirm" onClick={handleDeleteClick}>Confirm Delete</button>
                                            <button className="cancel" onClick={cancelDelete}>Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <button className="delete-button" onClick={handleDeleteClick} disabled={deleteState === "loading"}>
                                        {deleteState === "loading" ? <span className="spinner"></span> : "Delete Record"}
                                    </button>
                                )}
                            </div>

                            <Table data={selectedRecord.detections} imageDimensions={selectedRecord.image_dimensions} />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default History;