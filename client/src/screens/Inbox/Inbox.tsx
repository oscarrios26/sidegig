import Layout from "../../components/Layout/Layout"
import { useState, useEffect } from "react";
import { getMyMessages, postMessage, getMessagesByJobId } from "../../services/jobs"
import { errorLog } from "../../services/users";
import type { User, Location, JobUser, Job } from "../../App"
import moment from "moment";
import "./Inbox.css"

interface InboxProps {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  userLocation: Location | null;
  setTrigger?: React.Dispatch<React.SetStateAction<boolean>>;
}

export type TrimmedUser = Omit<Job, "created_at" | "zip_code">;

export interface Messages {
  body: string;
  conversation_id: string;
  created_at: string;
  id: string;
  is_read: boolean;
  job: Job;
  sender: JobUser;
}

export interface Message {
  body: string;
  conversation_id?: string;
  job_id: string;
}

export interface ConversationThread {
  conversation_id: string;
  chatting_with: JobUser;
  job: TrimmedUser;
  messages: Messages[];
}

export default function Inbox({ user, setUser, userLocation, setTrigger }: InboxProps) {
  const [inbox, setInbox] = useState<ConversationThread[]>([])
  const [messages, setMessages] = useState<ConversationThread | null>(null)
  const [jobDetails, setJobDetails] = useState<TrimmedUser | null>(null)
  const [message, setMessage] = useState<Message | null>(null)
  const [textarea, setTextArea] = useState<string>('')
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [localRender, setLocalRender] = useState<boolean>(false);
  const [showJobInfo, setShowJobInfo] = useState<boolean>(false);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const resp = await getMyMessages();
        if (resp) {
          setInbox(resp);
        }
      } catch (error: unknown) {
        await errorLog({ error_message: `getMyMessages Inbox.tsx:${error instanceof Error ? error.message : 'Unknown error'}`, user: user ? user.id.toString() : '' })
      }
    }
    fetchMessages()
  }, [])

  const handleClick = async (thread: ConversationThread) => {
    try {
      setJobDetails(thread.job)
      const resp = await getMessagesByJobId(thread.conversation_id)
      if (resp) {
        setMessages(resp)
        setIsOpen(true)
        setShowJobInfo(false)
        setMessage({
          body: textarea,
          job_id: thread.job.id.toString(),
          conversation_id: thread.conversation_id
        });
      }
    } catch (error: unknown) {
      await errorLog({ error_message: `getMessagesByJobId Inbox.tsx:${error instanceof Error ? error.message : 'Unknown error'}`, user: user ? user.id.toString() : '' })
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!jobDetails || !messages) return
    const newValue = e.target.value;
    setTextArea(newValue);
    setMessage({
      body: newValue,
      job_id: jobDetails.id.toString() || '',
      conversation_id: messages.conversation_id
    });
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!message || !textarea || !textarea.trim() || !message.conversation_id) return;
    try {
      const resp = await postMessage(message)
      if (resp) {
        const updatedFeed = await getMessagesByJobId(message.conversation_id)
        setMessages(updatedFeed)
        setTextArea('')
      }
    } catch (error: unknown) {
      await errorLog({
        error_message: `handleSubmit Inbox.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: user ? user.id.toString() : ''
      });
    }
  }

  const formatShortDate = (isoString: string) => {
    if (!isoString) return "";
    return new Date(isoString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  if (!user) return null;

  return (
    <Layout
      userLocation={userLocation}
      user={user}
      setUser={setUser}
      setTrigger={setTrigger || (() => { })}
      setRender={setLocalRender}
    >
      <div className="inbox-parent-div">
        <div className="inbox-main-div">

          {/* LEFT SIDEBAR: Threads list */}
          <div className={`inbox-username-div ${isOpen ? 'mobile-hidden' : 'mobile-visible'}`}>
            <h3 className="inbox-heading">Messages</h3>
            {inbox.length === 0 ? (
              <p className="no-messages-p">No conversations started yet.</p>
            ) : (
              inbox.map((item) => (
                <div
                  className={`message-list-div ${messages?.conversation_id === item.conversation_id ? 'active-thread' : ''}`}
                  key={item.conversation_id}
                  onClick={() => handleClick(item)}
                >
                  <div className="avatar-wrapper">
                    {item.chatting_with && item.chatting_with.profile_picture ? (
                      <img src={`${process.env.REACT_APP_WS_PREFIX}/${item.chatting_with.profile_picture}`} alt="profile-pic" className="inbox-user-pic" />
                    ) : (
                      <div className="inbox-user-pic-fallback"><i className="fa fa-user"></i></div>
                    )}
                  </div>
                  <div className="thread-details">
                    <p className="inbox-username">{item.chatting_with?.email?.split('@')[0] || "User"}</p>
                    <p className="job-preview-text">Job: {item.job?.title}</p>
                    <p className="p-moment">{item.messages[0] && moment(item.messages[0].created_at).format('MMM D')}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* MAIN PANEL: Active Chat Logs */}
          <div className={`inbox-message-div ${isOpen ? 'mobile-visible' : 'mobile-hidden'} ${showJobInfo ? 'show-info-overlay' : ''}`}>
            {isOpen ? (
              <>
                <div className="chat-header-mobile">
                  <button className="chat-back-btn" onClick={() => setIsOpen(false)}>
                    <i className="fa fa-chevron-left"></i> Back
                  </button>
                  <div className="chat-header-title">
                    <h4>{messages?.chatting_with?.email?.split('@')[0]}</h4>
                    <p>{jobDetails?.title}</p>
                  </div>
                  <button className="chat-info-btn" onClick={() => setShowJobInfo(!showJobInfo)}>
                    <i className={showJobInfo ? "fa fa-comments" : "fa fa-info-circle"}></i>
                  </button>
                </div>

                <div className="messages-feed-div">
                  {messages && messages.messages && messages.messages.map((msg) => (
                    <div key={msg.id} className={`job-message ${msg.sender.id === Number(user.id) ? 'sent' : 'received'}`}>
                      <div className="message-bubble">
                        <p className="p-message">{msg.body}</p>
                        <span className="message-timestamp">{formatShortDate(msg.created_at)}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <form className="chat-form-console" onSubmit={handleSubmit}>
                  <div className="textarea-div">
                    <textarea
                      rows={1}
                      placeholder="Type your message..."
                      className="text-area"
                      style={{ fontSize: "16px" }}
                      value={textarea}
                      onChange={(event) => handleChange(event)}
                    />
                    <button className="inbox-btn" disabled={!textarea.trim()}>
                      <i className="fa fa-paper-plane"></i>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="no-chat-selected">
                <i className="fa fa-comments-o"></i>
                <p>Select a message thread to view details</p>
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR: Gig Post Details Panel */}
          <div className={`inbox-job-div ${showJobInfo ? 'mobile-visible-overlay' : 'mobile-hidden'} ${isOpen ? '' : 'desktop-hidden'}`}>
            {jobDetails && Object.keys(jobDetails).length > 0 ? (
              <div className="inbox-job">
                <div className="inbox-job-header">
                  <h3 className="job-title-p">{jobDetails.title}</h3>
                  <div className="job-meta-pill">Pay: ${jobDetails.pay}</div>
                </div>

                <div className="user-info">
                  {user.profile_picture ? (
                    <img src={`${process.env.REACT_APP_WS_PREFIX}/${user.profile_picture}`} alt="user-pic" className="user-pic" />
                  ) : (
                    <div className="user-pic-fallback"><i className="fa fa-user"></i></div>
                  )}
                  <div>
                    <p className="user-email-text">{user.email}</p>
                    <p className="user-location-text"><i className="fa fa-map-marker"></i> {`${jobDetails.city}, ${jobDetails.state}`}</p>
                  </div>
                </div>
                <hr className="details-hr" />
                <div className="description-div">
                  <h5>Description</h5>
                  <p>{jobDetails.description}</p>
                </div>
              </div>
            ) : (
              <div className="no-details-selected">
                <p>No job overview details active</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </Layout>
  )
}
