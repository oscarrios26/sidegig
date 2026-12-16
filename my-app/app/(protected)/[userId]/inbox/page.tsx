"use client";

import styles from "./inbox.module.css";
import { useState, useEffect } from "react";
import { getMyMessages, postMessage, getMessagesByJobId } from "@/app/services/jobs";
import { verifyUser, errorLog } from "@/app/services/users";
import { FaPaperPlane } from "react-icons/fa";
import moment from "moment";

export interface JobUser {
    id: number;
    email: string;
    profile_picture?: string;
}

export interface Job {
    id: number;
    title: string;
    description: string;
    pay: string;
    city: string;
    state: string;
    zip_code: string;
    created_at: string;
    user?: JobUser;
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

export default function Inbox() {
    const [user, setUser] = useState<JobUser | null>(null);
    const [inbox, setInbox] = useState<ConversationThread[]>([]);
    const [messages, setMessages] = useState<ConversationThread | null>(null);
    const [jobDetails, setJobDetails] = useState<TrimmedUser | null>(null);
    const [message, setMessage] = useState<Message | null>(null);
    const [textarea, setTextArea] = useState<string>('');
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [showJobInfo, setShowJobInfo] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        verifyUser().then((u) => setUser(u ?? null)).catch(() => setUser(null));
    }, []);

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const resp = await getMyMessages();
                if (resp) {
                    setInbox(resp);
                }
            } catch (error: unknown) {
                await errorLog({ error_message: `fetchInbox inbox: ${error instanceof Error ? error.message : 'Unknown error'}`, user: user ? user.id.toString() : '' });
            } finally {
                setLoading(false);
            }
        };
        fetchMessages();
    }, []);

    useEffect(() => {
        return () => {
            setMessages(null);
            setJobDetails(null);
            setIsOpen(false);
            setShowJobInfo(false);
        };
    }, []);


    const handleClick = async (thread: ConversationThread) => {
        try {
            setJobDetails(thread.job);
            const resp = await getMessagesByJobId(thread.conversation_id);
            if (resp) {
                setMessages(resp);
                setIsOpen(true);
                setShowJobInfo(false);
                setMessage({
                    body: textarea,
                    job_id: thread.job.id.toString(),
                    conversation_id: thread.conversation_id
                });
            }
        } catch (error: unknown) {
            await errorLog({ error_message: `handleClick inbox: ${error instanceof Error ? error.message : 'Unknown error'}`, user: user ? user.id.toString() : '' });
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (!jobDetails || !messages) return;
        const newValue = e.target.value;
        setTextArea(newValue);
        setMessage({
            body: newValue,
            job_id: jobDetails.id.toString() || '',
            conversation_id: messages.conversation_id
        });
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!message || !textarea || !textarea.trim() || !message.conversation_id) return;
        try {
            const resp = await postMessage(message);
            if (resp) {
                const updatedFeed = await getMessagesByJobId(message.conversation_id);
                setMessages(updatedFeed);
                setTextArea('');
            }
        } catch (error: unknown) {
            await errorLog({
                error_message: `handleSubmit inbox: ${error instanceof Error ? error.message : 'Unknown error'}`,
                user: user ? user.id.toString() : ''
            });
        }
    };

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
        <div className={styles["inbox-parent-div"]}>
            <div className={styles["inbox-main-div"]}>
                <div className={`${styles["inbox-username-div"]} ${isOpen ? styles["mobile-hidden"] : styles["mobile-visible"]}`}>
                    <h3 className={styles["inbox-heading"]}>Messages</h3>
                    {loading ? <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '20vh' }}>
                        <div className={styles.loader}></div>
                    </div> : inbox.length === 0 ? (
                        <p className={styles["no-messages-p"]}>No conversations started yet.</p>
                    ) : (
                        inbox.map((item) => {
                            const hasUnread = item.messages?.some(
                                (msg) => !msg.is_read && msg.sender.id !== Number(user.id)
                            );

                            return (
                                <div
                                    className={`${styles["message-list-div"]} ${messages?.conversation_id === item.conversation_id
                                        ? styles["active-thread"]
                                        : ""
                                        }`}
                                    key={item.conversation_id}
                                    onClick={() => handleClick(item)}
                                >
                                    <div className={styles["avatar-wrapper"]}>
                                        {item.chatting_with && item.chatting_with.profile_picture ? (
                                            <img
                                                src={`${process.env.NEXT_PUBLIC_WS_PREFIX}/${item.chatting_with.profile_picture}`}
                                                alt="profile-pic"
                                                className={styles["inbox-user-pic"]}
                                            />
                                        ) : (
                                            <div className={styles["inbox-user-pic-fallback"]}>
                                                <i className="fa fa-user" />
                                            </div>
                                        )}
                                    </div>
                                    <div className={styles["thread-details"]}>
                                        <p
                                            className={styles["inbox-username"]}
                                            style={{ fontWeight: hasUnread ? "700" : undefined }}
                                        >
                                            {item.chatting_with?.email?.split("@")[0] || "User"}
                                        </p>
                                        <p className={styles["job-preview-text"]}>Job: {item.job?.title}</p>
                                        <p className={styles["p-moment"]}>
                                            {item.messages[0] &&
                                                moment(item.messages[0].created_at).format("MMM D")}
                                        </p>
                                    </div>
                                    {hasUnread && <span className={styles["unread-dot"]} />}
                                </div>
                            );
                        }))}

                </div>
                <div className={`${styles["inbox-message-div"]} ${isOpen ? styles["mobile-visible"] : styles["mobile-hidden"]} ${showJobInfo ? styles["show-info-overlay"] : ''}`}>
                    {isOpen ? (
                        <>
                            <div className={styles["chat-header-mobile"]}>
                                <button className={styles["chat-back-btn"]} onClick={() => setIsOpen(false)}>
                                    <i className="fa fa-chevron-left" /> Back
                                </button>
                                <div className={styles["chat-header-title"]}>
                                    <h4>{messages?.chatting_with?.email?.split('@')[0]}</h4>
                                    <p>{jobDetails?.title}</p>
                                </div>
                                <button className={styles["chat-info-btn"]} onClick={() => setShowJobInfo(!showJobInfo)}>
                                    <i className={showJobInfo ? "fa fa-comments" : "fa fa-info-circle"} />
                                </button>
                            </div>

                            <div className={styles["messages-feed-div"]}>
                                {messages && messages.messages && messages.messages.map((msg) => (
                                    <div key={msg.id} className={`${styles["job-message"]} ${msg.sender.id === Number(user.id) ? styles.sent : styles.received}`}>
                                        <div className={styles["message-bubble"]}>
                                            <p className={styles["p-message"]}>{msg.body}</p>
                                            <span className={styles["message-timestamp"]}>{formatShortDate(msg.created_at)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <form className={styles["chat-form-console"]} onSubmit={handleSubmit}>
                                <div className={styles["textarea-div"]}>
                                    <textarea
                                        rows={1}
                                        placeholder="Type your message..."
                                        className={styles["text-area"]}
                                        style={{ fontSize: "16px" }}
                                        value={textarea}
                                        onChange={(event) => handleChange(event)}
                                    />
                                    <button
                                        type="submit"
                                        className={styles["inbox-btn"]}
                                        disabled={!textarea.trim()}
                                        aria-label="Send message"
                                    >
                                        <FaPaperPlane />
                                    </button>
                                </div>
                            </form>
                        </>
                    ) : (
                        <div className={styles["no-chat-selected"]}>
                            <i className="fa fa-comments-o" />
                            <p>Select a message thread to view details</p>
                        </div>
                    )}
                </div>
                <div className={`${styles["inbox-job-div"]} ${showJobInfo ? styles["mobile-visible-overlay"] : styles["mobile-hidden"]} ${isOpen ? '' : styles["desktop-hidden"]}`}>
                    {jobDetails && Object.keys(jobDetails).length > 0 ? (
                        <div className={styles["inbox-job"]}>
                            <div className={styles["inbox-job-header"]}>
                                <h3 className={styles["job-title-p"]}>{jobDetails.title}</h3>
                                <div className={styles["job-meta-pill"]}>Pay: ${jobDetails.pay}</div>
                            </div>

                            <div className={styles["user-info"]}>
                                {user.profile_picture ? (
                                    <img src={`${process.env.NEXT_PUBLIC_WS_PREFIX}/${user.profile_picture}`} alt="user-pic" className={styles["user-pic"]} />
                                ) : (
                                    <div className={styles["user-pic-fallback"]}><i className="fa fa-user" /></div>
                                )}
                                <div>
                                    <p className={styles["user-email-text"]}>{user.email}</p>
                                    <p className={styles["user-location-text"]}><i className="fa fa-map-marker" /> {`${jobDetails.city}, ${jobDetails.state}`}</p>
                                </div>
                            </div>
                            <hr className={styles["details-hr"]} />
                            <div className={styles["description-div"]}>
                                <h5>Description</h5>
                                <p>{jobDetails.description}</p>
                            </div>
                        </div>
                    ) : (
                        <div className={styles["no-details-selected"]}>
                            <p>No job overview details active</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}