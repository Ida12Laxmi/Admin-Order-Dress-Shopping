import React, { useState } from "react";

function DressingStyle() {
    const [file, setFile] = useState(null);
    const [videoName, setVideoName] = useState("");
    const [uploadedUrl, setuploadedUrl] = useState("");

    const handleUploaded = async () => {
        if (!file || !videoName) {
            alert("Please provide both a video name and a file.");
            return;
        }

        const formData = new FormData();
        formData.append("video", file);
        formData.append("video_name", videoName);

        try {
            // ✅ Matches Blueprint prefix "/api" and route "/upload"
            const response = await fetch("http://localhost:5000/api/upload", {
                method: "POST",
                body: formData
            });

            if (!response.ok) {
                throw new Error("Server error");
            }

            const data = await response.json();
            
            if (data.filename) {
                // If you added the serve_video route above, this will show the preview
                setuploadedUrl(`http://localhost:5000/api/get_video/${data.filename}`);
                alert("Upload successful!");
            }
        } catch (error) {
            console.error("Error during upload:", error);
            alert("Upload failed. Make sure your Python backend is running!");
        }
    };

    return (
        <div style={{ textAlign: "center", marginTop: "50px" }}>
            <h2>Admin Video Upload</h2>
            <div style={{ marginBottom: "15px" }}>
                <label>Video Title:</label><br/>
                <input 
                    type="text" 
                    placeholder="Enter video name" 
                    value={videoName}
                    onChange={(e) => setVideoName(e.target.value)} 
                />
            </div>

            <div style={{ marginBottom: "15px" }}>
                <label>Select Video File:</label><br/>
                <input 
                    type="file" 
                    accept="video/*"
                    onChange={(e) => setFile(e.target.files[0])} 
                />
            </div>

            <button onClick={handleUploaded}>Upload Video</button>

            {uploadedUrl && (
                <div style={{ marginTop: "30px" }}>
                    <h3>Preview:</h3>
                    <video width="400" controls src={uploadedUrl} />
                </div>
            )}
        </div>
    );
}

export default DressingStyle;