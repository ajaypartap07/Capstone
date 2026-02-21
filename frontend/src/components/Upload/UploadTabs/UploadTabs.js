import React from 'react';
import './UploadTabs.css'

function UploadTabs(props) {
    return (
        <div className="tabs">
            <button
                className={`tab-button ${props.activeTab === "upload" ? "active" : ""}`}
                onClick={() => props.switchTab("upload")}
            >
                Upload Picture
            </button>
            <button
                className={`tab-button ${props.activeTab === "capture" ? "active" : ""}`}
                onClick={() => props.switchTab("capture")}
            >
                Take Picture
            </button>
        </div>
    )
}

export default UploadTabs;