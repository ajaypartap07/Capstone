import React from "react";
import Upload from "../../components/Upload/Upload";
import './UploadPage.css'

function UploadPage(props) {
    return (
    <div>
        <div className="header">
            <h1 className="title">Upload or Take Picture to classify</h1>
            <p className="description">
            Use this tool to classify rock images. You can either upload an image file or take a picture using your camera. Follow the instructions below to proceed.
            </p>
        </div>
        <div> <Upload setImage={props.setImage} image={props.image} /> </div>
    </div>
    )
}

export default UploadPage;