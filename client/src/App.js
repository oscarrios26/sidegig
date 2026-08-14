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
  const [user, setUser] = useState("");
  const [userLocation, setUserLocation] = useState({});
  const [userId, setUserId] = useState("");
  const [userPic, setUserPic] = useState("");
  const [dateJoined, setDateJoined] = useState("");
  const [render, setRender] = useState(false);
  const [trigger, setTrigger] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("token")) {
      const fetchUser = async () => {
        const token = JSON.stringify(localStorage.getItem("token"));
        const decoded = jwtDecode(token);
        const resp = await verifyUser(decoded.user_id);
        if (resp) {
          setUser(resp.username);
          let date = new Date(resp.date_joined);
          date = date.toUTCString();
          date = date.slice(7, 16);
          setDateJoined(date);
          setUserId(decoded.user_id);
          const pic = await getPicture(decoded.user_id)
          if (pic) {
            setUserPic(`${pic}`)
          }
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
              userPic={userPic}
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
          path="/:userId/saved-jobs"
          element={
            <SavedJobs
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
          path="/email-verification/:id"
          element={
            <ResetPassword
              userLocation={userLocation}
              user={user}
              setUser={setUser}
              userId={userId}
              dateJoined={dateJoined}
              setTrigger={setTrigger}
              userPic={userPic}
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
