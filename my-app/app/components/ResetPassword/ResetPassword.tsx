"use client";

import styles from "./ResetPassword.module.css";
import { useActionState, useEffect, useState } from "react";
import { resetPasswordVerification, errorLog } from "@/app/services/users";
import { TailSpin } from "react-loader-spinner";
import Modal from "react-modal";

interface ResetRequestState {
    isError: boolean;
    errorMsg: string;
}

export default function ResetPassword() {
    const [resetModal, setResetModal] = useState<boolean>(false);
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

    const resetRequestAction = async (_prevState: ResetRequestState, formData: FormData): Promise<ResetRequestState> => {
        const submittedEmail = ((formData.get("email") as string) ?? email).trim();

        try {
            const resp = await resetPasswordVerification({ email: submittedEmail });
            if (resp) {
                setResetModal(false);
                setEmail("");
                setModalMsg(true);
                return { isError: false, errorMsg: "" };
            }
            return { isError: true, errorMsg: "Unable to send reset email." };
        } catch (error: unknown) {
            await errorLog({
                error_message: `handleSubmit ResetPassword.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: submittedEmail,
            });
            return {
                isError: true,
                errorMsg: "Email not found or server error. Please try again.",
            };
        }
    };

    const [resetState, formAction, isPending] = useActionState(resetRequestAction, { isError: false, errorMsg: "" });

    return (
        <div>
            <Modal
                isOpen={resetModal}
                onRequestClose={handleExitModal}
                className={styles["reset-modal-div"]}
                style={{
                    overlay: {
                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                        zIndex: 2000,
                    },
                }}
            >
                <button className={styles["exit-reset"]} onClick={handleExitModal}>
                    X
                </button>
                <div className={styles["modal-div-reset"]}>
                    <form
                        className={styles["credentials-form-reset"]}
                        action={formAction}
                    >
                        <p className={styles["reset-title"]}>Reset Password</p>
                        {resetState.isError && (
                            <p style={{ color: "red", fontSize: "14px" }}>{resetState.errorMsg}</p>
                        )}
                        <input
                            type="email"
                            placeholder="email"
                            className={styles.text}
                            required
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            name="email"
                        />
                        <button
                            type="submit"
                            className={styles["reset-btn"]}
                            disabled={isPending}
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
                    </form>

                </div>
            </Modal>

            <Modal
                isOpen={modalMsg}
                onRequestClose={() => setModalMsg(false)}
                className={styles["modal-msg"]}
                style={{
                    overlay: {
                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                        zIndex: 2000,
                    },
                }}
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
