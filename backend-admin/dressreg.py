from flask import redirect, Flask,jsonify,request
from flask_cors import CORS
from database import get_db_connection
import os,hmac,hashlib,base64,uuid,json,requests
from flask import send_from_directory
from datetime import datetime,timedelta
from werkzeug.security import generate_password_hash, check_password_hash
from video_app import upload_bp
app=Flask(__name__)
CORS(app)
UPLOAD_FOLDER="C:/Users/admin/Desktop/javascript/my-app/backend/image/"
app.config['UPLOAD_FOLDER']=UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER,exist_ok=True)

app.register_blueprint(upload_bp)

@app.route('/register-admin', methods=['POST'])
def register():
    data = request.get_json()

    conn=None
    cursor=None
    name=data.get('fullname')
    email=data.get('email')
    address=data.get('address')
    phone=data.get('phone')
    age=data.get('age')
    gender=data.get('gender')
    password=data.get('password')
    if not all([name,email,address,phone,age,gender,password]):
        return jsonify({"error" : "All fields are required"}),400
    
    hashed_password=generate_password_hash(password)

    try: 
        conn=get_db_connection()
        cursor=conn.cursor()

        cursor.execute("SELECT * FROM admin WHERE ad_email= %s", (email, ))
        if cursor.fetchone():
            return jsonify ({"error" : "Email already registered"}),400
        
        sql="""INSERT INTO admin (ad_name, ad_email, ad_address, ad_age, ad_phone, ad_password, ad_gender)
                 VALUES (%s, %s, %s, %s, %s, %s, %s)"""
        cursor.execute(sql,(name,email,address,age,phone,hashed_password,gender))

        conn.commit()

        return jsonify({"message":"Registration successful"}), 201
    
    except Exception as e:
        print("Error : ",e)
        return jsonify({"error":str(e)}),500
    
    finally:
        # Check if they exist before trying to close them
        if cursor:
            cursor.close()
        if conn:
            conn.close()
    #LoginAPI

@app.route('/login-admin',methods=['POST'])
def login():
        data=request.get_json()

        email=data.get('email')
        password=data.get('password')

        if not all([email,password]):
            return jsonify({"error":"Email and Passwords are required"}),400
        
        try:
            conn=get_db_connection()
            cursor=conn.cursor(dictionary=True)

            cursor.execute("SELECT * from admin where ad_email=%s",(email,))
            user=cursor.fetchone()

            if not user:
                 return jsonify({"error": "User not found"}), 404
            if not check_password_hash(user['ad_password'],password):
                return jsonify({"error": "Incorrect password"}), 401
            
           # return jsonify({"message": "Login successful"}), 200
        
          # ✅ IMPORTANT: send admin data
            return jsonify({
            "message": "Login successful",
            "admin": {
                "ad_id": user["ad_id"],
                "ad_name": user["ad_name"],
                "ad_email": user["ad_email"]
            }
        }), 200   
        except Exception as e:
             return jsonify({"error": str(e)}), 500
        
        finally:
         cursor.close()
         conn.close()

#RegisterAPI

@app.route('/dressreg-admin', methods=['POST'])
def dressreg():
   # data = request.get_json()
    image=request.files.get('upload_image')
    dn=request.form.get('dressName')
    p=request.form.get('price')
   
    
    if not all([image,dn,p]):
        return jsonify({"error" : "All fields are required"}),400
    
    image_path=os.path.join(UPLOAD_FOLDER,image.filename)
    image.save(image_path)

    try: 
        conn=get_db_connection()
        cursor=conn.cursor()
        
        sql="""INSERT INTO clothes (cloth_name, cloth_price, cloth_image)
                 VALUES (%s, %s, %s)"""
        cursor.execute(sql,(dn,p,image.filename))

        conn.commit()

        return jsonify({"message":"Registration successful"}), 201
    
    except Exception as e:
        print("Error : ",e)
        return jsonify({"error":str(e)}),500
    
    finally:
        cursor.close()
        conn.close()

#DressAPI

@app.route('/dressreg-admin', methods=['GET'])
def get_clothes():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM clothes")
    data = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(data)

