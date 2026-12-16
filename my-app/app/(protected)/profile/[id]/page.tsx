"use client";

import styles from "./profile.module.css";
import { getUserJob, deleteJob } from "@/app/services/jobs";
import { createPicture, verifyUser, errorLog } from "@/app/services/users";
import { useEffect, useState, useTransition, useActionState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { TailSpin } from "react-loader-spinner";
import AddAPhotoIcon from "@mui/icons-material/AddAPhoto";
import moment from "moment";
import randomstring from "randomstring";

interface Job {
    id: number;
    title: string;
    description: string;
    pay: string;
    city: string;
    state: string;
    created_at: string;
}

interface CurrentUser {
    id: number;
    email: string;
    profile_picture?: string;
}

function ProfileContent() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();

    const [user, setUser] = useState<CurrentUser | null>(null);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [profilePic, setProfilePic] = useState<File | null>(null);
    const [fileName, setFileName] = useState<string>("");
    const [disable, setDisable] = useState<boolean>(true);
    const [disabledStyle, setDisabledStyle] = useState<React.CSSProperties>({ opacity: "0.5", });
    const [render, setRender] = useState<boolean>(false);
    const [retrieving, setRetrieving] = useState<boolean>(true);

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
            try {
                if (!id) return;
                const resp = await getUserJob(id);
                if (resp) {
                    resp.sort((a: Job, b: Job) => {
                        return (
                            new Date(b.created_at).getTime() -
                            new Date(a.created_at).getTime()
                        );
                    });
                    setJobs([...resp]);
                }
            } catch (error: unknown) {
                await errorLog({
                    error_message: `fetchJobs profile: ${error instanceof Error ? error.message : "Unknown error"}`,
                    user: user ? user.id.toString() : "",
                });
            } finally {
                setRetrieving(false);
            }
        };
        fetchJobs();
    }, [id, render]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
            setProfilePic(file);
            setFileName(file.name);
            setDisabledStyle({});
            setDisable(false);
        }
    };


    const uploadPictureAction = async (_prevState: unknown) => {
        try {
            if (!user || !profilePic) return { success: false };

            const string = randomstring.generate({
                length: 12,
                charset: "alphabetic",
            });

            const newFileName = `${id}-${string}.jpeg`;

            const uploadData = new FormData();
            uploadData.append("file", profilePic);
            uploadData.append("fileName", newFileName);
            if (user.profile_picture) {
                uploadData.append("oldFileName", user.profile_picture);
            }

            const s3Res = await fetch("/api/s3", {
                method: "POST",
                body: uploadData,
            });

            if (!s3Res.ok) {
                throw new Error("S3 upload failed");
            }

            const resp = await createPicture(user.id.toString(), {
                profile_picture: newFileName,
            });

            if (resp) {
                setFileName("");
                setDisable(true);
                setDisabledStyle({ opacity: ".5" });
                window.dispatchEvent(new Event("auth-change"));
                return { success: true };
            }

            return { success: false };
        } catch (error: unknown) {
            await errorLog({
                error_message: `handleSubmit profile.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: user ? user.id.toString() : "",
            });
            return { success: false };
        }
    };


    const [_uploadState, uploadFormAction, isUploading] = useActionState(uploadPictureAction, null);


    const [isDeleting, startTransition] = useTransition();

    const handleDelete = (jobId: string) => {
        startTransition(async () => {
            try {
                const resp = await deleteJob(jobId);
                if (resp) {
                    setRender((prev) => !prev);
                }
            } catch (error: unknown) {
                await errorLog({
                    error_message: `deleteJob profile.tsx: ${error instanceof Error ? error.message : "Unknown error"
                        }`,
                    user: user ? user.id.toString() : "",
                });
            }
        });
    };

    return (
        <div className={styles["profile-parent"]}>
            <div className={styles["user-picture"]}>
                <div className={styles["image-div"]}>
                    <form action={uploadFormAction}>
                        <label htmlFor="file-upload-input">
                            <AddAPhotoIcon
                                className={styles["image-icon"]}
                                fontSize="large"
                            />
                            <input
                                type="file"
                                id="file-upload-input"
                                name="file-upload-input"
                                accept="image/*"
                                style={{ display: "none" }}
                                onChange={handleFileChange}
                            />
                            <p className={styles["image-name"]}>{fileName && fileName}</p>
                        </label>

                        <button
                            type="submit"
                            className={styles["image-btn"]}
                            disabled={disable || isUploading}
                            style={disabledStyle}
                        >
                            {isUploading ? (
                                <TailSpin
                                    height="20px"
                                    width="46px"
                                    color="red"
                                    ariaLabel="tail-spin-loading"
                                    radius="0"
                                    strokeWidth="4"
                                    visible={true}
                                />
                            ) : (
                                "Submit"
                            )}
                        </button>
                    </form>
                </div>
            </div>
            <div className={styles["user-jobs"]}>
                {retrieving ? (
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
                ) : !jobs.length ? (
                    <p className={styles["p-no-jobs"]}>No jobs posted yet.</p>
                ) : (
                    jobs.map((job) => (
                        <div className={styles.card} key={job.id}>
                            <div className={styles["user-info-profile"]}>
                                {user && user.profile_picture ? (
                                    <img
                                        src={`${process.env.NEXT_PUBLIC_WS_PREFIX}/${user.profile_picture}`}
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
                                <p className={styles["p-username"]}>{user && user.email}</p>
                            </div>
                            <div className={styles["title-div"]}>
                                <p
                                    onClick={() => router.push(`/job/${job.id}`)}
                                    className={styles["job-p"]}
                                >
                                    {job.title}
                                </p>
                                <button
                                    type="button"
                                    className={styles["delete-btn"]}
                                    disabled={isDeleting}
                                    onClick={() => handleDelete(job.id.toString())}
                                >
                                    {isDeleting ? (
                                        <TailSpin
                                            height="20px"
                                            width="46px"
                                            color="red"
                                            ariaLabel="tail-spin-loading"
                                            radius="0"
                                            strokeWidth="4"
                                            visible={true}
                                        />
                                    ) : (
                                        "Delete"
                                    )}
                                </button>
                            </div>
                            <h4 className={styles.pay}>${job.pay}</h4>
                            <div className={styles["location-div"]}>
                                <p>
                                    {job.city}, {job.state}
                                </p>
                                <p className={styles.timestamp}>
                                    {moment(job.created_at).fromNow()}
                                </p>
                            </div>
                            <hr style={{ width: "90%" }} />
                        </div>
                    ))
                )}
            </div>
            <div className={styles["right-aside"]}></div>
        </div>
    );
}


export default function Profile() {
    return (
        <Suspense fallback={null}>
            <ProfileContent />
        </Suspense>
    );
}