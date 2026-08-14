import "./ResetPassword.css"
import Layout from "../../components/Layout/Layout";
import { useState, useEffect } from "react";
import { useParams } from 'react-router-dom';
import { linkVerification, deleteLinkVerification, UpdatePassword } from "../../services/users";
import { TailSpin } from "react-loader-spinner";

export default function ResetPassword(props) {
  const { id } = useParams();

  const [verified, setVerified] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [async, setAsync] = useState(true);
  const [reset, setReset] = useState(false);

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const resp = await linkVerification(id)
        if (resp.status === 200) {
          setVerified(true)
          setAsync(false)
        }
      } catch (error) {
        setAsync(false)
        setVerified(false)
        console.error("An error occurred:", error.message);
      }
    }
    verifyUser()
  }, [id])

  const handleSubmit = async (e) => {
    try {
      e.preventDefault()
      if (password === confirmPassword) {
        setLoading(true);
        await Promise.all([UpdatePassword({ string: id, password: password }), deleteLinkVerification(id)]);
        setAsync(false)
        setVerified(false)
        setReset(!reset)
        props.setTrigger((prev) => !prev)
        setLoading(false);

      } else {
        setErrorMessage("Passwords don't match.")
        setPassword('')
        setConfirmPassword('')
      }
    } catch (error) {
      console.error("An error occurred:", error.message);
    }
  }

  return (
    <Layout location={props.userLocation} user={props.user} setUser={props.setUser} userId={props.userId} dateJoined={props.dateJoined} logInModal={props.logInModal} setTrigger={props.setTrigger} reset={reset} userPic={props.userPic}>
      {
        async ?
          ""
          :
          verified ?
            <div className="reset-pass-div">
              <p className="p-reset-pass">Reset Password</p>
              <form action="POST" onSubmit={handleSubmit}>
                <div className="password-error-div">
                  <p className="password-error">{errorMessage}</p>
                </div>
                <div className="reset-pass-form">
                  <p>New Password</p>
                  <input type="text" className="input-text" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  <p>Confirm new Password</p>
                  <input type="text" className="input-text" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                  <button className="pass-reset-btn">
                    {loading ? <TailSpin
                      height="23px"
                      width="100%"
                      color="red"
                      ariaLabel="tail-spin-loading"
                      radius="0"
                      visible={true} />
                      : "Submit"}
                  </button>
                </div>
              </form>
            </div>
            :
            <div className="link-expired-div">
              Link Expired
            </div>
      }
    </Layout>
  )
}