# ==============UpdateDress==============
@app.route('/dress/<int:id>', methods=['PUT'])
def update_dress(id):
    conn = None
    cursor = None

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        name = request.form.get('cloth_name')
        price = request.form.get('cloth_price')
        image = request.files.get('cloth_image')

        # Get existing dress
        cursor.execute("SELECT * FROM clothes WHERE cid=%s", (id,))
        dress = cursor.fetchone()

        if not dress:
            return jsonify({"error": "Dress not found"}), 404

        image_name = dress['cloth_image']

        # If new image uploaded
        if image:
             ext = os.path.splitext(image.filename)[1]
             image_name = f"{uuid.uuid4()}{ext}"
             image_path = os.path.join(app.config['UPLOAD_FOLDER'], image_name)
             image.save(image_path)

        sql = """
            UPDATE clothes
            SET cloth_name=%s, cloth_price=%s, cloth_image=%s
            WHERE cid=%s
        """
        cursor.execute(sql, (name, price, image_name, id))
        conn.commit()

        return jsonify({
            "cid": id,
            "cloth_name": name,
            "cloth_price": price,
            "cloth_image": image_name
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
#================Delete===============
@app.route('/dress/<int:id>',methods=['DELETE'])
def del_dress(id):
    conn=None
    cursor=None
    try:
        conn=get_db_connection()
        cursor=conn.cursor(dictionary=True)
        #get dress
        cursor.execute("SELECT cloth_image FROM clothes where cid=%s",(id,))
        dress=cursor.fetchone()

        if not dress:
            return jsonify({"error": "Dress not found"}), 404
        #Delete image file
        image_path = os.path.join(app.config['UPLOAD_FOLDER'], dress['cloth_image'])
        if os.path.exists(image_path):
            os.remove(image_path)
        #Delete DB record
        cursor.execute("DELETE FROM CLOTHES WHERE cid=%s",(id,))
        conn.commit()

        return jsonify({"message":"Post Deleted Successfully"}),200
        
    except Exception as e:
         return jsonify({"error": str(e)}), 500
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

#==================Take Orders=====================
@app.route("/orders",methods=['GET'])
def get_orders():
    conn=get_db_connection()
    cursor=conn.cursor(dictionary=True)
    query="""
        SELECT o.*, c.cloth_name, c.cloth_image 
        FROM orders o 
        JOIN clothes c ON o.c_id = c.cid ORDER BY o.created_at DESC
    """
    cursor.execute(query)
    data=cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(data)

# In dressreg.py - update this function
@app.route("/orders/<string:order_uuid>", methods=["PUT"])
def update_orders(order_uuid):
    conn = None
    cursor = None

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        data = request.get_json()
        payment_status = str(data.get("payment_status")).upper()
        clean_uuid = order_uuid.strip()

        # 1️⃣ Update order status
        cursor.execute("""
            UPDATE orders
            SET payment_status = %s
            WHERE order_uuid = %s
        """, (payment_status, clean_uuid))
        conn.commit()

        if cursor.rowcount == 0:
            return jsonify({"error": "Order not found"}), 404

        # 2️⃣ Get customer ID and cloth ID ✅ FIXED
        cursor.execute("""
            SELECT cus_id, c_id
            FROM orders
            WHERE order_uuid = %s
        """, (clean_uuid,))
        order = cursor.fetchone()

        if not order:
            return jsonify({"error": "Order not found"}), 404

        cus_id = order["cus_id"]
        cloth_id = order["c_id"]

        # 3️⃣ Generate notification message
        if payment_status == "PAID":
            title = "Payment Successful 🎉"
            message = "Your payment has been received successfully. Your order is now confirmed."
        elif payment_status == "DELIVERED":
            title = "Order Delivered 📦"
            message = "Your order has been delivered. We hope you love it ❤️"
        elif payment_status == "CANCELLED":
            title = "Order Cancelled ❌"
            message = "Your order has been cancelled. Please contact support if you need help."
        else:
            title = "Order Update"
            message = f"Your order status is now {payment_status}."

        # 4️⃣ Insert notification
        cursor.execute("""
            INSERT INTO notifications (cus_id, order_uuid, c_id, title, message)
            VALUES (%s, %s, %s, %s, %s)
        """, (cus_id, clean_uuid, cloth_id, title, message))
        conn.commit()

        return jsonify({
            "message": "Order updated and notification sent",
            "order_uuid": clean_uuid,
            "payment_status": payment_status
        }), 200

    except Exception as e:
        print("ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
# ================= SERVE IMAGE =================
@app.route('/images/<filename>')
def get_image(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)


if __name__ == '__main__':
    app.run(debug=True, port=5000)

