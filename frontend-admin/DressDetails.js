import React, { useEffect, useState } from "react";
import './DressDetails.css';
import {useNavigate} from "react-router-dom";

function DressDetails(){
    const [dresses, setDresses]=useState([]);   
    const [editingDress, setEditingDress] = useState(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState(null);
    const navigate=useNavigate();
    //Fetch all dresses
    useEffect(() => {
        fetch("http://localhost:5000/dressreg-admin")
        .then(res => res.json())
        .then(data=>{
            setDresses(data);
        })
        .catch(err=>console.log(err));
    }, []
);
// Edit button
const handleEdit = (dress) => {
    setEditingDress(dress);
    setName(dress.cloth_name);
    setPrice(dress.cloth_price);
    setImage(null);
  };

  // Update submit
  const handleUpdate = () => {
  const formData = new FormData();
  formData.append("cloth_name", name);
  formData.append("cloth_price", price);
  if (image) {
    formData.append("cloth_image", image);
  }

  fetch(`http://localhost:5000/dress/${editingDress.cid}`, {
    method: "PUT",
    body: formData
  })
    .then(res => {
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    })
    .then(updatedDress => {
      setDresses(dresses.map(d =>
        d.cid === updatedDress.cid ? updatedDress : d
      ));
      setEditingDress(null);
    })
    .catch(err => {
      console.error(err);
      alert("Update failed");
    });
};

const handleDelete=(id)=>{
  if(!window.confirm("Are you sure you want to delete this dress?"))return;
  fetch(`http://localhost:5000/dress/${id}`, { // Use backticks here!
  method: "DELETE",
})
  .then(res=>{
    if(!res.ok)  throw new Error("Delete Failed")
    return res.json();
  })
  .then(()=>{
    setDresses(dresses.filter(d=>d.cid!==id));
  })
  .catch(err => {
    console.error(err);
    alert("Delete failed");
  });
}

return (
    <div>
      
    <div className="dress-container">
       
        <button className="add-btn" onClick={() => navigate("/dressreg")}>Add Post</button>
        <h2>Dresses</h2><br/>

         {/* 🔹 UPDATE FORM */}
      {editingDress && (
        <div className="update-form">
          <h3>Update Dress</h3>
          <img
      src={`http://localhost:5000/images/${editingDress.cloth_image}`}
      alt="current"
      style={{ width: "150px", marginBottom: "10px" }}
    />


          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Dress Name"
          />

          <input
            type="number"
            value={price}
            onChange={e => setPrice(e.target.value)}
            placeholder="Price"
          />

          <input
            type="file"
            accept="image/*"
            onChange={e => setImage(e.target.files[0])}
          />

          <button onClick={handleUpdate}>Update</button>
          <button onClick={() => setEditingDress(null)}>Cancel</button>
        </div>
      )}

        
        <div className="card-container">
            {dresses.map((dress,index) =>(
            <div className="dress-card" key={index}>
                <img
  src={`http://localhost:5000/images/${dress.cloth_image}`}
  alt="dress"
/>
                <h3>{dress.cloth_name}</h3>
                <p>Rs. 
                    {dress.cloth_price}
                </p>
                 <button className="buy-btn"  onClick={()=>handleEdit(dress)}>Update</button>
                 <button className="buy-btn" onClick={()=>handleDelete(dress.cid)}>Delete</button>
            </div>
            ))}

        </div>

    </div>
    </div>
)

}
export default DressDetails;