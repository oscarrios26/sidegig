import "./SignUp.css";
import { useState } from "react";
import { signUp } from "../../services/users";
import { TailSpin } from "react-loader-spinner";
import Modal from "react-modal";

Modal.setAppElement("#root");
export default function SignUp({ setOpen, setUser }) {
  const [modal, setModal] = useState(false)
  const [loading, setLoading] = useState(false);
  const [passwordEye, setPasswordEye] = useState(false)
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
    username: "",
    isError: false,
    errorMsg: "",
  });

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value,
    });
  };

  const onSignUp = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      await signUp(credentials);
      window.location.reload()
      setLoading(false);
    } catch (error) {
      if (error.response.data.message === "email already exist.") {
        setCredentials({
          email: "",
          password: "",
          username: "",
          isError: true,
          errorMsg: error.response.data.message
        })
      } else if (error.message === "Request failed with status code 500") {
        setCredentials({
          email: "",
          password: "",
          username: "",
          isError: true,
          errorMsg: "username already exist."
        })
      }
      setLoading(false);
    }
  };

  const handleClick = () => {
    setModal(!modal)
    setOpen((prev) => !prev)
  }

  function showPassword() {
    let input = document.getElementById("email-input-signup");
    if (input.type === "password") {
      input.type = "text";
      setPasswordEye(true)
    } else {
      input.type = "password";
      setPasswordEye(false)
    }
  }


  return (
    <div>
      <div>
        <button className="sign-up-btn" onClick={() => setModal(!modal)}>Sign up</button>
      </div>
      <div>
        <Modal isOpen={modal} className="parent-modal-div">
          <div className="exit-signup" onClick={handleClick}>X</div>
          <form className="flex-form-signup" onSubmit={onSignUp}>
            <p className="p-signup">Sign Up</p>
            <div className="sign-up-error"><p>{credentials.isError ? credentials.errorMsg : ""}</p></div>
            <input
              type="text"
              placeholder="username"
              className="signup-text"
              value={credentials.username}
              name="username"
              required
              maxlength="30"
              onChange={handleChange}
            />
            <input
              type="email"
              placeholder="email"
              className="signup-text"
              value={credentials.email}
              name="email"
              required
              maxlength="30"
              onChange={handleChange}
            />
            <div>
              <input
                type="password"
                placeholder="password"
                id="email-input-signup"
                className="signup-text"
                value={credentials.password}
                name="password"
                required
                maxlength="30"
                onChange={handleChange} />
              {passwordEye ?
                <i class="fa fa-eye-slash su-eye" onClick={showPassword}></i>
                :
                <i class="fa fa-eye su-eye" onClick={showPassword}></i>
              }
            </div>

            <button className="signup-button">{loading ? <div className="sign-up-spinner">
              <TailSpin
                height="23px"
                width="100%"
                color="red"
                ariaLabel="tail-spin-loading"
                radius="0"
                visible={true} />
            </div>
              : "Submit"}</button>
          </form>
        </Modal>
      </div>
    </div>
  )
}