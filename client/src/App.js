import { Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import { verifyUser, getPicture, errorLog } from "./services/users";
import { jwtDecode } from "jwt-decode";
import Home from "./screens/Home/Home";
import SavedJobs from "./screens/SavedJobs/SavedJobs";
import Inbox from "./screens/Inbox/Inbox";
import axios from "axios";
import ResetPassword from "./screens/ResetPassword/ResetPassword";
import Job from "./screens/Job/Job";
import Profile from "./screens/Profile/Profile";

function App() {
  const [user, setUser] = useState({});
  const [userLocation, setUserLocation] = useState({});
  const [render, setRender] = useState(false);
  const [trigger, setTrigger] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const payload = await verifyUser();
        payload ? setUser(payload) : setUser(null);
      } catch (error) {
        await errorLog({ error_message: `${error.message}`, user: user.id })
      }
    };
    fetchUser();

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
      try {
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
      } catch (error) {
        await errorLog({ error_message: `${error.message}`, user: user.id })
      }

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
              setTrigger={setTrigger}
              trigger={trigger}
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
              setTrigger={setTrigger}
              trigger={trigger}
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
              setTrigger={setTrigger}
              trigger={trigger} />
          }
        />
        <Route
          path="/:id/saved-jobs"
          element={
            <SavedJobs
              userLocation={userLocation}
              user={user}
              setUser={setUser}
              setTrigger={setTrigger}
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
      </Routes>
    </div>
  );
}

export default App;
