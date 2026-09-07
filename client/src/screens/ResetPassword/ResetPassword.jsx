import "./ResetPassword.css"
import Layout from "../../components/Layout/Layout";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from 'react-router-dom';
import { tokenVerification, updatePassword, errorLog } from "../../services/users";
import { TailSpin } from "react-loader-spinner";

export default function ResetPassword({ userLocation }) {
  const { id, token } = useParams();
  const navigate = useNavigate();

  const [verified, setVerified] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [async, setAsync] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const resp = await tokenVerification({ userId: id, token: token })
        if (resp.status === 200) {
          setVerified(true)
          setAsync(false)
        }
      } catch (error) {
        setVerified(false)
        setAsync(false)
        await errorLog({ error_message: ` tokenVerification: ${error.message}`, user: id })
      }
    }
    verifyUser()
  }, [id])

  const handleSubmit = async (e) => {
    try {
      e.preventDefault()
      if (password === confirmPassword) {
        setLoading(true);
        const resp = await updatePassword({ userId: id, token: token, password: password });
        if (resp) {
          setVerified(false)
          setLoading(false);
          navigate("/home")
        }
      } else {
        setErrorMessage("Passwords don't match.")
        setPassword('')
        setConfirmPassword('')
      }
    } catch (error) {
      await errorLog({ error_message: ` updatePassword: ${error.message}`, user: id })
    }
  }

  return (
    <Layout location={userLocation}>
      {
        async ?
          null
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
