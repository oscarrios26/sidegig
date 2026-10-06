import "./Nav.css";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { signOut, errorLog } from "../../services/users";
import type { User, Location } from "../../App";
import JobForm from "../JobForm/JobForm";
import LogIn from "../LogIn/LogIn";
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useState } from "react";
import React from "react";

export interface NavProps {
  userLocation: Location | null;
  user?: User | null;
  setUser?: React.Dispatch<React.SetStateAction<User | null>>;
  setTrigger?: React.Dispatch<React.SetStateAction<boolean>>;
  setRender?: React.Dispatch<React.SetStateAction<boolean>>;
  logInModal?: boolean;
  setLogInModal?: React.Dispatch<React.SetStateAction<boolean>>;
  setIsMobileModalOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  isMobileModalOpen?: boolean;
}

export default function Nav({ user, setTrigger, userLocation, setUser, logInModal, setLogInModal, setRender, setIsMobileModalOpen }: NavProps) {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  const handleClick = () => {
    const signOutUser = async () => {
      try {
        const resp = await signOut();
        if (resp) {
          setUser?.(null);
          setIsMenuOpen(false);
          navigate("/");
        }
      } catch (error: unknown) {
        await errorLog({
          error_message: `signOut Nav.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
          user: user ? user.id.toString() : ''
        });
      }
    };
    signOutUser();
  };

  const handleProfile = () => {
    if (!user?.id) return;
    setIsMenuOpen(false);
    navigate(`/profile/${user.id}`);
  };

  const handleHome = () => {
    setIsMenuOpen(false);
    setTrigger?.(prev => !prev);
  };

  const authenticatedOptions = (
    <div className={`auth-div ${isMenuOpen ? "mobile-open" : ""}`}>
      <div className="username">
        {user && <p className="user-p">Welcome, {user.email}</p>}
      </div>
      <Link to={user ? `/${user.id}/saved-jobs` : '/'} onClick={() => setIsMenuOpen(false)}>
        <button className="nav-btn">Saved <i className="fa fa-bookmark-o"></i></button>
      </Link>
      <Link to={user ? `/${user.id}/inbox` : '/'} onClick={() => setIsMenuOpen(false)}>
        <button className="nav-btn">Inbox <i className="fa fa-envelope"></i></button>
      </Link>
      {user && setRender && (
        <JobForm user={user} setRender={setRender} setIsMenuOpen={setIsMenuOpen} />
      )}

      {user && user.profile_picture ? (
        <img
          src={`${process.env.REACT_APP_WS_PREFIX}/${user.profile_picture}`}
          alt="profile-pic"
          className="profile-pic-nav"
          onClick={() => handleProfile()}
        />
      ) : (
        <AccountCircleIcon htmlColor="white" onClick={() => handleProfile()} className="profile-icon" />
      )}
      <button onClick={handleClick} className="signout-btn">
        Sign Out
      </button>
    </div>
  );

  return (
    <nav className="nav">
      <div className="div-logo">
        <NavLink to="/" className="logo" onClick={handleHome}>
          sidegig
        </NavLink>
        <div className="location">
          {userLocation && userLocation.city && (
            <p className="location-p">{`${userLocation.city}, ${userLocation.state}`}</p>
          )}
        </div>
      </div>
      {user && (
        <button
          className={`hamburger-menu ${isMenuOpen ? "active" : ""}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle Navigation Menu"
        >
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>
      )}

      <div className={`div-login ${isMenuOpen ? "mobile-expanded" : ""}`}>
        {user ? (
          authenticatedOptions
        ) : (
          setTrigger && setLogInModal && setIsMobileModalOpen && (
            <LogIn
              logInModal={logInModal}
              setTrigger={setTrigger}
              setLogInModal={setLogInModal}
              setIsMobileModalOpen={setIsMobileModalOpen}
            />
          )
        )}
      </div>
    </nav>
  );
}
