import './ResetPasswordModal.css'
import { useState } from "react";
import { resetPasswordVerification } from "../../services/users"
import { TailSpin } from "react-loader-spinner";
import Modal from "react-modal";

Modal.setAppElement("#root");

export default function ResetPasswordModal({ resetModal, setResetModal }) {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState({})
  const [modalMsg, setModalMsg] = useState(false)

  const handleExitModal = () => {
    setResetModal(!resetModal)
    setEmail('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true)
      await resetPasswordVerification(email);
      setResetModal(!resetModal)
      setModalMsg(!modalMsg)
      setLoading(false)
    } catch (error) {
      console.error("An error occurred:", error.message);
    }
  }

  return (
    <div>
      <Modal isOpen={resetModal} className="reset-modal-div">
        <div className="exit-reset-div">
          <button className="exit-reset" onClick={handleExitModal}>X</button>
        </div>
        <div className="modal-div-reset">
          <form className="credentials-form-reset" onSubmit={handleSubmit}>
            <p className="reset-title">Reset Password</p>
            <input
              type="email"
              placeholder="email"
              className="text"
              required
              value={email.email}
              onChange={(event) => setEmail({ email: event.target.value })}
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
        <div className="exit-reset-div">
          <button className="exit-msg" onClick={() => setModalMsg(!modalMsg)}>X</button>
        </div>
        <div className="modal-div-reset">
          <p className='reset-msg'>Reset Link Sent</p>
        </div>
      </Modal>
    </div>
  )
}
