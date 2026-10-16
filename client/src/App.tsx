import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useGetCurrentUserQuery, useLazyGetUserLocationQuery } from "./services/userApi";
import { userLocation } from "./app/uiSlice";
import { errorLog } from "./services/users";
import Home from "./screens/Home/Home";
import SavedJobs from "./screens/SavedJobs/SavedJobs";
import Inbox from "./screens/Inbox/Inbox";
import ResetPassword from "./screens/ResetPassword/ResetPassword";
import Job from "./screens/Job/Job";
import Profile from "./screens/Profile/Profile";

const ProtectedRoute = () => {
  const { data: user, isLoading } = useGetCurrentUserQuery();

  if (isLoading) {
    return <div className="loading-container">Verifying your session...</div>;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

function App() {
  const dispatch = useDispatch();
  const [triggerLocationFetch] = useLazyGetUserLocationQuery();

  useEffect(() => {
    const fetchAndSaveLocation = async (lat: number, lng: number) => {
      try {
        const locationData = await triggerLocationFetch({ lat, lng }).unwrap();
        dispatch(userLocation(locationData));
      } catch (error) {
        await errorLog({
          error_message: `fetchAndSaveLocation App.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`
        });
      }
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchAndSaveLocation(position.coords.latitude, position.coords.longitude);
        },
        () => {
          fetchAndSaveLocation(32.7266604, -97.0729598);
        }
      );
    }
  }, [triggerLocationFetch, dispatch]);

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reset-password/:id/:token" element={<ResetPassword />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="/job/:id" element={<Job />} />
          <Route path="/:id/saved-jobs" element={<SavedJobs />} />
          <Route path="/:userId/inbox" element={<Inbox />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
