import React, { useContext} from "react";
import {Link, useNavigate} from "react-router-dom";
import { AuthContext } from "./AuthContext";
import "./Navbar.css";

function Navbar(){
    const {admin,logout}=useContext(AuthContext);
    console.log("Current User State:", admin);
   const navigate=useNavigate();
   
   const handleLogout=()=>{
    logout();
    navigate("/login-admin");
   };
   return(
       <nav className="navbar">
               <h2 className="logo" onClick={() => navigate("/")} style={{cursor: 'pointer'}}>Buy Dress</h2>
               <ul className="nav-links">
                
               
                 {admin && (
                    
                    <li><Link to="/DressDetails">Dresses</Link></li>
                )}
                 {admin && (
                    
                    <li><Link to="/Orders">Orders</Link></li>
                )}
                {!admin ? (
                     <>
                     <li><Link to="/login-admin">Login</Link></li>
                     </>
                ):(<li className="logout" onClick={handleLogout}>Logout</li>)}
               </ul>
       </nav>
   );
}
export default Navbar;