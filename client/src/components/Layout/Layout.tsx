import Nav from "../Nav/Nav";
import "./Layout.css";
export default function Layout({ location, user, setUser, setTrigger, children, logInModal, setLogInModal, setRender }) {
  return (
    <div className="layout-flex">
      <Nav location={location} setUser={setUser} user={user} setTrigger={setTrigger} logInModal={logInModal} setLogInModal={setLogInModal} setRender={setRender} />
      <div>{children}</div>
    </div>
  );
}