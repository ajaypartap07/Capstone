import React from 'react';
import './UploadImage.css'

function UploadImage(props) {
    console.log('using the upload image components  ')
    return (
        <div className="upload-box">
            <label htmlFor="file-input" className="input-label">
            <strong>Accepted file formats:</strong> JPEG, PNG.
            <br />
            <strong>Maximum file size:</strong> 5MB
            <br />
            Select Image to upload:
            </label>
            <input
                id="file-input"
                type="file"
                accept="image/*"
                className="file-input"
                onChange={props.handleFileChange}
            />
            <button
                type="button"
                className="cancel-button"
                onClick={() => props.setPreview(null)}
            >
                Cancel
            </button>
        </div>
    )
}

export default UploadImage;