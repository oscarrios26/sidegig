import './MessageModal.css'
import Modal from "react-modal";
import { useState } from 'react';
import { postMessage } from "../../services/jobs"
import { verifyUser, errorLog } from '../../services/users';
import type { User } from "../../App"
import { TailSpin } from "react-loader-spinner";
import { checkmark } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';

Modal.setAppElement("#root");

interface MessageModalProps {
  user: User | null,
  jobId?: string,
  setLogInModal?: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface Message {
  job_id: string,
  body: string
}

export default function MessageModal({ user, setLogInModal, jobId }: MessageModalProps) {
  const [openModal, setOpenModal] = useState<boolean>(false)
  const [isActive, setIsActive] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<Message>({} as Message)


  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage({
      job_id: jobId,
      body: e.target.value
    });
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setLoading(true)
      const resp = await postMessage(message);
      if (resp) {
        setOpenModal(!openModal)
        setIsActive(!isActive);
        setLoading(false)
      }
    } catch (error: unknown) {
      await errorLog({
        error_message: `postMessage MessageModal.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: user ? user.id.toString() : ''
      });
    }
  };

  const handleClick = async () => {
    try {
      if (user) {
        const resp = await verifyUser();
        if (resp) {
          setOpenModal(!openModal)
        }
      } else {
        setLogInModal(prev => !prev)
      }
    }
    catch (error: unknown) {
      await errorLog({
        error_message: `verifyUser MessageModal.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: user ? user.id.toString() : ''
      });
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
              <textarea rows={7} cols={40} placeholder="Your Message (I'm interested in this job)" autoFocus value={message.body} name="body" onChange={handleChange} />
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
                  <IonIcon icon={checkmark} />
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
