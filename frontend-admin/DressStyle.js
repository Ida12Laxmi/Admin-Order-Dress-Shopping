import React, { useEffect, useState } from "react";
import './DressDetails.css';
import { useNavigate } from "react-router-dom";

function DressStyle() {
  const [videos, setVideos] = useState([]);
  const [editingVideo, setEditingVideo] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const navigate = useNavigate();
  const API_BASE = "http://localhost:5000/api";

  // 1. Fetching - FIXED URL
  useEffect(() => {
    fetch(`${API_BASE}/get_videos`)
      .then((res) => res.json())
      .then((data) => setVideos(data))
      .catch((err) => console.log("Fetch Error:", err));
  }, []);

  // 2. Edit - FIXED: Use video.filename
  const handleEdit = (video, e) => {
    e.stopPropagation();
    setEditingVideo(video);
    setName(video.filename); 
    setFile(null);
  };

  // 3. Update - FIXED: Use video.id
  const handleUpdate = () => {
    const formData = new FormData();
    formData.append("video_name", name);
    if (file) formData.append("video", file);

    fetch(`${API_BASE}/update_video/${editingVideo.id}`, {
      method: "PUT",
      body: formData,
    })
      .then((res) => res.json())
      .then(() => {
        alert("Updated successfully!");
        window.location.reload();
      })
      .catch((err) => console.error("Update error:", err));
  };

  // 4. Delete - FIXED: Use id
  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Delete this video?")) return;

    fetch(`${API_BASE}/delete_video/${id}`, { method: "DELETE" })
      .then(() => {
        setVideos(videos.filter((v) => v.id !== id));
      })
      .catch((err) => console.log("Delete error:", err));
  };

  return (
    <div className="dress-container">
      <button className="add-btn" onClick={() => navigate("/DressingStyle")}>Add Video</button>
      <h2>Manage Videos</h2>

      {selectedVideo && (
        <div className="modal-overlay" onClick={() => setSelectedVideo(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <video width="50%" controls autoPlay>
              <source src={`${API_BASE}/get_videos/${selectedVideo.filepath}`} type="video/mp4" />
            </video>
            <h3>Now Playing: {selectedVideo.filename}</h3>
          </div>
        </div>
      )}

      {editingVideo && (
        <div className="update-form">
          <h3>Update Video</h3>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="file" accept="video/*" onChange={(e) => setFile(e.target.files[0])} />
          <button onClick={handleUpdate}>Save</button>
          <button onClick={() => setEditingVideo(null)}>Cancel</button>
        </div>
      )}

      <div className="card-container">
        {videos.map((video) => (
          <div className="dress-card" key={video.id} onClick={() => setSelectedVideo(video)}>
            <div className="video-thumbnail">
              <video width="100%">
                <source src={`${API_BASE}/get_videos/${video.filepath}`} type="video/mp4" />
              </video>
              <div className="play-overlay">▶</div>
            </div>
            <h3>{video.filename}</h3>
            <button className="buy-btn" onClick={(e) => handleEdit(video, e)}>Update</button>
            <button className="buy-btn" onClick={(e) => handleDelete(video.id, e)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DressStyle;