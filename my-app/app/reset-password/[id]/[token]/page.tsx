"use client";

import styles from "./reset-password.module.css";
import { Suspense, useState, useEffect, useActionState } from "react";
import { useParams, useRouter } from "next/navigation";
import { tokenVerification, updatePassword, errorLog } from "@/app/services/users";
import { TailSpin } from "react-loader-spinner";

interface ResetPasswordState {
    isError: boolean;
    errorMsg: string;
}

function ResetPasswordContent() {
    const { id, token } = useParams<{ id: string; token: string }>();
    const router = useRouter();

    const [verified, setVerified] = useState<boolean>(false);
    const [password, setPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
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
                    error_message: `verifyToken reset-password: ${error instanceof Error ? error.message : "Unknown error"
                        }`,
                    user: id ? id : "",
                });
            } finally {
                setIsVerifying(false);
            }
        };
        verifyToken();
    }, [id, token]);

    const resetPasswordAction = async (
        _prevState: ResetPasswordState,
        formData: FormData
    ): Promise<ResetPasswordState> => {
        if (!id || !token) {
            return { isError: true, errorMsg: "Invalid or missing reset link." };
        }

        const newPassword = (formData.get("password") as string) ?? "";
        const confirm = (formData.get("confirmPassword") as string) ?? "";

        if (newPassword !== confirm) {
            setPassword("");
            setConfirmPassword("");
            return { isError: true, errorMsg: "Passwords don't match." };
        }

        try {
            const resp = await updatePassword({
                userId: id,
                token: token,
                password: newPassword,
            });

            if (resp) {
                setVerified(false);
                router.push("/");
                return { isError: false, errorMsg: "" };
            }

            return { isError: true, errorMsg: "Failed to reset password." };
        } catch (error: unknown) {
            await errorLog({
                error_message: `resetPasswordAction reset-password: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: id ? id : "",
            });
            return { isError: true, errorMsg: "Something went wrong. Please try again." };
        }
    };

    const [resetState, formAction, isPending] = useActionState(resetPasswordAction, {
        isError: false,
        errorMsg: "",
    });

    if (isVerifying) {
        return null;
    }

    return (
        <>
            {verified ? (
                <div className={styles["reset-pass-div"]}>
                    <p className={styles["p-reset-pass"]}>Reset Password</p>
                    <form action={formAction}>
                        <div className={styles["password-error-div"]}>
                            <p className={styles["password-error"]}>
                                {resetState.isError ? resetState.errorMsg : ""}
                            </p>
                        </div>
                        <div className={styles["reset-pass-form"]}>
                            <p>New Password</p>
                            <input
                                type="password"
                                name="password"
                                className={styles["input-text"]}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <p>Confirm new Password</p>
                            <input
                                type="password"
                                name="confirmPassword"
                                className={styles["input-text"]}
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                            <button
                                type="submit"
                                className={styles["pass-reset-btn"]}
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
                        </div>
                    </form>
                </div>
            ) : (
                <div className={styles["link-expired-div"]}>Link Expired</div>
            )}
        </>
    );
}

export default function ResetPassword() {
    return (
        <Suspense fallback={null}>
            <ResetPasswordContent />
        </Suspense>
    );
}
