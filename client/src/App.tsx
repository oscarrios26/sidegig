import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { verifyUser, errorLog } from "./services/users";
import Home from "./screens/Home/Home";
import SavedJobs from "./screens/SavedJobs/SavedJobs";
import Inbox from "./screens/Inbox/Inbox";
import axios from "axios";
import ResetPassword from "./screens/ResetPassword/ResetPassword";
import Job from "./screens/Job/Job";
import Profile from "./screens/Profile/Profile";

export interface JobUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  profile_picture: string;
}

export interface Job {
  id: number;
  title: string;
  description: string;
  pay: string;
  city: string;
  state: string;
  zip_code: string;
  created_at: string;
  user: JobUser;
  saved_at?: string
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  date_joined: string;
  last_login: string;
  profile_picture: string;
  reset_token: string;
  saved_jobs: Job[];
}

export interface Location {
  country: string;
  state: string;
  county: string;
  city: string;
  postcode: string;
}

interface ProtectedRouteProps {
  user: User | null;
}

const ProtectedRoute = ({ user }: ProtectedRouteProps) => {
  if (!user) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
};

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userLocation, setUserLocation] = useState<Location>({} as Location);
  const [trigger, setTrigger] = useState<boolean>(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const payload = await verifyUser();
        payload ? setUser(payload) : setUser(null);
      } catch (error: unknown) {
        await errorLog({ error_message: `verifyUser app.tsx:${error instanceof Error ? error.message : 'Unknown error'}`, user: user ? user.id.toString() : '' })
      }
    };
    fetchUser();

    const getUserLocation = () => {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            fetchLocation(position.coords.latitude, position.coords.longitude);
          },
          () => {
            fetchLocation(32.7266604, -97.0729598);
          }
        );
      }
    };
    getUserLocation();
    const fetchLocation = async (lat: number, lng: number) => {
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
        await errorLog({ error_message: `fetchLocation-app.tsx:${error instanceof Error ? error.message : 'Unknown error'}`, user: user ? user.id.toString() : '' })
      }
    };
  }, [trigger]);

  return (
    <div className="App">
      <Routes>
        <Route
          path="/"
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
          path="/reset-password/:id/:token"
          element={<ResetPassword userLocation={userLocation} />}
        />
        <Route element={<ProtectedRoute user={user} />}>
          <Route
            path="/profile/:id"
            element={
              <Profile
                userLocation={userLocation}
                user={user}
                setUser={setUser}
                setTrigger={setTrigger}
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
              />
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
        </Route>
      </Routes>
    </div>
  );
}

export default App;
