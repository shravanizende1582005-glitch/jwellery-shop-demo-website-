import { fireEvent, render, screen } from "@testing-library/react";
import Navbar from "./Navbar";

jest.mock("react-router-dom", () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
jest.mock("./UserAuth", () => ({
  useUserAuth: () => ({ user: null, openAuth: jest.fn() }),
}));

test("opens and closes all navigation options from the mobile menu button", () => {
  render(<Navbar />);

  const menuButton = screen.getByRole("button", { name: "Open navigation menu" });
  const navigation = document.getElementById("site-navigation");

  expect(menuButton).toHaveAttribute("aria-expanded", "false");
  expect(navigation).not.toHaveClass("is-open");

  fireEvent.click(menuButton);

  expect(screen.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute(
    "aria-expanded",
    "true"
  );
  expect(navigation).toHaveClass("is-open");
  expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Collections" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Admin" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("link", { name: "Collections" }));

  expect(navigation).not.toHaveClass("is-open");
  expect(screen.getByRole("button", { name: "Open navigation menu" })).toHaveAttribute(
    "aria-expanded",
    "false"
  );
});
