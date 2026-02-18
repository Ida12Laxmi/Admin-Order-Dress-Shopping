import React, {createContext,useState} from "react";
export const AuthContext=createContext(null);
export const AuthProvider=({children})=>{
           let parsedUser=null;
           try{
               const storedUser=localStorage.getItem("admin");
               parsedUser = storedUser ? JSON.parse(storedUser) : null;
             } catch (error) {
                 console.warn("Invalid user data in localStorage, clearing it");
                 localStorage.removeItem("admin");
             }
               const[admin,setAdmin]=useState(parsedUser);
               
               const login=(userData)=>{
                              localStorage.setItem("admin",JSON.stringify(userData));
                              setAdmin(userData);
               };
               const logout=()=>{
                              localStorage.removeItem("admin");
                              setAdmin(null);
               };
               return(
                              <AuthContext.Provider value={{ admin, login, logout }}>
                              {children}
                              </AuthContext.Provider>
               );
}