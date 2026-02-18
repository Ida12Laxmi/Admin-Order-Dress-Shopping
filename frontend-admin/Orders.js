import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "./AuthContext";

function MyOrders() {
   
    const [editingOrder, setEditingOrder] = useState(null);
    const {admin}=useContext(AuthContext);   
 //   const [dresses,setDresses]=useState("");
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true); // Track loading state
    const [error, setError] = useState(null);    // Track errors
  
    
    const [payment_status,setPaymentStatus]=useState("");

    useEffect(() => {
               fetch("http://localhost:5000/orders")
                 .then(res => {
                   if (!res.ok) throw new Error("Failed to fetch orders");
                   return res.json();
                 })
                 .then(data => {
                   console.log("Orders from API : ",data)
                   setOrders(data);
                   setLoading(false);
                 })
                 .catch(err => {
                   console.error(err);
                   setError(err.message);
                   setLoading(false);
                 });
             }, []);
             const handleEdit = (order) => {
              setEditingOrder(order);
              setPaymentStatus("");
             
            };
          
            // Update submit
            const handleUpdate = () => {
              fetch(`http://localhost:5000/orders/${editingOrder.order_uuid}`, {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  payment_status: payment_status,
                }),
              })
                .then(res => {
                  if (!res.ok) throw new Error("Update failed");
                  return res.json();
                })
                .then(() => {
                  setOrders(prev =>
                    prev.map(order =>
                      order.order_uuid === editingOrder.order_uuid
                        ? { ...order, payment_status }
                        : order
                    )
                  );
                  setEditingOrder(null);
                })
                .catch(err => {
                  console.error(err);
                  alert("Update failed");
                });
            };
          
    //const userData = localStorage.getItem("user");
    if (!admin) return <div><h2>My Orders</h2><p>Please login first.</p></div>;
    if (loading) return <div><h2>My Orders</h2><p>Loading your orders...</p></div>;
    if (error) return <div><h2>My Orders</h2><p>Error: {error}</p></div>;
    if (orders.length === 0) return <div><h2>My Orders</h2><p>No orders found.</p></div>;

    return (
        <div>
            <h2>My Orders</h2>

            {
              editingOrder && (
              <div className="update-form">
                <select value={payment_status} onChange={(e) => setPaymentStatus(e.target.value)} name="payment_status">
                  {/* Pending → can Accept or Cancel */}
    {editingOrder.payment_status === "PENDING" && (
      <>
        <option value="" disabled>--Select Status--</option>
        <option value="ACCEPTED">Accepted</option>
        <option value="CANCELLED">Cancelled</option>
      </>
    )}

    {/* Accepted → can Deliver */}
    {editingOrder.payment_status === "ACCEPTED" && (
      <>
      <option value="" disabled>--Select Status--</option>
      <option value="DELIVERED">Delivered</option>
      </>
    )}

    {/* Accepted → can Paid */}
    {editingOrder.payment_status === "DELIVERED" && (
      <>
      <option value="" disabled>--Select Status--</option>
      <option value="PAID">PAID</option>
      </>
    )}
                  
                </select><br/>
                <button onClick={handleUpdate}>Update</button>
                <button onClick={() => setEditingOrder(null)}>Cancel</button>
              </div>
                )
            }

            <table border="1" cellPadding="10" cellSpacing="0" width="100%">
                <thead style={{ background: '#f5f5f5' }}>
                    <tr>
                        <th>Image</th><th>Cloth Name</th><th>Amount</th><th>Status</th><th>Payment</th><th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map(order => (
                        <tr key={order.order_uuid}>
                            <td><img src={`http://localhost:5000/images/${order.clothes_image}`} alt="cloth" width="120" /></td>
                            <td><b>{order.cloth_name}</b></td>
                            <td>Rs.{order.amount}</td>
                            <td style={{color:
                              order.payment_status==="DELIVERED"?"green":
                              order.payment_status==="CANCELLED"?"red":"orange"
                              }}>{order.payment_status}</td>
                            <td>{order.payment_method}</td>
                            <td>{order.created_at}</td>
                            <td><button className="pay-btn" onClick={()=>handleEdit(order)}>Update</button></td>
                            
                        </tr>
                        
                    ))}
                </tbody>
            </table>
        </div>
    );
}
export default MyOrders;