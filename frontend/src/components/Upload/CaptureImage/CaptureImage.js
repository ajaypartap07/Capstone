import React, {useRef} from 'react';
import Webcam from "react-webcam";
import './CaptureImage.css'

function CaptureImage(props) {
    const webcamRef = useRef(null);

    const handleCapture = () => {
        const imageSrc = webcamRef.current.getScreenshot();
        props.handleCapture(imageSrc);
    }

    return (
        <div className="capture-box">
            <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="webcam-view"
            />
            <button
                type="button"
                className="capture-button"
                onClick={handleCapture}
            >
                Capture 
            </button>
        </div>
    )
}

export default CaptureImage;