import "./Nav.css";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import JobForm from "../JobForm/JobForm";
import LogIn from "../LogIn/LogIn";
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

export default function Nav({ user, userId, dateJoined, setTrigger, location, setUser, openLogIn, setOpenLogIn, logInModal, setLogInModal, reset, setRender, userPic }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/sign-out");
  }

  const handleProfile = () => {
    navigate(`/profile/${userId}`);
  }

  const handleHome = () => {
    setTrigger(prev => !prev)
  }

  const authenticatedOptions = (
    <div className="auth-div">
      <div className="username">
        {user && <p className="user-p">Welcome, {user.email}</p>}
      </div>
      <Link to={`/${userId}/saved-jobs`}><button className="nav-btn">Saved <i class="fa fa-bookmark-o"></i></button></Link>
      <Link to={`/${userId}/inbox`}><button className="nav-btn">Inbox <i class="fa fa-envelope"></i></button></Link>
      <JobForm user={user} dateJoined={dateJoined} setRender={setRender} setTrigger={setTrigger} />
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
          <LogIn setUser={setUser} openLogIn={openLogIn} setOpenLogIn={setOpenLogIn} logInModal={logInModal} setTrigger={setTrigger} setLogInModal={setLogInModal} reset={reset} />
        }
      </div>
    </nav>

  );
}