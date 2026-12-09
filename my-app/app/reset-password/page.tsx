"use client";

import styles from "./ResetPassword.module.css";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    tokenVerification,
    updatePassword,
    errorLog,
} from "@/app/services/users";
import { TailSpin } from "react-loader-spinner";

export default function ResetPassword() {
    const { id, token } = useParams<{ id: string; token: string }>();
    const router = useRouter();

    const [verified, setVerified] = useState<boolean>(false);
    const [password, setPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [isVerifying, setIsVerifying] = useState<boolean>(true);

    useEffect(() => {
        const verifyToken = async () => {
            if (!id || !token) {
                setVerified(false);
                setIsVerifying(false);
                return;
            }
            try {
                const resp = await tokenVerification({ userId: id, token: token });
                if (resp.status === 200) {
                    setVerified(true);
                }
            } catch (error: unknown) {
                setVerified(false);
                await errorLog({
                    error_message: `tokenVerification ResetPassword.tsx: ${error instanceof Error ? error.message : "Unknown error"
                        }`,
                    user: id ? id : "",
                });
            } finally {
                setIsVerifying(false);
            }
        };
        verifyToken();
    }, [id, token]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!id || !token) return;
        try {
            if (password === confirmPassword) {
                setLoading(true);
                const resp = await updatePassword({
                    userId: id,
                    token: token,
                    password: password,
                });
                if (resp) {
                    setVerified(false);
                    router.push("/");
                }
            } else {
                setErrorMessage("Passwords don't match.");
                setPassword("");
                setConfirmPassword("");
            }
        } catch (error: unknown) {
            await errorLog({
                error_message: `updatePassword ResetPassword.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: id ? id : "",
            });
        } finally {
            setLoading(false);
        }
    };

    if (isVerifying) {
        return null;
    }

    return (
        <>
            {verified ? (
                <div className={styles["reset-pass-div"]}>
                    <p className={styles["p-reset-pass"]}>Reset Password</p>
                    <form action="POST" onSubmit={handleSubmit}>
                        <div className={styles["password-error-div"]}>
                            <p className={styles["password-error"]}>{errorMessage}</p>
                        </div>
                        <div className={styles["reset-pass-form"]}>
                            <p>New Password</p>
                            <input
                                type="password"
                                className={styles["input-text"]}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <p>Confirm new Password</p>
                            <input
                                type="password"
                                className={styles["input-text"]}
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                            <button className={styles["pass-reset-btn"]}>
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
                </div>
            ) : (
                <div className={styles["link-expired-div"]}>Link Expired</div>
            )}
        </>
    );
}
