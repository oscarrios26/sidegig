import './MessageModal.css'
import Modal from "react-modal";
import { useEffect, useState } from 'react';
import { postMessage } from "../../services/jobs"
import { verifyUser, errorLog } from '../../services/users';
import { TailSpin } from "react-loader-spinner";

Modal.setAppElement("#root");
export default function MessageModal({ user, setLogInModal, jobId }) {
  const [openModal, setOpenModal] = useState(false)
  const [isActive, setIsActive] = useState(false)
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({})


  const handleChange = (e) => {
    setMessage({
      job_id: jobId,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true)
      const resp = await postMessage(message);
      if (resp) {
        setOpenModal(!openModal)
        setIsActive(!isActive);
        setLoading(false)
      }
    } catch (error) {
      await errorLog({ error_message: `postMessage: ${error.message}`, user: user.id })
    }
  };

  const handleClick = async () => {
    try {
      if (user) {
        const resp = await verifyUser(user.id);
        if (resp) {
          setOpenModal(!openModal)
        }
      } else {
        setLogInModal(prev => !prev)
      }
    }
    catch (error) {
      await errorLog({ error_message: `verifyUser: ${error.message}`, user: user.id })
    }
  }

  const handleExit = () => {
    setOpenModal(!openModal)
    message.body = ''
  }


  return (
    <div>
      <button className="msg-btn" onClick={handleClick}>Message</button>
      <Modal isOpen={openModal} className="messageModal">
        <p className='exit-message-modal' onClick={handleExit}>X</p>
        <form action="POST" onSubmit={handleSubmit}>
          <div className='parent-comment-div'>
            <div>
              <p className='p-send-message'>Send Message</p>
            </div>
            <div className='textarea'>
              <textarea rows="7" cols="40" placeholder="Your Message (I'm interested in this job)" autoFocus value={message.body} name="body" onChange={handleChange} />
            </div>
            <button className="message-btn">{loading ? <TailSpin
              height="23px"
              width="100%"
              color="red"
              ariaLabel="tail-spin-loading"
              radius="0"
              visible={true} />
              : "Submit"}</button>
          </div>
        </form>
      </Modal>
      <div className={isActive ? 'wrapper' : 'inactive'}>
        <div className={isActive ? 'modal_wrapper active' : ''}>
          <div className="shadow close_btn"></div>

          <div className="modal">
            <div className="modal_item s_modal active">
              <div className="modal_body">
                <div className="s_icon">
                  <ion-icon name="checkmark"></ion-icon>
                </div>
                <div className="s_text">
                  <h2>Sent</h2>
                </div>
              </div>
              <div className="s_button">
                <button className="success_btn" onClick={() => setIsActive(!isActive)}>Continue</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
