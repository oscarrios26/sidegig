import Nav from "../Nav/Nav";
import "./Layout.css";
export default function Layout({ location, user, setUser, userId, dateJoined, openLogIn, setOpenLogIn, setTrigger, children, logInModal, setLogInModal, reset, setRender, userPic }) {
  return (
    <div className="layout-flex">
      <Nav location={location} setUser={setUser} user={user} userId={userId} dateJoined={dateJoined} openLogIn={openLogIn} setOpenLogIn={setOpenLogIn} setTrigger={setTrigger} logInModal={logInModal} setLogInModal={setLogInModal} reset={reset} setRender={setRender} userPic={userPic} />
      <div>{children}</div>
    </div>
  );
}