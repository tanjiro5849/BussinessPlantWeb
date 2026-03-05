import { Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import BrowseBusiness from "./pages/BrowseBusiness";
import AdminDashboard from "./pages/AdminDashboard";
import Wallet from "./pages/Wallet";
import Profile from "./pages/Profile";
import Portfolio from "./pages/Portfolio";
import Header from "./components/Header";
import Footer from "./components/Footer";

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/register" element={<Register/>} />
        <Route path="/Login" element={<Login/>} />
        <Route path="/" element={<Home/>} />
        <Route path="/browse-businesses" element={<BrowseBusiness/>} />
        <Route path="/admin-dashboard" element={<AdminDashboard/>} />
        <Route path="/wallet" element={<Wallet/>} />
        <Route path="/profile" element={<Profile/>} />
        <Route path="/portfolio" element={<Portfolio/>} />
      </Routes>
    <Footer />
    </>
  );
}

export default App;
