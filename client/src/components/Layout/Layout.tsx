import Nav from "../Nav/Nav";
import "./Layout.css";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="layout-flex">
      <Nav />
      <div>{children}</div>
    </div>
  );
}