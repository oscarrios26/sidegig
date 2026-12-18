"use client";

import styles from "./MessageModal.module.css";
import Modal from "react-modal";
import { useActionState, useEffect, useState } from "react";
import { postMessage } from "@/app/services/jobs";
import { verifyUser, errorLog } from "@/app/services/users";
import { TailSpin } from "react-loader-spinner";
import { checkmark } from "ionicons/icons";
import { IonIcon } from "@ionic/react";

interface MessageModalProps {
    jobId: string;
    btnStyle?: React.CSSProperties;
}

interface MessageFormState {
    isError: boolean;
    errorMsg: string;
}

export interface Message {
    job_id: string;
    body: string;
}

export default function MessageModal({ jobId, btnStyle }: MessageModalProps) {
    const [userId, setUserId] = useState<string>("");
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [isActive, setIsActive] = useState<boolean>(false);
    const [message, setMessage] = useState<Message>({ job_id: jobId || "", body: "", });

    useEffect(() => {
        Modal.setAppElement("body");

        const loadUser = () => {
            verifyUser()
                .then((user) => setUserId(user?.id ? user.id.toString() : ""))
                .catch(() => setUserId(""));
        };

        loadUser();
        window.addEventListener("auth-change", loadUser);
        return () => {
            window.removeEventListener("auth-change", loadUser);
        };
    }, []);

    const isTextareaEmpty = !message.body || message.body.trim() === "";

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage({
            job_id: jobId || "",
            body: e.target.value,
        });
    };

    const sendMessageAction = async (_prevState: MessageFormState, formData: FormData): Promise<MessageFormState> => {
        const body = ((formData.get("body") as string) ?? message.body).trim();
        if (!body) {
            return { isError: true, errorMsg: "Message cannot be empty." };
        }

        try {
            const resp = await postMessage({
                ...message,
                body,
            });

            if (resp) {
                setMessage({ job_id: jobId || "", body: "" });
                setIsModalOpen(false);
                setIsActive(true);
                return { isError: false, errorMsg: "" };
            }

            return { isError: true, errorMsg: "Failed to send message." };
        } catch (error: unknown) {
            await errorLog({
                error_message: `handleSubmit MessageModal.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: userId,
            });
            return { isError: true, errorMsg: "Internal error. Please try again." };
        }
    };

    const [msgState, formAction, isPending] = useActionState(sendMessageAction, { isError: false, errorMsg: "" });

    const handleClick = async () => {
        try {
            const resp = await verifyUser();
            if (resp) {
                setUserId(resp.id.toString());
                setMessage({ job_id: jobId || "", body: "" });
                window.dispatchEvent(new Event("close-mobile-modal"));
                setIsModalOpen(true);
            } else {
                setIsModalOpen(false);
                window.dispatchEvent(new Event("open-login-modal"));
            }
        } catch (error: unknown) {
            await errorLog({
                error_message: `handleClick MessageModal.tsx: ${error instanceof Error ? error.message : "Unknown error"}`,
                user: userId,
            });
        }
    };

    const handleExit = () => {
        setMessage({ job_id: jobId || "", body: "" });
        setIsModalOpen(false);
    };

    return (
        <div>
            <button
                className={styles["msg-btn"]}
                onClick={handleClick}
                style={btnStyle}
            >
                Message
            </button>

            <Modal
                isOpen={isModalOpen}
                onRequestClose={handleExit}
                className={styles.messageModal}
                style={{
                    overlay: {
                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                        zIndex: 2000,
                    },
                }}
            >
                <p className={styles["exit-message-modal"]} onClick={handleExit}>
                    X
                </p>
                <form action={formAction}>
                    <div className={styles["parent-comment-div"]}>
                        <div>
                            <p className={styles["p-send-message"]}>Send Message</p>
                            {msgState.isError && (
                                <p style={{ color: "red", fontSize: "14px" }}>{msgState.errorMsg}</p>
                            )}
                        </div>
                        <div className={styles.textarea}>
                            <textarea
                                rows={7}
                                cols={40}
                                placeholder="Your Message (I'm interested in this job)"
                                className={styles["msg-text"]}
                                value={message.body}
                                name="body"
                                onChange={handleChange}
                            />
                        </div>
                        <button
                            type="submit"
                            className={styles["msg-btn"]}
                            disabled={isTextareaEmpty || isPending}
                        >
                            {isPending ? (
                                <TailSpin
                                    height="23px"
                                    width="100%"
                                    color="red"
                                    ariaLabel="tail-spin-loading"
                                    radius="0"
                                    visible={true}
                                />
                            ) : (
                                "Submit"
                            )}
                        </button>
                    </div>
                </form>

            </Modal>

            <div className={isActive ? styles.wrapper : styles.inactive}>
                <div
                    className={
                        isActive ? `${styles.modal_wrapper} ${styles.active}` : ""
                    }
                >
                    <div className={`${styles.shadow} ${styles.close_btn}`}></div>
                    <div className={styles.modal}>
                        <div
                            className={`${styles.modal_item} ${styles.s_modal} ${styles.active}`}
                        >
                            <div className={styles.modal_body}>
                                <div className={styles.s_icon}>
                                    <IonIcon icon={checkmark} />
                                </div>
                                <div className={styles.s_text}>
                                    <h2>Sent</h2>
                                </div>
                            </div>
                            <div className={styles.s_button}>
                                <button
                                    className={styles.success_btn}
                                    onClick={() => setIsActive(false)}
                                >
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
