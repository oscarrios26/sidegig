import Nav from "../Nav/Nav";
import "./Layout.css";
export default function Layout({ location, user, setUser, setOpenLogIn, setTrigger, children, logInModal, setLogInModal, reset, setRender }) {
  return (
    <div className="layout-flex">
      <Nav location={location} setUser={setUser} user={user} setOpenLogIn={setOpenLogIn} setTrigger={setTrigger} logInModal={logInModal} setLogInModal={setLogInModal} reset={reset} setRender={setRender} />
      <div>{children}</div>
    </div>
  );
}