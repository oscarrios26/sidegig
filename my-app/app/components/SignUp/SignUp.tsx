"use client";

import styles from "./SignUp.module.css";
import { useActionState, useEffect, useState } from "react";
import { signUp, errorLog } from "@/app/services/users";
import { TailSpin } from "react-loader-spinner";
import axios from "axios";
import Modal from "react-modal";
import { useRouter } from "next/navigation";

export interface SignUpValues {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    isError: boolean;
    errorMsg: string;
}

const initialFormValues: SignUpValues = {
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    isError: false,
    errorMsg: "",
};

export default function SignUp() {
    const router = useRouter();
    const [modal, setModal] = useState<boolean>(false);
    const [passwordEye, setPasswordEye] = useState<boolean>(false);
    const [credentials, setCredentials] = useState<SignUpValues>(initialFormValues);

    useEffect(() => {
        Modal.setAppElement("body");
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCredentials({
            ...credentials,
            [e.target.name]: e.target.value,
        });
    };

    interface SignUpState {
        isError: boolean;
        errorMsg: string;
    }

    const signUpAction = async (_prevState: SignUpState, formData: FormData): Promise<SignUpState> => {
        const first_name = (formData.get("first_name") as string) ?? "";
        const last_name = (formData.get("last_name") as string) ?? "";
        const email = (formData.get("email") as string) ?? "";
        const password = (formData.get("password") as string) ?? "";

        try {
            const resp = await signUp({ first_name, last_name, email, password });
            if (resp) {
                setCredentials(initialFormValues);
                setModal(false);
                setCredentials((prev) => ({ ...prev, password: "" }));
                window.dispatchEvent(new Event("auth-change"));
                router.push("/");
                return { isError: false, errorMsg: "" };
            }
            return { isError: true, errorMsg: "Sign up failed. Please try again." };
        } catch (error: unknown) {
            let errorMsg = "An unexpected error occurred.";

            if (axios.isAxiosError(error)) {
                const serverMessage = error.response?.data?.message;
                if (serverMessage === "email already exist.") {
                    errorMsg = serverMessage;
                } else if (error.message === "Request failed with status code 500") {
                    errorMsg = "username already exist.";
                }
            }

            setCredentials(initialFormValues);
            setCredentials((prev) => ({ ...prev, password: "" }));

            await errorLog({
                error_message: `onSignUp SignUp.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: email,
            });

            return { isError: true, errorMsg };
        }
    };

    const [signUpState, formAction, isPending] = useActionState(signUpAction, { isError: false, errorMsg: "" });

    const handleClick = () => {
        setModal(false);
        setCredentials(initialFormValues);
        window.dispatchEvent(new Event("close-login-modal"));
        window.dispatchEvent(new Event("open-login-modal"));
    };

    const handleCloseAll = () => {
        setModal(false);
        setCredentials(initialFormValues);
        window.dispatchEvent(new Event("close-login-modal"));
    };


    const showPassword = () => {
        setPasswordEye((prev) => !prev);
    };

    const handleOpenModal = () => {
        setModal(true);
    };

    const pass = credentials.password;
    const isLongEnough = pass.length >= 8;
    const hasNumber = /[0-9]/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);

    return (
        <div>
            <div>
                <button
                    type="button"
                    className={styles["sign-up-btn"]}
                    onClick={handleOpenModal}>
                    Sign up
                </button>
            </div>
            <div>
                <Modal
                    isOpen={modal}
                    onRequestClose={handleClick}
                    className={styles["parent-modal-signup"]}
                    style={{
                        overlay: {
                            backgroundColor: "transparent",
                            zIndex: 2001,
                        },
                    }}
                >
                    <div className={styles["exit-signup"]} onClick={handleCloseAll}>
                        X
                    </div>
                    <form className={styles["flex-form-signup"]} action={formAction}>
                        <p className={styles["p-signup"]}>Sign Up</p>
                        <div className={styles["sign-up-error"]}>
                            <p>{signUpState.isError ? signUpState.errorMsg : ""}</p>
                        </div>
                        <input
                            type="text"
                            placeholder="first name"
                            className={styles["signup-text"]}
                            value={credentials.first_name}
                            name="first_name"
                            required
                            maxLength={30}
                            onChange={handleChange}
                        />
                        <input
                            type="text"
                            placeholder="last name"
                            className={styles["signup-text"]}
                            value={credentials.last_name}
                            name="last_name"
                            required
                            maxLength={30}
                            onChange={handleChange}
                        />
                        <input
                            type="email"
                            placeholder="email"
                            className={styles["signup-text"]}
                            value={credentials.email}
                            name="email"
                            required
                            maxLength={30}
                            onChange={handleChange}
                        />
                        <div>
                            <input
                                type={passwordEye ? "text" : "password"}
                                placeholder="Password"
                                className={styles["signup-text"]}
                                value={pass}
                                name="password"
                                required
                                maxLength={30}
                                onChange={handleChange}
                            />
                            {passwordEye ? (
                                <i
                                    className={`fa fa-eye-slash ${styles["su-eye"]}`}
                                    onClick={showPassword}
                                ></i>
                            ) : (
                                <i
                                    className={`fa fa-eye ${styles["su-eye"]}`}
                                    onClick={showPassword}
                                ></i>
                            )}
                            <div
                                className={styles["password-requirements"]}
                                style={{ fontSize: "14px", marginTop: "8px" }}
                            >
                                <div style={{ color: isLongEnough ? "green" : "red" }}>
                                    {isLongEnough ? "✓" : "✗"} Minimum 8 characters ({pass.length}/30)
                                </div>
                                <div style={{ color: hasNumber ? "green" : "red" }}>
                                    {hasNumber ? "✓" : "✗"} Contains at least 1 number
                                </div>
                                <div style={{ color: hasSpecial ? "green" : "red" }}>
                                    {hasSpecial ? "✓" : "✗"} Contains at least 1 special character
                                </div>
                            </div>
                        </div>
                        <button
                            type="submit"
                            className={styles["signup-button"]}
                            disabled={isPending}
                        >
                            {isPending ? (
                                <div className={styles["sign-up-spinner"]}>
                                    <TailSpin
                                        height="23px"
                                        width="100%"
                                        color="red"
                                        ariaLabel="tail-spin-loading"
                                        radius="0"
                                        visible={true}
                                    />
                                </div>
                            ) : (
                                "Submit"
                            )}
                        </button>
                    </form>

                </Modal>
            </div>
        </div>
    );
}
