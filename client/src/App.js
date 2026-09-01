import "./App.css";
import { Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import { verifyUser, getPicture } from "./services/users";
import { jwtDecode } from "jwt-decode";
import Home from "./screens/Home/Home";
import SavedJobs from "./screens/SavedJobs/SavedJobs";
import Inbox from "./screens/Inbox/Inbox";
import axios from "axios";
import ResetPassword from "./screens/ResetPassword/ResetPassword";
import SignOut from "./components/SignOut/SignOut";
import Job from "./screens/Job/Job";
import Profile from "./screens/Profile/Profile";

function App() {
  const [user, setUser] = useState({});
  const [userLocation, setUserLocation] = useState({});
  const [userId, setUserId] = useState("");
  const [userPic, setUserPic] = useState("");
  const [dateJoined, setDateJoined] = useState("");
  const [render, setRender] = useState(false);
  const [trigger, setTrigger] = useState(false);
  const [home, setHome] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("token")) {
      const fetchUser = async () => {
        const token = localStorage.getItem("token");
        const decoded = jwtDecode(token);
        const resp = await verifyUser();
        if (resp) {
          setUser(resp);
          let date = new Date(resp.date_joined);
          date = date.toUTCString();
          date = date.slice(7, 16);
          setDateJoined(date);
          setUserId(decoded.user_id);
        }
      };
      fetchUser();
    }

    const getUserLocation = () => {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            fetchJobs(position.coords.latitude, position.coords.longitude);
          },
          (error) => {
            fetchJobs(32.7266604, -97.0729598);
          }
        );
      }
    };
    getUserLocation();
    const fetchJobs = async (lat, lng) => {
      const userLocation = await axios.get(
        `https://geocode.maps.co/reverse?lat=${lat}&lon=${lng}&api_key=${process.env.REACT_APP_LOCATION_API_KEY}`
      );
      setUserLocation({
        country: userLocation.data.address.country,
        state: userLocation.data.address.state,
        county: userLocation.data.address.county,
        city: userLocation.data.address.city,
        postcode: userLocation.data.address.postcode,
      });
    };
  }, [render, trigger]);

  return (
    <div className="App">
      <Routes>
        <Route
          path="/home"
          element={
            <Home
              userLocation={userLocation}
              user={user}
              setUser={setUser}
              userId={userId}
              dateJoined={dateJoined}
              setTrigger={setTrigger}
              trigger={trigger}
              userPic={userPic}
              home={home}
            />
          }
        />
        <Route
          path="/profile/:id"
          element={
            <Profile
              userLocation={userLocation}
              user={user}
              setUser={setUser}
              userId={userId}
              dateJoined={dateJoined}
              setTrigger={setTrigger}
              trigger={trigger}
              userPic={userPic}
            />
          }
        />
        <Route
          path="/job/:id"
          element={
            <Job
              userLocation={userLocation}
              user={user}
              setUser={setUser}
              userId={userId}
              dateJoined={dateJoined}
              setTrigger={setTrigger}
              trigger={trigger}
              userPic={userPic} />
          }
        />
        <Route
          path="/:id/saved-jobs"
          element={
            <SavedJobs
              userLocation={userLocation}
              user={user}
              setUser={setUser}
              userId={userId}
              dateJoined={dateJoined}
              userPic={userPic}
              setTrigger={setTrigger}
              setHome={setHome}
            />
          }
        />
        <Route
          path="/:userId/inbox"
          element={
            <Inbox
              userLocation={userLocation}
              user={user}
              setUser={setUser}
              userId={userId}
              dateJoined={dateJoined}
              userPic={userPic}
            />
          }
        />
        <Route
          path="/reset-password/:id/:token"
          element={
            <ResetPassword
              userLocation={userLocation}
            />
          }
        />
        <Route
          path="/sign-out"
          element={
            <SignOut
              setUser={setUser}
              setUserId={setUserId}
              setRender={setRender}
            />
          }
        />
      </Routes>
    </div>
  );
}

export default App;
