import "./LogIn.css"
import { useState, useEffect } from "react";
import { logIn } from "../../services/users";
import { useNavigate } from "react-router-dom";
import { TailSpin } from "react-loader-spinner";
import Modal from "react-modal";
import SignUp from "../SignUp/SignUp";
import ResetPasswordModal from "../ResetPassword/ResetPasswordModal";

Modal.setAppElement("#root");

export default function LogIn({ setUser, openLogIn, setOpenLogIn, setTrigger, logInModal, setLogInModal, reset }) {
  const navigate = useNavigate();

  const [open, setOpen] = useState(false)
  const [resetModal, setResetModal] = useState(false)
  const [loading, setLoading] = useState(false);
  const [passwordEye, setPasswordEye] = useState(false)
  const [credentials, setCredentials] = useState({
    password: "",
    username: "",
    isError: false,
    errorMsg: "",
  });

  useEffect(() => {
    const temp = logInModal
    const temp2 = openLogIn
    setOpen(temp || temp2 || reset)
  }, [logInModal, openLogIn, reset])


  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  const onLogIn = async (event) => {
    event.preventDefault();
    try {
      const userCredentials = {
        username: credentials.username.toLowerCase(),
        password: credentials.password
      }
      setLoading(true);
      const resp = await logIn(userCredentials)
      if (resp) {
        setTrigger((prev) => !prev)
        setOpen(false)
        navigate("/home");
        setLoading(false);
      } else {
        setCredentials({
          isError: true,
          errorMsg: "Invalid Credentials",
          username: "",
          password: "",
        });
        setLoading(false);
      }
    } catch (error) {
      console.error("An error occurred:", error.message);
    }
  };

  const hadleClick = () => {
    setOpen(!open)
    setCredentials({
      password: "",
      username: "",
      isError: false,
      errorMsg: "",
    })

    if (openLogIn) {
      setOpenLogIn((prev) => !prev)
    }
    if (logInModal) {
      setLogInModal((prev) => !prev)
    }
  }

  const handleOpenModal = () => {
    setResetModal(!resetModal)
    setOpen(!open)
  }

  function showPassword() {
    let input = document.getElementById("email-input");
    if (input.type === "password") {
      input.type = "text";
      setPasswordEye(true)
    } else {
      input.type = "password";
      setPasswordEye(false)
    }
  }

  return (
    <>
      <div onClick={() => setOpen(!open)}>
        <h3 className="log-in">Log In</h3>
      </div>
      <div>
        <Modal isOpen={open} className="parent-modal-div">
          <div className="exitlogin-div">
            <button className="exit-login" onClick={hadleClick}>X</button>
          </div>
          <div className="modal-div">
            <form className="credentials-form" onSubmit={onLogIn}>
              <p className="login-title">Sign In</p>
              <div className="div-errormsg"> {credentials.isError ? credentials.errorMsg : null}</div>
              <input
                type="text"
                placeholder="username"
                className="text"
                required
                value={credentials.username}
                name="username"
                onChange={handleChange} />
              <div>
                <input
                  type="password"
                  placeholder="password"
                  className="text"
                  id="email-input"
                  required
                  value={credentials.password}
                  name="password"
                  onChange={handleChange} />
                {passwordEye ?
                  <i class="fa fa-eye-slash eye" onClick={showPassword}></i>
                  :
                  <i class="fa fa-eye eye" onClick={showPassword}></i>
                }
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
              Don't have an account? <SignUp setOpen={setOpen} setUser={setUser} />
            </div>
            <p className="p-password" onClick={handleOpenModal}>Forgot your password?</p>
          </div>
        </Modal>
      </div>
      <div>
        <ResetPasswordModal resetModal={resetModal} setResetModal={setResetModal} setTrigger={setTrigger} />
      </div>
    </>
  )
}
