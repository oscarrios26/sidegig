import "./Nav.css";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { signOut } from "../../services/users";
import JobForm from "../JobForm/JobForm";
import LogIn from "../LogIn/LogIn";
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

export default function Nav({ user, setTrigger, location, setUser, openLogIn, setOpenLogIn, logInModal, setLogInModal, reset, setRender }) {
  const navigate = useNavigate();

  const handleClick = () => {
    const signOutUser = async () => {
      try {
        await signOut();
        setUser(null);
        navigate("/home");
      } catch (error) {
        console.error("An error occurred:", error.message);
      }
    };
    signOutUser();
  }

  const handleProfile = () => {
    navigate(`/profile/${user.id}`);
  }

  const handleHome = () => {
    setTrigger(prev => !prev)
  }

  const authenticatedOptions = (
    <div className="auth-div">
      <div className="username">
        {user && <p className="user-p">Welcome, {user.email}</p>}
      </div>
      <Link to={user && `/${user.id}/saved-jobs`}><button className="nav-btn">Saved <i class="fa fa-bookmark-o"></i></button></Link>
      <Link to={user && `/${user.id}/inbox`}><button className="nav-btn">Inbox <i class="fa fa-envelope"></i></button></Link>
      <JobForm user={user} setRender={setRender} setTrigger={setTrigger} />
      {user && user.profile_picture ? <img src={`${process.env.REACT_APP_WS_PREFIX}/${user.profile_picture}`} alt="profile-pic" className="profile-pic-nav" onClick={() => handleProfile()} /> : <AccountCircleIcon htmlColor="white" onClick={() => handleProfile()} className="profile-icon" />}

      <button onClick={handleClick} className="signout-btn">
        Sign Out
      </button>
    </div>
  );

  return (
    <nav className="nav">
      <div className="div-logo">
        <NavLink to="/home" className="logo" onClick={handleHome}>
          sidegig
        </NavLink>
        <div className="location">
          {!location.city ? '' : <p className="location-p">{`${location.city}, ${location.state}`}</p>}
        </div>
      </div>
      <div className="div-login">
        {user && user.id ? authenticatedOptions :
          <LogIn openLogIn={openLogIn} setOpenLogIn={setOpenLogIn} logInModal={logInModal} setTrigger={setTrigger} setLogInModal={setLogInModal} reset={reset} />
        }
      </div>
    </nav>

  );
}