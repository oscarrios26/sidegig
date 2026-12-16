"use client";

import styles from "./saved-jobs.module.css";
import { Fragment, Suspense, useEffect, useState, useTransition } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaTrash } from "react-icons/fa";
import { TailSpin } from "react-loader-spinner";
import { deleteSavedJob, getSavedJobs, errorLog } from "@/app/services/users";
import moment from "moment";

interface SavedJobItem {
    id: number;
    title: string;
    city: string;
    state: string;
    saved_at?: string;
    user: {
        profile_picture?: string;
    };
}

function SavedJobsContent() {
    const router = useRouter();
    const { userId } = useParams<{ userId: string }>();
    const [savedJob, setSavedJob] = useState<SavedJobItem[]>([]);
    const [render, setRerender] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchSavedJobs = async () => {
            if (!userId) return;
            try {
                const resp = await getSavedJobs(userId);
                if (resp) {
                    setSavedJob([...resp].reverse());
                }
            } catch (error: unknown) {
                await errorLog({
                    error_message: `fetchSavedJobs saved-jobs: ${error instanceof Error ? error.message : "Unknown error"
                        }`,
                    user: userId ? userId : "",
                });
            } finally {
                setLoading(false);
            }
        };
        fetchSavedJobs();
    }, [userId, render]);

    const [isDeleting, startTransition] = useTransition();

    const handleDelete = (jobId: string) => {
        startTransition(async () => {
            try {
                const resp = await deleteSavedJob(jobId);
                if (resp) {
                    setRerender((prev) => !prev);
                    window.dispatchEvent(new Event("auth-change"));
                }
            } catch (error: unknown) {
                await errorLog({
                    error_message: `handleDelete saved-jobs: ${error instanceof Error ? error.message : "Unknown error"
                        }`,
                    user: userId ? userId : "",
                });
            }
        });
    };

    const handleClick = (jobId: string) => {
        router.push(`/job/${jobId}`);
    };

    return (
        <div className={styles["main-div"]}>
            <p className={styles["p-saved-jobs"]}>Saved Jobs</p>
            {loading ? (
                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        height: "20vh",
                    }}
                >
                    <div className={styles.loader}></div>
                </div>
            ) : !savedJob.length ? (
                <p className={styles["p-no-jobs"]}>No saved jobs currently</p>
            ) : (
                savedJob.map((job) => (
                    <Fragment key={job.id}>
                        <div className={styles["card-div"]}>
                            <div className={styles["saved-jobs-userpic"]}>
                                {job.user?.profile_picture ? (
                                    <img
                                        src={`${process.env.NEXT_PUBLIC_WS_PREFIX}/${job.user.profile_picture}`}
                                        alt="user-pic"
                                        className={styles["user-pic"]}
                                    />
                                ) : (
                                    <img
                                        src={`${process.env.NEXT_PUBLIC_DEFAULT_AVATAR}`}
                                        alt="user-pic"
                                        className={styles["user-pic"]}
                                    />
                                )}
                            </div>
                            <div
                                className={styles["saved-jobs-div"]}
                                onClick={() => handleClick(job.id.toString())}
                            >
                                <p className={styles["p-job-title"]}>{job.title}</p>
                                <p className={styles["p-job-city"]}>
                                    {job.city}, {job.state}
                                </p>
                                <p className={styles["p-job-date"]}>{`Saved on ${moment(
                                    job.saved_at
                                ).format("LL")}`}</p>
                            </div>
                            <div className={styles["trash-div"]}>
                                <button
                                    type="button"
                                    className={styles["trash-btn"]}
                                    onClick={() => handleDelete(job.id.toString())}
                                    disabled={isDeleting}
                                    aria-label="Delete saved job"
                                >
                                    {isDeleting ? (
                                        <TailSpin
                                            height="18px"
                                            width="18px"
                                            color="red"
                                            ariaLabel="tail-spin-loading"
                                            radius="0"
                                            strokeWidth="4"
                                            visible={true}
                                        />
                                    ) : (
                                        <FaTrash />
                                    )}
                                </button>
                            </div>
                        </div>
                        <hr className={styles["hr-jobs"]} style={{ width: "90%" }} />
                    </Fragment>
                ))
            )}
        </div>
    );
}

export default function SavedJobs() {
    return (
        <Suspense fallback={null}>
            <SavedJobsContent />
        </Suspense>
    );
}
