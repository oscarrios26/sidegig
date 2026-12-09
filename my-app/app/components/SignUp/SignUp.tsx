"use client";

import styles from "./SignUp.module.css";
import { useEffect, useState } from "react";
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
    const [loading, setLoading] = useState<boolean>(false);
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

    const onSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        try {
            setLoading(true);
            const { first_name, last_name, email, password } = credentials;
            const resp = await signUp({ first_name, last_name, email, password });
            if (resp) {
                setCredentials(initialFormValues);
                setModal(false);
                window.dispatchEvent(new Event("auth-change"));
                router.push("/");
            }
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                const serverMessage = error.response?.data?.message;
                if (serverMessage === "email already exist.") {
                    setCredentials({
                        email: "",
                        password: "",
                        first_name: "",
                        last_name: "",
                        isError: true,
                        errorMsg: serverMessage,
                    });
                } else if (error.message === "Request failed with status code 500") {
                    setCredentials({
                        email: "",
                        password: "",
                        first_name: "",
                        last_name: "",
                        isError: true,
                        errorMsg: "username already exist.",
                    });
                }
            }
            await errorLog({
                error_message: `SignUp SignUp.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: credentials.email,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClick = () => {
        setModal(false);
        setCredentials(initialFormValues);
        window.dispatchEvent(new Event("open-login-modal"));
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
                    onClick={handleOpenModal}
                >
                    Sign up
                </button>
            </div>
            <div>
                <Modal
                    isOpen={modal}
                    onRequestClose={handleClick}
                    className={styles["parent-modal-signup"]}
                >
                    <div className={styles["exit-signup"]} onClick={handleClick}>
                        X
                    </div>
                    <form className={styles["flex-form-signup"]} onSubmit={onSignUp}>
                        <p className={styles["p-signup"]}>Sign Up</p>
                        <div className={styles["sign-up-error"]}>
                            <p>{credentials.isError ? credentials.errorMsg : ""}</p>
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
                                    {isLongEnough ? "✓" : "✗"} Minimum 8 characters ({pass.length}
                                    /30)
                                </div>
                                <div style={{ color: hasNumber ? "green" : "red" }}>
                                    {hasNumber ? "✓" : "✗"} Contains at least 1 number
                                </div>
                                <div style={{ color: hasSpecial ? "green" : "red" }}>
                                    {hasSpecial ? "✓" : "✗"} Contains at least 1 special character
                                </div>
                            </div>
                        </div>
                        <button className={styles["signup-button"]}>
                            {loading ? (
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
