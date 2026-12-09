"use client";

import styles from "./Job.module.css";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getJob } from "@/app/services/jobs";
import { verifyUser, errorLog } from "@/app/services/users";
import MessageModal from "@/app/components/MessageModal/MessageModal";

interface JobData {
    id: number;
    title: string;
    description: string;
    pay: string;
    city: string;
    state: string;
    created_at: string;
    user: {
        id: number;
        email: string;
        profile_picture?: string;
    };
}

interface CurrentUser {
    id: number;
    email: string;
}

export default function Job() {
    const [user, setUser] = useState<CurrentUser | null>(null);
    const { id } = useParams<{ id: string }>();
    const [job, setJob] = useState<JobData>({} as JobData);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const loadUser = () => {
            verifyUser()
                .then((u) => setUser(u ?? null))
                .catch(() => setUser(null));
        };

        loadUser();
        window.addEventListener("auth-change", loadUser);
        return () => {
            window.removeEventListener("auth-change", loadUser);
        };
    }, []);

    useEffect(() => {
        const fetchJobs = async () => {
            if (!id) return;
            try {
                const resp = await getJob(id);
                if (resp) {
                    setJob(resp);
                }
            } catch (error: unknown) {
                await errorLog({
                    error_message: `getJob Job.tsx: ${error instanceof Error ? error.message : "Unknown error"
                        }`,
                    user: user ? user.id.toString() : "",
                });
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, [id]);

    return (
        <>
            {!loading && (
                <div className={styles["job-parent-div"]}>
                    <div>
                        <p className={styles["job-title-p"]}>{job && job.title}</p>
                        <div className={styles["user-info"]}>
                            <div>
                                {job && job.user && job.user.profile_picture ? (
                                    <img
                                        src={`${process.env.NEXT_PUBLIC_WS_PREFIX}/${job.user.profile_picture}`}
                                        alt="user-pic"
                                        className={styles["user-pic"]}
                                    />
                                ) : (
                                    <img
                                        src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"
                                        alt="user-pic"
                                        className={styles["profile-pic"]}
                                    />
                                )}
                            </div>
                            <div>
                                <p>{job.user?.email}</p>
                                {job && (
                                    <p className={styles["post-date"]}>
                                        Posted:{" "}
                                        {new Date(job.created_at).toLocaleDateString(undefined, {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </p>
                                )}
                            </div>
                        </div>
                        <p>pay: ${job.pay}</p>
                        <p>{`${job.city}, ${job.state}`}</p>
                    </div>
                    <hr />
                    <div>
                        <p>{job.description}</p>
                    </div>
                    <div className={styles["btn-div"]}>
                        {user && job.user?.id !== user.id && (
                            <MessageModal
                                btnStyle={{ padding: "3px 30px" }}
                                jobId={job.id.toString()}
                            />
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
