import "./Nav.css";
import { NavLink, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import JobForm from "../JobForm/JobForm";
import LogIn from "../LogIn/LogIn";
import { useNavigate } from "react-router-dom";
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

export default function Nav({ user, userId, dateJoined, setTrigger, location, setUser, openLogIn, setOpenLogIn, logInModal, setLogInModal, reset, setRender, userPic }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/sign-out");
  }

  const handleProfile = () => {
    navigate(`/profile/${userId}`);
  }

  const authenticatedOptions = (
    <div className="auth-div">
      <div className="username">
        {user && <p className="user-p">Welcome, {user}</p>}
      </div>
      <Link to={`/${userId}/saved-jobs`}><button className="nav-btn">Saved <i class="fa fa-bookmark-o"></i></button></Link>
      <Link to={`/${userId}/inbox`}><button className="nav-btn">Inbox <i class="fa fa-envelope"></i></button></Link>
      <JobForm userId={userId} userName={user} dateJoined={dateJoined} setRender={setRender} setTrigger={setTrigger} />
      {userPic ? <img src={`${process.env.REACT_APP_WS_PREFIX}/${userPic}`} alt="profile-pic" className="profile-pic-nav" onClick={() => handleProfile()} /> : <AccountCircleIcon htmlColor="white" onClick={() => handleProfile()} className="profile-icon" />}

      <button onClick={handleClick} className="signout-btn">
        Sign Out
      </button>
    </div>
  );

  return (
    <nav className="nav">
      <div className="div-logo">
        <NavLink to="/home" className="logo">
          sidegig
        </NavLink>
        <div className="location">
          {!location.city ? '' : <p className="location-p">{`${location.city}, ${location.state}`}</p>}
        </div>
      </div>
      <div className="div-login">
        {user ? authenticatedOptions :
          <LogIn user={user} setUser={setUser} openLogIn={openLogIn} setOpenLogIn={setOpenLogIn} logInModal={logInModal} setTrigger={setTrigger} setLogInModal={setLogInModal} reset={reset} />
        }
      </div>
    </nav>

  );
}