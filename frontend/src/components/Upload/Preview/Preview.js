import React from 'react';
import './Preview.css'

function Preview(props) {
    console.log('using the preview components  ')
    return (
        <div>
            <label className="preview-label">Image Preview:</label>
            {props.preview && <img src={props.preview} alt="Preview" className="preview-img" />}

            {!props.preview &&  (
                <p className="placeholder">The preview will appear here</p>
            )}
        </div>
    )
}

export default Preview;