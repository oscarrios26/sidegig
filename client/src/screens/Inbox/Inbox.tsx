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
}

export type TrimmedUser = Omit<Job, "created_at" | "zip_code" | "user">;

export interface Messages {
  body: string,
  conversation_id: string,
  created_at: string,
  id: number,
  is_read: boolean,
  job: Job,
  sender: JobUser
}

export interface Message {
  body: string,
  conversation_id: string
  job_id: string
}

export interface ConversationThread {
  conversation_id: string;
  chatting_with: JobUser;
  job: TrimmedUser;
  messages: Messages[];
}


export default function Inbox({ user, setUser, userLocation }: InboxProps) {
  const [inbox, setInbox] = useState<ConversationThread[]>([])
  const [messages, setMessages] = useState<ConversationThread[]>([])
  const [jobDetails, setJobDetails] = useState<TrimmedUser | null>(null)
  const [message, setMessage] = useState<Message | null>(null)
  const [textarea, setTextArea] = useState<string>('')
  const [isOpen, setIsOpen] = useState<boolean>(false)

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


  const handleClick = async (job: ConversationThread) => {
    try {
      setJobDetails(job.job)
      const resp = await getMessagesByJobId(job.conversation_id)
      if (resp) {
        setMessages(resp)
        setIsOpen(true)
      }
    } catch (error: unknown) {
      await errorLog({ error_message: `getMessagesByJobId Inbox.tsx:${error instanceof Error ? error.message : 'Unknown error'}`, user: user ? user.id.toString() : '' })
    }

  }

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setTextArea(newValue);
    setMessage({
      conversation_id: message && message.conversation_id || '',
      body: newValue,
      // job_id: 
    });
  }

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!message || !textarea || !textarea.trim()) return;
    try {
      const resp = await postMessage(message)
      if (resp) {
        const resp = await getMessagesByJobId(message.conversation_id)
        setMessages(resp)
        setTextArea('')
      }
    } catch (error) {
      await errorLog({ error_message: `getMessagesByJobId: ${error.message}`, user: user.id })
    }
  }

  const formatShortDate = (isoString) => {
    if (!isoString) return "";
    return new Date(isoString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <Layout location={userLocation} user={user} setUser={setUser}>
      <div className="inbox-parent-div">
        <div className="inbox-main-div">
          <div className="inbox-username-div">
            {
              inbox.map((message) => (
                <div className="message-list-div" key={message.id} onClick={() => handleClick(message)}>
                  {message.chatting_with && message.chatting_with.profile_picture ? <img src={`${process.env.REACT_APP_WS_PREFIX}/${message.chatting_with.profile_picture}`} alt="profile-pic" className="profile-pic-nav" />
                    :
                    <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="" className="inbox-user-pic" />
                  }
                  <p className="inbox-username">Conversation started with {message.chatting_with && message.chatting_with.email}</p><p className="p-moment">{moment(message.messages[0].created_at).format('LL')}</p>

                </div>
              ))
            }
          </div>
          <div className="inbox-message-div">
            {isOpen && <form action="POST" onSubmit={handleSubmit}>
              <div className="textarea-div">

                <textarea rows="3" cols="25" placeholder="Type your message..." className="text-area" value={textarea} onChange={(event) => handleChange(event)}></textarea>
                <button className="inbox-btn">Submit</button>

              </div>
            </form>}
            <div lassName="messages-feed-div">
              {
                messages.messages && messages.messages.map((msg) => (
                  <div key={messages.messages.id} className={`job-message ${msg.sender.id === Number(user.id) ? 'sent' : 'received'}`}>
                    <p className="p-message">{msg.body}</p>
                    <p>{formatShortDate(msg.created_at)}</p>
                  </div>

                ))
              }
            </div>
          </div>
          <div className="inbox-job-div">
            {
              Object.keys(jobDetails || {}).length === 0 ? "" :
                <div className="inbox-job">
                  <div>
                    <p className="job-title-p">{jobDetails && jobDetails.title}</p>
                    <div className="user-info">
                      <div>
                        {user && user.profile_picture ? <img src={`${process.env.REACT_APP_WS_PREFIX}/${user.profile_picture}`} alt="user-pic" className="user-pic" /> :
                          <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="profile-pic" />}
                      </div>
                      <div>
                        <p>{jobDetails.email}</p>
                      </div>
                    </div>
                    <p>pay: ${jobDetails.pay}</p>
                    <p>{`${jobDetails.city}, ${jobDetails.state}`}</p>
                  </div>
                  <hr />
                  <div>
                    <p>{jobDetails.description}</p>
                  </div>
                </div>
            }
          </div>
        </div>
      </div>
    </Layout>
  )
}
