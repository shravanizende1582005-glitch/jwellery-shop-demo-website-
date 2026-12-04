import { render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("react-router-dom", () => ({
  BrowserRouter: ({ children }) => children,
  Routes: ({ children }) => <>{children}</>,
  Route: ({ path, element }) => (path === "/" ? element : null),
  Link: ({ to, children, ...props }) => <a href={to} {...props}>{children}</a>,
  useLocation: () => ({ pathname: "/" }),
  useNavigate: () => jest.fn(),
}));
jest.mock("./components/firebase", () => ({ database: {} }));
jest.mock("./components/UserAuth", () => ({
  __esModule: true,
  default: ({ children }) => children,
  useUserAuth: () => ({ user: null, authReady: true, openAuth: jest.fn() }),
}));
jest.mock("firebase/database", () => ({
  onValue: jest.fn(() => jest.fn()),
  ref: jest.fn(),
}));

test("renders the existing jewellery home page and navigation", () => {
  render(<App />);
  expect(
    screen.getByRole("heading", { name: "Elegance That Lasts Forever" })
  ).toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: "Collections" })[0]).toHaveAttribute(
    "href",
    "/collections"
  );
  expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
});
