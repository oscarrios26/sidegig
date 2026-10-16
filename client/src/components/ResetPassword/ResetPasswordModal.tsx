import './ResetPasswordModal.css'
import { useState } from "react";
import { resetPasswordVerification, errorLog } from "../../services/users"
import { TailSpin } from "react-loader-spinner";
import Modal from "react-modal";
import { useDispatch, useSelector } from 'react-redux';
import { toggleResetPasswordModal } from '../../app/uiSlice';
import type { RootState } from '../../app/store';

Modal.setAppElement("#root");

export default function ResetPasswordModal() {
  const dispatch = useDispatch();
  const resetModal = useSelector((state: RootState) => state.ui.isResetPasswordModalOpen);
  const [loading, setLoading] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('')
  const [modalMsg, setModalMsg] = useState<boolean>(false)

  const handleExitModal = () => {
    dispatch(toggleResetPasswordModal(false))
    setEmail('')
  }

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setLoading(true)
      const resp = await resetPasswordVerification({ email: email });
      if (resp) {
        dispatch(toggleResetPasswordModal(false))
        setModalMsg(!modalMsg)
      }
    } catch (error: unknown) {
      await errorLog({
        error_message: `resetPasswordVerification ResetPasswordModal.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: email
      });
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Modal isOpen={resetModal} className="reset-modal-div">
        <button className="exit-reset" onClick={handleExitModal}>X</button>
        <div className="modal-div-reset">
          <form className="credentials-form-reset" onSubmit={handleSubmit}>
            <p className="reset-title">Reset Password</p>
            <input
              type="email"
              placeholder="email"
              className="text"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              name="email" />
            <button className="reset-btn">{loading ? <TailSpin
              height="23px"
              width="100%"
              color="red"
              ariaLabel="tail-spin-loading"
              radius="0"
              visible={true} />
              : "Submit"}
            </button>
          </form>
        </div>
      </Modal>
      <Modal isOpen={modalMsg} className="modal-msg">
        <div className="modal-div-reset">
          <button className="exit-msg" onClick={() => setModalMsg(!modalMsg)}>X</button>
          <p className='reset-msg'>Reset Link Sent</p>
        </div>
      </Modal>
    </div>
  )
}
