import './MessageModal.css'
import Modal from "react-modal";
import { useEffect, useState } from 'react';
import { postMessage } from "../../services/jobs"
import { verifyUser } from '../../services/users';
import { TailSpin } from "react-loader-spinner";

Modal.setAppElement("#root");
export default function MessageModal({ userId, job, user }) {
  const [openModal, setOpenModal] = useState(false)
  const [openLogIn, setOpenLogIn] = useState(false)
  const [isActive, setIsActive] = useState(false)
  const [credentials, setCredentials] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCredentials({
      userId: userId,
      jobId: job.id,
      postUserId: job.userId,
      message: "",
      username: job.username,
      mainUsername: user,
      conversationId: "",
      isError: false,
      errorMsg: "",
    })
  }, [job, user, userId])

  function generateRandomSevenDigitNumber() {
    const min = 1000000;
    const max = 9999999;
    credentials.conversationId = Math.floor(Math.random() * (max - min + 1)) + min;
  }
  generateRandomSevenDigitNumber();


  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true)
      await postMessage(credentials);
      setOpenModal(!openModal)
      setIsActive(!isActive);
      credentials.message = ''
      setLoading(false)
    } catch (error) {
      console.error("An error occurred:", error.message);
    }
  };

  const handleClick = async () => {
    try {
      if (userId) {
        await verifyUser(userId);
        setOpenModal(!openModal)

      } else {
        setOpenLogIn(!openLogIn)
      }
    }
    catch (error) {
      console.error("An error occurred:", error.message);
    }
  }

  const handleExit = () => {
    setOpenModal(!openModal)
    credentials.message = ''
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
              <textarea rows="7" cols="40" placeholder="Your Message (I'm interested in this job)" autoFocus value={credentials.message} name="message" onChange={handleChange} />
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
