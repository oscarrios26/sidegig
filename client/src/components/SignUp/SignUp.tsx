import "./SignUp.css";
import { useState } from "react";
import { signUp, errorLog } from "../../services/users";
import { TailSpin } from "react-loader-spinner";
import axios from 'axios';
import Modal from "react-modal";

Modal.setAppElement("#root");

interface SignUpProps {
  setTrigger: React.Dispatch<React.SetStateAction<boolean>>;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  open: boolean;
}

export interface SignUpValues {
  first_name: string,
  last_name: string,
  email: string,
  password: string,
  isError: boolean,
  errorMsg: string,
}

const initialFormValues = {
  first_name: "",
  last_name: "",
  email: "",
  password: "",
  isError: false,
  errorMsg: "",
};

export default function SignUp({ setOpen, open, setTrigger }: SignUpProps) {
  const [modal, setModal] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(false);
  const [passwordEye, setPasswordEye] = useState<boolean>(false)
  const [credentials, setCredentials] = useState(initialFormValues);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value,
    });
  };

  const onSignUp = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setLoading(true);
      const resp = await signUp(credentials);
      if (resp) {
        setTrigger(prev => !prev)
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const serverMessage = error.response?.data?.message;
        if (serverMessage === "email already exist.") {
          setCredentials({
            email: "",
            password: "",
            first_name: "",
            last_name: "",
            isError: true,
            errorMsg: serverMessage
          })
        } else if (error.message === "Request failed with status code 500") {
          setCredentials({
            email: "",
            password: "",
            first_name: "",
            last_name: "",
            isError: true,
            errorMsg: "username already exist."
          })
        }
      }
      await errorLog({
        error_message: `SignUp SignUp.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: credentials.email
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClick = () => {
    setModal(!modal)
    setOpen((prev) => !prev)
  }

  function showPassword() {
    let input = document.getElementById("password-input-signup") as HTMLInputElement | null;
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
    setModal(!modal);
  }

  const pass = credentials.password;
  const isLongEnough = pass.length >= 8;
  const hasNumber = /[0-9]/.test(pass);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);


  return (
    <div>
      <div>
        <button className="sign-up-btn" onClick={() => handleCloseModal()}>Sign up</button>
      </div>
      <div>
        <Modal isOpen={modal} className="parent-modal-signup">
          <div className="exit-signup" onClick={handleClick}>X</div>
          <form className="flex-form-signup" onSubmit={onSignUp}>
            <p className="p-signup">Sign Up</p>
            <div className="sign-up-error"><p>{credentials.isError ? credentials.errorMsg : ""}</p></div>
            <input
              type="text"
              placeholder="first name"
              className="signup-text"
              value={credentials.first_name}
              name="first_name"
              required
              maxLength={30}
              onChange={handleChange}
            />
            <input
              type="text"
              placeholder="last name"
              className="signup-text"
              value={credentials.last_name}
              name="last_name"
              required
              maxLength={30}
              onChange={handleChange}
            />
            <input
              type="email"
              placeholder="email"
              className="signup-text"
              value={credentials.email}
              name="email"
              required
              maxLength={30}
              onChange={handleChange}
            />
            <div>
              <input
                type="password"
                placeholder="Password"
                id="password-input-signup"
                className="signup-text"
                value={pass}
                name="password"
                required
                maxLength={30}
                onChange={handleChange}
              />
              {passwordEye ?
                <i className="fa fa-eye-slash su-eye" onClick={showPassword}></i>
                :
                <i className="fa fa-eye su-eye" onClick={showPassword}></i>
              }
              <div className="password-requirements" style={{ fontSize: '14px', marginTop: '8px' }}>
                <div style={{ color: isLongEnough ? 'green' : 'red' }}>
                  {isLongEnough ? '✓' : '✗'} Minimum 15 characters ({pass.length}/30)
                </div>
                <div style={{ color: hasNumber ? 'green' : 'red' }}>
                  {hasNumber ? '✓' : '✗'} Contains at least 1 number
                </div>
                <div style={{ color: hasSpecial ? 'green' : 'red' }}>
                  {hasSpecial ? '✓' : '✗'} Contains at least 1 special character
                </div>
              </div>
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