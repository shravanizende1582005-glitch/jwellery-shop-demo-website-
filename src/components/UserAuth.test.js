import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { UserAuthProvider, useUserAuth } from "./UserAuth";

const mockNavigate = jest.fn();
const mockSignInWithEmail = jest.fn();
const mockCreateAccount = jest.fn();

jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

jest.mock("./firebase", () => ({ auth: {} }));

jest.mock("firebase/auth", () => ({
  createUserWithEmailAndPassword: (...args) => mockCreateAccount(...args),
  onAuthStateChanged: jest.fn((auth, callback) => {
    callback(null);
    return jest.fn();
  }),
  signInWithEmailAndPassword: (...args) => mockSignInWithEmail(...args),
  signOut: jest.fn(),
}));

function AuthOpener() {
  const { openAuth } = useUserAuth();
  return <button onClick={openAuth}>Open login</button>;
}

function renderAuth() {
  return render(
    <UserAuthProvider>
      <AuthOpener />
    </UserAuthProvider>
  );
}

beforeEach(() => {
  mockNavigate.mockClear();
  mockSignInWithEmail.mockReset();
  mockCreateAccount.mockReset();
});

test("signs in with email and returns the user to collections", async () => {
  mockSignInWithEmail.mockResolvedValue({ user: { email: "shopper@example.com" } });
  renderAuth();
  fireEvent.click(screen.getByRole("button", { name: "Open login" }));
  fireEvent.change(screen.getByLabelText("Email address"), {
    target: { value: "shopper@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "correct-password" },
  });
  fireEvent.submit(screen.getByLabelText("Password").closest("form"));

  expect(mockSignInWithEmail).toHaveBeenCalledWith(
    {},
    "shopper@example.com",
    "correct-password"
  );
  await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith("/collections"));
});

test("registers an email account and returns the user to collections", async () => {
  mockCreateAccount.mockResolvedValue({ user: { email: "new@example.com" } });
  renderAuth();
  fireEvent.click(screen.getByRole("button", { name: "Open login" }));
  fireEvent.click(screen.getByRole("button", { name: "New user? Register here" }));
  fireEvent.change(screen.getByLabelText("Email address"), {
    target: { value: "new@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "secure-password" },
  });
  fireEvent.change(screen.getByLabelText("Confirm password"), {
    target: { value: "secure-password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));

  await waitFor(() => {
    expect(mockCreateAccount).toHaveBeenCalledWith(
      {},
      "new@example.com",
      "secure-password"
    );
    expect(mockNavigate).toHaveBeenCalledWith("/collections");
  });
});

test("does not show the phone OTP login option", () => {
  renderAuth();
  fireEvent.click(screen.getByRole("button", { name: "Open login" }));
  expect(screen.queryByText("Phone OTP")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Email address")).toBeInTheDocument();
});
