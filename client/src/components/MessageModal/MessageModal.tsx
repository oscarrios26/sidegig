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
  jobId: string;
  user: User | null;
  // 1. Made missing props optional (?) so Job.tsx doesn't crash on compilation
  setLogInModal?: React.Dispatch<React.SetStateAction<boolean>>;
  setIsMobileModalOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  isMessageModalOpen?: boolean;
  setIsMessageModalOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  btnStyle?: React.CSSProperties;
}

export interface Message {
  job_id: string,
  body: string
}

export default function MessageModal({
  user,
  setLogInModal,
  jobId,
  btnStyle,
  setIsMobileModalOpen,
  isMessageModalOpen: externalIsOpen,
  setIsMessageModalOpen: setExternalIsOpen
}: MessageModalProps) {

  // 2. Added local state fallbacks if the parent component doesn't manage the modal's state
  const [localIsOpen, setLocalIsOpen] = useState<boolean>(false);
  const isModalOpen = externalIsOpen !== undefined ? externalIsOpen : localIsOpen;
  const changeModalState = (open: boolean) => {
    if (setExternalIsOpen) {
      setExternalIsOpen(open);
    } else {
      setLocalIsOpen(open);
    }
  };

  const [isActive, setIsActive] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<Message>({ job_id: jobId || "", body: "" });

  const isTextareaEmpty = !message.body || message.body.trim() === "";

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage({
      job_id: jobId || "",
      body: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isTextareaEmpty) return;

    try {
      setLoading(true)
      const resp = await postMessage(message);
      if (resp) {
        changeModalState(false);
        setIsActive(!isActive);
      }
    } catch (error: unknown) {
      await errorLog({
        error_message: `postMessage MessageModal.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: user ? user.id.toString() : ''
      });
    } finally {
      setLoading(false)
    }
  };

  const handleClick = async () => {
    try {
      if (user) {
        const resp = await verifyUser();
        if (resp) {
          changeModalState(true);
          setIsMobileModalOpen?.(false);
        }
      } else {
        setIsMobileModalOpen?.(false);
        setLogInModal?.(prev => !prev);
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
    changeModalState(false);
    setMessage({ job_id: jobId || "", body: "" })
  }

  return (
    <div>
      <button className="msg-btn" onClick={handleClick} style={btnStyle}>
        Message
      </button>
      <Modal isOpen={isModalOpen} className="messageModal">
        <p className='exit-message-modal' onClick={handleExit}>X</p>
        <form action="POST" onSubmit={handleSubmit}>
          <div className='parent-comment-div'>
            <div>
              <p className='p-send-message'>Send Message</p>
            </div>
            <div className='textarea'>
              <textarea rows={7} cols={40} placeholder="Your Message (I'm interested in this job)" className="msg-text" value={message.body} name="body" onChange={handleChange} />
            </div>
            <button
              className="message-btn"
              disabled={isTextareaEmpty || loading}
              style={isTextareaEmpty ? { backgroundColor: '#cbd5e1', cursor: 'not-allowed', color: '#94a3b8', border: '1px solid #cbd5e1' } : {}}
            >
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
