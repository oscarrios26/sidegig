import "./ResetPassword.css"
import Layout from "../../components/Layout/Layout";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from 'react-router-dom';
import { tokenVerification, updatePassword, errorLog } from "../../services/users";
import type { Location } from "../../App";
import { TailSpin } from "react-loader-spinner";

interface LocationProps {
  userLocation: Location | null;
}

export default function ResetPassword({ userLocation }: LocationProps) {
  const { id, token } = useParams<{ id: string, token: string }>();
  const navigate = useNavigate();

  const [verified, setVerified] = useState<boolean>(false)
  const [password, setPassword] = useState<string>('')
  const [confirmPassword, setConfirmPassword] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isVerifying, setIsVerifying] = useState<boolean>(true);

  useEffect(() => {
    const verifyUser = async () => {
      if (!id || !token) {
        setVerified(false);
        return;
      }
      try {
        const resp = await tokenVerification({ userId: id, token: token })
        if (resp.status === 200) {
          setVerified(true)
        }
      } catch (error: unknown) {
        setVerified(false)
        await errorLog({
          error_message: `tokenVerification Job.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
          user: id ? id : ""
        });
      } finally {
        setIsVerifying(false)
      }
    }
    verifyUser()
  }, [id])

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    if (!id || !token) return
    try {
      e.preventDefault()
      if (password === confirmPassword) {
        setLoading(true);
        const resp = await updatePassword({ userId: id, token: token, password: password });
        if (resp) {
          setVerified(false)
          navigate("/")
        }
      } else {
        setErrorMessage("Passwords don't match.")
        setPassword('')
        setConfirmPassword('')
      }
    } catch (error) {
      await errorLog({
        error_message: `updatePassword ResetPassword.tsx: ${Error instanceof Error ? Error.message : 'Unknown error'}`,
        user: id ? id : ""
      });
    } finally {
      setLoading(false);
    }
  }

  if (isVerifying) {
    return null;
  }


  return (
    <Layout userLocation={userLocation}>
      {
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
