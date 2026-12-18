"use client";

import styles from "./LogIn.module.css";
import { useState, useEffect, useActionState } from "react";
import { logIn, errorLog } from "@/app/services/users";
import { useRouter } from "next/navigation";
import { TailSpin } from "react-loader-spinner";
import Modal from "react-modal";
import SignUp from "@/app/components/SignUp/SignUp";
import ResetPasswordModal from "@/app/components/ResetPassword/ResetPassword";

export interface JobFormValues {
    password: string;
    email: string;
    isError: boolean;
    errorMsg: string;
}

const initialFormValues: JobFormValues = {
    password: "",
    email: "",
    isError: false,
    errorMsg: "",
};

export default function LogIn() {
    const router = useRouter();

    const [open, setOpen] = useState<boolean>(false);
    const [passwordEye, setPasswordEye] = useState<boolean>(false);
    const [credentials, setCredentials] = useState<JobFormValues>(initialFormValues);

    useEffect(() => {
        const handleOpenLogin = () => setOpen(true);
        const handleCloseLogin = () => setOpen(false);

        window.addEventListener("open-login-modal", handleOpenLogin);
        window.addEventListener("close-login-modal", handleCloseLogin);

        return () => {
            window.removeEventListener("open-login-modal", handleOpenLogin);
            window.removeEventListener("close-login-modal", handleCloseLogin);
        };
    }, []);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCredentials({
            ...credentials,
            [e.target.name]: e.target.value,
        });
    };


    interface LoginState {
        isError: boolean;
        errorMsg: string;
    };

    const logInAction = async (_prevState: LoginState, formData: FormData): Promise<LoginState> => {
        const email = (formData.get("email") as string) ?? "";
        const password = (formData.get("password") as string) ?? "";

        try {
            const resp = await logIn({ email, password });
            if (resp) {
                setOpen(false);
                window.dispatchEvent(new Event("auth-change"));
                router.push("/");
                return { isError: false, errorMsg: "" };
            }
            return { isError: true, errorMsg: "Invalid Credentials" };
        } catch (error: unknown) {
            setCredentials((prev) => ({
                ...prev,
                email: "",
                password: "",
            }));
            await errorLog({
                error_message: `onLogIn LogIn.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: email,
            });
            return { isError: true, errorMsg: "Invalid Credentials" };
        }
    };

    const [loginState, formAction, isPending] = useActionState(logInAction, { isError: false, errorMsg: "", });


    const handleClose = () => {
        setOpen(false);
        setCredentials(initialFormValues);
    };

    const handleOpenResetModal = () => {
        setOpen(false);
        window.dispatchEvent(new Event("open-reset-password-modal"));
    };

    const showPassword = () => {
        setPasswordEye((prev) => !prev);
    };

    return (
        <>
            <button className={styles["log-in"]} onClick={() => setOpen(true)}>
                Log In
            </button>
            <div>
                <Modal
                    isOpen={open}
                    onRequestClose={handleClose}
                    className={styles["parent-modal-div"]}
                    style={{
                        overlay: {
                            backgroundColor: "rgba(0, 0, 0, 0.5)",
                            zIndex: 2000,
                        },
                    }}
                >
                    <div className={styles["exitlogin-div"]}>
                        <button className={styles["exit-login"]} onClick={handleClose}>
                            X
                        </button>
                    </div>
                    <div className={styles["modal-div"]}>
                        <form className={styles["credentials-form"]} action={formAction}>
                            <p className={styles["login-title"]}>Sign In</p>
                            <div className={styles["div-errormsg"]}>
                                {loginState.isError ? loginState.errorMsg : ""}
                            </div>
                            <input
                                type="text"
                                placeholder="email"
                                className={styles.text}
                                required
                                value={credentials.email}
                                name="email"
                                onChange={handleChange}
                            />
                            <div className={styles["password-wrapper-track"]}>
                                <input
                                    type={passwordEye ? "text" : "password"}
                                    placeholder="password"
                                    className={styles.text}
                                    required
                                    value={credentials.password}
                                    name="password"
                                    onChange={handleChange}
                                />
                                {passwordEye ? (
                                    <i
                                        className={`fa fa-eye-slash ${styles.eye}`}
                                        onClick={showPassword}
                                    ></i>
                                ) : (
                                    <i
                                        className={`fa fa-eye ${styles.eye}`}
                                        onClick={showPassword}
                                    ></i>
                                )}
                            </div>

                            <button
                                type="submit"
                                className={styles["logIn-btn"]}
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

                        <div className={styles["sign-up-div"]}>
                            Don&apos;t have an account? <SignUp />
                        </div>
                        <p className={styles["p-password"]} onClick={handleOpenResetModal}>
                            Forgot your password?
                        </p>
                    </div>
                </Modal>
            </div>
            <div>
                <ResetPasswordModal />
            </div>
        </>
    );
}
