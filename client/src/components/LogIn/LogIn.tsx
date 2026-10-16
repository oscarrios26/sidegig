import "./LogIn.css"
import { useState, useEffect } from "react";
import { logIn, errorLog } from "../../services/users";
import { useNavigate } from "react-router-dom";
import { TailSpin } from "react-loader-spinner";
import Modal from "react-modal";
import SignUp from "../SignUp/SignUp";
import ResetPasswordModal from "../ResetPassword/ResetPasswordModal";
import type { RootState } from "../../app/store";
import { useDispatch, useSelector } from "react-redux";
import { toggleLogInModal, toggleResetPasswordModal } from "../../app/uiSlice";

Modal.setAppElement("#root");

export interface JobFormValues {
  password: string,
  email: string,
  isError: boolean,
  errorMsg: string,
}

const initialFormValues = {
  password: "",
  email: "",
  isError: false,
  errorMsg: "",
};

export default function LogIn() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const logInModalOpen = useSelector((state: RootState) => state.ui.logInModalOpen);
  const setIsMobileModalOpen = useSelector((state: RootState) => state.ui.isMobileModalOpen);

  const [open, setOpen] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(false);
  const [passwordEye, setPasswordEye] = useState<boolean>(false)
  const [credentials, setCredentials] = useState<JobFormValues>(initialFormValues);

  useEffect(() => {
    logInModalOpen && setOpen(logInModalOpen)
  }, [logInModalOpen])


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  const onLogIn = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const userCredentials = {
        email: credentials.email,
        password: credentials.password
      }
      setLoading(true);
      const resp = await logIn(userCredentials)
      if (resp) {
        setOpen(false)
        navigate("/");
      }
    } catch (error: unknown) {
      setCredentials({
        isError: true,
        errorMsg: "Invalid Credentials",
        email: "",
        password: "",
      });
      await errorLog({
        error_message: `logIn LogIn.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: credentials.email
      });
    } finally {
      setLoading(false);
    }
  };

  const hadleClick = () => {
    setOpen(!open)
    setCredentials({
      password: "",
      email: "",
      isError: false,
      errorMsg: "",
    })
    if (logInModalOpen) {
      dispatch(toggleLogInModal(false))
    }
  }

  const handleOpenModal = () => {
    dispatch(toggleResetPasswordModal(true))
    setOpen(!open)
  }

  function showPassword() {
    let input = document.getElementById("email-input") as HTMLInputElement | null;
    if (!input) return
    if (input.type === "password") {
      input.type = "text";
      setPasswordEye(true)
    } else {
      input.type = "password";
      setPasswordEye(false)
    }
  }

  const handleCloseModal = () => {
    if (setIsMobileModalOpen) {
      dispatch(toggleLogInModal(true))
    }
    setOpen(!open)
  }

  return (
    <>
      <button className="log-in" onClick={() => handleCloseModal()}>Log In</button>
      <div>
        <Modal isOpen={open} className="parent-modal-div">
          <div className="exitlogin-div">
            <button className="exit-login" onClick={hadleClick}>X</button>
          </div>
          <div className="modal-div">
            <form className="credentials-form" onSubmit={onLogIn}>
              <p className="login-title">Sign In</p>
              <div className="div-errormsg"> {credentials.isError ? credentials.errorMsg : ""}</div>
              <input
                type="text"
                placeholder="email"
                className="text"
                required
                value={credentials.email}
                name="email"
                onChange={handleChange} />
              <div className="password-wrapper-track">
                <input
                  type="password"
                  placeholder="password"
                  className="text"
                  id="email-input"
                  required
                  value={credentials.password}
                  name="password"
                  onChange={handleChange}
                />
                {passwordEye ? (
                  <i className="fa fa-eye-slash eye" onClick={showPassword}></i>
                ) : (
                  <i className="fa fa-eye eye" onClick={showPassword}></i>
                )}
              </div>

              <button className="logIn-btn">{loading ? <TailSpin
                height="23px"
                width="100%"
                color="red"
                ariaLabel="tail-spin-loading"
                radius="0"
                visible={true} />
                : "Submit"}
              </button>
            </form>
            <div className="sign-up-div">
              Don't have an account? <SignUp />
            </div>
            <p className="p-password" onClick={handleOpenModal}>Forgot your password?</p>
          </div>
        </Modal>
      </div>
      <div>
        <ResetPasswordModal />
      </div>
    </>
  )
}
