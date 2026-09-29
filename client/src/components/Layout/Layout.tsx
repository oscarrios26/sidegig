import Nav from "../Nav/Nav";
import "./Layout.css";

interface LayoutProps {
  location?: any;
  user?: any;
  setUser?: any;
  setTrigger?: any;
  setRender?: any;
  children: any;
  logInModal?: boolean;
  setLogInModal?: React.Dispatch<React.SetStateAction<boolean>>;
}
export default function Layout({ location, user, setUser, setTrigger, children, logInModal, setLogInModal, setRender }:) {
  return (
    <div className="layout-flex">
      <Nav location={location} setUser={setUser} user={user} setTrigger={setTrigger} logInModal={logInModal} setLogInModal={setLogInModal} setRender={setRender} />
      <div>{children}</div>
    </div>
  );
}