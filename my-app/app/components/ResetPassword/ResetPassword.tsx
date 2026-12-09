"use client";

import styles from "./ResetPassword.module.css";
import { useEffect, useState } from "react";
import { resetPasswordVerification, errorLog } from "@/app/services/users";
import { TailSpin } from "react-loader-spinner";
import Modal from "react-modal";

export default function ResetPassword() {
    const [resetModal, setResetModal] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [email, setEmail] = useState<string>("");
    const [modalMsg, setModalMsg] = useState<boolean>(false);

    useEffect(() => {
        Modal.setAppElement("body");

        const handleOpen = () => setResetModal(true);
        window.addEventListener("open-reset-password-modal", handleOpen);
        return () => {
            window.removeEventListener("open-reset-password-modal", handleOpen);
        };
    }, []);

    const handleExitModal = () => {
        setResetModal(false);
        setEmail("");
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        try {
            setLoading(true);
            const resp = await resetPasswordVerification({ email: email });
            if (resp) {
                setResetModal(false);
                setEmail("");
                setModalMsg(true);
            }
        } catch (error: unknown) {
            await errorLog({
                error_message: `resetPasswordVerification ResetPasswordModal.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: email,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <Modal
                isOpen={resetModal}
                onRequestClose={handleExitModal}
                className={styles["reset-modal-div"]}
            >
                <button className={styles["exit-reset"]} onClick={handleExitModal}>
                    X
                </button>
                <div className={styles["modal-div-reset"]}>
                    <form
                        className={styles["credentials-form-reset"]}
                        onSubmit={handleSubmit}
                    >
                        <p className={styles["reset-title"]}>Reset Password</p>
                        <input
                            type="email"
                            placeholder="email"
                            className={styles.text}
                            required
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            name="email"
                        />
                        <button className={styles["reset-btn"]}>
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
                    </form>
                </div>
            </Modal>

            <Modal
                isOpen={modalMsg}
                onRequestClose={() => setModalMsg(false)}
                className={styles["modal-msg"]}
            >
                <div className={styles["modal-div-reset"]}>
                    <button
                        className={styles["exit-msg"]}
                        onClick={() => setModalMsg(false)}
                    >
                        X
                    </button>
                    <p className={styles["reset-msg"]}>Reset Link Sent</p>
                </div>
            </Modal>
        </div>
    );
}
