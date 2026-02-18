from flask import Flask, request, jsonify, Blueprint
from flask_cors import CORS
import os
from database import get_db_connection
from flask import send_from_directory
from werkzeug.utils import secure_filename

app=Flask(__name__)
Upload_Folder="C:/Users/admin/Desktop/javascript/my-app/backend/video/"
os.makedirs(Upload_Folder,exist_ok=True)
upload_bp = Blueprint("upload", __name__, url_prefix="/api")
CORS(upload_bp)
@upload_bp.route("/upload", methods=["POST"])
def upload_video():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. Get the file and the custom name from the form
    file = request.files.get("video")
    custom_name = request.form.get("video_name") # The name you typed in React
    
    if not file or not custom_name:
        return jsonify({"error": "Missing file or name"}), 400

    # 2. Secure the filename and keep the original extension (.mp4, etc)
    extension = os.path.splitext(file.filename)[1]
    filename = secure_filename(custom_name) + extension
    #filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    filepath = os.path.join(Upload_Folder, filename)
    # 3. Save the actual file
    file.save(filepath)
    
    # 4. Save to DB (Store the filename so React can request it)
    cursor.execute("INSERT INTO videos (filename, filepath) VALUES (%s, %s)", 
                   (custom_name, filename))
    conn.commit()
    cursor.close()
    conn.close()
    
    return jsonify({"message": "Video uploaded!", "filename": filename})

@app.route("/videos",methods=["GET"])
def get_videos():
    conn=get_db_connection()
    cursor=conn.cursor(dictionary=True)
    cursor.execute("SELECT * from videos")
    return jsonify(cursor.fetchall())

@upload_bp.route("/get_videos",methods=["GET"])
def get_all_videos():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True) # dictionary=True makes it easier for React
    cursor.execute("SELECT * FROM videos")
    videos = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(videos)

#==== Update Videos====
@upload_bp.route("/update_video/<int:id>", methods=["PUT"])
def update_video(id):
    custom_name = request.form.get("video_name")
    file = request.files.get("video") # FIXED: Use request.files
    
    conn = get_db_connection()
    cursor = conn.cursor()

    if file:
        extension = os.path.splitext(file.filename)[1]
        new_filename = secure_filename(custom_name) + extension
        filepath = os.path.join(Upload_Folder, new_filename)
        file.save(filepath)
        # FIXED: Use column names 'filename' and 'id'
        cursor.execute("UPDATE videos SET filename=%s, filepath=%s WHERE id=%s", 
                       (custom_name, new_filename, id))
    else:
        # FIXED: Use column names 'filename' and 'id'
        cursor.execute("UPDATE videos SET filename=%s WHERE id=%s", (custom_name, id))
    
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"message": "Update successful"})

# --- 3. DELETE VIDEO ---
@upload_bp.route("/delete_video/<int:id>", methods=["DELETE"])
def delete_video(id):
    conn = get_db_connection()
    cursor = conn.cursor()
    # FIXED: Use column name 'id'
    cursor.execute("DELETE FROM videos WHERE id = %s", (id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"message": "Deleted successfully"})

#===serve video===
@upload_bp.route('/get_videos/<path:filename>')
def serve_video(filename):
    return send_from_directory(Upload_Folder, filename)
if __name__ == "__main__":
    app.run(debug=True)