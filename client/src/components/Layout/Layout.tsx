import Nav from "../Nav/Nav";
import "./Layout.css";
import type { NavProps } from "../Nav/Nav";

interface LayoutProps extends NavProps {
  children: React.ReactNode;
}

export default function Layout({ children, ...navProps }: LayoutProps) {
  return (
    <div className="layout-flex">
      <Nav {...navProps} />
      <div>{children}</div>
    </div>
  );
}