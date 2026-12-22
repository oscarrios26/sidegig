"use client";

import styles from "./job.module.css";
import { Suspense, useEffect, useState } from "react";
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

function JobContent() {
    const [user, setUser] = useState<CurrentUser | null>(null);
    const { id } = useParams<{ id: string }>();
    const [job, setJob] = useState<JobData>({} as JobData);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const loadUser = () => {
            verifyUser()
                .then((user) => setUser(user ?? null))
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
                    error_message: `fetchJobs job: ${error instanceof Error ? error.message : "Unknown error"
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
                                        src={`${process.env.NEXT_PUBLIC_DEFAULT_AVATAR}`}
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
                                btnStyle={{ padding: "6px 30px" }}
                                jobId={job.id.toString()}
                            />
                        )}
                    </div>
                </div>
            )}
        </>
    );
}

export default function Job() {
    return (
        <Suspense fallback={null}>
            <JobContent />
        </Suspense>
    );
}
