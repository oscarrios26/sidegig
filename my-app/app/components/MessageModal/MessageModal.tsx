"use client";

import styles from "./MessageModal.module.css";
import Modal from "react-modal";
import { useEffect, useState } from "react";
import { postMessage } from "@/app/services/jobs";
import { verifyUser, errorLog } from "@/app/services/users";
import { TailSpin } from "react-loader-spinner";
import { checkmark } from "ionicons/icons";
import { IonIcon } from "@ionic/react";

interface MessageModalProps {
    jobId: string;
    btnStyle?: React.CSSProperties;
}

export interface Message {
    job_id: string;
    body: string;
}

export default function MessageModal({ jobId, btnStyle }: MessageModalProps) {
    const [userId, setUserId] = useState<string>("");
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [isActive, setIsActive] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<Message>({
        job_id: jobId || "",
        body: "",
    });

    useEffect(() => {
        Modal.setAppElement("body");

        const loadUser = () => {
            verifyUser()
                .then((u) => setUserId(u?.id ? u.id.toString() : ""))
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

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (isTextareaEmpty) return;

        try {
            setLoading(true);
            const resp = await postMessage(message);
            if (resp) {
                setMessage({ job_id: jobId || "", body: "" });
                setIsModalOpen(false);
                setIsActive(true);
            }
        } catch (error: unknown) {
            await errorLog({
                error_message: `postMessage MessageModal.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: userId,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClick = async () => {
        try {
            const resp = await verifyUser();
            if (resp) {
                setUserId(resp.id.toString());
                setMessage({ job_id: jobId || "", body: "" });
                setIsModalOpen(true);
            } else {
                setIsModalOpen(false);
                window.dispatchEvent(new Event("open-login-modal"));
            }
        } catch (error: unknown) {
            await errorLog({
                error_message: `verifyUser MessageModal.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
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
            >
                <p className={styles["exit-message-modal"]} onClick={handleExit}>
                    X
                </p>
                <form onSubmit={handleSubmit}>
                    <div className={styles["parent-comment-div"]}>
                        <div>
                            <p className={styles["p-send-message"]}>Send Message</p>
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
                            className={styles["msg-btn"]}
                            disabled={isTextareaEmpty || loading}
                        >
                            {loading ? (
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
